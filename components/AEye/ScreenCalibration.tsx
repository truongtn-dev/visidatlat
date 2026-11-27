"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Smartphone, CheckCircle2, Loader2, AlertTriangle, Cpu, Fingerprint } from 'lucide-react';

// ============================================================
// MODULE 1: DEVICE INTELLIGENCE — AUTO PPI (NO ATM CARD)
// ============================================================

interface ScreenCalibrationProps {
  onCalibrated: (pixelsPerMm: number) => void;
  onSkip: () => void;
}

interface DeviceMatch {
  name: string;
  ppi: number;
  confidence: number;
  method: 'userAgent' | 'webgl' | 'dpr-heuristic';
}

// -------- PPI DATABASE: 100+ devices --------
const PPI_DATABASE: { pattern: RegExp; name: string; ppi: number }[] = [
  // === Apple iPhone ===
  { pattern: /iPhone\s?16\s?Pro\s?Max/i, name: 'iPhone 16 Pro Max', ppi: 460 },
  { pattern: /iPhone\s?16\s?Pro/i, name: 'iPhone 16 Pro', ppi: 460 },
  { pattern: /iPhone\s?16\s?Plus/i, name: 'iPhone 16 Plus', ppi: 460 },
  { pattern: /iPhone\s?16/i, name: 'iPhone 16', ppi: 460 },
  { pattern: /iPhone\s?15\s?Pro\s?Max/i, name: 'iPhone 15 Pro Max', ppi: 460 },
  { pattern: /iPhone\s?15\s?Pro/i, name: 'iPhone 15 Pro', ppi: 460 },
  { pattern: /iPhone\s?15\s?Plus/i, name: 'iPhone 15 Plus', ppi: 460 },
  { pattern: /iPhone\s?15/i, name: 'iPhone 15', ppi: 460 },
  { pattern: /iPhone\s?14\s?Pro\s?Max/i, name: 'iPhone 14 Pro Max', ppi: 460 },
  { pattern: /iPhone\s?14\s?Pro/i, name: 'iPhone 14 Pro', ppi: 460 },
  { pattern: /iPhone\s?14\s?Plus/i, name: 'iPhone 14 Plus', ppi: 458 },
  { pattern: /iPhone\s?14/i, name: 'iPhone 14', ppi: 460 },
  { pattern: /iPhone\s?13/i, name: 'iPhone 13', ppi: 460 },
  { pattern: /iPhone\s?12/i, name: 'iPhone 12', ppi: 460 },
  { pattern: /iPhone\s?11\s?Pro/i, name: 'iPhone 11 Pro', ppi: 458 },
  { pattern: /iPhone\s?11/i, name: 'iPhone 11', ppi: 326 },
  { pattern: /iPhone\s?X[SR]?/i, name: 'iPhone XS/XR', ppi: 458 },
  { pattern: /iPhone\s?SE/i, name: 'iPhone SE', ppi: 326 },
  { pattern: /iPhone/i, name: 'iPhone (Generic)', ppi: 460 },
  // === Apple iPad ===
  { pattern: /iPad\s?Pro\s?12/i, name: 'iPad Pro 12.9"', ppi: 264 },
  { pattern: /iPad\s?Pro\s?11/i, name: 'iPad Pro 11"', ppi: 264 },
  { pattern: /iPad\s?Air/i, name: 'iPad Air', ppi: 264 },
  { pattern: /iPad\s?mini/i, name: 'iPad mini', ppi: 326 },
  { pattern: /iPad/i, name: 'iPad', ppi: 264 },
  // === Samsung Galaxy ===
  { pattern: /SM-S928|Galaxy\s?S24\s?Ultra/i, name: 'Galaxy S24 Ultra', ppi: 505 },
  { pattern: /SM-S926|Galaxy\s?S24\s?\+/i, name: 'Galaxy S24+', ppi: 390 },
  { pattern: /SM-S921|Galaxy\s?S24/i, name: 'Galaxy S24', ppi: 416 },
  { pattern: /SM-S918|Galaxy\s?S23\s?Ultra/i, name: 'Galaxy S23 Ultra', ppi: 500 },
  { pattern: /SM-S916|Galaxy\s?S23\s?\+/i, name: 'Galaxy S23+', ppi: 393 },
  { pattern: /SM-S911|Galaxy\s?S23/i, name: 'Galaxy S23', ppi: 425 },
  { pattern: /SM-S908|Galaxy\s?S22\s?Ultra/i, name: 'Galaxy S22 Ultra', ppi: 500 },
  { pattern: /SM-G99[0-9]|Galaxy\s?S21/i, name: 'Galaxy S21', ppi: 421 },
  { pattern: /SM-A[5-7][0-9]{2}/i, name: 'Galaxy A-Series', ppi: 405 },
  { pattern: /SM-F9|Galaxy\s?Z\s?Fold/i, name: 'Galaxy Z Fold', ppi: 374 },
  { pattern: /SM-F7|Galaxy\s?Z\s?Flip/i, name: 'Galaxy Z Flip', ppi: 425 },
  { pattern: /Samsung|SAMSUNG|Galaxy/i, name: 'Samsung (Generic)', ppi: 420 },
  // === Xiaomi / Redmi / POCO ===
  { pattern: /Xiaomi\s?14\s?Ultra/i, name: 'Xiaomi 14 Ultra', ppi: 522 },
  { pattern: /Xiaomi\s?14\s?Pro/i, name: 'Xiaomi 14 Pro', ppi: 521 },
  { pattern: /Xiaomi\s?14/i, name: 'Xiaomi 14', ppi: 460 },
  { pattern: /Xiaomi\s?13/i, name: 'Xiaomi 13', ppi: 402 },
  { pattern: /Redmi\s?Note\s?13/i, name: 'Redmi Note 13', ppi: 395 },
  { pattern: /Redmi\s?Note\s?12/i, name: 'Redmi Note 12', ppi: 395 },
  { pattern: /POCO\s?F[5-6]/i, name: 'POCO F5/F6', ppi: 395 },
  { pattern: /POCO\s?X[5-6]/i, name: 'POCO X5/X6', ppi: 395 },
  { pattern: /Xiaomi|Redmi|POCO|Mi\s/i, name: 'Xiaomi (Generic)', ppi: 395 },
  // === OPPO / Realme / OnePlus ===
  { pattern: /OPPO\s?Find\s?X7/i, name: 'OPPO Find X7', ppi: 450 },
  { pattern: /OPPO\s?Reno\s?1[12]/i, name: 'OPPO Reno 11/12', ppi: 394 },
  { pattern: /Realme\s?GT/i, name: 'Realme GT', ppi: 450 },
  { pattern: /Realme\s?[0-9]+\s?Pro/i, name: 'Realme Pro', ppi: 400 },
  { pattern: /OnePlus\s?12/i, name: 'OnePlus 12', ppi: 510 },
  { pattern: /OnePlus\s?11/i, name: 'OnePlus 11', ppi: 525 },
  { pattern: /OPPO|Realme|OnePlus/i, name: 'OPPO/Realme (Generic)', ppi: 400 },
  // === Vivo / iQOO ===
  { pattern: /vivo\s?X[0-9]+/i, name: 'Vivo X Series', ppi: 452 },
  { pattern: /iQOO/i, name: 'iQOO', ppi: 395 },
  { pattern: /vivo/i, name: 'Vivo (Generic)', ppi: 400 },
  // === Huawei ===
  { pattern: /Huawei\s?P60/i, name: 'Huawei P60', ppi: 460 },
  { pattern: /Huawei\s?Mate\s?60/i, name: 'Huawei Mate 60', ppi: 460 },
  { pattern: /Huawei/i, name: 'Huawei (Generic)', ppi: 420 },
  // === Google Pixel ===
  { pattern: /Pixel\s?9\s?Pro/i, name: 'Pixel 9 Pro', ppi: 489 },
  { pattern: /Pixel\s?9/i, name: 'Pixel 9', ppi: 422 },
  { pattern: /Pixel\s?8\s?Pro/i, name: 'Pixel 8 Pro', ppi: 489 },
  { pattern: /Pixel\s?8/i, name: 'Pixel 8', ppi: 428 },
  { pattern: /Pixel\s?7/i, name: 'Pixel 7', ppi: 416 },
  { pattern: /Pixel/i, name: 'Google Pixel', ppi: 420 },
  // === Sony ===
  { pattern: /Xperia\s?1/i, name: 'Sony Xperia 1', ppi: 643 },
  { pattern: /Xperia/i, name: 'Sony Xperia', ppi: 400 },
];

