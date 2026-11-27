"use client";

import { useState, useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

/** Khớp với bộ lọc ảnh 360° (Experience / TourOrcaLabsPanel). */
type VisionFilterMode =
  | "none"
  | "cataract"
  | "glaucoma"
  | "amd"
  | "conjunctivitis";

/** Các chế độ mô phỏng bệnh (3D — minh họa giáo dục, không chẩn đoán). */
export type EyeShowcaseMode =
  | "none"
  | "cataract"
  | "glaucoma"
  | "amd"
  | "conjunctivitis";

const MODE_LABELS: { id: EyeShowcaseMode; label: string; hint: string }[] = [
  { id: "none", label: "Bình thường", hint: "Củng mạc trong — nhìn rõ mống & đồng tử" },
  { id: "cataract", label: "Đục TTT", hint: "Lớp mờ trước mắt + sương cảnh" },
  { id: "glaucoma", label: "Glaucoma", hint: "Thị trường hẹp (vành tối)" },
  { id: "amd", label: "AMD", hint: "Đốm drusen minh họa vùng hoàng điểm" },
  { id: "conjunctivitis", label: "Viêm kết mạc", hint: "Kết mạc đỏ nhẹ" },
];

function visionToShowcase(v: VisionFilterMode): EyeShowcaseMode {
  if (v === "none") return "none";
  if (v === "cataract" || v === "glaucoma" || v === "amd" || v === "conjunctivitis") return v;
  return "none";
}

function showcaseToVision(s: EyeShowcaseMode): VisionFilterMode | null {
  if (s === "none") return "none";
  if (s === "cataract" || s === "glaucoma" || s === "amd" || s === "conjunctivitis") return s;
  return null;
}

type ModeProps = { mode: EyeShowcaseMode };

/** Đốm AMD — phía sau mặt trước mắt (minh họa). */
const AMD_DRUSEN: [number, number, number][] = [
  [-0.12, 0.06, 0.35],
  [0.1, -0.04, 0.38],
  [0.02, 0.1, 0.36],
  [-0.06, -0.08, 0.37],
];

/** Số đoạn vòng — cao để mép mượt. */
const IRIS_SEG = 96;

/** Tạo map gradient xuyên tâm cho mống (trông tự nhiên hơn vài vòng đồng tâm phẳng). */
function useIrisRadialGradientTexture(inner: string, mid: string, outer: string) {
  return useMemo(() => {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    const cx = size / 2;
    const g = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx * 0.98);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(0.72, outer);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [inner, mid, outer]);
}

/**
 * Mắt nhìn mặt trước: nhãn cầu tròn, mống gradient, đồng tử đen tách rời.
 * Giác mạc dạng vành (ring) — không dùng cầu tròn che phủ đồng tử (transmission làm “lỗ trắng”).
 */
function AnatomicalEye({ mode }: ModeProps) {
  const conj = mode === "conjunctivitis";
  const cat = mode === "cataract";
  const amd = mode === "amd";

  const sclera = conj ? "#fecdd3" : "#f4f7fb";
  const irisOuter = conj ? "#b91c1c" : "#1e3a8a";
  const irisMid = conj ? "#dc2626" : "#2563eb";
  const irisInner = conj ? "#f87171" : "#60a5fa";

  const irisMap = useIrisRadialGradientTexture(irisInner, irisMid, irisOuter);

  /** Tròn khi nhìn từ trước: chỉ hơi dẹt theo trục sâu (Z), không bóp méo XY. */
  const scleraScale: [number, number, number] = [1, 1, 0.86];

  return (
    <group position={[0, 1.22, 0.2]} rotation={[0, 0, 0]}>
      {/* Củng mạc — hình cầu tròn (silhouette tròn từ camera mặt trước) */}
      <mesh castShadow scale={scleraScale}>
        <sphereGeometry args={[1, 72, 72]} />
        <meshStandardMaterial
          color={sclera}
          roughness={0.22}
          metalness={0.04}
          emissive={conj ? "#fca5a5" : "#000000"}
          emissiveIntensity={conj ? 0.06 : 0}
        />
      </mesh>

      {/* Viền limbus — vành tròn đồng tâm, nhìn thẳng +Z */}
      <mesh position={[0, 0, 0.855]}>
        <ringGeometry args={[0.38, 0.46, IRIS_SEG]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.45} side={THREE.DoubleSide} />
      </mesh>

      {/* Mống — một đĩa gradient (map radial), không còn vòng phẳng đồng tâm */}
      <mesh position={[0, 0, 0.876]}>
        <circleGeometry args={[0.425, IRIS_SEG]} />
        <meshPhysicalMaterial
          color="#ffffff"
          map={irisMap ?? undefined}
          roughness={0.42}
          metalness={0.06}
          clearcoat={0.35}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Đồng tử — đen trùm lên để luôn đọc được “lỗ đen”; không nằm sau cầu thủy tinh tròn */}
      <mesh position={[0, 0, 0.896]} renderOrder={1}>
        <circleGeometry args={[0.1, IRIS_SEG]} />
        <meshStandardMaterial
          color="#030712"
          roughness={0.85}
          metalness={0}
          emissive="#000000"
          emissiveIntensity={0}
        />
      </mesh>

      {/* Giác mạc — chỉ vành quanh mống (trong suốt), giữa trống để không “làm trắng” đồng tử */}
      <mesh position={[0, 0, 0.9]} renderOrder={0}>
        <ringGeometry args={[0.105, 0.44, IRIS_SEG]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.55}
          thickness={0.22}
          roughness={0.05}
          metalness={0}
          ior={1.376}
          transparent
          opacity={0.82}
          envMapIntensity={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Highlight trên vành giác mạc — không trùng tâm đồng tử */}
      <mesh position={[-0.14, 0.16, 0.915]} scale={[0.085, 0.055, 0.02]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Đục TTT — lớp mờ vàng tròn trước mắt */}
      {cat && (
        <mesh position={[0, 0, 1.06]} scale={[0.62, 0.62, 0.18]}>
          <sphereGeometry args={[1, 40, 40]} />
          <meshStandardMaterial
            color="#fef3c7"
            transparent
            opacity={0.58}
            roughness={0.98}
            metalness={0}
          />
        </mesh>
      )}

      {/* AMD — drusen phía sau */}
      {amd &&
        AMD_DRUSEN.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.032 + (i % 2) * 0.012, 12, 12]} />
            <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" emissiveIntensity={0.25} />
          </mesh>
        ))}
    </group>
  );
}

