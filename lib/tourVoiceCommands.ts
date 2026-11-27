type PatternEntry = { test: RegExp; scene: string };

/** Bỏ dấu + chữ thường — Web Speech thường trả về tiếng Việt không dấu. */
export function normalizeViForVoiceCommand(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Cụm từ → SceneId (bám TOUR_SCENE_LABELS trong ExperienceImmersiveOutdoor).
 * Bố cục Bệnh viện Mắt VISI Đà Lạt: mặt tiền → tầng 1 → tầng 2 (thang máy) →
 * tầng 3 → tầng 4 → B1 → B2.
 * Chuỗi so khớp đã normalize ASCII — pattern chỉ dùng không dấu.
 * Thứ tự: cụm dài / cụ thể trước, cụm ngắn sau.
 */
const PATTERNS: PatternEntry[] = [
  // --- Mặt tiền / ngoài trời ---
  { test: /ben ngoai b2.*(2|hai|goc)|outside b2.*2|mat tien.*(2|hai)/i, scene: "outsideB2B" },
  { test: /ben ngoai b2|outside b2|mat tien b2/i, scene: "outsideB2" },
  { test: /loi vao|duong chinh|main street|entrance from/i, scene: "outdoor" },
  { test: /hien truoc cua|hien|porch|san truoc/i, scene: "porch" },

  // --- Tầng 1 ---
  { test: /thiet bi.*quay kinh|optical equipment/i, scene: "opticalEquipment" },
  { test: /ben trong quay kinh|trong quay kinh|inside optical/i, scene: "insideOpticalDesk" },
  { test: /truoc cua quay kinh|truoc quay kinh|outside optical/i, scene: "outsideOpticalDesk" },
  { test: /quay kinh|optical desk|kinh mat/i, scene: "outsideOpticalDesk" },
  { test: /truoc sanh chinh|outside main lobby|sanh chinh/i, scene: "outsideMainLobby" },
  { test: /quay check ?in|check ?in|quay tiep nhan|le tan|reception/i, scene: "checkinDesk" },
  { test: /ben trong quay thuoc|trong quay thuoc|inside pharmacy|nha thuoc/i, scene: "insidePharmacy" },
  { test: /khu vuc cap cuu|cap cuu|emergency/i, scene: "emergencyArea" },
  { test: /khu vuc cho|cho ngoi|waiting area|ghe cho/i, scene: "waitingArea" },
  { test: /thang may tang 1|thang may 1|floor 1 elevator|elevator.*1/i, scene: "elevatorFloor1" },

  // --- Tầng 2 ---
  { test: /thang may tang 2|thang may 2|floor 2 elevator|elevator.*2/i, scene: "elevatorFloor2" },

  // --- Tầng 3 ---
  { test: /thang may tang 3|thang may 3|floor 3 elevator|elevator.*3/i, scene: "elevatorFloor3" },
  { test: /giua sanh tang 3|sanh tang 3.*giua|lobby.*3.*center/i, scene: "lobbyFloor3Center" },
  { test: /sanh tang 3|floor 3 lobby|lobby.*3/i, scene: "lobbyFloor3" },
  { test: /thiet bi phong benh nhan 1|patient room 1 equipment/i, scene: "patientRoom1Equipment" },
  { test: /ben trong phong benh nhan 1|trong phong benh nhan 1|inside patient room 1/i, scene: "insidePatientRoom1" },
  { test: /phong benh nhan 1|patient room 1|phong benh 1/i, scene: "patientRoom1" },
  { test: /ben trong phong benh nhan 2|trong phong benh nhan 2|inside patient room 2/i, scene: "insidePatientRoom2" },
  { test: /phong benh nhan 2|patient room 2|phong benh 2/i, scene: "patientRoom2" },
  { test: /ben trong phong benh nhan 3|trong phong benh nhan 3|inside patient room 3/i, scene: "insidePatientRoom3" },
  { test: /phong benh nhan 3|patient room 3|phong benh 3/i, scene: "patientRoom3" },
  { test: /nha ve sinh tang 3|wc tang 3|restroom.*3|toilet.*3/i, scene: "restroomFloor3" },
  { test: /quay check ?in tang 3|check ?in tang 3/i, scene: "checkinDeskFloor3" },
  { test: /thiet bi phong xet nghiem|laboratory equipment|lab equipment/i, scene: "labEquipment" },
  { test: /ben trong phong xet nghiem|trong phong xet nghiem|inside laboratory|inside lab/i, scene: "insideLab" },
  { test: /truoc phong xet nghiem|outside laboratory|outside lab|xet nghiem/i, scene: "outsideLab" },

  // --- Tầng 4 ---
  { test: /thang may tang 4|thang may 4|floor 4 elevator|elevator.*4/i, scene: "elevatorFloor4" },
  { test: /sanh tang 4.*(2|hai|goc)|floor 4 lobby.*2/i, scene: "lobbyFloor4B" },
  { test: /sanh tang 4|floor 4 lobby|lobby.*4/i, scene: "lobbyFloor4" },
  { test: /nha ve sinh tang 4|wc tang 4|restroom.*4|toilet.*4/i, scene: "restroomFloor4" },
  { test: /ben trong phong benh nhan tang 4|trong phong benh nhan tang 4|inside.*4.*patient/i, scene: "insidePatientRoom4" },
  { test: /truoc phong benh nhan tang 4|outside.*4.*patient|phong benh nhan tang 4/i, scene: "outsidePatientRoom4" },

  // --- B1 ---
  { test: /thang may b1|thang may ham 1|b1 elevator|elevator.*b1/i, scene: "elevatorB1" },
  { test: /sanh b1.*(2|hai|goc)|b1 lobby.*2/i, scene: "lobbyB1B" },
  { test: /sanh b1|b1 lobby|lobby.*b1/i, scene: "lobbyB1" },
  { test: /thiet bi phong kham 1|exam room 1 equipment/i, scene: "examRoom1Equipment" },
  { test: /ben trong phong kham 1|trong phong kham 1|inside exam room 1|phong kham 1/i, scene: "examRoom1" },
  { test: /thiet bi phong kham 2|exam room 2 equipment/i, scene: "examRoom2Equipment" },
  { test: /ben trong phong kham 2|trong phong kham 2|inside exam room 2|phong kham 2/i, scene: "examRoom2" },
  { test: /thiet bi phong khuc xa 1|refraction room 1 equipment/i, scene: "refractionRoom1Equipment" },
  { test: /ben trong phong khuc xa 1|trong phong khuc xa 1|inside refraction room 1|khuc xa 1/i, scene: "refractionRoom1" },
  { test: /thiet bi phong khuc xa 2|refraction room 2 equipment/i, scene: "refractionRoom2Equipment" },
  { test: /ben trong phong khuc xa 2|trong phong khuc xa 2|inside refraction room 2|khuc xa 2/i, scene: "refractionRoom2" },
  { test: /truoc phong khuc xa|outside refraction|khuc xa/i, scene: "outsideRefraction" },
  { test: /nha ve sinh b1|wc b1|restroom.*b1|toilet.*b1/i, scene: "restroomB1" },
  { test: /thiet bi chuan doan 5|diagnostic equipment 5/i, scene: "imagingEquipment5" },
  { test: /thiet bi chuan doan 4|diagnostic equipment 4/i, scene: "imagingEquipment4" },
  { test: /thiet bi chuan doan 3|diagnostic equipment 3/i, scene: "imagingEquipment3" },
  { test: /thiet bi chuan doan 2|diagnostic equipment 2/i, scene: "imagingEquipment2" },
  { test: /thiet bi chuan doan 1|diagnostic equipment 1/i, scene: "imagingEquipment1" },
  { test: /ben trong phong chuan doan|trong phong chuan doan|inside diagnostic/i, scene: "imagingRoom" },
  { test: /truoc phong chuan doan|outside diagnostic|chuan doan/i, scene: "outsideImaging" },
  { test: /thiet bi tieu phau|minor surgery equipment/i, scene: "minorSurgeryEquipment" },
  { test: /ben trong phong tieu phau|trong phong tieu phau|inside minor surgery|tieu phau/i, scene: "minorSurgeryRoom" },
  { test: /truoc phong tieu phau|outside minor surgery/i, scene: "outsideMinorSurgery" },

  // --- B2 ---
  { test: /thang may b2|b2 elevator|elevator.*b2|ham gui xe/i, scene: "elevatorB2" },
];

export function resolveVoiceCommandToScene(text: string): string | null {
  const t = normalizeViForVoiceCommand(text);
  if (!t) return null;
  for (const { test, scene } of PATTERNS) {
    if (test.test(t)) return scene;
  }
  return null;
}
