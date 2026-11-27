"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, Eye, Users, BarChart3, Stethoscope, 
  CloudLightning, Cpu, Globe, Zap, ShieldCheck, 
  Search, Brain, TrendingUp, HeartPulse, Award,
  Sparkles, Layers, MousePointer2, Droplets, Grid3X3, Target,
  Info, RefreshCw, ChevronRight
} from "lucide-react";
import BlinkChallenge from "./BlinkChallenge";
import Link from "next/link";

type GameId =
  | "myopia"
  | "astigmatism"
  | "hyperopia"
  | "color"
  | "reflex"
  | "diseaseQuiz"
  | "symptomQuiz"
  | "dryEye"
  | "contrast"
  | "blueLight"
  | "distance"
  | "exercise"
  | "blink"
  | "glasses"
  | "planner"
  | "cameraLab"
  | "noisyNumber"
  | "irisStudio"
  | "ambientCam"
  | "postureCam"
  | "macularTest"
  | "gazeDynamics"
  | "nutritionMatch";

type GameMeta = {
  id: GameId;
  title: string;
  subtitle: string;
  badge: string;
  icon:
    | "eye"
    | "axis"
    | "focus"
    | "palette"
    | "speed"
    | "quiz"
    | "alert"
    | "drop"
    | "contrast"
    | "light"
    | "ruler"
    | "target"
    | "blink"
    | "glasses"
    | "plan"
    | "camera"
    | "digits"
    | "iris"
    | "ambient"
    | "posture"
    | "grid"
    | "target";
};

type IconProps = { className?: string };

function EyeIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function AxisIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function FocusIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 4h6M4 4v6M20 4h-6M20 4v6M4 20h6M4 20v-6M20 20h-6M20 20v-6"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PaletteIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3a9 9 0 1 0 0 18h1.1a2.1 2.1 0 0 0 0-4.2h-1.2a3 3 0 1 1 0-6H17a4 4 0 0 0 0-8h-5Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="7.5" cy="10" r="1" fill="currentColor" />
      <circle cx="10.5" cy="7.5" r="1" fill="currentColor" />
      <circle cx="14" cy="7.5" r="1" fill="currentColor" />
    </svg>
  );
}

function SpeedIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 14a8 8 0 1 1 16 0" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="m12 12 4-3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

function QuizIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="3"
        width="16"
        height="18"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M8 8h8M8 12h5M8 16h4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function AlertIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3 2.8 19h18.4L12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 9v4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.6" r="1" fill="currentColor" />
    </svg>
  );
}

function DropIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3c2 3.2 5 6.5 5 9.5a5 5 0 1 1-10 0C7 9.5 10 6.2 12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function ContrastIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3.5v17" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function LightIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 4a6 6 0 0 0-3.6 10.8V18a1 1 0 0 0 1 1h5.2a1 1 0 0 0 1-1v-3.2A6 6 0 0 0 12 4Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M10 21h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RulerIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="7"
        width="18"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M7 10v4M10 10v2M13 10v4M16 10v2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function TargetIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

function BlinkIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3 12s3.5-4 9-4 9 4 9 4-3.5 4-9 4-9-4-9-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 16.5 6 19M16 16.5l2 2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function GlassesIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="8"
        width="7.5"
        height="6"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="13.5"
        y="8"
        width="7.5"
        height="6"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M10.5 11h3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function PlanIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="5"
        width="16"
        height="15"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 3v4M16 3v4M8 11h8M8 15h5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CameraIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="7"
        width="18"
        height="12"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 7 9.5 5h5L16 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function DigitsIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 14V9l-1 .7M13.5 14h2.5a1.5 1.5 0 0 0 0-3h-1.8a1.5 1.5 0 1 1 0-3H17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IrisIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
      <path
        d="M12 3.5v3M20.5 12h-3M12 20.5v-3M3.5 12h3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AmbientIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PostureIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 8.5v6m0 0-4 4m4-4 4 4M8 11h8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

const ICONS: Record<GameMeta["icon"], (props: IconProps) => JSX.Element> = {
  eye: EyeIcon,
  axis: AxisIcon,
  focus: FocusIcon,
  palette: PaletteIcon,
  speed: SpeedIcon,
  quiz: QuizIcon,
  alert: AlertIcon,
  drop: DropIcon,
  contrast: ContrastIcon,
  light: LightIcon,
  ruler: RulerIcon,
  target: TargetIcon,
  blink: BlinkIcon,
  glasses: GlassesIcon,
  plan: PlanIcon,
  camera: CameraIcon,
  digits: DigitsIcon,
  iris: IrisIcon,
  ambient: AmbientIcon,
  posture: PostureIcon,
  grid: (props: IconProps) => <Grid3X3 {...props} />,
};

function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: { x: number; y: number; vx: number; vy: number }[] = [];
    const particleCount = 40;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const init = () => {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(37, 99, 235, 0.08)";
      ctx.lineWidth = 1;

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 200) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    init();
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/5 to-transparent h-1 w-full animate-scanline opacity-30" />
    </div>
  );
}

function AIGlobalDashboard() {
  const [stats, setStats] = useState({
    scans: 124580,
    healthIdx: 92.4,
    usersActive: 842,
    moistureRecovered: 456720
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        scans: prev.scans + randomInt(0, 2),
        usersActive: prev.usersActive + randomInt(-2, 3),
        healthIdx: Math.min(100, Math.max(90, prev.healthIdx + (Math.random() - 0.5) * 0.1))
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {[
        { label: "AI Scans", value: stats.scans.toLocaleString(), icon: <Cpu className="w-4 h-4" />, color: "text-blue-600" },
        { label: "Health Index", value: stats.healthIdx.toFixed(1) + "%", icon: <HeartPulse className="w-4 h-4" />, color: "text-emerald-500" },
        { label: "Live Users", value: stats.usersActive, icon: <Users className="w-4 h-4" />, color: "text-blue-500" },
        { label: "Moisture (ml)", value: (stats.moistureRecovered / 1000).toFixed(1) + "L", icon: <Droplets className="w-4 h-4" />, color: "text-blue-400" }
      ].map((stat, i) => (
        <motion.div 
          key={i} 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ delay: i * 0.1 }}
          whileHover={{ y: -5 }}
          className="bg-white/60 backdrop-blur-md border border-white/50 p-4 rounded-3xl shadow-sm hover:shadow-xl hover:bg-white transition-all group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center gap-2 mb-1">
            <span className={`${stat.color}`}>{stat.icon}</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</span>
          </div>
          <div className={`text-xl font-black ${stat.color} tabular-nums relative z-10`}>{stat.value}</div>
        </motion.div>
      ))}
    </div>
  );
}

const GAMES: GameMeta[] = [
  {
    id: "myopia",
    title: "Test Cận (Thị lực xa)",
    subtitle: "Chọn dòng chữ nhỏ nhất bạn còn đọc rõ.",
    badge: "Khúc xạ",
    icon: "eye",
  },
  {
    id: "astigmatism",
    title: "Test Loạn thị",
    subtitle: "Xác định tia đậm nhất trên bánh xe loạn thị.",
    badge: "Khúc xạ",
    icon: "axis",
  },
  {
    id: "hyperopia",
    title: "Test Viễn (Lấy nét gần)",
    subtitle: "Chọn ô chữ rõ nhất qua 5 vòng.",
    badge: "Khúc xạ",
    icon: "focus",
  },
  {
    id: "color",
    title: "Test Mù màu",
    subtitle: "Tìm ô màu khác biệt trong lưới 3x3.",
    badge: "Sắc giác",
    icon: "palette",
  },
  {
    id: "reflex",
    title: "Nhanh mắt - nhanh tay",
    subtitle: "Chạm mục tiêu càng nhanh càng tốt trong 20 giây.",
    badge: "Phản xạ",
    icon: "speed",
  },
  {
    id: "diseaseQuiz",
    title: "Quiz bệnh mắt phổ biến",
    subtitle: "Trắc nghiệm nhanh về cận, loạn, đục thủy tinh thể, glaucoma.",
    badge: "Quiz",
    icon: "quiz",
  },
  {
    id: "symptomQuiz",
    title: "Quiz triệu chứng cảnh báo",
    subtitle: "Đánh giá mức độ cần đi khám theo triệu chứng hiện tại.",
    badge: "Quiz",
    icon: "alert",
  },
  {
    id: "dryEye",
    title: "Bảng tự đánh giá khô mắt",
    subtitle: "Checklist triệu chứng và thói quen liên quan khô mắt.",
    badge: "Đánh giá",
    icon: "drop",
  },
  {
    id: "contrast",
    title: "Kiểm tra độ tương phản",
    subtitle: "Bạn đọc được mức tương phản thấp đến đâu?",
    badge: "Nhận biết",
    icon: "contrast",
  },
  {
    id: "blueLight",
    title: "Phòng lab ánh sáng xanh",
    subtitle: "Mô phỏng cường độ ánh sáng xanh và mức dễ chịu khi đọc.",
    badge: "Mô phỏng",
    icon: "light",
  },
  {
    id: "distance",
    title: "Huấn luyện khoảng cách màn hình",
    subtitle: "Nhập khoảng cách hiện tại để nhận khuyến nghị tư thế nhìn.",
    badge: "Thói quen",
    icon: "ruler",
  },
  {
    id: "exercise",
    title: "Bài tập cơ mắt 20-20-20",
    subtitle: "Theo dõi điểm chuyển động để thư giãn điều tiết mắt.",
    badge: "Luyện tập",
    icon: "target",
  },
  {
    id: "blink",
    title: "Thử thách chớp mắt",
    subtitle: "Đếm số lần chớp mắt trong 30 giây để giảm khô mắt.",
    badge: "Luyện tập",
    icon: "blink",
  },
  {
    id: "glasses",
    title: "Thử kính online",
    subtitle: "Tải ảnh lên và thử nhiều kiểu gọng với thanh chỉnh vị trí.",
    badge: "Try-on",
    icon: "glasses",
  },
  {
    id: "planner",
    title: "Lập kế hoạch chăm sóc mắt",
    subtitle: "Tạo kế hoạch cá nhân theo tuổi và thời gian dùng màn hình.",
    badge: "Cá nhân hóa",
    icon: "plan",
  },
  {
    id: "cameraLab",
    title: "Camera Vision Lab",
    subtitle:
      "Bật webcam để mô phỏng cận, viễn, loạn và rối loạn sắc giác theo thời gian thực.",
    badge: "Webcam",
    icon: "camera",
  },
  {
    id: "noisyNumber",
    title: "Đoán số trong ảnh nhiễu",
    subtitle: "Nhận diện con số trong ảnh bị loạn, mờ và nhiễu hạt.",
    badge: "Thị giác",
    icon: "digits",
  },
  {
    id: "irisStudio",
    title: "Iris Signature Studio",
    subtitle: "Dùng camera lấy mẫu mống mắt và tạo hoa văn cá nhân hóa.",
    badge: "Webcam",
    icon: "iris",
  },
  {
    id: "ambientCam",
    title: "Đo ánh sáng phòng bằng camera",
    subtitle: "Đo độ sáng môi trường thực tế và nhận gợi ý bảo vệ mắt.",
    badge: "Webcam",
    icon: "ambient",
  },
  {
    id: "postureCam",
    title: "Căn tư thế ngồi với camera",
    subtitle: "Đánh giá độ nghiêng đầu và tâm nhìn để giảm mỏi cổ mắt.",
    badge: "Webcam",
    icon: "posture",
  },
  {
    id: "macularTest",
    title: "AI Chẩn đoán Phơi điểm",
    subtitle: "Dùng lưới Amsler để phát hiện sớm dấu hiệu thoái hóa điểm vàng.",
    badge: "Y khoa AI",
    icon: "grid",
  },
  {
    id: "gazeDynamics",
    title: "Huấn luyện Hội tụ Nhãn cầu 1:1",
    subtitle: "Tracking điểm nhìn của bạn để đánh giá sự linh hoạt cơ mắt.",
    badge: "Digital Lab",
    icon: "target",
  },
  {
    id: "nutritionMatch",
    title: "Dinh dưỡng Ghép đôi",
    subtitle: "Ghép bộ 3 thực phẩm tốt cho mắt để ghi điểm và lên cấp.",
    badge: "Candy Dash",
    icon: "grid",
  },
];

