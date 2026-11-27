/**
 * Chuỗi hero / split đầu trang chủ — dịch tĩnh (không Google Translate DOM).
 * Đồng bộ mã ngôn ngữ với lib/navI18n.ts.
 */

import type { OrcaxLangCode } from "@/lib/navI18n";
import { ORCAX_LANG_CODES } from "@/lib/navI18n";

export type HomeLandingStrings = {
  heroLine1: string;
  heroMark: string;
  bannerSub: string;
  getStarted: string;
  tickerLabelTech: string;
  tickerAdvanced: string;
  tickerLabelExperience: string;
  tickerSpace: string;
  tickerLabelDuty: string;
  tickerEthics: string;
  split360Subtitle: string;
  split360Title: string;
  split360Body: string;
  split360Cta: string;
  splitGameSubtitle: string;
  splitGameTitle: string;
  splitGameBody: string;
  splitGameCta: string;
};

const VI: HomeLandingStrings = {
  heroLine1: "Trải Nghiệm Nhãn Khoa",
  heroMark: "Định Dạng Không Gian Số Toàn Diện",
  bannerSub:
    "Dự án hợp tác giữa sinh viên ĐH FPT Cần Thơ và Tập đoàn Y khoa VISI. Chúng tôi xóa bỏ tâm lý lo sợ khi đi khám bệnh bằng mô hình trải nghiệm thực tế ảo 360° kết hợp Audio Guide chuyên nghiệp.",
  getStarted: "Khám phá ngay",
  tickerLabelTech: "Công nghệ",
  tickerAdvanced: "Tiên tiến",
  tickerLabelExperience: "Trải nghiệm",
  tickerSpace: "Không gian",
  tickerLabelDuty: "Trách nhiệm",
  tickerEthics: "Y đức",
  split360Subtitle: "Tour 360° — Audio Guide",
  split360Title: "Tham quan VISI qua không gian 360°",
  split360Body:
    "Nhóm sinh viên ĐH FPT Cần Thơ số hoá toàn bộ không gian VISI Đà Lạt — từ sảnh chờ, phòng khám, phòng đo khúc xạ đến khu phẫu thuật — thành tour thực tế ảo 360° kết hợp Audio Guide chuyên nghiệp. Giúp bệnh nhân làm quen không gian, hiểu rõ quy trình và an tâm tuyệt đối trước khi đến trực tiếp.",
  split360Cta: "Khám phá ngay",
  splitGameSubtitle: "Giải trí & Kiểm tra",
  splitGameTitle: "Mini Game Tương Tác",
  splitGameBody:
    "Hòa mình vào không gian giải trí tương tác kết hợp rèn luyện thị lực. Chinh phục các bài kiểm tra thị giác nhẹ nhàng vui nhộn, vừa giúp bạn thư giãn trong lúc chờ đợi kết quả, vừa giúp đánh giá cơ bản phản xạ của mắt.",
  splitGameCta: "Trải nghiệm Game",
};

const EN: HomeLandingStrings = {
  heroLine1: "Ophthalmology experience",
  heroMark: "A complete digital space format",
  bannerSub:
    "A collaboration between FPT University Can Tho students and VISI Medical Group. We reduce anxiety about eye care with a 360° VR tour and professional audio guides.",
  getStarted: "Explore now",
  tickerLabelTech: "Technology",
  tickerAdvanced: "Advanced",
  tickerLabelExperience: "Experience",
  tickerSpace: "Immersive",
  tickerLabelDuty: "Commitment to",
  tickerEthics: "medical ethics",
  split360Subtitle: "360° tour — Audio guide",
  split360Title: "Visit VISI in a 360° virtual space",
  split360Body:
    "Students digitized the full VISI Da Lat experience—from waiting areas and clinics to refraction and surgery—into a 360° tour with professional narration. Get familiar with the space and feel confident before your visit.",
  split360Cta: "Explore now",
  splitGameSubtitle: "Fun & quick checks",
  splitGameTitle: "Interactive mini games",
  splitGameBody:
    "Relax with light vision games and reaction checks—easy on the eyes, useful while you wait, and a simple way to notice how your eyes respond.",
  splitGameCta: "Play now",
};

const JA: HomeLandingStrings = {
  heroLine1: "眼科での体験",
  heroMark: "包括的なデジタル空間フォーマット",
  bannerSub:
    "カントーFPT大学の学生とVISI医療グループの共同プロジェクトです。360°バーチャルツアーとプロの音声ガイドで、受診への不安をやわらげます。",
  getStarted: "今すぐ見る",
  tickerLabelTech: "技術",
  tickerAdvanced: "先進",
  tickerLabelExperience: "体験",
  tickerSpace: "空間",
  tickerLabelDuty: "責任ある",
  tickerEthics: "医療倫理",
  split360Subtitle: "360°ツアー — オーディオガイド",
  split360Title: "360°でVISIを見学",
  split360Body:
    "ソクトランのVISI院内を待合から診察・屈折測定・手術エリアまで360°化。音声ガイド付きで院内に慣れ、来院前の安心につなげます。",
  split360Cta: "今すぐ見る",
  splitGameSubtitle: "ミニゲーム・簡易チェック",
  splitGameTitle: "インタラクティブミニゲーム",
  splitGameBody:
    "軽い視覚ゲームでリラックスしながら、待ち時間に簡単な反応チェックができます。",
  splitGameCta: "プレイする",
};

