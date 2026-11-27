"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Peer, { DataConnection } from "peerjs";

const ID_PREFIX = "orcax-v2-";
const CONNECT_TIMEOUT_MS = 15_000;

const READY_HINT =
  "Sẵn sàng — chờ người kia nhập mã của bạn (chỉ một người nhấn «Kết nối»).";

/** Mã 6 số (100000–999999) — dễ đọc hơn UUID mặc định của PeerJS. */
function randomSixDigitId(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const PEER_CONFIG = {
  debug: 0,
  config: {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" },
    ],
  },
};

async function postTourSync(room: string, sceneId: string) {
  if (!room || room.length !== 6 || !sceneId) return;
  try {
    await fetch("/api/tour-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room, sceneId }),
      cache: "no-store",
    });
  } catch {
    /* noop */
  }
}

function attachDataHandler(conn: DataConnection, onScene: (id: string) => void) {
  conn.on("data", (data: unknown) => {
    const d = data as { sceneId?: string };
    if (d?.sceneId) onScene(d.sceneId);
  });
}

type Ctx = {
  myId: string;
  remoteInput: string;
  setRemoteInput: (v: string) => void;
  status: string;
  connectToPeer: () => void;
};

const TourPeerCtx = createContext<Ctx | null>(null);

export function useTourPeerOptional() {
  return useContext(TourPeerCtx);
}

type ProviderProps = {
  children: ReactNode;
  activeSceneId: string;
  onRemoteScene: (sceneId: string) => void;
  peerActive?: boolean;
};

/**
 * Giữ một PeerJS + Server Relay duy nhất suốt phiên tour (đóng panel / đổi tab không hủy).
 */