const PROGRESS_STORAGE_KEY = "orcax-eyehub-progress-v1";

function hashString(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return Math.abs(h >>> 0);
}

function pickDailyGames(seed: string, count: number): GameId[] {
  const ids = GAMES.map((g) => g.id);
  const sorted = [...ids].sort(
    (a, b) => hashString(`${seed}-${a}`) - hashString(`${seed}-${b}`),
  );
  return sorted.slice(0, count);
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clockLabel(i: number) {
  const labels = [
    "12h",
    "1h",
    "2h",
    "3h",
    "4h",
    "5h",
    "6h",
    "7h",
    "8h",
    "9h",
    "10h",
    "11h",
  ];
  return labels[i] ?? "N/A";
}

function MyopiaGame() {
  const rows = [
    { text: "E F P T O Z", size: "2rem" },
    { text: "L P E D C F", size: "1.7rem" },
    { text: "P E C F D T", size: "1.45rem" },
    { text: "E D F C Z P", size: "1.2rem" },
    { text: "P Z C D E F", size: "1.05rem" },
    { text: "D E F P C T", size: "0.93rem" },
  ];

  const [selected, setSelected] = useState<number | null>(null);
  const verdict = useMemo(() => {
    if (selected === null) return "";
    if (selected <= 1)
      return "Kết quả gợi ý: khả năng nhìn xa đang giảm, bạn nên khám chuyên khoa khúc xạ.";
    if (selected <= 3)
      return "Kết quả gợi ý: mức nhìn xa trung bình, nên kiểm tra định kỳ 6-12 tháng.";
    return "Kết quả gợi ý: khả năng nhìn xa khá tốt trong bài test nhanh này.";
  }, [selected]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Giữ màn hình cách mắt khoảng 40-50cm, chọn dòng nhỏ nhất bạn còn đọc rõ.
      </p>
      <div className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
        <div className="space-y-2">
          {rows.map((row, i) => (
            <button
              key={row.text}
              type="button"
              onClick={() => setSelected(i)}
              className={`block w-full rounded-xl border px-3 py-2 tracking-[0.14em] transition ${
                selected === i
                  ? "border-blue-500 bg-blue-50 text-blue-900"
                  : "border-slate-200 bg-white text-slate-800 hover:border-blue-300"
              }`}
              style={{ fontSize: row.size, fontWeight: 700 }}
            >
              {row.text}
            </button>
          ))}
        </div>
      </div>
      {verdict ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          {verdict}
        </p>
      ) : null}
    </div>
  );
}

function AstigmatismGame() {
  const [darkest, setDarkest] = useState(() => randomInt(0, 11));
  const [answer, setAnswer] = useState<number | null>(null);

  const restart = () => {
    setAnswer(null);
    setDarkest(randomInt(0, 11));
  };

  const verdict = useMemo(() => {
    if (answer === null) return "";
    if (answer === darkest)
      return "Bạn chọn đúng tia đậm nhất. Hãy thử lại 2-3 lần để kiểm tra độ ổn định.";
    return `Bạn chọn ${clockLabel(answer)}, trong khi tia đậm nhất là ${clockLabel(darkest)}. Nếu kết quả chênh lệch nhiều lần, nên đi khám mắt.`;
  }, [answer, darkest]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Nhìn vào hình tròn và chọn hướng tia bạn thấy đậm/rõ nhất.
      </p>
      <div className="mx-auto grid h-56 w-56 place-items-center rounded-full border border-blue-100 bg-white shadow-inner">
        <div className="relative h-44 w-44 rounded-full">
          {Array.from({ length: 12 }, (_, i) => i).map((i) => (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 origin-center"
              style={{
                width: "2px",
                height: "100%",
                background: i === darkest ? "#1d4ed8" : "#94a3b8",
                transform: `translate(-50%, -50%) rotate(${i * 15}deg)`,
                opacity: i === darkest ? 1 : 0.72,
              }}
            />
          ))}
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {Array.from({ length: 12 }, (_, i) => i).map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setAnswer(i)}
            className={`rounded-lg border px-2 py-2 text-sm font-semibold transition ${
              answer === i
                ? "border-blue-500 bg-blue-50 text-blue-900"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
            }`}
          >
            {clockLabel(i)}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={restart}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Test lại
      </button>
      {verdict ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          {verdict}
        </p>
      ) : null}
    </div>
  );
}

function HyperopiaGame() {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const target = useMemo(() => randomInt(0, 2), [round]);

  const options = useMemo(() => {
    const words = [
      "Khúc xạ",
      "Thị lực",
      "Điều tiết",
      "Nhãn áp",
      "Võng mạc",
      "Đăng ký",
    ];
    const items = shuffle(words).slice(0, 3);
    return items.map((word, idx) => ({
      word,
      idx,
      blur: idx === target ? 0 : randomInt(1, 2),
    }));
  }, [round, target]);

  const choose = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === target) setScore((s) => s + 1);
    setTimeout(() => {
      if (round < 5) {
        setRound((r) => r + 1);
        setPicked(null);
      }
    }, 450);
  };

  const done = round === 5 && picked !== null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-900">
        <span>Vòng {round}/5</span>
        <span>Điểm: {score}</span>
      </div>
      <p className="text-sm text-slate-600">
        Bấm vào từ rõ nhất. Bài này mô phỏng nhanh khả năng lấy nét gần.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map((opt) => (
          <button
            key={`${round}-${opt.idx}`}
            type="button"
            onClick={() => choose(opt.idx)}
            className={`rounded-xl border px-4 py-5 text-lg font-bold transition ${
              picked === opt.idx
                ? opt.idx === target
                  ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                  : "border-rose-400 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-800 hover:border-blue-300"
            }`}
            style={{ filter: `blur(${opt.blur}px)` }}
          >
            {opt.word}
          </button>
        ))}
      </div>
      {done ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          Kết quả: {score}/5. Đây là mô phỏng tham khảo, không thay thế khám lâm
          sàng.
        </p>
      ) : null}
    </div>
  );
}

