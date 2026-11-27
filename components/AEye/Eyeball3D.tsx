"use client";

import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

interface Eyeball3DProps {
  distance?: number;
  darkTheme?: boolean;
  isResultMode?: boolean;
  myopia?: number;      // negative diopters, e.g. -2.5
  astigmatism?: number; // e.g. -0.75
}

const Eyeball = ({
  distance,
  myopia = 0,
  astigmatism = 0,
}: {
  distance: number;
  myopia: number;
  astigmatism: number;
}) => {
  const group = useRef<THREE.Group>(null);
  const scleraRef = useRef<THREE.Mesh>(null);

  // Target deformation values
  const targetScaleZ = 1 + Math.abs(myopia) * 0.07;   // elongates for myopia
  const targetScaleX = 1 - Math.abs(astigmatism) * 0.04; // squash for astigmatism
  const targetScaleY = 1 - Math.abs(astigmatism) * 0.02;

  useFrame((state) => {
    if (group.current) {
      group.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.9) * 0.05;
    }
    // Smoothly animate sclera deformation
    if (scleraRef.current) {
      scleraRef.current.scale.z = THREE.MathUtils.lerp(scleraRef.current.scale.z, targetScaleZ, 0.02);
      scleraRef.current.scale.x = THREE.MathUtils.lerp(scleraRef.current.scale.x, targetScaleX, 0.02);
      scleraRef.current.scale.y = THREE.MathUtils.lerp(scleraRef.current.scale.y, targetScaleY, 0.02);
    }
  });

  const pupilScale =
    distance === 0 ? 1 :
    distance < 30  ? 0.6 :
    distance > 60  ? 1.4 :
    1 + (distance - 45) * 0.01;

  const isOptimal = distance >= 30 && distance <= 60;
  const irisColor     = isOptimal ? '#10b981' : '#3b82f6';
  const irisEmissive  = isOptimal ? '#059669' : '#1d4ed8';

  return (
    <group ref={group}>
      {/* Sclera — deforms based on myopia/astigmatism */}
      <mesh ref={scleraRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="white" roughness={0.08} metalness={0.05} />
      </mesh>

      {/* Iris + Pupil */}
      <group position={[0, 0, 0.95 * targetScaleZ]}>
        <mesh scale={[pupilScale, pupilScale, 1]}>
          <circleGeometry args={[0.4, 64]} />
          <meshStandardMaterial color={irisColor} emissive={irisEmissive} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.01]} scale={[pupilScale * 1.2, pupilScale * 1.2, 1]}>
          <circleGeometry args={[0.15, 64]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Transparent cornea */}
      <mesh>
        <sphereGeometry args={[1.02, 64, 64]} />
        <meshPhysicalMaterial transparent opacity={0.25} roughness={0} transmission={1} thickness={0.5} />
      </mesh>

      {/* Axial length indicator line for myopia (only in result mode) */}
      {Math.abs(myopia) > 0.5 && (
        <mesh position={[0, 0, -0.5 * (targetScaleZ - 1) * 2]}>
          <cylinderGeometry args={[0.01, 0.01, Math.abs(myopia) * 0.07 * 2, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
};

const Eyeball3D: React.FC<Eyeball3DProps> = ({
  distance = 0,
  darkTheme = false,
  isResultMode = false,
  myopia = 0,
  astigmatism = 0,
}) => {
  let statusText   = 'Đang Quét AI...';
  let statusColor  = 'text-amber-500';
  let statusBg     = darkTheme ? 'bg-amber-500/10' : 'bg-amber-50';
  let statusBorder = darkTheme ? 'border-amber-500/20' : 'border-amber-100';
  let hint         = 'Đưa mặt vào khung hình camera';

  if (isResultMode) {
    const myopiaStr = myopia !== 0 ? `${myopia.toFixed(2)}D` : '';
    const astigStr  = astigmatism !== 0 ? ` / Loạn ${Math.abs(astigmatism).toFixed(2)}D` : '';
    statusText   = 'Digital Twin Active';
    statusColor  = darkTheme ? 'text-emerald-400' : 'text-emerald-600';
    statusBg     = darkTheme ? 'bg-emerald-500/10' : 'bg-emerald-50';
    statusBorder = darkTheme ? 'border-emerald-500/20' : 'border-emerald-200';
    const hasRefractive =
      Math.abs(myopia) > 0.01 || Math.abs(astigmatism) > 0.01;
    hint = hasRefractive
      ? `Mô phỏng trục nhãn cầu ${myopiaStr || "SPH ~0"}${astigStr || ""}`
      : "Nhãn cầu bình thường (minh họa)";
  } else if (distance > 0) {
    // Stage 1 (Near): 40-60cm
    // Stage 2 (Far): 150-250cm
    const inNearRange = distance >= 35 && distance <= 65;
    const inFarRange  = distance >= 140 && distance <= 260;

    if (inNearRange || inFarRange) {
      statusText   = 'Vùng Chuẩn';
      statusColor  = darkTheme ? 'text-emerald-400' : 'text-emerald-500';
      statusBg     = darkTheme ? 'bg-emerald-500/10' : 'bg-emerald-50';
      statusBorder = darkTheme ? 'border-emerald-500/20' : 'border-emerald-100';
      hint         = inNearRange ? 'Giữ yên để AI khóa mống mắt.' : 'Vùng đo trắc nghiệm tối ưu.';
    } else if (distance < 35) {
      statusText   = 'Quá Gần';
      statusColor  = darkTheme ? 'text-red-400' : 'text-rose-500';
      statusBg     = darkTheme ? 'bg-red-500/10' : 'bg-rose-50';
      statusBorder = darkTheme ? 'border-red-500/20' : 'border-rose-100';
      hint         = 'Lùi ra sau một chút.';
    } else if (distance > 65 && distance < 140) {
      statusText   = 'Vùng Chuyển Tiếp';
      statusColor  = 'text-blue-500';
      statusBg     = 'bg-blue-50';
      statusBorder = 'border-blue-100';
      hint         = 'Hãy lùi tiếp đến khoảng 2 mét.';
    } else {
      statusText   = 'Quá Xa';
      statusColor  = 'text-amber-500';
      statusBg     = 'bg-amber-50';
      statusBorder = 'border-amber-100';
      hint         = 'Hãy tiến lại gần vùng 2 mét.';
    }
  }

  return (
    <div
      className={`w-full h-[300px] md:h-[400px] rounded-[48px] overflow-hidden ${
        darkTheme ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-slate-200/50'
      } border shadow-xl relative`}
    >
      <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] ${darkTheme ? 'from-blue-500/10 to-transparent' : 'from-blue-50/50 to-transparent'} pointer-events-none`} />

      <div className="absolute top-8 left-8 z-10">
        <h4 className={`${darkTheme ? 'text-blue-400' : 'text-blue-600'} font-black text-[10px] uppercase tracking-[0.2em]`}>
          {isResultMode ? 'Digital Twin Nhãn Khoa' : 'Quét Phân Tích Cấu Trúc'}
        </h4>
        <p className={`${darkTheme ? 'text-white' : 'text-slate-900'} font-black text-2xl uppercase tracking-tighter`}>
          {isResultMode ? 'Mô Hình Nhãn Cầu 3D' : 'Phân Tích Mống Mắt'}
        </p>
        {isResultMode && (Math.abs(myopia) > 0 || Math.abs(astigmatism) > 0) && (
          <p className={`${darkTheme ? 'text-slate-400' : 'text-slate-500'} font-bold text-xs mt-1`}>
            {myopia !== 0 && <span className="text-rose-500 mr-2">Cận {Math.abs(myopia).toFixed(2)}D</span>}
            {astigmatism !== 0 && <span className="text-amber-500">Loạn {Math.abs(astigmatism).toFixed(2)}D</span>}
          </p>
        )}
      </div>

      <Suspense fallback={null}>
        <Canvas gl={{ preserveDrawingBuffer: true }} camera={{ position: [0, 0, 3], fov: 45 }}>
          <ambientLight intensity={1.5} />
          <pointLight position={[5, 5, 5]} intensity={2} color="#ffffff" />
          <directionalLight position={[-5, 5, 5]} intensity={1.5} color="#e0f2fe" />
          <Float speed={2} rotationIntensity={isResultMode ? 0.4 : 0.2} floatIntensity={0.5}>
            <Eyeball distance={distance} myopia={myopia} astigmatism={astigmatism} />
          </Float>
        </Canvas>
      </Suspense>

      <div className="absolute bottom-8 right-8 text-right z-10 flex flex-col items-end gap-1">
        <p className={`${darkTheme ? 'text-slate-400' : 'text-slate-400'} font-black text-[10px] uppercase tracking-widest leading-none mb-1`}>Trạng Thái</p>
        <div className={`px-4 py-1.5 rounded-full border ${statusBg} ${statusBorder} flex items-center gap-2 shadow-sm`}>
          <div className={`w-2 h-2 rounded-full ${statusColor.replace('text-', 'bg-')} animate-pulse`} />
          <p className={`${statusColor} font-black text-xs uppercase tracking-widest`}>{statusText}</p>
        </div>
        <p className={`text-[10px] ${darkTheme ? 'text-slate-400' : 'text-slate-500'} font-bold mt-2 max-w-[200px] leading-relaxed text-right`}>{hint}</p>
      </div>
    </div>
  );
};

export default Eyeball3D;