/** Phòng “ảnh” — tường tối, khung sáng, tập trung vào mắt. */
function ImageGalleryRoom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#0b1220" roughness={0.92} metalness={0.05} />
      </mesh>
      {/* Tường sau — gradient nhẹ */}
      <mesh position={[0, 2.4, -4]} receiveShadow>
        <planeGeometry args={[16, 7]} />
        <meshStandardMaterial color="#111827" roughness={0.95} emissive="#1e3a8a" emissiveIntensity={0.08} />
      </mesh>
      {/* Khung đèn LED quanh vùng trưng bày */}
      <mesh position={[0, 1.2, -0.15]}>
        <boxGeometry args={[5.2, 3.4, 0.06]} />
        <meshStandardMaterial color="#1e293b" emissive="#38bdf8" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 1.2, -0.08]}>
        <planeGeometry args={[4.6, 2.9]} />
        <meshStandardMaterial color="#020617" roughness={1} />
      </mesh>
    </group>
  );
}

function TunnelRing({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <mesh position={[0, 1.22, 2.15]} renderOrder={10}>
      <ringGeometry args={[0.48, 2.8, 64]} />
      <meshBasicMaterial
        color="#020617"
        transparent
        opacity={0.82}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function SceneFog({ active }: { active: boolean }) {
  const { scene } = useThree();
  useEffect(() => {
    if (active) {
      scene.fog = new THREE.Fog("#cbd5e1", 2.8, 22);
    } else {
      scene.fog = null;
    }
    return () => {
      scene.fog = null;
    };
  }, [active, scene]);
  return null;
}

function ExhibitScene({ mode }: ModeProps) {
  const glau = mode === "glaucoma";

  return (
    <>
      <ambientLight intensity={glau ? 0.28 : 0.38} />
      <spotLight
        castShadow
        position={[2.2, 4.2, 4]}
        angle={0.45}
        penumbra={0.85}
        intensity={glau ? 1.0 : 1.45}
        color="#fff7ed"
      />
      <spotLight
        position={[-2.5, 2.8, 3]}
        angle={0.55}
        penumbra={1}
        intensity={0.55}
        color="#93c5fd"
      />
      <pointLight position={[0, 2.5, 2.2]} intensity={0.5} color="#e0f2fe" />
      <hemisphereLight args={["#64748b", "#0f172a", glau ? 0.35 : 0.55]} />

      <ImageGalleryRoom />
      <AnatomicalEye mode={mode} />
      <TunnelRing visible={glau} />
    </>
  );
}

type Props = {
  visionFilter: VisionFilterMode;
  onVisionFilterSync?: (v: VisionFilterMode) => void;
};

export default function SimpleEyeTwin3D({ visionFilter, onVisionFilterSync }: Props) {
  const [mode, setMode] = useState<EyeShowcaseMode>(() => visionToShowcase(visionFilter));

  useEffect(() => {
    setMode(visionToShowcase(visionFilter));
  }, [visionFilter]);

  const select = (m: EyeShowcaseMode) => {
    setMode(m);
    const v = showcaseToVision(m);
    if (v !== null) onVisionFilterSync?.(v);
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {MODE_LABELS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => select(id)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
              mode === id
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-slate-500 leading-snug">
        {MODE_LABELS.find((x) => x.id === mode)?.hint}
      </p>
      <div className="h-[300px] w-full rounded-2xl bg-slate-950 overflow-hidden ring-1 ring-cyan-900/40 shadow-inner">
        <Canvas shadows gl={{ antialias: true, alpha: false }} dpr={[1, 2]}>
          <color attach="background" args={["#020617"]} />
          <SceneFog active={mode === "cataract"} />
          <Environment preset="studio" environmentIntensity={mode === "cataract" ? 0.35 : 0.65} />
          <PerspectiveCamera makeDefault position={[0, 1.22, 3.35]} fov={34} near={0.1} far={80} />
          <ExhibitScene mode={mode} />
          {/* Khóa polar = π/2: camera luôn cùng độ cao với mắt (không nhìn từ trên → mống không dính “đỉnh” cầu) */}
          <OrbitControls
            enableZoom
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            target={[0, 1.22, 0.2]}
            minDistance={2.4}
            maxDistance={5.2}
            minPolarAngle={Math.PI / 2}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </div>
      <p className="text-[10px] text-slate-400">
        Mắt giải phẫu trong phòng trưng bày ảo — minh họa, không thay khám. Các chế độ trên đồng bộ với mô phỏng trên ảnh tour 360°.
      </p>
    </div>
  );
}