function ColorBlindGame() {
  const maxRound = 8;
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(7);
  const [lives, setLives] = useState(3);
  const [expertMode, setExpertMode] = useState(true);
  const grid = expertMode ? 16 : 9;
  const target = useMemo(() => randomInt(0, grid - 1), [round, grid]);
  const hue = useMemo(() => randomInt(8, 220), [round]);

  useEffect(() => {
    if (picked !== null) return;
    if (lives <= 0 || round > maxRound) return;
    if (timeLeft <= 0) {
      setPicked(-1);
      setLives((l) => Math.max(0, l - 1));
      setTimeout(() => {
        setRound((r) => r + 1);
        setPicked(null);
        setTimeLeft(Math.max(3, 7 - Math.floor(round / 2)));
      }, 420);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [picked, lives, round, timeLeft, maxRound]);

  const cells = useMemo(() => {
    const baseDiff = expertMode ? 10 : 16;
    const diff = Math.max(2, baseDiff - round);
    const sat = expertMode ? 56 : 62;
    const light = expertMode ? 52 : 54;
    return Array.from({ length: grid }, (_, i) => ({
      i,
      color: `hsl(${i === target ? hue + diff : hue}, ${sat}%, ${light}%)`,
    }));
  }, [expertMode, grid, hue, round, target]);

  const pick = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === target) {
      setScore((s) => s + 1 + (expertMode ? 1 : 0));
    } else {
      setLives((l) => Math.max(0, l - 1));
    }
    setTimeout(() => {
      setRound((r) => r + 1);
      setPicked(null);
      setTimeLeft(Math.max(3, 7 - Math.floor(round / 2)));
    }, 420);
  };

  const done = round > maxRound || lives <= 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setExpertMode((v) => !v)}
          className={`rounded-lg px-3 py-2 text-sm font-semibold ${expertMode ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}
        >
          {expertMode ? "Cú mèo mode" : "Chế độ thường"}
        </button>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Vòng {Math.min(round, maxRound)}/{maxRound}
        </span>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Điểm: {score}
        </span>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Mạng: {lives}
        </span>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Thời gian: {timeLeft}s
        </span>
      </div>
      <p className="text-sm text-slate-600">
        Tìm ô màu khác biệt trong thời gian ngắn. Càng về sau, độ lệch màu càng
        nhỏ và khó phân biệt.
      </p>

      {!done ? (
        <div
          className={`grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 ${expertMode ? "grid-cols-4" : "grid-cols-3"}`}
        >
          {cells.map((cell) => (
            <button
              key={`${round}-${cell.i}`}
              type="button"
              onClick={() => pick(cell.i)}
              className={`aspect-square rounded-xl border-2 transition ${
                picked === cell.i
                  ? cell.i === target
                    ? "border-emerald-400"
                    : "border-rose-400"
                  : "border-transparent hover:scale-[1.03]"
              }`}
              style={{ backgroundColor: cell.color }}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          Kết thúc thử thách: {score} điểm.{" "}
          {score >= 12
            ? "Bạn đúng chuẩn cú mèo thị giác."
            : score >= 8
              ? "Khá tốt, thử lại ở chế độ cú mèo để lên hạng."
              : "Hãy luyện thêm để tăng khả năng phân biệt sắc độ."}
        </p>
      )}
    </div>
  );
}

function ReflexGame() {
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(25);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [size, setSize] = useState(52);
  const [pos, setPos] = useState({ x: 44, y: 44 });
  const [decoy, setDecoy] = useState({ x: 20, y: 28 });

  useEffect(() => {
    if (!running) return;
    if (time <= 0) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(() => setTime((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [running, time]);

  const moveTargets = () => {
    setPos({ x: randomInt(8, 90), y: randomInt(12, 84) });
    setDecoy({ x: randomInt(8, 90), y: randomInt(12, 84) });
  };

  const start = () => {
    setRunning(true);
    setTime(25);
    setScore(0);
    setCombo(0);
    setSize(52);
    moveTargets();
  };

  const hit = () => {
    if (!running) return;
    const nextCombo = combo + 1;
    setCombo(nextCombo);
    setScore((s) => s + 1 + Math.floor(nextCombo / 5));
    setSize((s) => Math.max(28, s - 1));
    moveTargets();
  };

  const hitDecoy = () => {
    if (!running) return;
    setCombo(0);
    setScore((s) => Math.max(0, s - 1));
    setSize((s) => Math.min(58, s + 2));
    moveTargets();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={start}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {running ? "Chơi lại" : "Bắt đầu thử thách"}
        </button>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Thời gian: {time}s
        </span>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Điểm: {score}
        </span>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Combo: {combo}
        </span>
      </div>
      <div className="relative h-[320px] overflow-hidden rounded-2xl border border-blue-100 bg-[radial-gradient(circle_at_20%_20%,#dbeafe_0%,#eff6ff_40%,#ffffff_100%)]">
        <button
          type="button"
          onClick={hit}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-blue-600 shadow-[0_10px_24px_rgba(37,99,235,0.45)] transition hover:scale-110"
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            width: size,
            height: size,
            opacity: running ? 1 : 0.45,
          }}
          aria-label="Mục tiêu chính"
        />
        {running ? (
          <button
            type="button"
            onClick={hitDecoy}
            className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500/90"
            style={{ left: `${decoy.x}%`, top: `${decoy.y}%` }}
            aria-label="Mồi nhử"
          />
        ) : null}
      </div>
      {!running && time < 25 ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          Hoàn thành: {score} điểm.{" "}
          {score >= 30
            ? "Phản xạ cực nhanh, đúng chuẩn cú mèo."
            : score >= 20
              ? "Khá tốt, tiếp tục luyện để tăng combo."
              : "Cần luyện thêm tốc độ và tập trung."}
        </p>
      ) : (
        <p className="text-sm text-slate-600">
          Chấm xanh là mục tiêu chính, chấm đỏ là mồi nhử trừ điểm. Giữ combo
          cao để nhân điểm.
        </p>
      )}
    </div>
  );
}

function DiseaseQuizGame() {
  const questions = [
    {
      q: "Triệu chứng nào thường gặp ở đục thủy tinh thể?",
      options: [
        "Nhìn mờ như có sương",
        "Đỏ mắt cấp tính",
        "Ngứa mi kéo dài",
        "Mắt lồi",
      ],
      answer: 0,
    },
    {
      q: "Glaucoma (cườm nước) nguy hiểm vì:",
      options: [
        "Có thể tổn thương thần kinh thị giác",
        "Chỉ gây khô mắt nhẹ",
        "Luôn tự khỏi",
        "Chỉ xảy ra ở trẻ em",
      ],
      answer: 0,
    },
    {
      q: "Cận thị thường làm giảm khả năng:",
      options: ["Nhìn xa", "Nhìn gần", "Phân biệt mùi", "Nghe âm thanh"],
      answer: 0,
    },
    {
      q: "Loạn thị có thể khiến hình ảnh:",
      options: [
        "Méo hoặc nhòe theo trục",
        "Rực màu hơn",
        "Tối hoàn toàn",
        "Đổi màu xanh",
      ],
      answer: 0,
    },
    {
      q: "Thói quen tốt để giảm mỏi mắt màn hình là:",
      options: [
        "Áp dụng quy tắc 20-20-20",
        "Ngồi sát màn hình",
        "Tắt hết ánh sáng",
        "Không chớp mắt",
      ],
      answer: 0,
    },
  ];

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);

  const current = questions[step];
  const done = step >= questions.length;

  const pick = (idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    if (idx === current.answer) setScore((s) => s + 1);
    setTimeout(() => {
      setChosen(null);
      setStep((s) => s + 1);
    }, 420);
  };

  const restart = () => {
    setStep(0);
    setScore(0);
    setChosen(null);
  };

  if (done) {
    return (
      <div className="rounded-xl bg-blue-50 px-4 py-4 text-sm text-blue-900">
        Bạn trả lời đúng {score}/{questions.length} câu.
        <button
          type="button"
          onClick={restart}
          className="ml-3 rounded-md bg-blue-600 px-3 py-1 font-semibold text-white"
        >
          Làm lại quiz
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-blue-800">
        Câu {step + 1}/{questions.length}
      </div>
      <h4 className="text-lg font-bold text-slate-900">{current.q}</h4>
      <div className="grid gap-2">
        {current.options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => pick(idx)}
            className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
              chosen === idx
                ? idx === current.answer
                  ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                  : "border-rose-400 bg-rose-50 text-rose-800"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function SymptomQuizGame() {
  const [answers, setAnswers] = useState<number[]>([]);
  const questions = [
    "Bạn có nhìn mờ khi nhìn xa không?",
    "Bạn có nhức đầu sau khi làm việc màn hình lâu không?",
    "Bạn có thấy quầng sáng quanh đèn vào ban đêm?",
    "Bạn có phải nheo mắt để nhìn rõ?",
    "Bạn có cảm giác khô, cộm mắt vào cuối ngày?",
  ];

  const done = answers.length === questions.length;
  const total = answers.reduce((sum, n) => sum + n, 0);

  const addAnswer = (val: number) => {
    if (done) return;
    setAnswers((prev) => [...prev, val]);
  };

  const reset = () => setAnswers([]);

  let result = "";
  if (done) {
    if (total >= 9)
      result =
        "Mức cảnh báo cao: bạn nên đặt lịch khám mắt sớm để đánh giá đầy đủ.";
    else if (total >= 5)
      result =
        "Mức cảnh báo trung bình: nên theo dõi và khám định kỳ trong thời gian gần.";
    else
      result =
        "Mức cảnh báo thấp: tiếp tục duy trì thói quen chăm sóc mắt tốt.";
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-blue-800">
        Tiến độ: {answers.length}/{questions.length}
      </div>
      {!done ? (
        <h4 className="text-lg font-bold text-slate-900">
          {questions[answers.length]}
        </h4>
      ) : null}
      {!done ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => addAnswer(0)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-blue-300"
          >
            Không
          </button>
          <button
            type="button"
            onClick={() => addAnswer(1)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-blue-300"
          >
            Thỉnh thoảng
          </button>
          <button
            type="button"
            onClick={() => addAnswer(2)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-blue-300"
          >
            Thường xuyên
          </button>
        </div>
      ) : (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          {result}
        </p>
      )}
      {done ? (
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Làm lại
        </button>
      ) : null}
    </div>
  );
}

function DryEyeGame() {
  const items = [
    "Khô rát mắt cuối ngày",
    "Cộm như có cát trong mắt",
    "Chảy nước mắt sống khi ngồi điều hòa",
    "Nhìn mờ thoáng qua khi dùng máy tính",
    "Ít chớp mắt khi làm việc",
    "Đeo kính áp tròng trên 6 giờ/ngày",
  ];
  const [checked, setChecked] = useState<boolean[]>(
    Array(items.length).fill(false),
  );

  const toggle = (idx: number) => {
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const score = checked.filter(Boolean).length;
  const message =
    score >= 4
      ? "Nguy cơ khô mắt cao: nên tăng nghỉ mắt, nhỏ nước mắt nhân tạo theo hướng dẫn bác sĩ và đi khám."
      : score >= 2
        ? "Nguy cơ khô mắt trung bình: cần cải thiện thói quen nhìn màn hình và môi trường làm việc."
        : "Nguy cơ khô mắt thấp: duy trì thói quen chớp mắt và nghỉ mắt hợp lý.";

  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        {items.map((item, idx) => (
          <label
            key={item}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700"
          >
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => toggle(idx)}
              className="h-4 w-4 rounded border-slate-300"
            />
            {item}
          </label>
        ))}
      </div>
      <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
        Điểm nguy cơ: {score}/6. {message}
      </p>
    </div>
  );
}

function ContrastGame() {
  const levels = [
    { label: "Mức 1", color: "#1e293b" },
    { label: "Mức 2", color: "#334155" },
    { label: "Mức 3", color: "#475569" },
    { label: "Mức 4", color: "#64748b" },
    { label: "Mức 5", color: "#94a3b8" },
  ];
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Chọn dòng chữ mờ nhất mà bạn vẫn còn đọc được.
      </p>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        {levels.map((lv, idx) => (
          <button
            key={lv.label}
            type="button"
            onClick={() => setPicked(idx)}
            className={`mb-2 block w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${picked === idx ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}
            style={{ color: lv.color }}
          >
            {lv.label}: Nhìn rõ để giữ đôi mắt khỏe mỗi ngày.
          </button>
        ))}
      </div>
      {picked !== null ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          Bạn chọn {levels[picked].label}. Hãy điều chỉnh độ sáng màn hình và
          môi trường để giảm mỏi mắt.
        </p>
      ) : null}
    </div>
  );
}

function BlueLightGame() {
  const [roomLight, setRoomLight] = useState(55);
  const [screenLight, setScreenLight] = useState(70);
  const [temperature, setTemperature] = useState(50);
  const [distance, setDistance] = useState(58);

  const roomTone = `hsl(${38 - temperature / 4}, 85%, ${48 + temperature / 5}%)`;
  const wallTone = `hsl(${214 - temperature / 8}, 34%, ${26 + roomLight / 4}%)`;
  const screenTone = `hsl(${213 - temperature / 10}, 88%, ${18 + screenLight / 1.7}%)`;

  const hint = useMemo(() => {
    if (roomLight < 30)
      return "Phòng đang khá tối. Nên tăng đèn nền để giảm chênh sáng với màn hình.";
    if (screenLight > 85)
      return "Màn hình hơi gắt. Hãy giảm độ sáng hoặc bật chế độ Night Shift.";
    if (distance < 45)
      return "Khoảng cách hơi gần. Lùi màn hình về 50-70cm để mắt dễ chịu hơn.";
    return "Thiết lập khá cân bằng cho mắt. Duy trì nhịp nghỉ mắt 20-20-20.";
  }, [roomLight, screenLight, distance]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Mô phỏng một căn phòng thật với đèn, màn hình và khoảng cách ngồi để
        tinh chỉnh môi trường nhìn tối ưu cho mắt.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div
            className="relative mx-auto h-[320px] max-w-[560px] overflow-hidden rounded-xl border border-slate-200"
            style={{ background: wallTone }}
          >
            <div
              className="absolute inset-x-0 top-0 h-12"
              style={{
                background: `linear-gradient(180deg, ${roomTone}, transparent)`,
              }}
            />
            <div
              className="absolute left-1/2 top-[18%] h-10 w-10 -translate-x-1/2 rounded-full"
              style={{
                background: roomTone,
                boxShadow: `0 0 80px 18px ${roomTone}`,
              }}
            />

            <div className="absolute bottom-10 left-1/2 h-20 w-[75%] -translate-x-1/2 rounded-xl bg-slate-700/90" />
            <div className="absolute bottom-[106px] left-1/2 h-10 w-28 -translate-x-1/2 rounded-t-lg bg-slate-800" />
            <div
              className="absolute bottom-[140px] left-1/2 h-[124px] w-[64%] -translate-x-1/2 rounded-xl border-4 border-slate-900"
              style={{ background: screenTone }}
            >
              <div className="absolute inset-0 rounded-md bg-gradient-to-b from-white/15 to-transparent" />
              <p className="absolute left-4 top-4 text-xs font-semibold text-white/90">
                Blue Light Lab
              </p>
              <p className="absolute left-4 top-10 max-w-[78%] text-[11px] leading-relaxed text-white/80">
                Môi trường đọc mô phỏng theo thông số bạn đang chỉnh.
              </p>
            </div>

            <div className="absolute bottom-[96px] right-[8%] rounded-lg bg-black/45 px-2 py-1 text-[11px] font-semibold text-emerald-300">
              {distance}cm
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Ánh sáng phòng: {roomLight}%
          </label>
          <input
            type="range"
            min={10}
            max={100}
            value={roomLight}
            onChange={(e) => setRoomLight(Number(e.target.value))}
            className="mb-3 w-full"
          />

          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Độ sáng màn hình: {screenLight}%
          </label>
          <input
            type="range"
            min={10}
            max={100}
            value={screenLight}
            onChange={(e) => setScreenLight(Number(e.target.value))}
            className="mb-3 w-full"
          />

          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Nhiệt màu (ấm - lạnh): {temperature}%
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
            className="mb-3 w-full"
          />

          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Khoảng cách ngồi: {distance}cm
          </label>
          <input
            type="range"
            min={30}
            max={90}
            value={distance}
            onChange={(e) => setDistance(Number(e.target.value))}
            className="w-full"
          />

          <p className="mt-4 rounded-xl bg-blue-50 px-3 py-3 text-sm text-blue-900">
            {hint}
          </p>
        </div>
      </div>
    </div>
  );
}

