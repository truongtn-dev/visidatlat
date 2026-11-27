"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";

type Metric = {
  id: "touchpoints" | "audio" | "speed";
  label: string;
  value: number;
  suffix: string;
  note: string;
};

type Step = {
  id: "research" | "mapping" | "optimize" | "scale";
  phase: string;
  title: string;
  desc: string;
};

const metrics: Metric[] = [
  {
    id: "touchpoints",
    label: "Điểm chạm trải nghiệm",
    value: 12,
    suffix: "+",
    note: "Bao gồm tiếp đón, đo khám, tư vấn và các khu vực mô phỏng quan trọng.",
  },
  {
    id: "audio",
    label: "Kịch bản audio guide",
    value: 24,
    suffix: "",
    note: "Chuẩn hóa theo ngôn ngữ đời thường để bệnh nhân dễ tiếp nhận.",
  },
  {
    id: "speed",
    label: "Tốc độ tải mục tiêu",
    value: 2,
    suffix: "s",
    note: "Tối ưu để hoạt động mượt ổn định trên cả desktop và thiết bị di động.",
  },
];

const steps: Step[] = [
  {
    id: "research",
    phase: "Giai đoạn 01",
    title: "Nghiên cứu tâm lý trước khám",
    desc: "Xác định các điểm gây lo lắng để ưu tiên nội dung cần giải thích bằng hình ảnh trực quan.",
  },
  {
    id: "mapping",
    phase: "Giai đoạn 02",
    title: "Thiết kế bản đồ không gian",
    desc: "Dựng luồng tham quan 360 theo đúng hành trình thực tế của bệnh nhân tại bệnh viện.",
  },
  {
    id: "optimize",
    phase: "Giai đoạn 03",
    title: "Tối ưu nội dung và hiệu năng",
    desc: "Liên tục tinh chỉnh nhịp dẫn audio, bố cục thông tin và tốc độ tải để tăng mức độ an tâm.",
  },
  {
    id: "scale",
    phase: "Giai đoạn 04",
    title: "Mở rộng đa cơ sở",
    desc: "Chuẩn hóa hệ thống để có thể triển khai linh hoạt cho nhiều đơn vị y tế trong tương lai.",
  },
];

function MetricGlyph({ id }: { id: Metric["id"] }) {
  if (id === "touchpoints") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          d="M32 58s18-14.9 18-31a18 18 0 1 0-36 0c0 16.1 18 31 18 31z"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <circle
          cx="32"
          cy="27"
          r="7"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    );
  }

  if (id === "audio") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          d="M8 38h10l14 11V15L18 26H8v12z"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M44 24c3 2.6 5 5.5 5 8s-2 5.4-5 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M51 17c5.1 4.3 8 9.4 8 15s-2.9 10.7-8 15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="27"
        y="6"
        width="10"
        height="7"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M24 13h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="37"
        r="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M32 37l7-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="37" r="2.8" fill="currentColor" />
    </svg>
  );
}

function StepGlyph({ id }: { id: Step["id"] }) {
  if (id === "research") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle
          cx="27"
          cy="27"
          r="13"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M37 37l14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "mapping") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          d="M8 18l16-8 16 8 16-8v36l-16 8-16-8-16 8V18z"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M24 10v36M40 18v36"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    );
  }

  if (id === "optimize") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect
          x="10"
          y="16"
          width="44"
          height="32"
          rx="6"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M21 27h22M21 37h14"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle
        cx="14"
        cy="17"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle
        cx="50"
        cy="17"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle
        cx="14"
        cy="47"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle
        cx="50"
        cy="47"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M18 18l10 10M46 18L36 28M18 46l10-10M46 46l-10-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AboutMotionBlock() {
  const [counts, setCounts] = useState(metrics.map(() => 0));
  const [countStarted, setCountStarted] = useState(false);
  const [timelineVisible, setTimelineVisible] = useState(false);
  const metricRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target === metricRef.current) {
            setCountStarted(true);
          }
          if (entry.isIntersecting && entry.target === timelineRef.current) {
            setTimelineVisible(true);
          }
        });
      },
      { threshold: 0.3 },
    );

    if (metricRef.current) observer.observe(metricRef.current);
    if (timelineRef.current) observer.observe(timelineRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!countStarted) return;

    const timerIds: number[] = [];
    setCounts(metrics.map(() => 0));

    metrics.forEach((metric, index) => {
      const startDelay = index * 220;
      const totalDuration = 950 + index * 220;
      const stepMs = Math.max(
        40,
        Math.floor(totalDuration / Math.max(metric.value, 1)),
      );

      const startId = window.setTimeout(() => {
        let current = 0;
        const intervalId = window.setInterval(() => {
          current += 1;
          setCounts((prev) => {
            if (prev[index] >= metric.value) return prev;
            const next = [...prev];
            next[index] = Math.min(current, metric.value);
            return next;
          });

          if (current >= metric.value) {
            window.clearInterval(intervalId);
          }
        }, stepMs);
        timerIds.push(intervalId);
      }, startDelay);

      timerIds.push(startId);
    });

    return () => {
      timerIds.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, [countStarted]);

  return (
    <>
      <section className="section aboutv4-metrics" ref={metricRef}>
        <div className="container">
          <div className="aboutv4-metrics-grid">
            {metrics.map((metric, index) => (
              <article className="aboutv4-metric-card" key={metric.id}>
                <div className="aboutv4-metric-head">
                  <div className="aboutv4-metric-icon">
                    <MetricGlyph id={metric.id} />
                  </div>
                  <p className="aboutv4-metric-value">
                    {counts[index]}
                    <span>{metric.suffix}</span>
                  </p>
                </div>
                <h3>{metric.label}</h3>
                <p>{metric.note}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section aboutv4-timeline" ref={timelineRef}>
        <div className="container">
          <div className="aboutv4-headline">
            <p className="aboutv4-kicker">Timeline phát triển</p>
            <h2>
              Lộ trình hoàn thiện trải nghiệm từ nghiên cứu đến triển khai
            </h2>
            <svg
              className="aboutv4-headline-orbit"
              viewBox="0 0 380 62"
              aria-hidden="true"
            >
              <path
                d="M2 45 C70 8, 155 60, 220 24 C276 -2, 328 12, 378 41"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div
            className={`aboutv4-timeline-shell ${timelineVisible ? "is-visible" : ""}`}
          >
            <div className="aboutv4-center-line" aria-hidden="true" />

            {steps.map((step, index) => (
              <article
                key={step.id}
                className={`aboutv4-node ${index % 2 === 0 ? "left" : "right"}`}
                style={{ "--node-delay": `${index * 130}ms` } as CSSProperties}
              >
                <div className="aboutv4-node-glyph">
                  <StepGlyph id={step.id} />
                </div>
                <div className="aboutv4-node-card">
                  <p className="aboutv4-node-phase">{step.phase}</p>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="aboutv4-actions">
            <Link
              href="/trai-nghiem"
              className="aboutv4-action aboutv4-action-solid"
            >
              Khám phá tour 360°
            </Link>
            <Link href="/dat-lich" className="aboutv4-action">
              Đặt lịch tư vấn
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