export function TourPeerProvider({
  children,
  activeSceneId,
  onRemoteScene,
  peerActive = false,
}: ProviderProps) {
  const peerRef = useRef<Peer | null>(null);
  const connsRef = useRef<DataConnection[]>([]);
  const outboundPendingRef = useRef<DataConnection | null>(null);
  const connectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handlersBoundRef = useRef<WeakSet<DataConnection>>(new WeakSet());
  const closeHandlerBoundRef = useRef<WeakSet<DataConnection>>(new WeakSet());
  const onRemoteSceneRef = useRef(onRemoteScene);
  onRemoteSceneRef.current = onRemoteScene;
  const activeSceneIdRef = useRef(activeSceneId);
  activeSceneIdRef.current = activeSceneId;
  const lastReceivedTimestampRef = useRef<number>(0);

  const [myId, setMyId] = useState("");
  const [connectedRoom, setConnectedRoom] = useState("");
  const [remoteInput, setRemoteInput] = useState("");
  const [status, setStatus] = useState("");

  const connectedRoomRef = useRef(connectedRoom);
  connectedRoomRef.current = connectedRoom;
  const myIdRef = useRef(myId);
  myIdRef.current = myId;

  const syncStatusAfterClose = useCallback(() => {
    connsRef.current = connsRef.current.filter((c) => c.open);
    const anyOpen = connsRef.current.some((c) => c.open);
    if (!anyOpen && !connectedRoomRef.current && peerRef.current?.id) {
      setStatus(READY_HINT);
    }
  }, []);

  const wireConnection = useCallback(
    (conn: DataConnection, role: "incoming" | "outgoing") => {
      if (!handlersBoundRef.current.has(conn)) {
        handlersBoundRef.current.add(conn);
        attachDataHandler(conn, (id) => onRemoteSceneRef.current(id));
      }
      if (!connsRef.current.includes(conn)) {
        connsRef.current.push(conn);
      }

      // Track WebRTC ICE state change
      const pc = conn.peerConnection;
      if (pc) {
        pc.oniceconnectionstatechange = () => {
          if (pc.iceConnectionState === "failed" || pc.iceConnectionState === "closed") {
            connsRef.current = connsRef.current.filter((c) => c !== conn);
            syncStatusAfterClose();
          }
        };
      }

      if (!closeHandlerBoundRef.current.has(conn)) {
        closeHandlerBoundRef.current.add(conn);
        conn.on("close", () => {
          connsRef.current = connsRef.current.filter((c) => c !== conn);
          if (outboundPendingRef.current === conn) outboundPendingRef.current = null;
          syncStatusAfterClose();
        });
      }
      if (role === "incoming") {
        setStatus("Đã có người tham gia — cảnh sẽ đồng bộ khi một bên đổi phòng.");
      } else {
        setStatus("Đã kết nối — đồng bộ cảnh với bên kia.");
      }
      try {
        conn.send({ sceneId: activeSceneIdRef.current });
      } catch {
        /* noop */
      }
    },
    [syncStatusAfterClose],
  );

  // Initialize PeerJS & Server Room
  useEffect(() => {
    if (!peerActive) {
      setMyId("");
      setConnectedRoom("");
      setStatus("");
      outboundPendingRef.current = null;
      if (connectTimeoutRef.current) {
        clearTimeout(connectTimeoutRef.current);
        connectTimeoutRef.current = null;
      }
      handlersBoundRef.current = new WeakSet();
      closeHandlerBoundRef.current = new WeakSet();
      return;
    }

    let cancelled = false;
    connsRef.current.forEach((c) => c.close());
    connsRef.current = [];
    outboundPendingRef.current = null;
    handlersBoundRef.current = new WeakSet();
    closeHandlerBoundRef.current = new WeakSet();

    const attachIncoming = (peer: Peer) => {
      peer.on("connection", (conn) => {
        const handleOpen = () => {
          if (cancelled) return;
          wireConnection(conn, "incoming");
        };

        if (conn.open) {
          handleOpen();
        } else {
          conn.on("open", handleOpen);
        }

        conn.on("error", () => {
          if (!cancelled) {
            syncStatusAfterClose();
          }
        });
      });
    };

    const tryCreatePeer = (attempt: number) => {
      if (cancelled || attempt > 30) {
        if (!cancelled && attempt > 30) {
          setStatus("Không lấy được mã 6 số, tải lại trang thử lại.");
        }
        return;
      }

      const digits = randomSixDigitId();
      const fullId = ID_PREFIX + digits;
      const peer = new Peer(fullId, PEER_CONFIG);
      peerRef.current = peer;
      attachIncoming(peer);

      peer.on("open", (openedId) => {
        if (cancelled) return;
        const displayId = openedId.replace(ID_PREFIX, "");
        setMyId(displayId);
        setStatus(READY_HINT);
        void postTourSync(displayId, activeSceneIdRef.current);
      });

      peer.on("disconnected", () => {
        if (!cancelled && peerRef.current === peer) {
          try {
            peer.reconnect();
          } catch {
            /* noop */
          }
        }
      });

      peer.on("error", (e) => {
        if (cancelled) return;
        if (e.type === "unavailable-id") {
          peer.destroy();
          if (peerRef.current === peer) peerRef.current = null;
          tryCreatePeer(attempt + 1);
        } else {
          // If PeerJS server fails, non-blocking fallback handles it via Server Sync
          if (!myIdRef.current) {
            const fallbackId = randomSixDigitId();
            setMyId(fallbackId);
            setStatus(READY_HINT);
            void postTourSync(fallbackId, activeSceneIdRef.current);
          }
        }
      });
    };

    tryCreatePeer(0);

    return () => {
      cancelled = true;
      if (connectTimeoutRef.current) {
        clearTimeout(connectTimeoutRef.current);
        connectTimeoutRef.current = null;
      }
      connsRef.current.forEach((c) => c.close());
      connsRef.current = [];
      outboundPendingRef.current = null;
      peerRef.current?.destroy();
      peerRef.current = null;
      handlersBoundRef.current = new WeakSet();
      closeHandlerBoundRef.current = new WeakSet();
    };
  }, [peerActive, wireConnection, syncStatusAfterClose]);

  // High-reliability Dual Sync Polling (runs every 1.2s to sync room state across 4G/Wi-Fi)
  useEffect(() => {
    if (!peerActive) return;

    const interval = setInterval(async () => {
      const targetRoom = connectedRoomRef.current || myIdRef.current;
      if (!targetRoom || targetRoom.length !== 6) return;

      try {
        const res = await fetch(`/api/tour-sync?room=${targetRoom}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          active?: boolean;
          sceneId?: string;
          updatedAt?: number;
        };

        if (data.ok && data.active && data.sceneId && data.updatedAt) {
          if (
            data.sceneId !== activeSceneIdRef.current &&
            data.updatedAt > lastReceivedTimestampRef.current
          ) {
            lastReceivedTimestampRef.current = data.updatedAt;
            onRemoteSceneRef.current(data.sceneId);
          }
        }
      } catch {
        /* noop */
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [peerActive]);

  // Sync scene change to both Server Relay & WebRTC
  useEffect(() => {
    if (!peerActive) return;
    const targetRoom = connectedRoom || myId;
    if (targetRoom) {
      lastReceivedTimestampRef.current = Date.now();
      void postTourSync(targetRoom, activeSceneId);
    }
    for (const c of connsRef.current) {
      if (c.open) {
        try {
          c.send({ sceneId: activeSceneId });
        } catch {
          /* noop */
        }
      }
    }
  }, [activeSceneId, peerActive, connectedRoom, myId]);

  const connectToPeer = useCallback(() => {
    const digits = remoteInput.replace(/\D/g, "").slice(0, 6);
    const selfDigits = myId;

    if (digits.length !== 6) {
      setStatus("Nhập đủ 6 số mã của host.");
      return;
    }
    if (digits === selfDigits) {
      setStatus("Không nhập mã của chính bạn — nhập mã của người kia.");
      return;
    }

    // INSTANT DUAL SYNC CONNECT
    setConnectedRoom(digits);
    setStatus("Đã kết nối — đồng bộ cảnh với bên kia.");
    lastReceivedTimestampRef.current = Date.now();
    void postTourSync(digits, activeSceneIdRef.current);

    // Also attempt WebRTC P2P in background if peer is ready
    if (peerRef.current) {
      if (peerRef.current.disconnected) {
        try {
          peerRef.current.reconnect();
        } catch {
          /* noop */
        }
      }

      const targetFullId = ID_PREFIX + digits;
      const existingToSame = connsRef.current.find((c) => c.open && c.peer === targetFullId);
      if (!existingToSame) {
        try {
          const conn = peerRef.current.connect(targetFullId, { reliable: true });
          outboundPendingRef.current = conn;
          const handleOpen = () => {
            outboundPendingRef.current = null;
            wireConnection(conn, "outgoing");
          };
          if (conn.open) {
            handleOpen();
          } else {
            conn.on("open", handleOpen);
          }
        } catch {
          /* noop */
        }
      }
    }
  }, [remoteInput, myId, wireConnection]);

  const value: Ctx = {
    myId,
    remoteInput,
    setRemoteInput,
    status,
    connectToPeer,
  };

  return (
    <TourPeerCtx.Provider value={value}>{children}</TourPeerCtx.Provider>
  );
}

/** Form trong tab Kết nối — chỉ render khi có Provider phía trên. */
export function TourPeerConnectForm() {
  const ctx = useContext(TourPeerCtx);
  if (!ctx) return null;
  const { myId, remoteInput, setRemoteInput, status, connectToPeer } = ctx;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-sm">
      <p className="font-bold text-slate-800">Tour cùng nhau (Đồng bộ tức thì)</p>
      <p className="text-xs text-slate-600 leading-relaxed">
        Bạn có thể đóng panel Orca hoặc chuyển tab — kết nối vẫn giữ, ID không đổi. Chỉ mất khi
        tải lại trang hoặc rời tour.
      </p>
      <p className="text-xs text-slate-600 leading-relaxed">
        <strong>Chỉ một bên</strong> nhập mã 6 số của bên kia và nhấn <strong>Kết nối</strong>. Kênh
        kết nối đồng bộ sẽ kích hoạt ngay lập tức cho cả hai thiết bị.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Mã của bạn:</span>
        <code className="text-sm font-mono font-bold tracking-widest bg-white px-3 py-1.5 rounded border border-slate-200 tabular-nums">
          {myId || "…"}
        </code>
      </div>
      <div className="flex gap-2 flex-wrap">
        <input
          value={remoteInput}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(0, 6);
            setRemoteInput(d);
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="Mã 6 số của host"
          className="flex-1 min-w-[140px] rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tracking-widest tabular-nums"
        />
        <button
          type="button"
          onClick={connectToPeer}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold"
        >
          Kết nối
        </button>
      </div>
      {status && <p className="text-xs text-indigo-700 font-semibold">{status}</p>}
    </div>
  );
}