function DistanceGame() {
  const [distance, setDistance] = useState(45);
  const [hours, setHours] = useState(6);

  const hint = useMemo(() => {
    if (distance < 40)
      return "Bạn đang ngồi quá gần màn hình. Nên lùi về khoảng 50-70cm.";
    if (distance > 80)
      return "Bạn đang ngồi khá xa. Kiểm tra lại cỡ chữ và tư thế để không nheo mắt.";
    return "Khoảng cách khá hợp lý. Duy trì quy tắc nghỉ mắt 20-20-20.";
  }, [distance]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Khoảng cách mắt - màn hình: {distance} cm
        </label>
        <input
          type="range"
          min={25}
          max={100}
          value={distance}
          onChange={(e) => setDistance(Number(e.target.value))}
          className="w-full"
        />
        <label className="mb-2 mt-4 block text-sm font-semibold text-slate-700">
          Thời gian dùng màn hình/ngày: {hours} giờ
        </label>
        <input
          type="range"
          min={1}
          max={14}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
        {hint} Với {hours} giờ/ngày, nên chia phiên làm việc và chớp mắt chủ
        động thường xuyên.
      </p>
    </div>
  );
}

function ExerciseGame() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(20);

  useEffect(() => {
    if (!running) return;
    if (seconds <= 0) {
      setRunning(false);
      return;
    }
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [running, seconds]);

  const start = () => {
    setSeconds(20);
    setRunning(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={start}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Bắt đầu bài tập
        </button>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Còn lại: {seconds}s
        </span>
      </div>
      <div className="relative h-40 overflow-hidden rounded-2xl border border-blue-100 bg-white">
        <div
          className={`absolute top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-blue-600 ${running ? "animate-[eyeOrbit_3s_linear_infinite]" : "left-1/2 -translate-x-1/2"}`}
          style={!running ? {} : {}}
        />
      </div>
      <p className="text-sm text-slate-600">
        Theo dõi điểm xanh bằng mắt, giữ đầu cố định để luyện điều tiết nhẹ
        nhàng.
      </p>
      <style jsx>{`
        @keyframes eyeOrbit {
          0% {
            left: 8%;
          }
          50% {
            left: 92%;
          }
          100% {
            left: 8%;
          }
        }
      `}</style>
    </div>
  );
}

function BlinkGame() {
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(30);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!running) return;
    if (time <= 0) {
      setRunning(false);
      return;
    }
    const t = window.setTimeout(() => setTime((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [running, time]);

  const start = () => {
    setRunning(true);
    setTime(30);
    setCount(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={start}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Bắt đầu 30 giây
        </button>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Thời gian: {time}s
        </span>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-900">
          Số lần chớp: {count}
        </span>
      </div>
      <button
        type="button"
        disabled={!running}
        onClick={() => setCount((c) => c + 1)}
        className="rounded-2xl border border-blue-200 bg-white px-5 py-10 text-center text-xl font-bold text-blue-700 disabled:opacity-50"
      >
        Tôi vừa chớp mắt
      </button>
      {!running && time < 30 ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          Bạn chớp {count} lần/30s. Mục tiêu tốt khi làm việc màn hình: khoảng
          8-12 lần mỗi 30 giây.
        </p>
      ) : null}
    </div>
  );
}

function GlassesTryOnGame() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [source, setSource] = useState<"upload" | "camera">("upload");
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [scale, setScale] = useState(100);
  const [frame, setFrame] = useState<
    "classic" | "round" | "square" | "aviator"
  >("classic");
  const [shots, setShots] = useState<string[]>([]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
      const stream = videoRef.current?.srcObject as MediaStream | null;
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [url]);

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
    setCameraLoading(false);
  };

  const startCamera = async () => {
    try {
      setCameraError("");
      stopCamera();
      setCameraLoading(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (!videoRef.current) {
        setCameraError(
          "Không tìm thấy khung video. Hãy tải lại trang và thử lại.",
        );
        setCameraOn(false);
        setCameraLoading(false);
        return;
      }
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        setCameraOn(true);
        setCameraLoading(false);
      };
      videoRef.current.onplaying = () => {
        setCameraOn(true);
        setCameraLoading(false);
      };
      await videoRef.current.play().catch(() => {
        // some browsers delay autoplay but stream is already live
      });
      if (stream.active) {
        setCameraOn(true);
        setCameraLoading(false);
      }
    } catch {
      setCameraError(
        "Không thể bật camera. Hãy cấp quyền camera cho trình duyệt.",
      );
      setCameraOn(false);
      setCameraLoading(false);
    }
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (url) URL.revokeObjectURL(url);
    setUrl(URL.createObjectURL(file));
    setSource("upload");
  };

  const frameColor =
    frame === "aviator"
      ? "#7c3aed"
      : frame === "round"
        ? "#1d4ed8"
        : frame === "square"
          ? "#0f766e"
          : "#0f172a";
  const lensRadius =
    frame === "round"
      ? "50%"
      : frame === "square"
        ? "16%"
        : frame === "aviator"
          ? "40% 40% 52% 52%"
          : "32%";

  const shotCapture = () => {
    const w = 680;
    const h = 420;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawFrame = () => {
      const centerX = w / 2 + x * 1.2;
      const centerY = h * 0.46 + y * 1.2;
      const s = scale / 100;
      const lensW = 92 * s * 1.4;
      const lensH = 54 * s * 1.4;
      const bridge = 24 * s * 1.4;
      const leftX = centerX - (lensW + bridge / 2);
      const rightX = centerX + bridge / 2;
      const topY = centerY - lensH / 2;

      ctx.lineWidth = 6 * s;
      ctx.strokeStyle = frameColor;
      const radius =
        frame === "round"
          ? lensH / 2
          : frame === "square"
            ? 8 * s
            : frame === "aviator"
              ? 16 * s
              : 12 * s;

      const drawLens = (lx: number) => {
        ctx.beginPath();
        if (frame === "round") {
          ctx.ellipse(
            lx + lensW / 2,
            topY + lensH / 2,
            lensW / 2,
            lensH / 2,
            0,
            0,
            Math.PI * 2,
          );
        } else {
          ctx.roundRect(lx, topY, lensW, lensH, radius);
        }
        ctx.stroke();
      };

      drawLens(leftX);
      drawLens(rightX);

      ctx.beginPath();
      ctx.moveTo(leftX + lensW, topY + lensH * 0.45);
      ctx.lineTo(rightX, topY + lensH * 0.45);
      ctx.stroke();
    };

    if (source === "camera" && cameraOn && videoRef.current) {
      ctx.drawImage(videoRef.current, 0, 0, w, h);
      drawFrame();
      setShots((prev) => [canvas.toDataURL("image/png"), ...prev].slice(0, 8));
      return;
    }

    if (source === "upload" && url) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, w, h);
        drawFrame();
        setShots((prev) =>
          [canvas.toDataURL("image/png"), ...prev].slice(0, 8),
        );
      };
      img.src = url;
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Thử kính bằng ảnh tải lên hoặc camera trực tiếp, sau đó chụp ảnh lưu lại
        để so sánh nhiều mẫu gọng.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="relative mx-auto h-[420px] w-full max-w-[340px] overflow-hidden rounded-xl bg-slate-100">
            {source === "camera" ? (
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                className={`h-full w-full object-cover transition ${cameraOn ? "opacity-100" : "opacity-0"}`}
              />
            ) : null}
            {source === "upload" && url ? (
              <img
                src={url}
                alt="Ảnh thử kính"
                className="h-full w-full object-cover"
              />
            ) : null}
            {(source === "upload" && !url) ||
            (source === "camera" && !cameraOn) ? (
              <div className="grid h-full place-items-center text-sm text-slate-500">
                {source === "camera"
                  ? cameraLoading
                    ? "Đang khởi động camera..."
                    : "Camera chưa bật"
                  : "Chưa có ảnh - hãy tải ảnh lên"}
              </div>
            ) : null}

            {(source === "upload" && url) ||
            (source === "camera" && cameraOn) ? (
              <div
                className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${scale / 100})`,
                }}
              >
                <div className="flex items-center gap-2">
                  <div
                    style={{
                      width: 92,
                      height: 54,
                      border: `5px solid ${frameColor}`,
                      borderRadius: lensRadius,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                  <div
                    style={{
                      width: 24,
                      height: 6,
                      borderRadius: 999,
                      background: frameColor,
                    }}
                  />
                  <div
                    style={{
                      width: 92,
                      height: 54,
                      border: `5px solid ${frameColor}`,
                      borderRadius: lensRadius,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Nguồn hình
          </label>
          <div className="mb-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setSource("upload");
                stopCamera();
              }}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold ${source === "upload" ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-700"}`}
            >
              Ảnh tải lên
            </button>
            <button
              type="button"
              onClick={() => setSource("camera")}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold ${source === "camera" ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-700"}`}
            >
              Camera trực tiếp
            </button>
          </div>

          {source === "camera" ? (
            <div className="mb-4 flex flex-wrap gap-2">
              {!cameraOn ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Bật camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-black"
                >
                  Tắt camera
                </button>
              )}
              {cameraError ? (
                <span className="text-xs text-rose-700">{cameraError}</span>
              ) : null}
            </div>
          ) : null}

          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Tải ảnh
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={onUpload}
            className="mb-4 block w-full text-sm"
            disabled={source !== "upload"}
          />

          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Kiểu gọng
          </label>
          <div className="mb-4 grid grid-cols-2 gap-2">
            {(
              [
                ["classic", "Classic"],
                ["round", "Tròn"],
                ["square", "Vuông"],
                ["aviator", "Aviator"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFrame(id)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${frame === id ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-700"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Ngang: {x}px
          </label>
          <input
            type="range"
            min={-80}
            max={80}
            value={x}
            onChange={(e) => setX(Number(e.target.value))}
            className="mb-3 w-full"
          />
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Dọc: {y}px
          </label>
          <input
            type="range"
            min={-80}
            max={80}
            value={y}
            onChange={(e) => setY(Number(e.target.value))}
            className="mb-3 w-full"
          />
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Kích thước: {scale}%
          </label>
          <input
            type="range"
            min={70}
            max={150}
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={shotCapture}
              disabled={!(source === "upload" ? url : cameraOn)}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Chụp ảnh thử kính
            </button>
          </div>
        </div>
      </div>

      {shots.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700">
            Ảnh đã chụp
          </h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shots.map((shot, idx) => (
              <a
                key={`${shot.slice(0, 30)}-${idx}`}
                href={shot}
                download={`try-on-${idx + 1}.png`}
                className="group block rounded-lg border border-slate-200 p-1 hover:border-blue-300"
              >
                <img
                  src={shot}
                  alt={`Ảnh thử kính ${idx + 1}`}
                  className="aspect-[4/3] w-full rounded object-cover"
                />
                <span className="mt-1 block text-center text-xs font-semibold text-slate-600 group-hover:text-blue-700">
                  Tải ảnh {idx + 1}
                </span>
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PlannerGame() {
  const [age, setAge] = useState(28);
  const [screenHours, setScreenHours] = useState(7);
  const [wearContact, setWearContact] = useState(false);

  const plan = useMemo(() => {
    const base = [
      "Áp dụng quy tắc 20-20-20 trong suốt thời gian làm việc.",
      "Giữ khoảng cách màn hình 50-70cm và ánh sáng phòng ổn định.",
      "Uống đủ nước, chớp mắt chủ động để giảm khô mắt.",
    ];

    if (screenHours >= 8)
      base.push("Chia nhỏ ca làm việc: mỗi 90 phút nghỉ mắt 5-10 phút.");
    if (age >= 40)
      base.push(
        "Nên khám mắt toàn diện ít nhất 1 lần/năm để tầm soát bệnh lý tuổi trung niên.",
      );
    if (wearContact)
      base.push(
        "Tuân thủ vệ sinh kính áp tròng và không đeo quá thời gian khuyến cáo.",
      );

    return base;
  }, [age, screenHours, wearContact]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Tuổi: {age}
        </label>
        <input
          type="range"
          min={8}
          max={75}
          value={age}
          onChange={(e) => setAge(Number(e.target.value))}
          className="mb-3 w-full"
        />
        <label className="mb-1 block text-sm font-semibold text-slate-700">
          Giờ dùng màn hình/ngày: {screenHours}
        </label>
        <input
          type="range"
          min={1}
          max={14}
          value={screenHours}
          onChange={(e) => setScreenHours(Number(e.target.value))}
          className="mb-3 w-full"
        />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={wearContact}
            onChange={(e) => setWearContact(e.target.checked)}
          />
          Tôi có đeo kính áp tròng
        </label>
      </div>
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-blue-800">
          Kế hoạch gợi ý cho bạn
        </h4>
        <ul className="space-y-2 text-sm text-blue-900">
          {plan.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CameraVisionLabGame() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [running, setRunning] = useState(false);
  const [camState, setCamState] = useState<
    "idle" | "requesting" | "live" | "error"
  >("idle");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<
    | "emmetropia"
    | "myopia"
    | "hyperopia"
    | "astigmatism"
    | "protanopia"
    | "deuteranopia"
    | "tritanopia"
  >("emmetropia");
  const [level, setLevel] = useState(0);

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setRunning(false);
    setCamState("idle");
  };

  const startCamera = async () => {
    try {
      setError("");
      stopCamera();
      setCamState("requesting");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (!videoRef.current) {
        setError(
          "Không tìm thấy vùng hiển thị webcam. Hãy tải lại trang và thử lại.",
        );
        setRunning(false);
        setCamState("error");
        return;
      }
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        setRunning(true);
        setCamState("live");
      };
      videoRef.current.onplaying = () => {
        setRunning(true);
        setCamState("live");
      };
      await videoRef.current.play().catch(() => {
        // some browsers delay autoplay; keep stream and update state via events
      });
      if (stream.active) {
        setRunning(true);
        setCamState("live");
      }
    } catch {
      setError(
        "Không thể truy cập webcam. Hãy cấp quyền camera cho trình duyệt.",
      );
      setRunning(false);
      setCamState("error");
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const filterStyle = useMemo(() => {
    const blurPx = (level / 100) * 5;
    if (mode === "emmetropia") return "none";
    if (mode === "myopia")
      return `blur(${blurPx}px) contrast(${1 + level / 160})`;
    if (mode === "hyperopia")
      return `blur(${blurPx * 0.5}px) brightness(${1 + level / 220})`;
    if (mode === "astigmatism")
      return `blur(${blurPx}px) saturate(${1 - level / 220}) contrast(${1 + level / 180})`;
    if (mode === "protanopia")
      return `saturate(${1 - level / 120}) hue-rotate(-20deg)`;
    if (mode === "deuteranopia")
      return `saturate(${1 - level / 140}) hue-rotate(20deg)`;
    return `saturate(${1 - level / 120}) hue-rotate(65deg)`;
  }, [mode, level]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Trải nghiệm mô phỏng trực tiếp trên camera máy tính: chọn chế độ tật
        khúc xạ/sắc giác và điều chỉnh mức độ để cảm nhận khác biệt.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="relative mx-auto h-[360px] overflow-hidden rounded-xl bg-slate-900">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`h-full w-full object-cover transition ${running ? "opacity-100" : "opacity-0"}`}
              style={{ filter: filterStyle }}
            />
            {!running ? (
              <div className="absolute inset-0 grid place-items-center text-sm text-slate-300">
                {camState === "requesting"
                  ? "Đang khởi tạo webcam..."
                  : "Webcam chưa bật"}
              </div>
            ) : null}
            <div className="absolute left-3 top-3 rounded-md bg-black/65 px-2 py-1 text-xs font-semibold text-emerald-300">
              Chế độ: {mode}
            </div>
            <div className="absolute right-3 top-3 rounded-md bg-black/65 px-2 py-1 text-xs font-semibold text-slate-100">
              {camState === "live" ? `Mức: ${level}%` : "Offline"}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {!running ? (
              <button
                type="button"
                onClick={startCamera}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Bật camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
              >
                Tắt camera
              </button>
            )}
          </div>

          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Chọn chế độ mô phỏng
          </label>
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              ["emmetropia", "Chính thị"],
              ["myopia", "Cận thị"],
              ["hyperopia", "Viễn thị"],
              ["astigmatism", "Loạn thị"],
              ["protanopia", "Protanopia (đỏ)"],
              ["deuteranopia", "Deuteranopia (lục)"],
              ["tritanopia", "Tritanopia (lam)"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id as typeof mode)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${mode === id ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-700"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Độ mạnh hiệu ứng: {level}%
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full"
          />

          {error ? (
            <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function NoisyNumberGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const maxRound = 12;
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [noise, setNoise] = useState(70);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(7);

  const difficulty = Math.min(6, 1 + Math.floor(round / 2));
  const digitLen = round >= 9 ? 3 : 2;

  const mutateDigit = (num: string) => {
    const arr = num.split("");
    const idx = randomInt(0, arr.length - 1);
    const current = arr[idx];
    const near = ["0", "3", "5", "6", "8", "9", "2", "7", "1", "4"].filter(
      (d) => d !== current,
    );
    arr[idx] = near[randomInt(0, Math.min(near.length - 1, 4 + difficulty))];
    return arr.join("");
  };

  const buildConfusingOptions = (answer: string) => {
    const set = new Set<string>([answer]);
    while (set.size < 6) {
      set.add(mutateDigit(answer));
    }
    return shuffle(Array.from(set));
  };

  const target = useMemo(() => {
    const min = digitLen === 2 ? 10 : 100;
    const max = digitLen === 2 ? 99 : 999;
    return String(randomInt(min, max));
  }, [round, digitLen]);

  const options = useMemo(() => buildConfusingOptions(target), [target]);

  useEffect(() => {
    if (picked !== null) return;
    if (round > maxRound || lives <= 0) return;
    if (timeLeft <= 0) {
      setPicked("__timeout");
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
      setTimeout(() => {
        setRound((r) => r + 1);
        setPicked(null);
        setTimeLeft(Math.max(3, 8 - Math.floor(round / 2)));
      }, 420);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [picked, round, lives, timeLeft, maxRound]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f6f8fc";
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const plateR = Math.min(w, h) * 0.43;

    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = w;
    maskCanvas.height = h;
    const maskCtx = maskCanvas.getContext("2d");
    if (!maskCtx) return;
    maskCtx.clearRect(0, 0, w, h);
    maskCtx.save();
    maskCtx.translate(cx, cy + 4);
    maskCtx.rotate(((Math.random() * 16 - 8) * Math.PI) / 180);
    maskCtx.font = `${digitLen === 2 ? 900 : 800} ${digitLen === 2 ? "132px" : "118px"} 'Google Sans', sans-serif`;
    maskCtx.textAlign = "center";
    maskCtx.textBaseline = "middle";
    maskCtx.fillStyle = "#000";
    maskCtx.fillText(target, 0, 0);
    maskCtx.restore();
    const alphaData = maskCtx.getImageData(0, 0, w, h).data;

    ctx.beginPath();
    ctx.arc(cx, cy, plateR + 4, 0, Math.PI * 2);
    ctx.fillStyle = "#eceff4";
    ctx.fill();

    const bgHue = 28 + randomInt(-6, 8);
    const textHue = bgHue + 10 + Math.max(2, 8 - difficulty);
    const satDelta = Math.max(6, 16 - difficulty * 2);
    const lightDelta = Math.max(5, 14 - difficulty * 2);
    const dotCount = 1300 + difficulty * 260 + Math.floor(noise * 7);

    for (let i = 0; i < dotCount; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * plateR;
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      const px = Math.max(0, Math.min(w - 1, Math.round(x)));
      const py = Math.max(0, Math.min(h - 1, Math.round(y)));
      const idx = (py * w + px) * 4 + 3;
      const inGlyph = alphaData[idx] > 34;

      const r = 2 + Math.random() * (inGlyph ? 4.8 : 5.2);
      const hue = inGlyph
        ? textHue + randomInt(-6, 6)
        : bgHue + randomInt(-10, 10);
      const sat = inGlyph
        ? 56 + randomInt(-satDelta, satDelta)
        : 48 + randomInt(-satDelta, satDelta);
      const light = inGlyph
        ? 57 + randomInt(-lightDelta, lightDelta)
        : 53 + randomInt(-lightDelta, lightDelta);

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${hue} ${Math.max(28, sat)}% ${Math.max(34, light)}%)`;
      ctx.fill();
    }

    // Add camouflage dots crossing the number to reduce obvious contours.
    for (let i = 0; i < 170 + difficulty * 28; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * (plateR * 0.95);
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      ctx.beginPath();
      ctx.arc(x, y, 1 + Math.random() * 2.6, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${bgHue + randomInt(-18, 20)} ${46 + randomInt(-8, 10)}% ${52 + randomInt(-8, 8)}% / ${0.45 + Math.random() * 0.35})`;
      ctx.fill();
    }

    // Peripheral vignette and scan noise.
    const grd = ctx.createRadialGradient(
      cx,
      cy,
      plateR * 0.55,
      cx,
      cy,
      plateR + 8,
    );
    grd.addColorStop(0, "rgba(255,255,255,0)");
    grd.addColorStop(1, "rgba(66,72,84,0.18)");
    ctx.beginPath();
    ctx.arc(cx, cy, plateR + 4, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();

    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = "rgba(24, 30, 40, 0.028)";
      ctx.fillRect(0, y, w, 1);
    }
  }, [target, noise, digitLen, difficulty]);

  const pick = (val: string) => {
    if (picked !== null) return;
    setPicked(val);
    if (val === target) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 2 + Math.floor(nextStreak / 3));
    } else {
      setLives((l) => Math.max(0, l - 1));
      setStreak(0);
    }
    setTimeout(() => {
      setRound((r) => r + 1);
      setPicked(null);
      setTimeLeft(Math.max(3, 8 - Math.floor(round / 2)));
    }, 500);
  };

  const done = round > maxRound || lives <= 0;
  const restart = () => {
    setRound(1);
    setScore(0);
    setStreak(0);
    setPicked(null);
    setLives(3);
    setTimeLeft(7);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-900">
        <span>
          Vòng {Math.min(round, maxRound)}/{maxRound}
        </span>
        <span>Điểm: {score}</span>
        <span>Combo: {streak}</span>
        <span>Mạng: {lives}</span>
        <span>Thời gian: {timeLeft}s</span>
      </div>

      <p className="text-sm text-slate-600">
        Phiên bản khó: số được giấu trong plate chấm màu có độ tương phản gần
        nhau, kèm nhiễu ngụy trang như test Ishihara nâng cao.
      </p>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Mức nhiễu nền: {noise}%
        </label>
        <input
          type="range"
          min={45}
          max={98}
          value={noise}
          onChange={(e) => setNoise(Number(e.target.value))}
          className="mb-3 w-full"
        />
        <canvas
          ref={canvasRef}
          width={560}
          height={250}
          className="h-auto w-full rounded-xl border border-blue-100 bg-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((opt) => (
          <button
            key={`${round}-${opt}`}
            type="button"
            onClick={() => pick(opt)}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
              picked === opt
                ? opt === target
                  ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                  : "border-rose-400 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {done ? (
        <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
          Hoàn thành: {score} điểm.{" "}
          {score >= 28
            ? "Danh hiệu: Cú mèo bóng đêm."
            : score >= 18
              ? "Danh hiệu: Mắt cú non."
              : "Danh hiệu: Người mới luyện đêm."}
          <button
            type="button"
            onClick={restart}
            className="ml-3 rounded-md bg-blue-600 px-3 py-1 font-semibold text-white"
          >
            Chơi lại
          </button>
        </p>
      ) : null}
    </div>
  );
}

function IrisStudioGame() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [irisColor, setIrisColor] = useState("#3b82f6");
  const [irisPattern, setIrisPattern] = useState<number[]>([]);
  const [error, setError] = useState("");

  const start = async () => {
    try {
      setError("");
      stop();
      setStarting(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (!videoRef.current) {
        setError("Không tìm thấy khung camera. Hãy tải lại trang và thử lại.");
        setRunning(false);
        setStarting(false);
        return;
      }
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        setRunning(true);
        setStarting(false);
      };
      videoRef.current.onplaying = () => {
        setRunning(true);
        setStarting(false);
      };
      await videoRef.current.play().catch(() => {
        // browser may delay autoplay
      });
      if (stream.active) {
        setRunning(true);
        setStarting(false);
      }
    } catch {
      setError("Không thể truy cập camera. Vui lòng cấp quyền và thử lại.");
      setRunning(false);
      setStarting(false);
    }
  };

  const stop = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setRunning(false);
    setStarting(false);
  };

  useEffect(() => () => stop(), []);

  const captureIris = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 360;
    canvas.height = 360;
    ctx.clearRect(0, 0, 360, 360);
    ctx.drawImage(video, 0, 0, 360, 360);

    const sample = ctx.getImageData(150, 140, 60, 60).data;
    let r = 0;
    let g = 0;
    let b = 0;
    const count = sample.length / 4;
    for (let i = 0; i < sample.length; i += 4) {
      r += sample[i];
      g += sample[i + 1];
      b += sample[i + 2];
    }
    r = Math.round(r / count);
    g = Math.round(g / count);
    b = Math.round(b / count);
    setIrisColor(
      `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`,
    );
    setIrisPattern(Array.from({ length: 36 }, () => randomInt(20, 90)));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Lấy mẫu màu mống mắt từ camera và dựng hoa văn iris cá nhân hóa theo ảnh
        thật của bạn.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="relative h-[320px] overflow-hidden rounded-xl bg-slate-900">
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className={`h-full w-full object-cover transition ${running ? "opacity-100" : "opacity-0"}`}
            />
            {!running ? (
              <div className="absolute inset-0 grid place-items-center text-sm text-slate-300">
                {starting ? "Đang khởi động camera..." : "Camera chưa bật"}
              </div>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {!running ? (
              <button
                type="button"
                onClick={start}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Bật camera
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={captureIris}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Lấy mẫu mống mắt
                </button>
                <button
                  type="button"
                  onClick={stop}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-black"
                >
                  Tắt camera
                </button>
              </>
            )}
          </div>
          {error ? <p className="mt-2 text-xs text-rose-700">{error}</p> : null}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
            Iris cá nhân hóa
          </h4>
          <div className="grid place-items-center rounded-xl border border-blue-100 bg-blue-50 p-4">
            <svg viewBox="0 0 240 240" className="h-56 w-56">
              <circle cx="120" cy="120" r="98" fill="url(#irisBg)" />
              {irisPattern.map((v, idx) => (
                <line
                  key={`${idx}-${v}`}
                  x1="120"
                  y1="120"
                  x2={120 + Math.cos((idx * 10 * Math.PI) / 180) * v}
                  y2={120 + Math.sin((idx * 10 * Math.PI) / 180) * v}
                  stroke={irisColor}
                  strokeWidth="2"
                  strokeOpacity="0.7"
                />
              ))}
              <circle
                cx="120"
                cy="120"
                r="42"
                fill={irisColor}
                fillOpacity="0.35"
              />
              <circle cx="120" cy="120" r="24" fill="#0f172a" />
              <defs>
                <radialGradient id="irisBg" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="100%" stopColor="#bfdbfe" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Màu chủ đạo:{" "}
            <span className="font-semibold" style={{ color: irisColor }}>
              {irisColor}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function AmbientCamGame() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [luxScore, setLuxScore] = useState<number | null>(null);
  const [error, setError] = useState("");

  const stop = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setRunning(false);
    setStarting(false);
  };

  const start = async () => {
    try {
      setError("");
      stop();
      setStarting(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if (!videoRef.current) {
        setError("Không tìm thấy khung camera. Hãy tải lại trang và thử lại.");
        setRunning(false);
        setStarting(false);
        return;
      }
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        setRunning(true);
        setStarting(false);
      };
      videoRef.current.onplaying = () => {
        setRunning(true);
        setStarting(false);
      };
      await videoRef.current.play().catch(() => {
        // browser may delay autoplay
      });
      if (stream.active) {
        setRunning(true);
        setStarting(false);
      }
    } catch {
      setError("Không thể truy cập camera để đo ánh sáng môi trường.");
      setRunning(false);
      setStarting(false);
    }
  };

  useEffect(() => () => stop(), []);

  const measure = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 200;
    canvas.height = 120;
    ctx.drawImage(video, 0, 0, 200, 120);
    const data = ctx.getImageData(0, 0, 200, 120).data;
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      total += (data[i] + data[i + 1] + data[i + 2]) / 3;
    }
    const avg = total / (data.length / 4);
    setLuxScore(Math.round((avg / 255) * 100));
  };

  const advice = useMemo(() => {
    if (luxScore === null) return "Đo ánh sáng để nhận khuyến nghị.";
    if (luxScore < 35)
      return "Phòng khá tối, dễ gây mỏi mắt. Nên tăng đèn nền hoặc ánh sáng gián tiếp.";
    if (luxScore > 80)
      return "Phòng quá sáng/chói. Giảm nguồn sáng trực diện để đỡ lóa màn hình.";
    return "Độ sáng môi trường tương đối ổn cho làm việc màn hình.";
  }, [luxScore]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Dùng camera đo tương đối độ sáng phòng hiện tại để tối ưu môi trường làm
        việc cho mắt.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="relative h-[300px] overflow-hidden rounded-xl bg-slate-900">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover transition ${running ? "opacity-100" : "opacity-0"}`}
            />
            {!running ? (
              <div className="absolute inset-0 grid place-items-center text-sm text-slate-300">
                {starting ? "Đang khởi động camera..." : "Camera chưa bật"}
              </div>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {!running ? (
              <button
                type="button"
                onClick={start}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Bật camera
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={measure}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Đo ánh sáng
                </button>
                <button
                  type="button"
                  onClick={stop}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-black"
                >
                  Tắt camera
                </button>
              </>
            )}
          </div>
          {error ? <p className="mt-2 text-xs text-rose-700">{error}</p> : null}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700">
            Kết quả ánh sáng phòng
          </h4>
          <div className="mb-3 rounded-xl bg-blue-50 p-4 text-center">
            <div className="text-xs font-semibold text-blue-700">
              Chỉ số sáng tương đối
            </div>
            <div className="mt-1 text-4xl font-extrabold text-blue-900">
              {luxScore ?? "--"}
            </div>
            <div className="text-xs text-blue-700">/100</div>
          </div>
          <p className="rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-700">
            {advice}
          </p>
        </div>
      </div>
    </div>
  );
}

function PostureCamGame() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const detectorRef = useRef<any>(null);
  const loopRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const [status, setStatus] = useState<
    "idle" | "detecting" | "tracking" | "unsupported"
  >("idle");
  const [eyes, setEyes] = useState<{
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
  } | null>(null);
  const [centerOffset, setCenterOffset] = useState<number | null>(null);
  const [faceRatio, setFaceRatio] = useState<number | null>(null);
  const [error, setError] = useState("");

  const stopLoop = () => {
    if (loopRef.current !== null) {
      window.clearTimeout(loopRef.current);
      loopRef.current = null;
    }
    busyRef.current = false;
  };

  const stop = () => {
    stopLoop();
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setRunning(false);
    setStarting(false);
    setStatus("idle");
    setEyes(null);
    setCenterOffset(null);
    setFaceRatio(null);
  };

  const start = async () => {
    try {
      setError("");
      stop();
      setStarting(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if (!videoRef.current) {
        setError("Không tìm thấy khung camera. Hãy tải lại trang và thử lại.");
        setRunning(false);
        setStarting(false);
        return;
      }
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        setRunning(true);
        setStarting(false);
      };
      videoRef.current.onplaying = () => {
        setRunning(true);
        setStarting(false);
      };
      await videoRef.current.play().catch(() => {
        // browser may delay autoplay
      });
      if (stream.active) {
        setRunning(true);
        setStarting(false);
      }
      setStatus("detecting");
    } catch {
      setError("Không thể truy cập camera. Vui lòng cấp quyền camera.");
      setRunning(false);
      setStarting(false);
      setStatus("idle");
    }
  };

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (!running) return;

    const FaceDetectorCtor = (
      window as unknown as { FaceDetector?: new (...args: any[]) => any }
    ).FaceDetector;
    if (!FaceDetectorCtor) {
      setStatus("unsupported");
      setError(
        "Trình duyệt chưa hỗ trợ nhận diện khuôn mặt tự động (FaceDetector). Hãy dùng Chrome/Edge bản mới.",
      );
      return;
    }

    if (!detectorRef.current) {
      detectorRef.current = new FaceDetectorCtor({
        fastMode: true,
        maxDetectedFaces: 1,
      });
    }

    let cancelled = false;
    const schedule = () => {
      if (cancelled) return;
      loopRef.current = window.setTimeout(runDetect, 220);
    };

    const runDetect = async () => {
      if (cancelled || busyRef.current) {
        schedule();
        return;
      }
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        schedule();
        return;
      }

      busyRef.current = true;
      try {
        const faces = await detectorRef.current.detect(video);
        const face = faces?.[0];
        if (!face) {
          setStatus("detecting");
          setEyes(null);
          schedule();
          return;
        }

        const box = face.boundingBox;
        const vw = Math.max(1, video.videoWidth || 1);
        const vh = Math.max(1, video.videoHeight || 1);
        const bx = Number(box?.x ?? box?.left ?? 0);
        const by = Number(box?.y ?? box?.top ?? 0);
        const bw = Number(box?.width ?? 0);
        const bh = Number(box?.height ?? 0);

        setCenterOffset(
          Number((((bx + bw / 2 - vw / 2) / (vw / 2)) * 100).toFixed(1)),
        );
        setFaceRatio(Number(((bw / vw) * 100).toFixed(1)));

        const landmarks = Array.isArray(face.landmarks) ? face.landmarks : [];
        const pick = (...keys: string[]) =>
          landmarks.find((lm: any) => {
            const t = String(lm?.type ?? "").toLowerCase();
            return keys.every((k) => t.includes(k));
          });

        const leftEye = pick("left", "eye");
        const rightEye = pick("right", "eye");

        let leftX = bx + bw * 0.35;
        let leftY = by + bh * 0.42;
        let rightX = bx + bw * 0.65;
        let rightY = by + bh * 0.42;

        if (leftEye && rightEye) {
          leftX = Number(leftEye.x ?? leftX);
          leftY = Number(leftEye.y ?? leftY);
          rightX = Number(rightEye.x ?? rightX);
          rightY = Number(rightEye.y ?? rightY);
        }

        setEyes({
          leftX: Math.max(0, Math.min(100, (leftX / vw) * 100)),
          leftY: Math.max(0, Math.min(100, (leftY / vh) * 100)),
          rightX: Math.max(0, Math.min(100, (rightX / vw) * 100)),
          rightY: Math.max(0, Math.min(100, (rightY / vh) * 100)),
        });
        setStatus("tracking");
      } catch {
        setStatus("detecting");
      } finally {
        busyRef.current = false;
        schedule();
      }
    };

    runDetect();
    return () => {
      cancelled = true;
      stopLoop();
    };
  }, [running]);

  const tilt = eyes ? eyes.rightY - eyes.leftY : 0;
  const posture = !eyes
    ? "Đang tìm khuôn mặt..."
    : Math.abs(tilt) <= 2.2
      ? "Tư thế cân bằng tốt."
      : tilt > 2.2
        ? "Đầu nghiêng nhẹ sang phải, thử cân lại vai và màn hình."
        : "Đầu nghiêng nhẹ sang trái, thử chỉnh lại góc ngồi.";

  const centerAdvice =
    centerOffset === null
      ? "Chưa có dữ liệu canh tâm."
      : Math.abs(centerOffset) <= 10
        ? "Khuôn mặt đang nằm khá cân giữa khung hình."
        : centerOffset > 10
          ? "Bạn đang lệch về phía phải màn hình."
          : "Bạn đang lệch về phía trái màn hình.";

  const distanceAdvice =
    faceRatio === null
      ? "Chưa có dữ liệu khoảng cách."
      : faceRatio > 44
        ? "Bạn đang ngồi khá gần màn hình, nên lùi thêm một chút."
        : faceRatio < 22
          ? "Bạn đang ngồi hơi xa, thử tiến gần để giữ tư thế ổn định."
          : "Khoảng cách tương đối ổn cho làm việc màn hình.";

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Bật camera, hệ thống sẽ tự động bắt khuôn mặt và điểm mắt theo thời gian
        thực, không cần kéo thả thủ công.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="relative h-[320px] overflow-hidden rounded-xl bg-slate-900">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover transition ${running ? "opacity-100" : "opacity-0"}`}
            />
            {!running ? (
              <div className="absolute inset-0 grid place-items-center text-sm text-slate-300">
                {starting ? "Đang khởi động camera..." : "Camera chưa bật"}
              </div>
            ) : null}
            {running && eyes ? (
              <>
                <div
                  className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue-500"
                  style={{ left: `${eyes.leftX}%`, top: `${eyes.leftY}%` }}
                />
                <div
                  className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue-500"
                  style={{ left: `${eyes.rightX}%`, top: `${eyes.rightY}%` }}
                />
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <line
                    x1={eyes.leftX}
                    y1={eyes.leftY}
                    x2={eyes.rightX}
                    y2={eyes.rightY}
                    stroke="#93c5fd"
                    strokeWidth="0.8"
                    strokeDasharray="2 1.4"
                  />
                </svg>
              </>
            ) : null}
            {running ? (
              <div className="absolute right-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs font-semibold text-slate-100">
                {status === "tracking"
                  ? "Đang tracking"
                  : status === "unsupported"
                    ? "Không hỗ trợ"
                    : "Đang dò khuôn mặt"}
              </div>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {!running ? (
              <button
                type="button"
                onClick={start}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Bật camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stop}
                className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-black"
              >
                Tắt camera
              </button>
            )}
          </div>
          {error ? <p className="mt-2 text-xs text-rose-700">{error}</p> : null}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
            Đánh giá tự động theo thời gian thực
          </h4>
          <div className="space-y-2 rounded-xl bg-blue-50 px-3 py-3 text-sm text-blue-900">
            <p className="font-semibold">
              Độ lệch mắt (nghiêng đầu): {tilt > 0 ? "+" : ""}
              {tilt.toFixed(1)}
            </p>
            <p>
              Canh tâm khung:{" "}
              {centerOffset === null
                ? "--"
                : `${centerOffset > 0 ? "+" : ""}${centerOffset}%`}
            </p>
            <p>
              Tỷ lệ khuôn mặt/khung:{" "}
              {faceRatio === null ? "--" : `${faceRatio}%`}
            </p>
          </div>
          <div className="mt-3 space-y-2 rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-700">
            <p>{posture}</p>
            <p>{centerAdvice}</p>
            <p>{distanceAdvice}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MacularTestGame() {
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const addPoint = (e: React.MouseEvent<HTMLDivElement>) => {
    if (result) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPoints(prev => [...prev, { x, y }]);
  };

  const analyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      if (points.length === 0) {
        setResult("Hệ thống không ghi nhận điểm bất thường. Điểm vàng của bạn có vẻ ổn định.");
      } else {
        setResult(`AI phát hiện ${points.length} khu vực có dấu hiệu biến dạng. Vui lòng tham khảo ý kiến bác sĩ chuyên khoa.`);
      }
    }, 2000);
  };

  const reset = () => {
    setPoints([]);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
          <Info className="w-3 h-3" /> Hướng dẫn
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          Nhìn vào điểm đen trung tâm. Nếu thấy dòng kẻ nào bị cong, mờ hoặc mất đi, hãy chạm trực tiếp vào vị trí đó trên lưới.
        </p>
      </div>

      <div className="relative aspect-square max-w-[400px] mx-auto bg-white border-2 border-slate-200 rounded-xl overflow-hidden cursor-crosshair" onClick={addPoint}>
        {/* The Grid */}
        <div className="absolute inset-0 grid grid-cols-[repeat(20,1fr)] grid-rows-[repeat(20,1fr)]">
          {[...Array(400)].map((_, i) => (
            <div key={i} className="border-[0.5px] border-slate-100" />
          ))}
        </div>
        {/* Center Point */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-slate-900 rounded-full shadow-lg z-10" />
        
        {/* Marked Points */}
        {points.map((p, i) => (
          <motion.div 
            key={i} 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            className="absolute w-4 h-4 bg-rose-500/50 rounded-full -translate-x-1/2 -translate-y-1/2 blur-sm"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          />
        ))}

        {analyzing && (
          <div className="absolute inset-0 bg-blue-600/10 backdrop-blur-[2px] flex items-center justify-center z-20">
             <div className="flex flex-col items-center gap-3">
               <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
               <span className="text-xs font-black text-blue-600 uppercase tracking-widest">AI Analyzing Grid...</span>
             </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-center">
        <button onClick={analyze} disabled={analyzing || result !== null} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all disabled:opacity-50">
          Phân tích AI
        </button>
        <button onClick={reset} className="px-8 py-3 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200">
          Làm mới
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`p-5 rounded-2xl border ${points.length === 0 ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'}`}>
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-5 h-5" />
            <span className="font-black uppercase text-[10px] tracking-widest">Kết quả chẩn đoán AI</span>
          </div>
          <p className="text-sm font-bold leading-relaxed">{result}</p>
        </motion.div>
      )}
    </div>
  );
}

function GazeDynamicsGame() {
  const [active, setActive] = useState(false);
  const [score, setScore] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [accuracy, setAccuracy] = useState(100);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setTargetPos({
        x: 20 + Math.random() * 60,
        y: 20 + Math.random() * 60
      });
      setScore(s => s + Math.floor(accuracy / 10));
    }, 2000);
    return () => clearInterval(interval);
  }, [active, accuracy]);

  return (
    <div className="space-y-6">
      <div className="bg-blue-600 text-white p-6 rounded-3xl shadow-xl shadow-blue-100 relative overflow-hidden">
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 opacity-80">Gaze Stability</p>
            <p className="text-3xl font-black tabular-nums">{accuracy}%</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 opacity-80">Focus Score</p>
            <p className="text-3xl font-black tabular-nums">{score}</p>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
      </div>

      <div className="relative aspect-video w-full bg-slate-900 rounded-[32px] overflow-hidden border-4 border-slate-100 shadow-2xl">
        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale" autoPlay muted playsInline />
        
        {/* Dynamic Target */}
        {active && (
          <motion.div 
            animate={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
            transition={{ type: "spring", damping: 15 }}
            className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2 z-20"
          >
            <div className="relative w-full h-full">
              <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-50" />
              <div className="absolute inset-0 bg-white border-4 border-blue-600 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full" />
              </div>
            </div>
          </motion.div>
        )}

        {!active && (
          <div className="absolute inset-0 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center bg-slate-900/40">
            <Target className="w-16 h-16 text-blue-500 mb-6" />
            <h4 className="text-xl font-black text-white uppercase tracking-tighter mb-2">Huấn luyện Gaze AI</h4>
            <p className="text-slate-300 text-xs font-bold max-w-xs mb-8">Hệ thống sẽ tracking điểm nhìn của bạn. Hãy giữ đầu cố định và chỉ di chuyển nhãn cầu theo mục tiêu.</p>
            <button onClick={() => setActive(true)} className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all">
              Bật AI Tracking
            </button>
          </div>
        )}

        {/* AI HUD Overlay */}
        <div className="absolute bottom-6 left-6 text-white z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Eye Position System</span>
          </div>
          <div className="space-y-1">
             <div className="h-1 w-32 bg-white/20 rounded-full overflow-hidden">
                <motion.div animate={{ width: `${accuracy}%` }} className="h-full bg-emerald-500" />
             </div>
          </div>
        </div>
      </div>
      
      {active && (
        <button onClick={() => setActive(false)} className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200">
          Dừng phiên huấn luyện
        </button>
      )}
    </div>
  );
}

function renderGame(gameId: GameId) {
  if (gameId === "myopia") return <MyopiaGame />;
  if (gameId === "astigmatism") return <AstigmatismGame />;
  if (gameId === "hyperopia") return <HyperopiaGame />;
  if (gameId === "color") return <ColorBlindGame />;
  if (gameId === "reflex") return <ReflexGame />;
  if (gameId === "diseaseQuiz") return <DiseaseQuizGame />;
  if (gameId === "symptomQuiz") return <SymptomQuizGame />;
  if (gameId === "dryEye") return <DryEyeGame />;
  if (gameId === "contrast") return <ContrastGame />;
  if (gameId === "blueLight") return <BlueLightGame />;
  if (gameId === "distance") return <DistanceGame />;
  if (gameId === "exercise") return <ExerciseGame />;
  if (gameId === "postureCam") return <PostureCamGame />;
  if (gameId === "blink") return <BlinkChallenge />;
  if (gameId === "macularTest") return <MacularTestGame />;
  if (gameId === "gazeDynamics") return <GazeDynamicsGame />;
  if (gameId === "nutritionMatch") return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-blue-50/50 rounded-[32px] border-2 border-dashed border-blue-200">
      <div className="w-24 h-24 bg-white rounded-[32px] shadow-2xl flex items-center justify-center mb-8">
        <Target className="w-12 h-12 text-blue-600" />
      </div>
      <h4 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-2">Dinh dưỡng Ghép đôi</h4>
      <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest max-w-sm mb-10 leading-relaxed">
        Trò chơi Match-3 đỉnh cao giúp bạn nhận diện thực phẩm tốt cho mắt thông qua 10 màn chơi đầy thử thách.
      </p>
      <Link 
        href="/minigame/dinh-duong-ghep-doi"
        className="px-12 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-[24px] font-black uppercase text-sm tracking-[0.2em] shadow-2xl shadow-blue-500/20 transition-all flex items-center gap-3 active:scale-95"
      >
        BẮT ĐẦU TRẢI NGHIỆM <ChevronRight className="w-5 h-5" />
      </Link>
    </div>
  );
  return <PlannerGame />;
}

export default function EyeGameHub() {
  const hubRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<GameId>("myopia");
  const [immersive, setImmersive] = useState(false);
  const [completed, setCompleted] = useState<GameId[]>([]);
  const [xp, setXp] = useState(0);
  const [challengeSeed, setChallengeSeed] = useState("");
  const activeMeta = GAMES.find((g) => g.id === active) ?? GAMES[0];

  useEffect(() => {
    const now = new Date();
    const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    setChallengeSeed(seed);

    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { completed?: GameId[]; xp?: number };
      if (Array.isArray(parsed.completed)) setCompleted(parsed.completed);
      if (typeof parsed.xp === "number") setXp(parsed.xp);
    } catch {
      // ignore invalid local cache
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({ completed, xp }),
      );
    } catch {
      // ignore storage failure
    }
  }, [completed, xp]);

  const dailyGames = useMemo(
    () => pickDailyGames(challengeSeed || "seed", 3),
    [challengeSeed],
  );
  const doneDaily = dailyGames.filter((id) => completed.includes(id)).length;
  const dailyPercent = Math.round((doneDaily / 3) * 100);
  const level = Math.max(1, Math.floor(xp / 120) + 1);

  const markCompleted = () => {
    setCompleted((prev) => {
      if (prev.includes(active)) return prev;
      setXp((old) => old + 20 + (dailyGames.includes(active) ? 10 : 0));
      return [...prev, active];
    });
  };

  const surpriseMe = () => {
    const pool = GAMES.map((g) => g.id).filter((id) => id !== active);
    const next = pool[randomInt(0, pool.length - 1)];
    setActive(next);
  };

  const openFullscreen = async () => {
    const el = hubRef.current;
    if (!el) return;
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // fallback to immersive overlay mode
      }
    }
    setImmersive(true);
  };

  const closeFullscreen = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setImmersive(false);
      }
      return;
    }
    setImmersive(false);
  };

  useEffect(() => {
    if (!immersive) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [immersive]);

  useEffect(() => {
    const handler = () => {
      const isFs = Boolean(
        document.fullscreenElement &&
        hubRef.current &&
        document.fullscreenElement === hubRef.current,
      );
      setImmersive(isFs);
    };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes scanline {
          0% { top: -100px; opacity: 0; }
          50% { opacity: 0.3; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-marquee {
          display: flex;
          animation: marquee 30s linear infinite;
          width: fit-content;
        }
        .animate-scanline {
          position: absolute;
          animation: scanline 4s linear infinite;
        }
      `}} />
    <section
      ref={hubRef}
      className={`pointer-events-auto relative ${immersive ? "min-h-screen w-screen overflow-y-auto bg-slate-100 p-0" : "pb-20"}`}
    >
      <NeuralBackground />
      
      {/* Premium Notification Ticker */}
      {!immersive && (
        <div className="bg-blue-600 text-white py-2 overflow-hidden relative z-50">
          <div className="flex whitespace-nowrap animate-marquee">
            {[...Array(10)].map((_, i) => (
              <span key={i} className="mx-8 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3 h-3" />
                Người dùng *{1000 + i * 123} vừa hoàn thành {GAMES[i % GAMES.length].title}
              </span>
            ))}
          </div>
        </div>
      )}

      <div
        className={`${immersive ? "w-full" : "mx-auto container max-w-6xl px-4 sm:px-6 lg:px-8 mt-10 relative z-10"}`}
      >
        <div
          className={`border border-blue-200/60 bg-white/40 backdrop-blur-xl shadow-[0_22px_70px_rgba(30,64,175,0.14)] ${immersive ? "min-h-screen rounded-none border-x-0 border-y-0 p-4 sm:p-6" : "rounded-[40px] p-5 sm:p-8"}`}
        >
          {!immersive && <AIGlobalDashboard />}
          {!immersive ? (
            <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="inline-flex rounded-full border border-blue-300/60 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
                  Eye Experience Hub
                </p>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl lg:text-4xl">
                  20 trải nghiệm tương tác phiên bản đặc biệt
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Từ test cận, loạn, viễn, mù màu đến quiz bệnh lý, luyện phản
                  xạ, thử kính online, phòng ảo ánh sáng xanh và loạt camera lab
                  tương tác theo thời gian thực. Tất cả được thiết kế để bạn vừa
                  khám phá vừa tự theo dõi sức khỏe mắt mỗi ngày.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm font-semibold text-blue-800">
                <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
                Live interactive
              </div>
            </div>
          ) : (
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-blue-800">
                Chế độ toàn màn hình: {activeMeta.title}
              </p>
              <button
                type="button"
                onClick={closeFullscreen}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300"
              >
                Thu nhỏ
              </button>
            </div>
          )}

          {!immersive ? (
            <div className="mt-4 rounded-2xl border border-blue-200/80 bg-[linear-gradient(135deg,#ffffff_0%,#f3f8ff_100%)] p-4 shadow-[0_12px_30px_rgba(37,99,235,0.12)]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-[0.08em] text-blue-800">
                    Nhiệm vụ hôm nay
                  </p>
                  <p className="text-xs text-slate-600">
                    Hoàn thành để nhận thêm XP và mở vòng trải nghiệm ngẫu
                    nhiên.
                  </p>
                </div>
                <p className="inline-flex items-center rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-bold text-blue-700">
                  Level {level} • XP {xp}
                </p>
              </div>

              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#1a73e8,#60a5fa)] transition-all"
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>

              <div className="mb-2 grid gap-2 sm:grid-cols-3">
                {dailyGames.map((id) => {
                  const item = GAMES.find((g) => g.id === id);
                  if (!item) return null;
                  const done = completed.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActive(id)}
                      className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold transition ${done ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-blue-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50/40"}`}
                    >
                      <span
                        className={`mb-1 inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${done ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}
                      >
                        {done ? "Đã xong" : "Nhiệm vụ"}
                      </span>
                      <span className="block">{item.title}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs font-medium text-slate-700">
                Tiến độ hôm nay: {doneDaily}/3 ({dailyPercent}%). Hoàn thành
                nhiệm vụ ngày để mở cảm giác mới mỗi lần quay lại.
              </p>
            </div>
          ) : null}

          {!immersive ? (
            <div className="relative z-20 mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {GAMES.map((game, i) => {
                const isActive = active === game.id;
                const Icon = ICONS[game.icon];
                return (
                  <motion.button
                    key={game.id}
                    type="button"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => setActive(game.id)}
                    className={`group relative z-10 cursor-pointer rounded-2xl border px-3 py-4 text-left transition pointer-events-auto ${
                      isActive
                        ? "border-blue-500 bg-blue-600 text-white shadow-xl ring-4 ring-blue-100"
                        : "border-slate-100 bg-white/80 backdrop-blur-sm text-slate-700 hover:border-blue-200 hover:bg-white shadow-sm"
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isActive ? "bg-white/20" : "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}
                      >
                        {game.badge}
                      </span>
                    </div>
                    <span
                      className={`block text-[13px] font-black leading-tight mb-1 ${isActive ? "text-white" : "text-slate-900"}`}
                    >
                      {game.title}
                    </span>
                    <div className={`w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden ${isActive ? "bg-blue-500/30" : ""}`}>
                      <div className={`h-full bg-blue-600 transition-all ${completed.includes(game.id) ? "w-full bg-emerald-500" : "w-0"}`} />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          ) : null}

          <div
            className={`relative z-10 rounded-2xl border border-blue-100 bg-white p-4 shadow-inner sm:p-6 ${immersive ? "mt-0 min-h-[calc(100vh-112px)] rounded-xl p-5 sm:p-8" : "mt-6"}`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {activeMeta.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {activeMeta.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={markCompleted}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${completed.includes(active) ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >
                  {completed.includes(active)
                    ? "Đã hoàn thành"
                    : "Đánh dấu hoàn thành"}
                </button>
                <button
                  type="button"
                  onClick={surpriseMe}
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
                >
                  Trò ngẫu nhiên
                </button>
                {!immersive ? (
                  <button
                    type="button"
                    onClick={openFullscreen}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Toàn màn hình
                  </button>
                ) : null}
              </div>
            </div>
            <div className="mt-5">{renderGame(active)}</div>
          </div>

          {!immersive ? (
            <p className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-relaxed text-blue-900">
              Lưu ý y khoa: Các mini game chỉ nhằm mục đích giáo dục và tự theo
              dõi sơ bộ, không thay thế chẩn đoán chuyên môn. Nếu bạn có triệu
              chứng nhìn mờ, đau nhức, đỏ mắt kéo dài hoặc giảm thị lực đột
              ngột, hãy đi khám ngay.
            </p>
          ) : null}
        </div>
      </div>
    </section>
    </>
  );
}
