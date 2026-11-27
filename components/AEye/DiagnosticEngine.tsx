"use client";

import React, { useRef, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ScanFace, AlertTriangle, CheckCircle2, User } from 'lucide-react';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

let sharedDetector: faceLandmarksDetection.FaceLandmarksDetector | null = null;
let sharedDetectorPromise: Promise<faceLandmarksDetection.FaceLandmarksDetector> | null = null;

interface DiagnosticEngineProps {
  onDistanceUpdate: (distance: number) => void;
  onResults: (results: DiagnosticResults) => void;
  onGesture?: (gesture: 'nod' | 'tilt-left' | 'tilt-right') => void;
  onPhaseComplete?: (phase: 1 | 2) => void;
  onCalibrationProgress?: (progress: number, phase: 1 | 2) => void;
  isActive: boolean;
  suppressCalibration?: boolean;
  locale?: 'vi' | 'en' | 'km';
  protocolProfile?: 'SCREENING_3M' | 'ETDRS_4M' | 'SNELLEN_6M';
  audioEnabled?: boolean;
}

export interface DiagnosticResults {
  detected: boolean;
  irisSize: number;
  keypointsCount: number;
  isSquinting: boolean;
  avgEAR: number;
  gesture: 'nod' | 'tilt-left' | 'tilt-right' | 'none';
  timestamp: number;
}

const IRIS_SIZE_MM = 11.7;
const LS_FOCAL_KEY = 'orcax-aeye-focal-mm';
const LS_RATIO_KEY = 'orcax-aeye-iris-face-ratio';
const DEFAULT_PHASE2_MIN_CM = 250;
const DEFAULT_PHASE2_MAX_CM = 350;
const EAR_SQUINT_THRESHOLD = 0.20;
const NOSE_HISTORY_LEN = 12;