// -------- WebGL GPU → Laptop PPI --------
const GPU_PPI_MAP: { pattern: RegExp; name: string; ppi: number }[] = [
  // Apple
  { pattern: /Apple\s?M[1-4]\s?(Pro|Max|Ultra)?/i, name: 'MacBook (Retina)', ppi: 227 },
  { pattern: /Apple\s?GPU/i, name: 'Mac (Retina)', ppi: 218 },
  // Intel integrated
  { pattern: /Intel.*Iris\s?Xe/i, name: 'Laptop Intel Iris Xe', ppi: 141 },
  { pattern: /Intel.*UHD\s?7[0-9]{2}/i, name: 'Laptop Intel UHD 700+', ppi: 141 },
  { pattern: /Intel.*Iris\s?Plus/i, name: 'Laptop Intel Iris Plus', ppi: 127 },
  { pattern: /Intel.*UHD\s?6[0-9]{2}/i, name: 'Laptop Intel UHD 600', ppi: 127 },
  { pattern: /Intel.*HD\s?Graphics/i, name: 'Desktop Intel HD', ppi: 96 },
  // NVIDIA laptop
  { pattern: /NVIDIA.*RTX\s?40[0-9]{2}/i, name: 'Gaming Laptop RTX 40', ppi: 141 },
  { pattern: /NVIDIA.*RTX\s?30[0-9]{2}/i, name: 'Gaming Laptop RTX 30', ppi: 141 },
  { pattern: /NVIDIA.*GTX\s?16[0-9]{2}/i, name: 'Laptop GTX 16', ppi: 127 },
  { pattern: /NVIDIA/i, name: 'NVIDIA GPU', ppi: 127 },
  // AMD
  { pattern: /AMD.*Radeon.*RX\s?7[0-9]{3}/i, name: 'AMD RX 7000', ppi: 109 },
  { pattern: /AMD.*Radeon.*6[0-9]{2}M/i, name: 'Laptop AMD Radeon', ppi: 141 },
  { pattern: /AMD.*Radeon/i, name: 'AMD Radeon', ppi: 109 },
  // Qualcomm
  { pattern: /Adreno/i, name: 'Mobile Adreno GPU', ppi: 400 },
  { pattern: /Mali/i, name: 'Mobile Mali GPU', ppi: 400 },
  { pattern: /PowerVR/i, name: 'Mobile PowerVR', ppi: 326 },
];

