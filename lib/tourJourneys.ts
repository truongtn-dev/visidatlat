/**
 * Hành trình chỉ đường 360° — sơ đồ 2D (minimap) + chuỗi cảnh.
 * Bố cục: Bệnh viện Mắt VISI Đà Lạt (64 Bùi Thị Xuân, Đà Lạt).
 * Chỉnh “rẽ / tiếp theo”: thêm `hintToNext` và `hintPreviewAfterNext` trên từng bước (`TourJourneyStep`).
 * Tọa độ map: 0–100 (x), 0–130 (y), nhìn từ trên — khớp `TourJourneyNavigator`; có mặt bằng thật thì chỉnh `map` + hint.
 */

export type TourJourneyId =
  | "tiep-nhan"
  | "khuc-xa"
  | "chuan-doan"
  | "tieu-phau"
  | "noi-tru";

export type MapPoint = { x: number; y: number };

export type TurnKind = "straight" | "left" | "right" | "uturn";

/** Một đoạn chỉ dẫn (đủ 3 ngôn ngữ như các trường khác). */
export type TourNavHint = { vi: string; en: string; km: string };

export type TourJourneyStep = {
  /** Khớp `SceneId` trong ExperienceImmersiveOutdoor — kiểm tra runtime. */
  sceneId: string;
  map: MapPoint;
  title: { vi: string; en: string; km: string };
  /** Mô tả ngắn cho bệnh nhân (bước hiện tại). */
  caption: { vi: string; en: string; km: string };
  /**
   * Gợi ý tay: từ **bước này** đi tới **bước kế** (thay dòng xanh tự tính từ `map`).
   * Ví dụ: `{ vi: "Đi thẳng về phía cửa kính, vào sảnh", ... }`
   */
  hintToNext?: TourNavHint;
  /**
   * Gợi ý tay: dòng xám “tiếp theo” (sau khi đã tới bước kế, sẽ làm gì tiếp).
   * Ví dụ: `{ vi: "Tiếp theo: rẽ trái về phía quầy lễ tân", ... }`
   */
  hintPreviewAfterNext?: TourNavHint;
};

export type TourJourneyDef = {
  id: TourJourneyId;
  title: { vi: string; en: string; km: string };
  /** Ghi chú pháp lý / vận hành. */
  disclaimer: { vi: string; en: string; km: string };
  steps: TourJourneyStep[];
};

const IDS = new Set<string>([
  "tiep-nhan",
  "khuc-xa",
  "chuan-doan",
  "tieu-phau",
  "noi-tru",
]);

export function isValidTourJourneyId(id: string | null | undefined): id is TourJourneyId {
  return id != null && IDS.has(id);
}

/** Góc vector (dx,dy) với trục x dương sang phải, y tăng xuống. */
function bearing(dx: number, dy: number): number {
  return Math.atan2(dy, dx);
}

/**
 * So sánh góc giữa hai đoạn liên tiếp trên minimap → gợi ý rẽ (minh họa, không phải GPS).
 */
export function computeTurnKind(
  prev: MapPoint | null,
  curr: MapPoint,
  next: MapPoint | null,
): TurnKind {
  if (!prev || !next) return "straight";
  const a1 = bearing(curr.x - prev.x, curr.y - prev.y);
  const a2 = bearing(next.x - curr.x, next.y - curr.y);
  let d = a2 - a1;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const deg = (d * 180) / Math.PI;
  if (Math.abs(deg) < 22) return "straight";
  if (Math.abs(deg) > 150) return "uturn";
  return deg > 0 ? "right" : "left";
}

