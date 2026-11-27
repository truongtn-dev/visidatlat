"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type Hotspot = {
  id: string;
  label: string;
  x: number;
  y: number;
  note: string;
};

const HOTSPOTS: Hotspot[] = [
  {
    id: "parking",
    label: "Bãi đậu xe",
    x: 18,
    y: 74,
    note: "Khu vực đỗ xe thuận tiện, gần cổng chính để người bệnh di chuyển dễ dàng.",
  },
  {
    id: "main-gate",
    label: "Cổng chính",
    x: 50,
    y: 66,
    note: "Điểm tiếp cận chính, có biển chỉ dẫn rõ ràng cho lối vào tiếp đón.",
  },
  {
    id: "reception-entry",
    label: "Lối vào lễ tân",
    x: 63,
    y: 58,
    note: "Lối vào trực tiếp khu lễ tân, bắt đầu quy trình hướng dẫn ban đầu.",
  },
  {
    id: "emergency-entry",
    label: "Lối ưu tiên cấp cứu",
    x: 83,
    y: 61,
    note: "Lối ưu tiên hỗ trợ tiếp nhận nhanh cho các tình huống cần xử trí khẩn.",
  },
];

type Props = {
  imageSrc: string;
  imageAlt: string;
  statText: string;
};

export default function ExperiencePointOneInteractive({
  imageSrc,
  imageAlt,
  statText,
}: Props) {
  const [activeId, setActiveId] = useState<string>(HOTSPOTS[0].id);
  const [audioEnabled, setAudioEnabled] = useState(true);

  const activeHotspot = useMemo(
    () => HOTSPOTS.find((spot) => spot.id === activeId) || HOTSPOTS[0],
    [activeId],
  );

  const handleSelect = (spot: Hotspot) => {
    setActiveId(spot.id);

    if (!audioEnabled || typeof window === "undefined") return;
    const synth = window.speechSynthesis;
    if (!synth) return;

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `Bạn đang xem khu vực ${spot.label}. ${spot.note}`,
    );
    utterance.lang = "vi-VN";
    utterance.rate = 1;
    synth.speak(utterance);
  };

  const transformStyle = {
    transformOrigin: `${activeHotspot.x}% ${activeHotspot.y}%`,
    transform: "scale(1.14)",
  };

  return (
    <div className="experiencex-point1-wrap">
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        sizes="(max-width: 991px) 100vw, 88vw"
        className="experiencex-point1-image"
        style={transformStyle}
        quality={74}
      />

      <div className="experiencex-point1-overlay" />

      {HOTSPOTS.map((spot) => (
        <button
          key={spot.id}
          type="button"
          className={`experiencex-point1-hotspot ${spot.id === activeId ? "is-active" : ""}`}
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          onClick={() => handleSelect(spot)}
          aria-label={spot.label}
          title={spot.label}
        >
          <span className="experiencex-point1-hotspot-dot" />
          <span className="experiencex-point1-hotspot-label">{spot.label}</span>
        </button>
      ))}

      <div className="experiencex-point1-controls">
        <span className="experiencex-stop-stat">{statText}</span>
        <button
          type="button"
          className="experiencex-point1-audio-toggle"
          onClick={() => setAudioEnabled((value) => !value)}
        >
          Audio: {audioEnabled ? "On" : "Off"}
        </button>
      </div>

      <div className="experiencex-point1-note">
        <strong>{activeHotspot.label}</strong>
        <p>{activeHotspot.note}</p>
      </div>
    </div>
  );
}