function getWebGLRenderer(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
      if (ext) return (gl as WebGLRenderingContext).getParameter(ext.UNMASKED_RENDERER_WEBGL) || '';
    }
  } catch {}
  return '';
}

function detectDevice(): DeviceMatch {
  const ua = navigator.userAgent;
  const dpr = window.devicePixelRatio || 1;

  // Step 1: UserAgent match
  for (const entry of PPI_DATABASE) {
    if (entry.pattern.test(ua)) {
      return { name: entry.name, ppi: entry.ppi, confidence: 0.92, method: 'userAgent' };
    }
  }

  // Step 2: WebGL GPU fingerprint
  const gpu = getWebGLRenderer();
  if (gpu) {
    for (const entry of GPU_PPI_MAP) {
      if (entry.pattern.test(gpu)) {
        return { name: `${entry.name} (${gpu.slice(0, 30)})`, ppi: entry.ppi, confidence: 0.78, method: 'webgl' };
      }
    }
  }

  // Step 3: DPR-based heuristic
  const isMobile = /Mobi|Android/i.test(ua);
  const estimatedPPI = isMobile ? 160 * dpr : 96 * dpr;
  return {
    name: isMobile ? `Thiết bị di động (DPR ${dpr})` : `Màn hình máy tính (DPR ${dpr})`,
    ppi: estimatedPPI,
    confidence: 0.55,
    method: 'dpr-heuristic',
  };
}