export function turnKindLabel(kind: TurnKind, locale: "vi" | "en" | "km"): string {
  const vi: Record<TurnKind, string> = {
    straight: "Đi thẳng",
    left: "Rẽ trái",
    right: "Rẽ phải",
    uturn: "Quay đầu / đổi hướng",
  };
  const en: Record<TurnKind, string> = {
    straight: "Go straight",
    left: "Turn left",
    right: "Turn right",
    uturn: "Turn around",
  };
  const km: Record<TurnKind, string> = {
    straight: "ទៅត្រង់",
    left: "បត់ឆ្វេង",
    right: "បត់ស្តាំ",
    uturn: "ត្រឡប់ក្រោយ",
  };
  if (locale === "en") return en[kind];
  if (locale === "km") return km[kind];
  return vi[kind];
}

export const TOUR_JOURNEYS: Record<TourJourneyId, TourJourneyDef> = {
  "tiep-nhan": {
    id: "tiep-nhan",
    title: {
      vi: "Tiếp nhận & làm quen",
      en: "Reception & orientation",
      km: "ការទទួល និងស្វែងយល់",
    },
    disclaimer: {
      vi: "Chỉ đường minh họa trên sơ đồ — luôn làm theo hướng dẫn của nhân viên y tế.",
      en: "Illustrative wayfinding only — always follow staff instructions.",
      km: "ផ្លូវដើរត្រឹមតែជាការបង្ហាញ — សូមធ្វើតាមការណែនាំបុគ្គលិក។",
    },
    steps: [
      {
        sceneId: "outdoor",
        map: { x: 50, y: 126 },
        title: { vi: "Lối vào từ đường chính", en: "Entrance from main street", km: "ច្រកចូលពីផ្លូវធំ" },
        caption: {
          vi: "Bắt đầu từ lối vào trên đường Bùi Thị Xuân, đi về phía hiên bệnh viện.",
          en: "Start at the Bui Thi Xuan street entrance and head toward the porch.",
          km: "ចាប់ផ្តើមពីច្រកចូលផ្លូវ Bui Thi Xuan ហើយដើរទៅរានហាលមន្ទីរពេទ្យ។",
        },
        hintToNext: {
          vi: "Đi thẳng vào hiên trước cửa",
          en: "Go straight onto the front porch",
          km: "ដើរត្រង់ចូលរានហាលមុខទ្វារ",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: vào khu sảnh chính",
          en: "Next: enter the main lobby",
          km: "បន្ទាប់មក៖ ចូលសាលធំ",
        },
      },
      {
        sceneId: "porch",
        map: { x: 50, y: 112 },
        title: { vi: "Hiên trước cửa", en: "Front porch", km: "រានហាលមុខទ្វារ" },
        caption: {
          vi: "Khu vực đón khách có mái che — thuận tiện cho người lớn tuổi và người đi cùng.",
          en: "Covered drop-off area — convenient for elderly patients and companions.",
          km: "កន្លែងទទួលភ្ញៀវមានដំបូល — ងាយស្រួលសម្រាប់មនុស្សចាស់ និងអ្នករួមដំណើរ។",
        },
        hintToNext: {
          vi: "Đi thẳng vào sảnh chính",
          en: "Continue straight into the main lobby",
          km: "បន្តត្រង់ចូលសាលធំ",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: tới quầy check-in",
          en: "Next: reach the check-in desk",
          km: "បន្ទាប់មក៖ ទៅបញ្ជរចុះឈ្មោះ",
        },
      },
      {
        sceneId: "outsideMainLobby",
        map: { x: 50, y: 98 },
        title: { vi: "Trước sảnh chính", en: "Front of main lobby", km: "ខាងមុខសាលធំ" },
        caption: {
          vi: "Sảnh đón tiếp — nơi có quầy check-in và khu vực chờ.",
          en: "The reception lobby — check-in desk and waiting area are here.",
          km: "សាលទទួលភ្ញៀវ — មានបញ្ជរចុះឈ្មោះ និងកន្លែងរង់ចាំ។",
        },
        hintToNext: {
          vi: "Rẽ phải tới quầy check-in",
          en: "Turn right to the check-in desk",
          km: "បត់ស្តាំទៅបញ្ជរចុះឈ្មោះ",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: ngồi chờ tại khu vực chờ",
          en: "Next: take a seat in the waiting area",
          km: "បន្ទាប់មក៖ អង្គុយរង់ចាំនៅកន្លែងរង់ចាំ",
        },
      },
      {
        sceneId: "checkinDesk",
        map: { x: 26, y: 92 },
        title: { vi: "Quầy check-in", en: "Check-in desk", km: "បញ្ជរចុះឈ្មោះ" },
        caption: {
          vi: "Xuất trình giấy tờ / mã đặt lịch để nhận số thứ tự.",
          en: "Show your ID or booking code to receive a queue number.",
          km: "បង្ហាញអត្តសញ្ញាណ ឬលេខកូដកក់ដើម្បីទទួលលេខវេន។",
        },
        hintToNext: {
          vi: "Rẽ trái về khu vực chờ",
          en: "Turn left toward the waiting area",
          km: "បត់ឆ្វេងទៅកន្លែងរង់ចាំ",
        },
      },
      {
        sceneId: "waitingArea",
        map: { x: 50, y: 80 },
        title: { vi: "Khu vực chờ", en: "Waiting area", km: "កន្លែងរង់ចាំ" },
        caption: {
          vi: "Ngồi chờ theo số — chú ý màn hình hoặc loa gọi tên.",
          en: "Wait for your number — watch the display or listen for your name.",
          km: "រង់ចាំតាមលេខ — មើលអេក្រង់ ឬស្តាប់ការហៅឈ្មោះ។",
        },
        hintToNext: {
          vi: "Tới thang máy tầng 1 khi được gọi lên tầng",
          en: "Go to the floor 1 elevator when called upstairs",
          km: "ទៅជណ្តើរយន្តជាន់ទី១ ពេលត្រូវបានហៅឡើងជាន់",
        },
      },
      {
        sceneId: "elevatorFloor1",
        map: { x: 62, y: 68 },
        title: { vi: "Thang máy tầng 1", en: "Floor 1 elevator", km: "ជណ្តើរយន្តជាន់ទី១" },
        caption: {
          vi: "Lên tầng theo phiếu hướng dẫn: B1 khám/chẩn đoán, tầng 3 nội trú.",
          en: "Take the elevator per your slip: B1 for clinics/diagnostics, floor 3 for inpatient.",
          km: "ឡើងជាន់តាមប័ណ្ណ៖ B1 សម្រាប់ពិនិត្យ/រោគវិនិច្ឆ័យ ជាន់ទី៣ សម្រាប់សម្រាកព្យាបាល។",
        },
      },
    ],
  },

  "khuc-xa": {
    id: "khuc-xa",
    title: {
      vi: "Khám & đo khúc xạ",
      en: "Eye exam & refraction",
      km: "ពិនិត្យភ្នែក និងវាស់កម្រិតភ្នែក",
    },
    disclaimer: {
      vi: "Quy trình thực tế có thể khác theo chỉ định của bác sĩ.",
      en: "The actual flow may differ based on your doctor's instructions.",
      km: "នីតិវិធីពិតអាចខុសគ្នាតាមការណែនាំរបស់វេជ្ជបណ្ឌិត។",
    },
    steps: [
      {
        sceneId: "elevatorB1",
        map: { x: 50, y: 126 },
        title: { vi: "Thang máy B1", en: "B1 elevator", km: "ជណ្តើរយន្ត B1" },
        caption: {
          vi: "Xuống B1 — khu khám và chẩn đoán của bệnh viện.",
          en: "Head down to B1 — the hospital's clinic and diagnostic floor.",
          km: "ចុះទៅ B1 — ជាន់ពិនិត្យ និងរោគវិនិច្ឆ័យរបស់មន្ទីរពេទ្យ។",
        },
        hintToNext: {
          vi: "Ra khỏi thang máy, vào sảnh B1",
          en: "Exit the elevator into the B1 lobby",
          km: "ចេញពីជណ្តើរយន្ត ចូលសាល B1",
        },
      },
      {
        sceneId: "lobbyB1",
        map: { x: 50, y: 110 },
        title: { vi: "Sảnh B1", en: "B1 lobby", km: "សាល B1" },
        caption: {
          vi: "Sảnh B1 dẫn tới các phòng khám, phòng khúc xạ và khu chẩn đoán.",
          en: "The B1 lobby connects to exam rooms, refraction rooms, and diagnostics.",
          km: "សាល B1 ភ្ជាប់ទៅបន្ទប់ពិនិត្យ បន្ទប់វាស់កម្រិតភ្នែក និងរោគវិនិច្ឆ័យ។",
        },
        hintToNext: {
          vi: "Rẽ phải tới trước phòng khúc xạ",
          en: "Turn right toward the refraction area",
          km: "បត់ស្តាំទៅបន្ទប់វាស់កម្រិតភ្នែក",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: vào phòng khúc xạ số 1",
          en: "Next: enter refraction room 1",
          km: "បន្ទាប់មក៖ ចូលបន្ទប់វាស់កម្រិតភ្នែក ១",
        },
      },
      {
        sceneId: "outsideRefraction",
        map: { x: 76, y: 102 },
        title: { vi: "Trước phòng khúc xạ", en: "Outside refraction room", km: "ខាងមុខបន្ទប់វាស់កម្រិតភ្នែក" },
        caption: {
          vi: "Chờ tới lượt — thường có hai phòng khúc xạ hoạt động song song.",
          en: "Wait for your turn — two refraction rooms usually run in parallel.",
          km: "រង់ចាំវេន — ជាធម្មតាមានបន្ទប់វាស់កម្រិតភ្នែកពីរដំណើរការស្របគ្នា។",
        },
        hintToNext: {
          vi: "Vào phòng khúc xạ số 1",
          en: "Enter refraction room 1",
          km: "ចូលបន្ទប់វាស់កម្រិតភ្នែក ១",
        },
      },
      {
        sceneId: "refractionRoom1",
        map: { x: 86, y: 88 },
        title: { vi: "Phòng khúc xạ 1", en: "Refraction room 1", km: "បន្ទប់វាស់កម្រិតភ្នែក ១" },
        caption: {
          vi: "Đo thị lực và khúc xạ để xác định độ kính phù hợp.",
          en: "Visual acuity and refraction measurement to determine your prescription.",
          km: "វាស់ភាពច្បាស់ និងកម្រិតភ្នែក ដើម្បីកំណត់វ៉ែនតាសមស្រប។",
        },
        hintToNext: {
          vi: "Xem thiết bị đo trong phòng",
          en: "Take a look at the equipment in this room",
          km: "មើលឧបករណ៍វាស់ក្នុងបន្ទប់នេះ",
        },
      },
      {
        sceneId: "refractionRoom1Equipment",
        map: { x: 92, y: 74 },
        title: { vi: "Thiết bị khúc xạ", en: "Refraction equipment", km: "ឧបករណ៍វាស់កម្រិតភ្នែក" },
        caption: {
          vi: "Máy đo khúc xạ tự động và bảng thị lực điện tử hỗ trợ bác sĩ chẩn đoán.",
          en: "An auto-refractor and digital acuity chart support the doctor's assessment.",
          km: "ម៉ាស៊ីនវាស់កម្រិតភ្នែកស្វ័យប្រវត្តិ និងតារាងវាស់ភាពច្បាស់ជួយវេជ្ជបណ្ឌិត។",
        },
      },
    ],
  },

  "chuan-doan": {
    id: "chuan-doan",
    title: {
      vi: "Chẩn đoán hình ảnh",
      en: "Diagnostic imaging",
      km: "រោគវិនិច្ឆ័យរូបភាព",
    },
    disclaimer: {
      vi: "Một số thiết bị chỉ vận hành theo chỉ định của bác sĩ chuyên khoa.",
      en: "Some equipment only operates under a specialist's order.",
      km: "ឧបករណ៍ខ្លះដំណើរការតាមការណែនាំរបស់វេជ្ជបណ្ឌិតឯកទេសប៉ុណ្ណោះ។",
    },
    steps: [
      {
        sceneId: "lobbyB1",
        map: { x: 50, y: 118 },
        title: { vi: "Sảnh B1", en: "B1 lobby", km: "សាល B1" },
        caption: {
          vi: "Từ sảnh B1 đi về phía khu chẩn đoán.",
          en: "From the B1 lobby, head toward the diagnostic area.",
          km: "ពីសាល B1 ដើរទៅតំបន់រោគវិនិច្ឆ័យ។",
        },
        hintToNext: {
          vi: "Rẽ trái tới trước phòng chẩn đoán",
          en: "Turn left toward the diagnostic room",
          km: "បត់ឆ្វេងទៅបន្ទប់រោគវិនិច្ឆ័យ",
        },
      },
      {
        sceneId: "outsideImaging",
        map: { x: 24, y: 104 },
        title: { vi: "Trước phòng chẩn đoán", en: "Outside diagnostic room", km: "ខាងមុខបន្ទប់រោគវិនិច្ឆ័យ" },
        caption: {
          vi: "Khu vực chờ chụp / siêu âm mắt theo chỉ định.",
          en: "Waiting area for imaging and ocular ultrasound per order.",
          km: "កន្លែងរង់ចាំថតរូប ឬអេកូភ្នែកតាមការណែនាំ។",
        },
        hintToNext: {
          vi: "Vào phòng chẩn đoán",
          en: "Enter the diagnostic room",
          km: "ចូលបន្ទប់រោគវិនិច្ឆ័យ",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: xem các thiết bị chẩn đoán",
          en: "Next: view the diagnostic equipment",
          km: "បន្ទាប់មក៖ មើលឧបករណ៍រោគវិនិច្ឆ័យ",
        },
      },
      {
        sceneId: "imagingRoom",
        map: { x: 26, y: 88 },
        title: { vi: "Bên trong phòng chẩn đoán", en: "Inside diagnostic room", km: "ខាងក្នុងបន្ទប់រោគវិនិច្ឆ័យ" },
        caption: {
          vi: "Không gian đặt máy chẩn đoán — giữ yên khi kỹ thuật viên thao tác.",
          en: "Where the imaging devices are installed — stay still while the technician works.",
          km: "កន្លែងដំឡើងឧបករណ៍រោគវិនិច្ឆ័យ — សូមនៅស្ងៀមពេលអ្នកបច្ចេកទេសធ្វើការ។",
        },
        hintToNext: {
          vi: "Xem thiết bị chẩn đoán 1",
          en: "View diagnostic equipment 1",
          km: "មើលឧបករណ៍រោគវិនិច្ឆ័យ ១",
        },
      },
      {
        sceneId: "imagingEquipment1",
        map: { x: 34, y: 74 },
        title: { vi: "Thiết bị chẩn đoán 1", en: "Diagnostic equipment 1", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ១" },
        caption: {
          vi: "Máy chụp / đo chuyên khoa mắt phục vụ chẩn đoán hình ảnh.",
          en: "Specialist ophthalmic imaging device used for diagnostics.",
          km: "ឧបករណ៍ថតរូបឯកទេសភ្នែកសម្រាប់រោគវិនិច្ឆ័យ។",
        },
        hintToNext: {
          vi: "Tiếp tục xem thiết bị chẩn đoán 2",
          en: "Continue to diagnostic equipment 2",
          km: "បន្តទៅឧបករណ៍រោគវិនិច្ឆ័យ ២",
        },
      },
      {
        sceneId: "imagingEquipment2",
        map: { x: 44, y: 62 },
        title: { vi: "Thiết bị chẩn đoán 2", en: "Diagnostic equipment 2", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ២" },
        caption: {
          vi: "Các thiết bị bổ trợ giúp đánh giá đáy mắt và giác mạc.",
          en: "Supporting devices for evaluating the fundus and cornea.",
          km: "ឧបករណ៍បន្ថែមសម្រាប់វាយតម្លៃបាតភ្នែក និងកញ្ចក់ភ្នែក។",
        },
        hintToNext: {
          vi: "Tiếp tục xem thiết bị chẩn đoán 3",
          en: "Continue to diagnostic equipment 3",
          km: "បន្តទៅឧបករណ៍រោគវិនិច្ឆ័យ ៣",
        },
      },
      {
        sceneId: "imagingEquipment3",
        map: { x: 54, y: 52 },
        title: { vi: "Thiết bị chẩn đoán 3", en: "Diagnostic equipment 3", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ៣" },
        caption: {
          vi: "Khu vực thiết bị chuyên sâu phục vụ chẩn đoán chính xác.",
          en: "Advanced equipment area supporting precise diagnosis.",
          km: "តំបន់ឧបករណ៍កម្រិតខ្ពស់សម្រាប់ការធ្វើរោគវិនិច្ឆ័យត្រឹមត្រូវ។",
        },
        hintToNext: {
          vi: "Tiếp tục xem thiết bị chẩn đoán 4",
          en: "Continue to diagnostic equipment 4",
          km: "បន្តទៅឧបករណ៍រោគវិនិច្ឆ័យ ៤",
        },
      },
      {
        sceneId: "imagingEquipment4",
        map: { x: 64, y: 44 },
        title: { vi: "Thiết bị chẩn đoán 4", en: "Diagnostic equipment 4", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ៤" },
        caption: {
          vi: "Thiết bị phục vụ tầm soát và theo dõi bệnh lý mắt.",
          en: "Equipment for screening and monitoring eye conditions.",
          km: "ឧបករណ៍សម្រាប់ពិនិត្យ និងតាមដានជំងឺភ្នែក។",
        },
        hintToNext: {
          vi: "Xem thiết bị chẩn đoán 5 (cuối khu)",
          en: "View diagnostic equipment 5 (end of the area)",
          km: "មើលឧបករណ៍រោគវិនិច្ឆ័យ ៥ (ចុងតំបន់)",
        },
      },
      {
        sceneId: "imagingEquipment5",
        map: { x: 74, y: 36 },
        title: { vi: "Thiết bị chẩn đoán 5", en: "Diagnostic equipment 5", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ៥" },
        caption: {
          vi: "Hoàn tất bước chẩn đoán — quay lại sảnh B1 chờ kết quả.",
          en: "Diagnostics complete — return to the B1 lobby to await results.",
          km: "បញ្ចប់ជំហានរោគវិនិច្ឆ័យ — ត្រឡប់ទៅសាល B1 រង់ចាំលទ្ធផល។",
        },
      },
    ],
  },

  "tieu-phau": {
    id: "tieu-phau",
    title: {
      vi: "Thủ thuật / tiểu phẫu",
      en: "Procedure / minor surgery",
      km: "នីតិវិធី / វះកាត់តូច",
    },
    disclaimer: {
      vi: "Không tự ý vào khu vô khuẩn — luôn có nhân viên y tế hướng dẫn.",
      en: "Do not enter sterile areas unaccompanied — staff will guide you.",
      km: "កុំចូលតំបន់ស្អាតដោយខ្លួនឯង — បុគ្គលិកនឹងណែនាំ។",
    },
    steps: [
      {
        sceneId: "lobbyB1",
        map: { x: 50, y: 120 },
        title: { vi: "Sảnh B1", en: "B1 lobby", km: "សាល B1" },
        caption: {
          vi: "Hoàn tất thủ tục tại quầy, sau đó di chuyển tới khu tiểu phẫu.",
          en: "Finish paperwork at the desk, then head to the minor surgery area.",
          km: "បំពេញឯកសារនៅបញ្ជរ រួចឆ្ពោះទៅតំបន់វះកាត់តូច។",
        },
        hintToNext: {
          vi: "Đi thẳng tới trước phòng tiểu phẫu",
          en: "Go straight to the minor surgery entrance",
          km: "ដើរត្រង់ទៅច្រកបន្ទប់វះកាត់តូច",
        },
      },
      {
        sceneId: "outsideMinorSurgery",
        map: { x: 50, y: 96 },
        title: { vi: "Trước phòng tiểu phẫu", en: "Outside minor surgery room", km: "ខាងមុខបន្ទប់វះកាត់តូច" },
        caption: {
          vi: "Khu vực chờ trước thủ thuật — thay đồ và chuẩn bị theo hướng dẫn.",
          en: "Pre-procedure waiting — change and prepare as instructed.",
          km: "កន្លែងរង់ចាំមុននីតិវិធី — ផ្លាស់សម្លៀកបំពាក់ និងត្រៀមតាមការណែនាំ។",
        },
        hintToNext: {
          vi: "Vào phòng tiểu phẫu khi được gọi",
          en: "Enter the room when called",
          km: "ចូលបន្ទប់ពេលត្រូវបានហៅ",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: xem thiết bị tiểu phẫu",
          en: "Next: view the minor surgery equipment",
          km: "បន្ទាប់មក៖ មើលឧបករណ៍វះកាត់តូច",
        },
      },
      {
        sceneId: "minorSurgeryRoom",
        map: { x: 50, y: 76 },
        title: { vi: "Bên trong phòng tiểu phẫu", en: "Inside minor surgery room", km: "ខាងក្នុងបន្ទប់វះកាត់តូច" },
        caption: {
          vi: "Phòng thủ thuật vô khuẩn — chỉ vào khi có nhân viên y tế dẫn.",
          en: "Sterile procedure room — enter only with medical staff.",
          km: "បន្ទប់នីតិវិធីស្អាត — ចូលតែជាមួយបុគ្គលិកពេទ្យ។",
        },
        hintToNext: {
          vi: "Xem thiết bị tiểu phẫu",
          en: "View the minor surgery equipment",
          km: "មើលឧបករណ៍វះកាត់តូច",
        },
      },
      {
        sceneId: "minorSurgeryEquipment",
        map: { x: 62, y: 60 },
        title: { vi: "Thiết bị tiểu phẫu", en: "Minor surgery equipment", km: "ឧបករណ៍វះកាត់តូច" },
        caption: {
          vi: "Trang thiết bị vô khuẩn phục vụ thủ thuật mắt.",
          en: "Sterile equipment used for ophthalmic procedures.",
          km: "ឧបករណ៍ស្អាតសម្រាប់នីតិវិធីភ្នែក។",
        },
      },
    ],
  },

  "noi-tru": {
    id: "noi-tru",
    title: {
      vi: "Lưu trú & theo dõi",
      en: "Inpatient stay & follow-up",
      km: "ស្នាក់នៅ និងតាមដាន",
    },
    disclaimer: {
      vi: "Số phòng và giờ thăm bệnh do bệnh viện sắp xếp tại thời điểm nhập viện.",
      en: "Room numbers and visiting hours are assigned at admission.",
      km: "លេខបន្ទប់ និងម៉ោងសួរសុខទុក្ខ កំណត់ពេលចូលសម្រាក។",
    },
    steps: [
      {
        sceneId: "elevatorFloor3",
        map: { x: 50, y: 124 },
        title: { vi: "Thang máy tầng 3", en: "Floor 3 elevator", km: "ជណ្តើរយន្តជាន់ទី៣" },
        caption: {
          vi: "Lên tầng 3 — khu nội trú và phòng xét nghiệm.",
          en: "Go up to floor 3 — inpatient ward and laboratory.",
          km: "ឡើងទៅជាន់ទី៣ — កន្លែងសម្រាកព្យាបាល និងមន្ទីរពិសោធន៍។",
        },
        hintToNext: {
          vi: "Ra khỏi thang máy, vào sảnh tầng 3",
          en: "Exit the elevator into the floor 3 lobby",
          km: "ចេញពីជណ្តើរយន្ត ចូលសាលជាន់ទី៣",
        },
      },
      {
        sceneId: "lobbyFloor3",
        map: { x: 50, y: 108 },
        title: { vi: "Sảnh tầng 3", en: "Floor 3 lobby", km: "សាលជាន់ទី៣" },
        caption: {
          vi: "Sảnh nội trú — có quầy check-in tầng 3 và lối tới các phòng bệnh.",
          en: "Inpatient lobby — floor 3 check-in desk and access to patient rooms.",
          km: "សាលសម្រាកព្យាបាល — មានបញ្ជរចុះឈ្មោះជាន់ទី៣ និងផ្លូវទៅបន្ទប់អ្នកជំងឺ។",
        },
        hintToNext: {
          vi: "Rẽ trái tới phòng bệnh nhân 1",
          en: "Turn left toward patient room 1",
          km: "បត់ឆ្វេងទៅបន្ទប់អ្នកជំងឺ ១",
        },
        hintPreviewAfterNext: {
          vi: "Tiếp theo: vào bên trong phòng bệnh nhân 1",
          en: "Next: step inside patient room 1",
          km: "បន្ទាប់មក៖ ចូលខាងក្នុងបន្ទប់អ្នកជំងឺ ១",
        },
      },
      {
        sceneId: "patientRoom1",
        map: { x: 24, y: 96 },
        title: { vi: "Phòng bệnh nhân 1", en: "Patient room 1", km: "បន្ទប់អ្នកជំងឺ ១" },
        caption: {
          vi: "Cửa phòng bệnh — giữ trật tự và giữ yên khi bệnh nhân nghỉ.",
          en: "Patient room entrance — please keep quiet while patients rest.",
          km: "ច្រកបន្ទប់អ្នកជំងឺ — សូមរក្សាភាពស្ងប់ស្ងាត់។",
        },
        hintToNext: {
          vi: "Vào bên trong phòng bệnh nhân 1",
          en: "Step inside patient room 1",
          km: "ចូលខាងក្នុងបន្ទប់អ្នកជំងឺ ១",
        },
      },
      {
        sceneId: "insidePatientRoom1",
        map: { x: 26, y: 80 },
        title: { vi: "Bên trong phòng bệnh nhân 1", en: "Inside patient room 1", km: "ខាងក្នុងបន្ទប់អ្នកជំងឺ ១" },
        caption: {
          vi: "Không gian lưu trú được bố trí thoáng, có thiết bị theo dõi cơ bản.",
          en: "A well-ventilated inpatient room with basic monitoring equipment.",
          km: "បន្ទប់សម្រាកខ្យល់ចេញចូលល្អ មានឧបករណ៍តាមដានមូលដ្ឋាន។",
        },
        hintToNext: {
          vi: "Xem thiết bị phòng bệnh nhân 1",
          en: "View patient room 1 equipment",
          km: "មើលឧបករណ៍បន្ទប់អ្នកជំងឺ ១",
        },
      },
      {
        sceneId: "patientRoom1Equipment",
        map: { x: 38, y: 68 },
        title: { vi: "Thiết bị phòng bệnh nhân 1", en: "Patient room 1 equipment", km: "ឧបករណ៍បន្ទប់អ្នកជំងឺ ១" },
        caption: {
          vi: "Thiết bị hỗ trợ theo dõi sau thủ thuật / phẫu thuật.",
          en: "Equipment supporting post-procedure monitoring.",
          km: "ឧបករណ៍គាំទ្រការតាមដានក្រោយនីតិវិធី។",
        },
      },
    ],
  },
};

export function getTourJourney(id: TourJourneyId): TourJourneyDef {
  return TOUR_JOURNEYS[id];
}

export function listTourJourneyIds(): TourJourneyId[] {
  return Object.keys(TOUR_JOURNEYS) as TourJourneyId[];
}