const DiagnosticEngine: React.FC<DiagnosticEngineProps> = ({
  onDistanceUpdate,
  onResults,
  onGesture,
  onPhaseComplete,
  onCalibrationProgress,
  isActive,
  suppressCalibration,
  locale = 'vi',
  protocolProfile = 'SCREENING_3M',
  audioEnabled = true,
}) => {
  const safeRange = protocolProfile === 'ETDRS_4M'
    ? { min: 350, max: 450 }
    : protocolProfile === 'SNELLEN_6M'
      ? { min: 550, max: 650 }
      : { min: DEFAULT_PHASE2_MIN_CM, max: DEFAULT_PHASE2_MAX_CM };

  /** Nới biên phase 2: đo dao động khi bước lùi / cầm máy — trùng UI và logic khóa */
  const PHASE2_SLACK_BELOW_CM = 20;
  const PHASE2_SLACK_ABOVE_CM = 26;
  const p2ZoneLo = safeRange.min - PHASE2_SLACK_BELOW_CM;
  const p2ZoneHi = safeRange.max + PHASE2_SLACK_ABOVE_CM;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectorRef = useRef<faceLandmarksDetection.FaceLandmarksDetector | null>(null);

  const [isModelLoading, setIsModelLoading] = useState(true);
  const [faceDetected, setFaceDetected] = useState(false);
  const [earDisplay, setEarDisplay] = useState<string>('—');
  const [gestureDisplay, setGestureDisplay] = useState<string>('—');
  const [distanceDisplay, setDistanceDisplay] = useState<number>(0);
  const [glareDetected, setGlareDetected] = useState(false);
  const [phase1Aligned, setPhase1Aligned] = useState(false);
  const [phase1Hint, setPhase1Hint] = useState('');

  // Auto-calibration & Zero-Click Stability Loop
  /** suppressCalibration (test/loạn thị): không bao giờ coi là phase 1 — tránh nhắc 50–80cm khi đã ở cự ly đo xa */
  const [isCalibratingFocal, setIsCalibratingFocal] = useState(() => !suppressCalibration);
  const [stabilityProgress, setStabilityProgress] = useState(0);
  const stabilityCounterRef = useRef<number>(0);
  // At ~15 FPS detect loop, these thresholds keep UX close to 2-4s in real world.
  const STABILITY_THRESHOLD_P1 = 24;
  /** Phase 2: ít frame hơn = khóa nhanh hơn khi đã đứng trong vùng (lùi bình thường, không cần “từ từ”) */
  const STABILITY_THRESHOLD_P2 = 9;
  const faceLossTimerRef = useRef<number>(0);
  const focalLossTimerRef = useRef<number>(0); // Custom timer for tracking lost calibration frames (blinking)
  const MAX_FACE_LOSS_FRAMES = 15;
  /** Số frame mất detect liên tiếp trước khi UI báo “không thấy mặt” — phase 2/test mặt nhỏ hay nhấp nháy, cần lớn hơn phase 1 */
  const FACE_LOSS_UI_FRAMES_P1 = 12;
  const FACE_LOSS_UI_FRAMES_P2 = 84;
  const FACE_LOSS_UI_TEST = 72;
  /** Phase 2: lùi nhanh / mất track tạm — đủ dài để không xoá thanh khi bước hoặc đưa máy ra xa */
  const MAX_FACE_LOSS_FRAMES_PHASE2 = 132;
  /** Phase 2: chỉ reset thanh khi liên tục ngoài vùng (kể cả slack) */
  const PHASE2_OUT_OF_RANGE_FRAMES = 28;
  const distanceEmaRef = useRef<number | null>(null);
  const phase2OutOfRangeFramesRef = useRef(0);

  const isDetectingRef = useRef<boolean>(false);
  const detectTimeoutRef = useRef<any>(null);
  const detectFrameRef = useRef<number | null>(null);
  const audioQueueRef = useRef<string[]>([]);
  const audioPlayingRef = useRef(false);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Lưu trữ các callback/state vào refs để tránh tạo lại detect loop liên tục khi component cha re-render
  const callbacksRef = useRef({ onDistanceUpdate, onResults, onGesture, onPhaseComplete, onCalibrationProgress });
  const statesRef = useRef({
    isCalibratingFocal,
    suppressCalibration,
    phase1Active: isCalibratingFocal && !suppressCalibration,
  });

  useEffect(() => {
    callbacksRef.current = { onDistanceUpdate, onResults, onGesture, onPhaseComplete, onCalibrationProgress };
    statesRef.current = {
      isCalibratingFocal,
      suppressCalibration,
      phase1Active: isCalibratingFocal && !suppressCalibration,
    };
  }, [onDistanceUpdate, onResults, onGesture, onPhaseComplete, onCalibrationProgress, isCalibratingFocal, suppressCalibration]);

  // Throttle states để hạn chế React re-render sập web
  const lastDistanceEmit = useRef<number>(0);
  const lastFaceCount = useRef<number>(0);

  const focalLengthSamples = useRef<number[]>([]);
  const ratioSamples = useRef<number[]>([]);
  const focalLengthAvg = useRef<number>(600);
  const irisFaceRatioAvg = useRef<number>(0.045);
  const isTransitioning = useRef(false);
  const phase1HoldMsRef = useRef<number>(0);
  const lastPhase1TsRef = useRef<number>(0);
  const adaptiveTargetSizeRef = useRef<number | null>(null);
  const adaptiveTargetRectRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const cameraLayerRef = useRef<HTMLDivElement>(null);

  // Gesture tracking buffers
  const noseTipYHistory = useRef<number[]>([]);
  const noseTipXHistory = useRef<number[]>([]);
  const foreheadYHistory = useRef<number[]>([]);
  const lastGestureTime = useRef<number>(0);
  const GESTURE_COOLDOWN_MS = 800;

  const stopGuidanceAudio = useCallback(() => {
    audioQueueRef.current = [];
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    audioPlayingRef.current = false;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStop = () => stopGuidanceAudio();
    window.addEventListener('aeye-stop-camera-guidance', onStop);
    return () => window.removeEventListener('aeye-stop-camera-guidance', onStop);
  }, [stopGuidanceAudio]);

  const prevCalibratingRef = useRef<boolean | null>(null);
  /** Chỉ khi vừa thoát phase 1 (true→false); tránh xóa hàng đợi phase 2 (move_back/move_closer) khi mount đã false. */
  useEffect(() => {
    const prev = prevCalibratingRef.current;
    if (prev === true && isCalibratingFocal === false) {
      stopGuidanceAudio();
    }
    prevCalibratingRef.current = isCalibratingFocal;
  }, [isCalibratingFocal, stopGuidanceAudio]);

  // Professional Audio Player
  const playAudio = useCallback((filename: string) => {
    if (!audioEnabled) return;
    const path = `/audio_new/${locale}/${filename}`;
    const lastQueued = audioQueueRef.current[audioQueueRef.current.length - 1];
    const currentSrc = currentAudioRef.current?.src || "";
    if (lastQueued === path || currentSrc.endsWith(path)) return;

    audioQueueRef.current.push(path);

    const playNext = () => {
      if (audioPlayingRef.current) return;
      const next = audioQueueRef.current.shift();
      if (!next) return;

      audioPlayingRef.current = true;
      const audio = new Audio(next);
      currentAudioRef.current = audio;
      audio.onended = () => {
        audioPlayingRef.current = false;
        currentAudioRef.current = null;
        playNext();
      };
      audio.onerror = () => {
        audioPlayingRef.current = false;
        currentAudioRef.current = null;
        playNext();
      };
      audio.play().catch(() => {
        audioPlayingRef.current = false;
        currentAudioRef.current = null;
        playNext();
      });
    };

    playNext();
  }, [audioEnabled, locale]);

  // Synthetic Beep Generator
  const playBeep = useCallback((freq: number, duration: number) => {
    if (!audioEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) { }
  }, [audioEnabled]);

  const MESSAGES = {
    vi: {
      moveBack: "Vui lòng lùi lại đến vùng đo chuẩn",
      moveForward: "Vui lòng tiến lại gần đến vùng đo chuẩn",
      holdStill: "Giữ nguyên vị trí trong giây lát để hệ thống chẩn đoán",
      glare: "Phát hiện lóa sáng, vui lòng điều chỉnh rèm hoặc ánh sáng phòng",
      targetLocked: "ĐÃ XÁC ĐỊNH MỤC TIÊU",
      calibrating: "ĐANG HIỆU CHUẨN KỸ THUẬT",
      tracking: "ĐANG THEO DÕI VỊ TRÍ",
      noTarget: "KHÔNG TÌM THẤY BỆNH NHÂN",
      activating: "ĐANG KÍCH HOẠT QUY TRÌNH...",
      hold3s: "Vui lòng giữ yên",
      alignFace: "Đưa mặt vào đúng khung mục tiêu",
      moveCloserPhase1: "Hiệu chuẩn: tiến ~50–80 cm (chưa phải đo xa)",
      moveBackPhase1: "Lùi ra xa thêm một chút",
      rangeInfo: `Khoảng cách đo chuẩn: ${(safeRange.min / 100).toFixed(1)}m - ${(safeRange.max / 100).toFixed(1)}m`,
      paceHint: 'Có thể lùi bước hoặc đưa máy ra xa tốc độ bình thường — giữ mặt trong khung, không cần cực chậm.',
      tiltHead: "Nghiêng đầu sang trái hoặc phải để kiểm tra loạn thị"
    },
    en: {
      moveBack: "Please move back into the standard test zone",
      moveForward: "Please move closer into the standard test zone",
      holdStill: "Hold your position for a moment for diagnostic processing",
      glare: "Glare detected, please adjust curtains or room lighting",
      targetLocked: "TARGET LOCKED",
      calibrating: "TECHNICAL CALIBRATION",
      tracking: "TRACKING POSITION",
      noTarget: "PATIENT NOT DETECTED",
      activating: "ACTIVATING PROTOCOL...",
      hold3s: "Please hold still",
      alignFace: "Center your face inside target frame",
      moveCloserPhase1: "Calibration: ~50–80 cm (not the far test yet)",
      moveBackPhase1: "Move slightly farther",
      rangeInfo: `Optimal Diagnostic Range: ${(safeRange.min / 100).toFixed(1)}m - ${(safeRange.max / 100).toFixed(1)}m`,
      paceHint: 'Step back or move the device away at a normal pace — keep your face in the frame.',
      tiltHead: "Tilt your head left or right to test for astigmatism"
    },
    km: {
      moveBack: "សូមថយទៅតំបន់វាស់ស្តង់ដារ",
      moveForward: "សូមចូលមកកៀកទៅតំបន់វាស់ស្តង់ដារ",
      holdStill: "សូមមេត្តារក្សាទីតាំងដដែលដើម្បីឱ្យប្រព័ន្ធវិភាគ",
      glare: "ពន្លឺជុំវិញខ្លាំងពេក សូមមេត្តារៀបចំពន្លឺបន្ទប់ឡើងវិញ",
      targetLocked: "បានកំណត់គោលដៅ",
      calibrating: "កំពុងកំណត់រង្វាស់បច្ចេកទេស",
      tracking: "កំពុងតាមដានទីតាំង",
      noTarget: "មិនបានរកឃើញអ្នកជំងឺ",
      activating: "កំពុងដំណើរការពិធីការ...",
      hold3s: "សូមនៅស្ងៀម",
      alignFace: "សូមដាក់មុខឱ្យចូលក្នុងស៊ុមគោលដៅ",
      moveCloserPhase1: "កំណត់រង្វាស់៖ ~៥០–៨០សម (មិនទាន់ជាតេស្តឆ្ងាយ)",
      moveBackPhase1: "សូមថយចេញបន្តិច",
      rangeInfo: `ចម្ងាយវាស់ស្តង់ដារ៖ ${(safeRange.min / 100).toFixed(1)}ម - ${(safeRange.max / 100).toFixed(1)}ម`,
      paceHint: 'ដើរថយ ឬរុញឧបករណ៍ឱ្យឆ្ងាយតាមល្បឿនធម្មតា — រក្សាមុខនៅក្នុងស៊ុម។',
      tiltHead: "សូមមេត្តាផ្អៀងក្បាលទៅឆ្វេង ឬស្តាំដើម្បីពិនិត្យភ្នែក"
    }
  };

  const t = MESSAGES[locale];
  const lastAudioTimeRef = useRef<number>(0);
  const AUDIO_COOLDOWN = 5000; // 5s cooldown between phase-2 distance prompts
  const lastPhase1HintRef = useRef<string>('');
  /** Khoảng cách tối thiểu giữa mọi file phase1 (align/move/hold) — tránh hint dao động quanh ngưỡng → phát chồng “tùm lum”. */
  const lastPhase1AudioAtRef = useRef<number>(0);
  const PHASE1_AUDIO_MIN_GAP_MS = 3200;

  /** Bước test/loạn thị: dùng lại hiệu chuẩn phase 1 từ session (instance trước đã unmount) — tránh đo lại phase 1 trong khung nhỏ + sai cự ly. */
  useLayoutEffect(() => {
    if (!suppressCalibration) return;
    try {
      const f = localStorage.getItem(LS_FOCAL_KEY);
      const r = localStorage.getItem(LS_RATIO_KEY);
      if (f && !Number.isNaN(parseFloat(f))) focalLengthAvg.current = parseFloat(f);
      if (r && !Number.isNaN(parseFloat(r))) irisFaceRatioAvg.current = parseFloat(r);
    } catch {
      /* ignore */
    }
    setIsCalibratingFocal(false);
  }, [suppressCalibration]);

  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        if (!sharedDetector) {
          if (!sharedDetectorPromise) {
            const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
            const detectorConfig = {
              runtime: 'tfjs',
              refineLandmarks: true,
              maxFaces: 1, // keep stable tracking for distance
            } as any;
            sharedDetectorPromise = faceLandmarksDetection.createDetector(model, detectorConfig);
          }
          sharedDetector = await sharedDetectorPromise;
        }
        detectorRef.current = sharedDetector;
        setIsModelLoading(false);
      } catch (error) {
        console.error('Error loading FaceMesh:', error);
      }
    };
    loadModel();
  }, []);

  useEffect(() => {
    // Voice guidance for stricter phase-1 alignment flow (không phát khi suppressCalibration — bước đo)
    if (!isActive) return;
    if (!isCalibratingFocal || suppressCalibration) return;
    if (!phase1Hint) return;

    const now = Date.now();
    if (now - lastPhase1AudioAtRef.current < PHASE1_AUDIO_MIN_GAP_MS) return;

    let filename = '';
    if (phase1Hint === t.alignFace) filename = 'phase1_align_face.mp3';
    else if (phase1Hint === t.moveCloserPhase1) filename = 'phase1_move_closer.mp3';
    else if (phase1Hint === t.moveBackPhase1) filename = 'phase1_move_back.mp3';
    else if (phase1Hint === t.hold3s) filename = 'phase1_hold_still.mp3';

    if (!filename) return;

    const hintChanged = phase1Hint !== lastPhase1HintRef.current;
    const since = now - lastPhase1AudioAtRef.current;
    if (!hintChanged && since < PHASE1_AUDIO_MIN_GAP_MS) return;
    if (hintChanged && since < 900) return;

    stopGuidanceAudio();
    playAudio(filename);
    lastPhase1HintRef.current = phase1Hint;
    lastPhase1AudioAtRef.current = now;
  }, [
    isActive,
    isCalibratingFocal,
    suppressCalibration,
    phase1Hint,
    playAudio,
    stopGuidanceAudio,
    t.alignFace,
    t.hold3s,
    t.moveBackPhase1,
    t.moveCloserPhase1,
  ]);

  /** Phase 2: nhắc lùi/tiến — không gọi playAudio trong render (tránh Strict Mode / re-render chồng). */
  useEffect(() => {
    if (!isActive || isModelLoading) return;
    if (!faceDetected) return;
    const phase1On = isCalibratingFocal && !suppressCalibration;
    if (phase1On) return;

    const now = Date.now();
    if (now - lastAudioTimeRef.current < AUDIO_COOLDOWN) return;

    if (distanceDisplay > 8 && distanceDisplay < p2ZoneLo) {
      playAudio('move_back.mp3');
      lastAudioTimeRef.current = now;
    } else if (distanceDisplay > p2ZoneHi) {
      playAudio('move_closer.mp3');
      lastAudioTimeRef.current = now;
    }
  }, [
    isActive,
    isModelLoading,
    faceDetected,
    isCalibratingFocal,
    suppressCalibration,
    distanceDisplay,
    p2ZoneLo,
    p2ZoneHi,
    playAudio,
  ]);

  useEffect(() => {
    if (!isActive) return;
    let stream: MediaStream | null = null;
    let videoEl: HTMLVideoElement | null = null;
    let onLoadedMetadata: (() => void) | null = null;
    const syncVideoDimsForTfjs = (v: HTMLVideoElement) => {
      if (!v.videoWidth || !v.videoHeight) return;
      // @tensorflow-models/face-landmarks-detection getImageSize(HTMLVideoElement) dùng
      // element.width / .height (IDL), KHÔNG dùng videoWidth/videoHeight → nếu để width={640}
      // trong khi stream 1280px, keypoint bị scale sai (mặt vs khung lệch ngang rõ).
      v.width = v.videoWidth;
      v.height = v.videoHeight;
    };
    const setupCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: 'user' },
          audio: false,
        });
        const v = videoRef.current;
        if (v) {
          videoEl = v;
          onLoadedMetadata = () => {
            syncVideoDimsForTfjs(v);
            v.play().catch(() => {});
          };
          v.addEventListener('loadedmetadata', onLoadedMetadata);
          v.srcObject = stream;
          syncVideoDimsForTfjs(v);
          v.play().catch(() => {});
        }
      } catch (e) { }
    };
    setupCamera();

    return () => {
      if (videoEl && onLoadedMetadata) {
        videoEl.removeEventListener('loadedmetadata', onLoadedMetadata);
      }
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [isActive]);

  const detectGesture = useCallback((kp: any[]): 'nod' | 'tilt-left' | 'tilt-right' | 'none' => {
    const now = Date.now();
    if (now - lastGestureTime.current < GESTURE_COOLDOWN_MS) return 'none';

    if (!kp || kp.length < 300) return 'none';

    // Tính góc nghiêng đầu bằng 2 mắt (xác định nghiêng vai)
    const dx = kp[263].x - kp[33].x;
    const dy = kp[263].y - kp[33].y;
    const eyeAngle = Math.atan2(dy, dx) * (180 / Math.PI);

    if (eyeAngle > 18) { lastGestureTime.current = now; return 'tilt-right'; }
    if (eyeAngle < -18) { lastGestureTime.current = now; return 'tilt-left'; }

    // Tính lắc đầu (Lắc sang hai bên để phủ định = NO)
    const noseX = kp[1].x;
    const faceLeftX = Math.min(kp[234].x, kp[454].x);
    const faceRightX = Math.max(kp[234].x, kp[454].x);
    const faceWidth = Math.max(1, faceRightX - faceLeftX);
    const noseRatio = (noseX - faceLeftX) / faceWidth; // 0..1

    if (noseRatio < 0.3) { lastGestureTime.current = now; return 'tilt-left'; }
    if (noseRatio > 0.7) { lastGestureTime.current = now; return 'tilt-right'; }

    // Gật đầu (Lên/xuống)
    const noseY = kp[1].y;
    const eyeCenterY = (kp[33].y + kp[263].y) / 2;
    const noseDist = noseY - eyeCenterY;
    // Khi gật xuống, mũi gần cằm hơn, khoảng cách mũi-mắt xa ra. Khi ngửa lên, mũi gần mắt.
    // Lấy 1 giá trị tương đối
    noseTipYHistory.current.push(noseDist);
    if (noseTipYHistory.current.length > 10) noseTipYHistory.current.shift();
    if (noseTipYHistory.current.length >= 10) {
      const maxD = Math.max(...noseTipYHistory.current);
      const minD = Math.min(...noseTipYHistory.current);
      if (maxD - minD > 15) { // Biên độ dịch chuyển mũi đủ lớn = gật đầu
        lastGestureTime.current = now;
        noseTipYHistory.current = [];
        return 'nod';
      }
    }

    return 'none';
  }, []);

  const detect = useCallback(async () => {
    if (!isActive || !isDetectingRef.current) return;

    // Nếu thư viện hoặc Camera chưa load xong dội ngay lại Loop sau 50ms (Đợi Camera lên sóng)
    if (!detectorRef.current || !videoRef.current || videoRef.current.readyState < 2) {
      detectTimeoutRef.current = setTimeout(() => {
        if (isActive && isDetectingRef.current) {
          detectFrameRef.current = requestAnimationFrame(detect);
        }
      }, 50) as any;
      return;
    }

    try {
      // flipHorizontal: true làm tensor bị lật nhưng canvas/video vẽ buffer gốc — chỉ mirror bằng CSS;
      // dùng false để tọa độ keypoint trùng pixel video/canvas (tránh lệch ngang mặt vs khung).
      let faces = await detectorRef.current.estimateFaces(videoRef.current, { flipHorizontal: false });

      // Chặn văng lỗi read-only / frozen array của TFJS
      if (faces && faces.length > 1) {
        // Chỉ mượn thủ công ra khuôn mặt to nhất, không động chạm API sort() array gốc
        let maxArea = 0;
        let bestFace = faces[0];
        for (let i = 0; i < faces.length; i++) {
          let ax = (faces[i].box?.width || 0) * (faces[i].box?.height || 0);
          if (ax > maxArea) {
            maxArea = ax;
            bestFace = faces[i];
          }
        }
        faces = [bestFace];
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      const videoEl = videoRef.current;
      const vw = videoEl?.videoWidth ?? 0;
      const vh = videoEl?.videoHeight ?? 0;
      if (canvas && ctx && vw > 0 && vh > 0) {
        const layer = cameraLayerRef.current;
        const cw = Math.max(2, layer?.clientWidth ?? canvas.clientWidth ?? 2);
        const ch = Math.max(2, layer?.clientHeight ?? canvas.clientHeight ?? 2);
        const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
        const bufW = Math.max(1, Math.round(cw * dpr));
        const bufH = Math.max(1, Math.round(ch * dpr));
        if (canvas.width !== bufW || canvas.height !== bufH) {
          canvas.width = bufW;
          canvas.height = bufH;
        }
        const fit = Math.min(cw / vw, ch / vh);
        const offX = (cw - vw * fit) / 2;
        const offY = (ch - vh * fit) / 2;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, bufW, bufH);
        ctx.setTransform(fit * dpr, 0, 0, fit * dpr, offX * dpr, offY * dpr);

        if (faces.length > 0) {
          setFaceDetected(true);
          faceLossTimerRef.current = 0; // Reset timer mất nết khi thấy lại được mặt
          const face = faces[0] as any;
          const kp = face.keypoints;

          // Glare Check (bitmap coords = video px × fit × dpr + letterbox offset; canvas không vẽ video nên chỉ mẫu alpha)
          if (kp.length > 468) {
            const leftEyeKps = kp.slice(468, 473);
            const ex = Math.floor(leftEyeKps[0].x * fit * dpr + offX * dpr);
            const ey = Math.floor(leftEyeKps[0].y * fit * dpr + offY * dpr);
            const iData = ctx.getImageData(
              Math.max(0, Math.min(bufW - 10, ex - 5)),
              Math.max(0, Math.min(bufH - 10, ey - 5)),
              10,
              10
            ).data;
            let intensity = 0;
            for (let i = 0; i < iData.length; i += 4) intensity += (iData[i] + iData[i + 1] + iData[i + 2]) / 3;
            const currentGlare = intensity / (iData.length / 4) > 220;
            if (currentGlare && !glareDetected) {
              playBeep(400, 0.5);
            }
            setGlareDetected(currentGlare);
          }

          // Use adaptive target frame size per user face shape/size.
          // This avoids forcing all users into one rigid square.
          const noseAnchor = kp[1];
          const eyeCenterX = (kp[33].x + kp[263].x) / 2;
          const eyeCenterY = (kp[33].y + kp[263].y) / 2;
          const faceCenterX = eyeCenterX || noseAnchor?.x || (vw / 2);
          const faceCenterY = ((eyeCenterY + (noseAnchor?.y || eyeCenterY)) / 2) || (vh / 2);

          // Lấy chiều ngang + dọc khuôn mặt để khung ôm trọn mặt hơn (không bị bé 1/8).
          const faceDx = kp[234].x - kp[454].x;
          const faceDy = kp[234].y - kp[454].y;
          const facePixelWidth = Math.sqrt(faceDx * faceDx + faceDy * faceDy);
          const facePixelHeight = Math.abs(kp[152].y - kp[10].y);

          // Chỉ dùng keypoints cho vị trí/kích thước khung: face.box với flipHorizontal có thể lệch so với kp;
          // object-contain (CSS) khớp 1:1 bitmap ↔ hiển thị — tránh lệch do object-cover crop.
          const desiredW = Math.min(vw * 0.92, Math.max(vw * 0.36, facePixelWidth * 1.9));
          const desiredH = Math.min(vh * 0.92, Math.max(vh * 0.40, facePixelHeight * 1.55));
          const desiredX = faceCenterX - desiredW / 2;
          const desiredY = faceCenterY - desiredH * 0.44;

          const prevRect = adaptiveTargetRectRef.current || {
            x: desiredX, y: desiredY, w: desiredW, h: desiredH,
          };
          const smoothK = 0.2;
          const smoothedRect = {
            x: prevRect.x + (desiredX - prevRect.x) * smoothK,
            y: prevRect.y + (desiredY - prevRect.y) * smoothK,
            w: prevRect.w + (desiredW - prevRect.w) * smoothK,
            h: prevRect.h + (desiredH - prevRect.h) * smoothK,
          };
          adaptiveTargetRectRef.current = smoothedRect;

          const targetW = smoothedRect.w;
          const targetH = smoothedRect.h;
          const targetX = Math.max(8, Math.min(vw - targetW - 8, smoothedRect.x));
          const targetY = Math.max(8, Math.min(vh - targetH - 8, smoothedRect.y));
          adaptiveTargetSizeRef.current = Math.max(targetW, targetH);
          const c = Math.max(20, targetW * 0.16);
          const nowMs = Date.now();
          const pulse = 0.55 + 0.45 * Math.sin(nowMs / 240);
          const frameAlpha = 0.45 + 0.4 * pulse;
          const scanT = (nowMs / 1400) % 2;
          const scanProgress = scanT <= 1 ? scanT : (2 - scanT); // ping-pong 0 -> 1 -> 0
          const scanY = targetY + (targetH * scanProgress);

          // Subtle glow container around target frame
          ctx.save();
          ctx.strokeStyle = `rgba(59,130,246,${0.14 + pulse * 0.12})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.strokeRect(targetX + 4, targetY + 4, targetW - 8, targetH - 8);
          ctx.restore();

          ctx.strokeStyle = `rgba(59,130,246,${frameAlpha})`;
          ctx.lineWidth = 3 + pulse * 1.2;
          // top-left
          ctx.beginPath();
          ctx.moveTo(targetX, targetY + c);
          ctx.lineTo(targetX, targetY);
          ctx.lineTo(targetX + c, targetY);
          ctx.stroke();
          // top-right
          ctx.beginPath();
          ctx.moveTo(targetX + targetW - c, targetY);
          ctx.lineTo(targetX + targetW, targetY);
          ctx.lineTo(targetX + targetW, targetY + c);
          ctx.stroke();
          // bottom-left
          ctx.beginPath();
          ctx.moveTo(targetX, targetY + targetH - c);
          ctx.lineTo(targetX, targetY + targetH);
          ctx.lineTo(targetX + c, targetY + targetH);
          ctx.stroke();
          // bottom-right
          ctx.beginPath();
          ctx.moveTo(targetX + targetW - c, targetY + targetH);
          ctx.lineTo(targetX + targetW, targetY + targetH);
          ctx.lineTo(targetX + targetW, targetY + targetH - c);
          ctx.stroke();

          // Animated scanning beam (top <-> bottom)
          const beam = ctx.createLinearGradient(targetX, scanY - 10, targetX, scanY + 10);
          beam.addColorStop(0, 'rgba(56,189,248,0)');
          beam.addColorStop(0.5, `rgba(56,189,248,${0.28 + pulse * 0.26})`);
          beam.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = beam;
          ctx.fillRect(targetX + 6, scanY - 10, targetW - 12, 20);

          // Tiny scan glint on beam edge
          ctx.fillStyle = `rgba(147,197,253,${0.45 + pulse * 0.35})`;
          ctx.fillRect(targetX + 6, scanY - 1, targetW - 12, 2);

          let irisPixelSize = 0;
          if (kp.length > 468) {
            const irisDx = kp[468].x - kp[470].x;
            const irisDy = kp[468].y - kp[470].y;
            irisPixelSize = Math.sqrt(irisDx * irisDx + irisDy * irisDy);
          }

          // Distance: ưu tiên mống mắt khi có (phase 2 trước đây chỉ dùng face×ratio → sai mạnh ở 2.5–3.5m).
          const estimatedIrisPx =
            irisPixelSize > 0.55
              ? irisPixelSize
              : (facePixelWidth * irisFaceRatioAvg.current);
          const distanceCm = estimatedIrisPx > 0 ? (IRIS_SIZE_MM * (statesRef.current.phase1Active ? 600 : focalLengthAvg.current)) / (estimatedIrisPx * 10) : 0;

          let distanceForPhase2 = distanceCm;
          if (statesRef.current.phase1Active) {
            distanceEmaRef.current = null;
            phase2OutOfRangeFramesRef.current = 0;
          } else if (distanceCm > 15) {
            const prev = distanceEmaRef.current;
            if (prev === null || Math.abs(distanceCm - prev) > 130) {
              distanceEmaRef.current = distanceCm;
            } else {
              distanceEmaRef.current = prev * 0.62 + distanceCm * 0.38;
            }
            distanceForPhase2 = distanceEmaRef.current;
          }
          const nose = kp[1];
          const forehead = kp[10];
          const chin = kp[152];
          const faceCenterYForCheck = (forehead && chin) ? ((forehead.y + chin.y) / 2) : (nose?.y ?? 0);
          const framePadX = targetW * 0.12;
          const framePadY = targetH * 0.12;
          const inTargetFrameByNose =
            !!nose &&
            nose.x >= targetX - framePadX &&
            nose.x <= targetX + targetW + framePadX &&
            nose.y >= targetY - framePadY &&
            nose.y <= targetY + targetH + framePadY;
          const inTargetFrameByCenter =
            faceCenterX >= targetX - framePadX &&
            faceCenterX <= targetX + targetW + framePadX &&
            faceCenterYForCheck >= targetY - framePadY &&
            faceCenterYForCheck <= targetY + targetH + framePadY;
          const inTargetFrameByEyes =
            eyeCenterX >= targetX - framePadX &&
            eyeCenterX <= targetX + targetW + framePadX &&
            eyeCenterY >= targetY - framePadY &&
            eyeCenterY <= targetY + targetH + framePadY;

          // Face-overlap check (more robust for direct frontal faces).
          const faceMinX = Math.min(kp[234].x, kp[454].x) - facePixelWidth * 0.25;
          const faceMaxX = Math.max(kp[234].x, kp[454].x) + facePixelWidth * 0.25;
          const faceMinY = Math.min(kp[10].y, kp[152].y) - Math.max(10, facePixelHeight * 0.08);
          const faceMaxY = Math.max(kp[10].y, kp[152].y) + Math.max(10, facePixelHeight * 0.06);
          const ix1 = Math.max(faceMinX, targetX);
          const iy1 = Math.max(faceMinY, targetY);
          const ix2 = Math.min(faceMaxX, targetX + targetW);
          const iy2 = Math.min(faceMaxY, targetY + targetH);
          const interArea = Math.max(0, ix2 - ix1) * Math.max(0, iy2 - iy1);
          const faceArea = Math.max(1, (faceMaxX - faceMinX) * (faceMaxY - faceMinY));
          const overlapRatio = interArea / faceArea;

          // Robust acceptance: require eye-line in frame + either nose/center/overlap confirmation.
          const inTargetFrame =
            inTargetFrameByEyes &&
            (inTargetFrameByNose || inTargetFrameByCenter || overlapRatio >= 0.42);
          // Real webcams on laptops can estimate slightly lower than expected during phase-1.
          // Keep range permissive enough to avoid "stuck calibrating" while still preventing bad locks.
          const inPhase1Distance = distanceCm >= 35 && distanceCm <= 130;
          const phase1Ready = inTargetFrame && inPhase1Distance;
          setPhase1Aligned(statesRef.current.phase1Active ? phase1Ready : false);
          if (statesRef.current.phase1Active) {
            if (!inTargetFrame) setPhase1Hint(t.alignFace);
            else if (distanceCm > 0 && distanceCm < 35) setPhase1Hint(t.moveBackPhase1);
            else if (distanceCm > 130) setPhase1Hint(t.moveCloserPhase1);
            else setPhase1Hint(t.hold3s);
          } else {
            setPhase1Hint('');
          }

          if (statesRef.current.phase1Active && (irisPixelSize > 0 || facePixelWidth > 0)) {
            // Fallback: when iris points are temporarily missing, estimate from face width
            const effectiveIrisPx = irisPixelSize > 0 ? irisPixelSize : (facePixelWidth * irisFaceRatioAvg.current);
            const currentDist = (450 * effectiveIrisPx) / IRIS_SIZE_MM;
            const moveDist = focalLengthSamples.current.length > 0 ? Math.abs(currentDist - focalLengthSamples.current[focalLengthSamples.current.length - 1]) : 0;
            const now = performance.now();
            const prevTs = lastPhase1TsRef.current || now;
            const dt = Math.min(120, Math.max(0, now - prevTs));
            lastPhase1TsRef.current = now;
            if (effectiveIrisPx > 0.9 && phase1Ready) { // Must be in target frame + valid distance.
              focalLossTimerRef.current = 0; // Reset lỗi mất mẫu
              phase1HoldMsRef.current = Math.min(3200, phase1HoldMsRef.current + dt);
              focalLengthSamples.current.push(currentDist);
              if (facePixelWidth > 0) ratioSamples.current.push(effectiveIrisPx / facePixelWidth);
              const progress = Math.min(100, (phase1HoldMsRef.current / 2200) * 100);
              setStabilityProgress(progress);
              callbacksRef.current.onCalibrationProgress?.(progress, 1);
              ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(kp[1].x, kp[1].y - 20, 30, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * (progress / 100))); ctx.stroke();
              if (phase1HoldMsRef.current >= 2200 && !isTransitioning.current) {
                isTransitioning.current = true;
                if (focalLengthSamples.current.length > 0) {
                  focalLengthAvg.current = focalLengthSamples.current.reduce((a, b) => a + b, 0) / focalLengthSamples.current.length;
                }
                if (ratioSamples.current.length > 0) {
                  irisFaceRatioAvg.current = ratioSamples.current.reduce((a, b) => a + b, 0) / ratioSamples.current.length;
                }
                try {
                  localStorage.setItem(LS_FOCAL_KEY, String(focalLengthAvg.current));
                  localStorage.setItem(LS_RATIO_KEY, String(irisFaceRatioAvg.current));
                } catch {
                  /* ignore */
                }
                playBeep(880, 0.2);
                setIsCalibratingFocal(false);
                if (onPhaseComplete) onPhaseComplete(1);
                stabilityCounterRef.current = 0;
                phase1HoldMsRef.current = 0;
                setStabilityProgress(0);
                callbacksRef.current.onCalibrationProgress?.(0, 1);
                focalLossTimerRef.current = 0;
                // Reset transitioning after delay to allow P2 to start
                setTimeout(() => { isTransitioning.current = false; }, 1000);
              }
            } else {
              // Don't hard reset quickly; decay progress to avoid 15-20s lock time.
              focalLossTimerRef.current++;
              if (focalLossTimerRef.current > 12) {
                phase1HoldMsRef.current = Math.max(0, phase1HoldMsRef.current - dt * 0.35);
                const progress = Math.min(100, (phase1HoldMsRef.current / 2200) * 100);
                setStabilityProgress(progress);
                callbacksRef.current.onCalibrationProgress?.(progress, 1);
                focalLengthSamples.current = focalLengthSamples.current.slice(-Math.max(8, STABILITY_THRESHOLD_P1 / 2));
                ratioSamples.current = ratioSamples.current.slice(-Math.max(8, STABILITY_THRESHOLD_P1 / 2));
              }
            }
          } else if (statesRef.current.phase1Active) {
            // If iris points are temporarily lost, decay instead of full reset.
            focalLossTimerRef.current++;
            if (focalLossTimerRef.current > 6) {
              phase1HoldMsRef.current = Math.max(0, phase1HoldMsRef.current - 110);
              const progress = Math.min(100, (phase1HoldMsRef.current / 2200) * 100);
              setStabilityProgress(progress);
              callbacksRef.current.onCalibrationProgress?.(progress, 1);
              focalLengthSamples.current = focalLengthSamples.current.slice(-Math.max(8, STABILITY_THRESHOLD_P1 / 2));
              ratioSamples.current = ratioSamples.current.slice(-Math.max(8, STABILITY_THRESHOLD_P1 / 2));
            }
          }
          if (!statesRef.current.phase1Active && !isTransitioning.current && distanceForPhase2 >= p2ZoneLo && distanceForPhase2 <= p2ZoneHi) {
            phase2OutOfRangeFramesRef.current = 0;
            stabilityCounterRef.current++;
            faceLossTimerRef.current = 0;
            const progress = Math.min(100, (stabilityCounterRef.current / STABILITY_THRESHOLD_P2) * 100);
            setStabilityProgress(progress);
            callbacksRef.current.onCalibrationProgress?.(progress, 2);

            // Vẽ vòng cung tiến trình to đùng trực quan lên Canvas khi người dùng đứng đúng cự ly
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(kp[1].x, kp[1].y + 60, 50, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * (progress / 100))); ctx.stroke();

            if (stabilityCounterRef.current >= STABILITY_THRESHOLD_P2) {
              isTransitioning.current = true;
              playBeep(1320, 0.3);
              if (onPhaseComplete) onPhaseComplete(2);
              stabilityCounterRef.current = 0;
              phase2OutOfRangeFramesRef.current = 0;
              setStabilityProgress(0);
              callbacksRef.current.onCalibrationProgress?.(0, 2);
            }
          } else if (!statesRef.current.phase1Active && !isTransitioning.current) {
            phase2OutOfRangeFramesRef.current++;
            if (phase2OutOfRangeFramesRef.current > PHASE2_OUT_OF_RANGE_FRAMES && stabilityCounterRef.current > 0) {
              stabilityCounterRef.current = 0;
              setStabilityProgress(0);
              callbacksRef.current.onCalibrationProgress?.(0, 2);
            }
          }

          // EAR
          let avgEAR = 0.3;
          if (kp.length > 386) {
            const lw = Math.hypot(kp[33].x - kp[133].x, kp[33].y - kp[133].y);
            const lh = Math.hypot(kp[159].x - kp[145].x, kp[159].y - kp[145].y);
            const leftEAR = lw > 0 ? lh / lw : 0.3;
            const rw = Math.hypot(kp[362].x - kp[263].x, kp[362].y - kp[263].y);
            const rh = Math.hypot(kp[386].x - kp[374].x, kp[386].y - kp[374].y);
            const rightEAR = rw > 0 ? rh / rw : 0.3;
            avgEAR = (leftEAR + rightEAR) / 2;
          }

          const gesture = detectGesture(kp);
          if (gesture !== 'none') callbacksRef.current.onGesture?.(gesture);

          // Tối ưu hóa React State: Chỉ update UI khi thông số thay đổi rõ ràng
          const distForDisplay = statesRef.current.phase1Active ? distanceCm : distanceForPhase2;
          const roundedDist = Math.round(distForDisplay * 10) / 10;
          if (Math.abs(roundedDist - lastDistanceEmit.current) > 0.5) {
            setDistanceDisplay(roundedDist);
            callbacksRef.current.onDistanceUpdate(roundedDist);
            lastDistanceEmit.current = roundedDist;
          }

          // Debounce Text/State Updates
          if (Date.now() % 5 === 0) setEarDisplay(avgEAR.toFixed(3));
          if (gesture !== 'none') setGestureDisplay(gesture);

          callbacksRef.current.onResults?.({ detected: true, irisSize: irisPixelSize, keypointsCount: kp.length, isSquinting: avgEAR < EAR_SQUINT_THRESHOLD, avgEAR, gesture, timestamp: Date.now() });
        } else {
          // Thiếu sáng / Rớt khung hình
          faceLossTimerRef.current++;
          setPhase1Aligned(false);
          setPhase1Hint('');
          const cal = statesRef.current.phase1Active;
          const sup = statesRef.current.suppressCalibration;
          const faceLossUiFrames = cal
            ? FACE_LOSS_UI_FRAMES_P1
            : sup
              ? FACE_LOSS_UI_TEST
              : (stabilityCounterRef.current > 0 ? Math.max(FACE_LOSS_UI_FRAMES_P2, 120) : FACE_LOSS_UI_FRAMES_P2);
          if (faceLossTimerRef.current > faceLossUiFrames && faceDetected) {
            setFaceDetected(false);
          }
          if (!statesRef.current.phase1Active && stabilityCounterRef.current > 0) {
            if (faceLossTimerRef.current > MAX_FACE_LOSS_FRAMES_PHASE2) {
              stabilityCounterRef.current = 0;
              setStabilityProgress(0);
              callbacksRef.current.onCalibrationProgress?.(0, 2);
            }
          }
        }
      }
    } catch (err) { console.error(err); }
    // Capping at ~15 FPS to avoid lagging the UI thread
    if (isActive && isDetectingRef.current) {
      detectTimeoutRef.current = setTimeout(() => {
        if (isActive && isDetectingRef.current) {
          detectFrameRef.current = requestAnimationFrame(detect);
        }
      }, 60) as any;
    }
  }, [isActive, detectGesture, playBeep]);

  useEffect(() => {
    if (isActive && !isModelLoading) {
      if (!isDetectingRef.current) {
        isDetectingRef.current = true;
        detect();
      }
    }
    return () => {
      isDetectingRef.current = false;
      if (detectTimeoutRef.current) clearTimeout(detectTimeoutRef.current);
      if (detectFrameRef.current) cancelAnimationFrame(detectFrameRef.current);
    };
  }, [isActive, isModelLoading, detect]);

  useEffect(() => {
    return () => {
      audioQueueRef.current = [];
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      audioPlayingRef.current = false;
    };
  }, []);

  const isPhase1Active = isCalibratingFocal && !suppressCalibration;
  const showPhase2TooClose =
    faceDetected && !isPhase1Active && distanceDisplay > 8 && distanceDisplay < p2ZoneLo;
  const showPhase2TooFar = faceDetected && !isPhase1Active && distanceDisplay > p2ZoneHi;

  const statusPillClass = faceDetected
    ? isPhase1Active
      ? phase1Aligned
        ? "border-emerald-200 bg-emerald-50/95"
        : "border-amber-300 bg-amber-50/95"
      : distanceDisplay >= p2ZoneLo && distanceDisplay <= p2ZoneHi
        ? "border-amber-300 bg-amber-50/95"
        : "border-slate-200 bg-slate-50/95"
    : "border-red-200 bg-red-50/95";

  const statusDotClass = faceDetected
    ? isPhase1Active
      ? phase1Aligned
        ? "bg-emerald-500"
        : "bg-amber-500"
      : distanceDisplay >= p2ZoneLo && distanceDisplay <= p2ZoneHi
        ? "bg-amber-500"
        : "bg-slate-500"
    : "bg-red-500";

  const statusTextClass = faceDetected
    ? isPhase1Active
      ? phase1Aligned
        ? "text-slate-900"
        : "text-amber-900"
      : distanceDisplay >= p2ZoneLo && distanceDisplay <= p2ZoneHi
        ? "text-amber-900"
        : "text-slate-700"
    : "text-red-800";

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Khung chỉ chứa luồng video + canvas (không đè chữ hướng dẫn) */}
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-xl shadow-slate-200/50">
        {isModelLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 text-slate-900 backdrop-blur-md">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">
              {locale === "vi"
                ? "Đang Khởi Tạo Trí Tuệ Nhân Tạo..."
                : locale === "en"
                  ? "Initializing Vision Intelligence..."
                  : "កំពុងចាប់ផ្ដើមបញ្ញាសិប្បនិម្មិត..."}
            </p>
          </div>
        )}
        <div ref={cameraLayerRef} className="absolute inset-0 scale-x-[-1] bg-slate-950">
          <video
            ref={videoRef}
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-contain object-center"
          />
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />
        </div>
      </div>

      {/* Trạng thái + khoảng cách + hướng dẫn phase 2 — tách khỏi khung video */}
      <div
        className="pointer-events-none space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div
            className={`flex min-w-0 max-w-[min(100%,32rem)] flex-1 items-center gap-2 rounded-2xl border px-4 py-2.5 shadow-sm ${statusPillClass}`}
          >
            <div className={`h-2.5 w-2.5 shrink-0 animate-ping rounded-full ${statusDotClass}`} />
            <span
              className={`text-[11px] font-black uppercase leading-snug tracking-widest ${statusTextClass}`}
            >
              {faceDetected
                ? isPhase1Active
                  ? phase1Aligned
                    ? t.targetLocked
                    : phase1Hint || t.tracking
                  : distanceDisplay >= p2ZoneLo && distanceDisplay <= p2ZoneHi
                    ? t.activating
                    : t.tracking
                : t.noTarget}
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <div className="rounded-xl bg-slate-900 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-md">
              DIST: <span className="text-blue-300">{distanceDisplay} cm</span>
            </div>
            {glareDetected && (
              <div className="flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-md">
                <AlertTriangle className="h-3 w-3 shrink-0" /> {t.glare}
              </div>
            )}
          </div>
        </div>

        {showPhase2TooClose && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/95 p-4">
            <p className="font-sans text-base font-black uppercase leading-snug tracking-tight text-blue-900 sm:text-lg">
              {t.moveBack}
            </p>
            <p className="mt-2 text-xs font-black uppercase tracking-wider text-blue-800 sm:text-sm">
              {t.rangeInfo}
            </p>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-600">{t.paceHint}</p>
          </div>
        )}
        {showPhase2TooFar && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/95 p-4">
            <p className="font-sans text-base font-black uppercase leading-snug tracking-tight text-amber-950 sm:text-lg">
              {t.moveForward}
            </p>
            <p className="mt-2 text-xs font-black uppercase tracking-wider text-amber-900 sm:text-sm">
              {t.rangeInfo}
            </p>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-600">{t.paceHint}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiagnosticEngine;