const KO: HomeLandingStrings = {
  heroLine1: "안과 체험",
  heroMark: "완전한 디지털 공간 형식",
  bannerSub:
    "FPT대학 깐토 학생들과 VISI 의료그룹의 협력 프로젝트입니다. 360° 가상 투어와 전문 오디오 가이드로 진료 불안을 줄입니다.",
  getStarted: "둘러보기",
  tickerLabelTech: "기술",
  tickerAdvanced: "첨단",
  tickerLabelExperience: "체험",
  tickerSpace: "공간",
  tickerLabelDuty: "책임 있는",
  tickerEthics: "의료 윤리",
  split360Subtitle: "360° 투어 — 오디오 가이드",
  split360Title: "360° 공간에서 VISI 둘러보기",
  split360Body:
    "대기실·진료실·굴절검사·수술 공간까지 VISI 속짱을 360°로 구현했습니다. 전문 나레이션으로 공간을 미리 익히고 방문 전 마음을 안정시키세요.",
  split360Cta: "둘러보기",
  splitGameSubtitle: "미니게임·간단 검사",
  splitGameTitle: "인터랙티브 미니게임",
  splitGameBody:
    "가벼운 시각 게임으로 휴식을 취하고, 대기 시간에 눈 반응을 간단히 확인해 보세요.",
  splitGameCta: "게임하기",
};

const TH: HomeLandingStrings = {
  heroLine1: "ประสบการณ์จักษุวิทยา",
  heroMark: "รูปแบบพื้นที่ดิจิทัลแบบครบวงจร",
  bannerSub:
    "โครงการความร่วมมือระหว่างนักศึกษา FPT Cần Thơ กับ VISI Medical Group เราลดความกังวลก่อนรับบริการด้วยทัวร์ VR 360° และไกด์เสียงมืออาชีพ",
  getStarted: "สำรวจเลย",
  tickerLabelTech: "เทคโนโลยี",
  tickerAdvanced: "ล้ำสมัย",
  tickerLabelExperience: "ประสบการณ์",
  tickerSpace: "พื้นที่",
  tickerLabelDuty: "ความรับผิดชอบ",
  tickerEthics: "จริยธรรมการแพทย์",
  split360Subtitle: "ทัวร์ 360° — ไกด์เสียง",
  split360Title: "ชม VISI ในพื้นที่ 360°",
  split360Body:
    "นักศึกษาดิจิทัลห้องรอ คลินิก ห้องตรวจสายตา และห้องผ่าตัดของ VISI สะเด็จตรัง เป็น 360° พร้อมเสียงบรรยายช่วยให้คุ้นเคยและมั่นใจก่อนมาถึงจริง",
  split360Cta: "สำรวจเลย",
  splitGameSubtitle: "เกมและตรวจเบื้องต้น",
  splitGameTitle: "มินิเกมเชิงโต้ตอบ",
  splitGameBody:
    "ผ่อนคลายด้วยเกมทดสอบสายตาเบา ๆ ระหว่างรอ และเช็กปฏิกิริยาของดวงตาเบื้องต้น",
  splitGameCta: "เล่นเกม",
};

const ZH: HomeLandingStrings = {
  heroLine1: "眼科体验",
  heroMark: "全面的数字空间形态",
  bannerSub:
    "越南FPT大学芹苴学生与VISI医疗集团的合作项目。通过360°虚拟导览与专业语音讲解，缓解就医紧张情绪。",
  getStarted: "立即探索",
  tickerLabelTech: "技术",
  tickerAdvanced: "前沿",
  tickerLabelExperience: "体验",
  tickerSpace: "空间",
  tickerLabelDuty: "坚守",
  tickerEthics: "医德",
  split360Subtitle: "360° 导览 — 语音讲解",
  split360Title: "在360°空间中参观VISI",
  split360Body:
    "团队将朔庄VISI从候诊、门诊、验光到手术区完整数字化为360°漫游，配以专业解说，帮助您在到院前熟悉环境、安心就诊。",
  split360Cta: "立即探索",
  splitGameSubtitle: "娱乐与轻量检测",
  splitGameTitle: "互动小游戏",
  splitGameBody:
    "在轻松的小游戏中放松，同时在等待时完成简单的视觉与反应自测。",
  splitGameCta: "开始游戏",
};