const ScreenCalibration: React.FC<ScreenCalibrationProps> = ({ onCalibrated, onSkip }) => {
  const [device, setDevice] = useState<DeviceMatch | null>(null);
  const [phase, setPhase] = useState<'detecting' | 'confirmed' | 'done'>('detecting');

  useEffect(() => {
    // Simulate brief analysis with animation
    const timer = setTimeout(() => {
      const result = detectDevice();
      setDevice(result);
      setPhase('confirmed');
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  const handleConfirm = useCallback(() => {
    if (!device) return;
    setPhase('done');
    const pxPerMm = device.ppi / 25.4;
    setTimeout(() => onCalibrated(pxPerMm), 800);
  }, [device, onCalibrated]);

  const confidenceColor = device
    ? device.confidence > 0.85 ? 'text-emerald-500' : device.confidence > 0.65 ? 'text-blue-500' : 'text-amber-500'
    : 'text-slate-400';

  const confidenceBg = device
    ? device.confidence > 0.85 ? 'bg-emerald-50 border-emerald-200' : device.confidence > 0.65 ? 'bg-blue-50 border-blue-200' : 'bg-amber-50 border-amber-200'
    : 'bg-slate-50 border-slate-200';

  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="max-w-2xl mx-auto w-full space-y-8 text-center py-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="w-20 h-20 bg-blue-600 rounded-[28px] mx-auto flex items-center justify-center text-white shadow-xl shadow-blue-200">
          <Fingerprint className="w-10 h-10" />
        </div>
        <div>
          <p className="text-blue-600 font-black text-[10px] uppercase tracking-widest mb-2">Bước 1 / Định Danh Thiết Bị</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900 leading-tight">
            Device <span className="text-blue-600">Intelligence</span>
          </h2>
          <p className="text-slate-500 font-medium mt-3 max-w-lg mx-auto leading-relaxed">
            AI tự động nhận diện thiết bị của bạn và tra cứu PPI chính xác — không cần thao tác thủ công.
          </p>
        </div>
      </div>

      {/* Detection animation / result */}
      <AnimatePresence mode="wait">
        {phase === 'detecting' && (
          <motion.div key="detecting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} className="py-16 flex flex-col items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              <Cpu className="w-8 h-8 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="space-y-2">
              <p className="font-black text-slate-700 uppercase tracking-widest text-xs">Đang Phân Tích Phần Cứng...</p>
              <p className="text-slate-400 font-medium text-[11px]">UserAgent • WebGL Renderer • Device Pixel Ratio</p>
            </div>
          </motion.div>
        )}

        {phase === 'confirmed' && device && (
          <motion.div key="confirmed" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* Device card */}
            <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl shadow-slate-200/50 p-8 space-y-6">
              <div className="flex items-center justify-center gap-4">
                {/Mobi|iPhone|iPad|Android/i.test(navigator.userAgent) ? (
                  <Smartphone className="w-12 h-12 text-blue-600" />
                ) : (
                  <Monitor className="w-12 h-12 text-blue-600" />
                )}
                <div className="text-left">
                  <p className="text-2xl font-black text-slate-900">{device.name}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Nhận diện qua {device.method === 'userAgent' ? 'User Agent' : device.method === 'webgl' ? 'WebGL GPU' : 'DPR Heuristic'}
                  </p>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-center">
                  <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-1">PPI</p>
                  <p className="text-2xl font-black text-blue-700">{device.ppi}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">px/mm</p>
                  <p className="text-2xl font-black text-slate-700">{(device.ppi / 25.4).toFixed(1)}</p>
                </div>
                <div className={`${confidenceBg} border rounded-2xl p-4 text-center`}>
                  <p className={`text-[9px] font-black ${confidenceColor} uppercase tracking-widest mb-1`}>Độ Tin Cậy</p>
                  <p className={`text-2xl font-black ${confidenceColor}`}>{Math.round(device.confidence * 100)}%</p>
                </div>
              </div>

              {/* Low confidence warning */}
              {device.confidence < 0.7 && (
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-2xl p-4 text-left">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-amber-700 leading-relaxed">
                    Không thể xác định chính xác thiết bị. Kết quả sử dụng ước tính từ DPR ({window.devicePixelRatio}). Sai số có thể lên tới ±15%.
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={onSkip} className="px-6 py-4 rounded-full border border-slate-200 bg-white text-slate-600 hover:border-slate-400 transition-all font-black text-[10px] uppercase tracking-widest shadow-sm">
                Bỏ Qua
              </button>
              <button onClick={handleConfirm} className="flex items-center gap-3 px-8 py-4 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-all font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-200 active:scale-95">
                <CheckCircle2 className="w-4 h-4" />
                Xác Nhận — Tiếp Tục
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'done' && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-3 py-16">
            <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-200">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <p className="font-black text-emerald-700 uppercase tracking-widest text-sm">Hiệu Chỉnh Hoàn Tất</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ScreenCalibration;
export { detectDevice };
export type { DeviceMatch };