const ID: HomeLandingStrings = {
  heroLine1: "Pengalaman oftalmologi",
  heroMark: "Format ruang digital menyeluruh",
  bannerSub:
    "Kolaborasi mahasiswa FPT Cần Thơ dan Grup Visi MEDIS. Kami mengurangi kecemasan sebelum periksa dengan tur VR 360° dan panduan audio profesional.",
  getStarted: "Jelajahi sekarang",
  tickerLabelTech: "Teknologi",
  tickerAdvanced: "Mutakhir",
  tickerLabelExperience: "Pengalaman",
  tickerSpace: "Ruang",
  tickerLabelDuty: "Tanggung jawab",
  tickerEthics: "etika medis",
  split360Subtitle: "Tur 360° — Panduan audio",
  split360Title: "Jelajahi VISI dalam ruang 360°",
  split360Body:
    "Mahasiswa mendigitalisasi VISI Da Lat dari ruang tunggu, klinik, refraksi hingga OK menjadi tur 360° dengan narasi profesional agar Anda lebih tenang sebelum kunjungan.",
  split360Cta: "Jelajahi sekarang",
  splitGameSubtitle: "Hiburan & cek ringan",
  splitGameTitle: "Mini game interaktif",
  splitGameBody:
    "Bersantai dengan permainan ringan sambil menunggu, sekaligus cek reaksi dasar penglihatan.",
  splitGameCta: "Main sekarang",
};

const KM: HomeLandingStrings = {
  heroLine1: "បទពិសោធន៍ភ្នែក",
  heroMark: "ទ្រង់ទ្រាយលំហឌីជីតាល់ពេញលេញ",
  bannerSub:
    "គម្រោងសហការរវាងនិស្សិត FPT Cần Thơ និងក្រុមវេជ្ជសាស្ត្រ VISI។ យើងកាត់បន្ថយភាពតានតឹងពេលពិនិត្យជំងឺភ្នែក ដោយដំណើរការ VR 360° និងសំឡេងណែនាំវិជ្ជាជីវៈ។",
  getStarted: "រុករកឥឡូវនេះ",
  tickerLabelTech: "បច្ចេកវិទ្យា",
  tickerAdvanced: "ទំនើប",
  tickerLabelExperience: "បទពិសោធន៍",
  tickerSpace: "លំហ",
  tickerLabelDuty: "ការទទួលខុសត្រូវ",
  tickerEthics: "សីលធម៌វេជ្ជសាស្ត្រ",
  split360Subtitle: "Tour 360° — ណែនាំសំឡេង",
  split360Title: "ចូលមើល VISI ក្នុងលំហ 360°",
  split360Body:
    " студент数字化ពេញផ្ទៃកន្លែង VISI Da Lat ពីបន្ទប់រង់ចាំ គ្លីនិក រហូតដល់រោងវះកាត់ ជា tour 360° រួមនឹងសំឡេងណែនាំ ដើម្បីស្រួលចិត្តមុនពេលមកដល់។",
  split360Cta: "រុករកឥឡូវនេះ",
  splitGameSubtitle: "កម្សាន្ត និងពិនិត្យសាកល្បង",
  splitGameTitle: "ហ្គេមខ្នាតតូចអន្តរកម្ម",
  splitGameBody:
    "សម្រាកជាមួយហ្គេមពិនិត្យភ្នែកសាកល្បង ពេលរង់ចាំ និងវាស់ប្រតិកម្មមុខមាត់។",
  splitGameCta: "លេងឥឡូវនេះ",
};

/** Fix KM split360Body - I accidentally mixed Cyrillic "студент" - fix to proper Khmer */
const KM_FIXED: HomeLandingStrings = {
  ...KM,
  split360Body:
    "និស្សិតបានឌីជីថលគ្រប់កន្លែងនៅ VISI Da Lat ពីបន្ទប់រង់ចាំ គ្លីនិក ការវាស់វិសាលភាព រហូតដល់តំបន់វះកាត់ ជាដំណើរការ 360° ជាមួយសំឡេងណែនាំវិជ្ជាជីវៈ ដើម្បីឱ្យអ្នកស្គាល់បរិយាកាសមុនពេលមកដល់។",
};

const HOME_LANDING_I18N: Record<OrcaxLangCode, HomeLandingStrings> = {
  vi: VI,
  en: EN,
  ja: JA,
  ko: KO,
  th: TH,
  "zh-CN": ZH,
  id: ID,
  km: KM_FIXED,
};

export function getHomeLandingStrings(lang: string | null | undefined): HomeLandingStrings {
  const code = (lang || "vi").trim();
  if ((ORCAX_LANG_CODES as readonly string[]).includes(code)) {
    return HOME_LANDING_I18N[code as OrcaxLangCode];
  }
  return VI;
}
