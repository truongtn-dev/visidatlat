"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { resolveExperienceImage, getCloudinaryImageUrl } from "@/lib/cloudinary";
import ExperienceSidebar from "./ExperienceSidebar";
import TourOrcaLabsPanel from "./experience/TourOrcaLabsPanel";
import type { VisionFilterMode } from "./experience/TourOrcaLabsPanel";
import TourJourneyNavigator from "./experience/TourJourneyNavigator";
import { getTourJourney, isValidTourJourneyId, type TourJourneyId } from "@/lib/tourJourneys";

type Props = {
  imageSrc: string;
  fallbackSrc?: string;
  imageAlt: string;
  /** Hành trình chỉ đường (đồng bộ query `journey` & `step`) — trang /trai-nghiem/hanh-trinh. */
  journeyFromUrl?: { id: TourJourneyId; step: number } | null;
  onJourneyUrlChange?: (id: TourJourneyId | null, step: number) => void;
};

export type Locale = "vi" | "en" | "km";
export type SceneId = "outdoor" | keyof typeof TOUR_SCENE_PUBLIC_IDS;
export type LoadState = "loading" | "ready" | "error";

/** Kết quả điều hướng cảnh (dùng cho lệnh giọng nói / UI phản hồi). */
export type NavigateSceneResult =
  | { ok: true }
  | { ok: false; reason: "no_viewer" | "floor4_locked" | "preload_failed" };

/**
 * Đà Lạt: khu phẫu thuật nằm ở tầng 2 và không có ảnh công khai (chỉ có cảnh thang máy),
 * nên không cần khoá cảnh nào. Giữ nguyên cơ chế để bật lại khi cần.
 */
const IS_FLOOR_4_LOCKED = false;

const FLOOR_4_SCENES: Set<string> = new Set([]);

function isFloor4Scene(sceneId: string): boolean {
  return FLOOR_4_SCENES.has(sceneId);
}

/** `play()` có thể reject AbortError khi `pause()`/đổi track — không phải lỗi thật. */
function isIgnorableHtmlAudioPlayError(err: unknown): boolean {
  const name =
    err && typeof err === "object" && "name" in err
      ? String((err as { name?: string }).name)
      : "";
  return name === "NotAllowedError" || name === "AbortError";
}

/**
 * Cảnh 360° — Bệnh viện Mắt VISI Đà Lạt (59 cảnh).
 * `outdoor` (cảnh 01, "Lối vào từ đường chính") là cảnh mở đầu, ảnh truyền qua prop `imageSrc`;
 * các cảnh còn lại trỏ thẳng tới public ID Cloudinary dưới thư mục `visi-dalat/`.
 * Slug gốc giữ nguyên tên file media team cung cấp (đánh số 01–59).
 */
const TOUR_SCENE_PUBLIC_IDS = {
  // --- Tầng 1 (02–11) ---
  porch: "visi-dalat/f1-02-hien-truoc-cua",
  outsideOpticalDesk: "visi-dalat/f1-03-truoc-cua-quay-kinh",
  insideOpticalDesk: "visi-dalat/f1-04-ben-trong-quay-kinh",
  opticalEquipment: "visi-dalat/f1-05-thiet-bi-quay-kinh",
  outsideMainLobby: "visi-dalat/f1-06-truoc-sanh-chinh",
  checkinDesk: "visi-dalat/f1-07-quay-checkin",
  insidePharmacy: "visi-dalat/f1-08-ben-trong-quay-thuoc",
  waitingArea: "visi-dalat/f1-09-khu-vuc-cho",
  emergencyArea: "visi-dalat/f1-10-khu-vuc-cap-cuu",
  elevatorFloor1: "visi-dalat/f1-11-thang-may-1",
  // --- Tầng 2 (12) — khu phẫu thuật không có ảnh công khai ---
  elevatorFloor2: "visi-dalat/f2-12-thang-may-2",
  // --- Tầng 3 (13–27) ---
  elevatorFloor3: "visi-dalat/f3-13-thang-may-3",
  lobbyFloor3: "visi-dalat/f3-14-sanh-3",
  lobbyFloor3Center: "visi-dalat/f3-15-giua-sanh-3",
  patientRoom1: "visi-dalat/f3-16-phong-benh-nhan-1",
  insidePatientRoom1: "visi-dalat/f3-17-trong-phong-benh-nhan-1",
  patientRoom1Equipment: "visi-dalat/f3-18-thiet-bi-phong-benh-nhan-1",
  patientRoom2: "visi-dalat/f3-19-phong-benh-nhan-2",
  insidePatientRoom2: "visi-dalat/f3-20-trong-phong-benh-nhan-2",
  restroomFloor3: "visi-dalat/f3-21-nha-ve-sinh",
  patientRoom3: "visi-dalat/f3-22-phong-benh-nhan-3",
  insidePatientRoom3: "visi-dalat/f3-23-trong-phong-benh-nhan-3",
  checkinDeskFloor3: "visi-dalat/f3-24-quay-checkin-3",
  outsideLab: "visi-dalat/f3-25-truoc-phong-xet-nghiem",
  insideLab: "visi-dalat/f3-26-trong-phong-xet-nghiem",
  labEquipment: "visi-dalat/f3-27-thiet-bi-phong-xet-nghiem",
  // --- Tầng 4 (28–33) ---
  elevatorFloor4: "visi-dalat/f4-28-thang-may-4",
  lobbyFloor4: "visi-dalat/f4-29-sanh-4-1",
  lobbyFloor4B: "visi-dalat/f4-30-sanh-4-2",
  restroomFloor4: "visi-dalat/f4-31-nha-ve-sinh-4",
  outsidePatientRoom4: "visi-dalat/f4-32-truoc-phong-benh-nhan-4",
  insidePatientRoom4: "visi-dalat/f4-33-trong-phong-benh-nhan-4",
  // --- Tầng B1 (34–56) ---
  elevatorB1: "visi-dalat/b1-34-thang-may-b1",
  lobbyB1: "visi-dalat/b1-35-sanh-b1-1",
  lobbyB1B: "visi-dalat/b1-36-sanh-b1-2",
  examRoom1: "visi-dalat/b1-37-trong-phong-kham-1",
  examRoom1Equipment: "visi-dalat/b1-38-thiet-bi-phong-kham-1",
  examRoom2: "visi-dalat/b1-39-trong-phong-kham-2",
  examRoom2Equipment: "visi-dalat/b1-40-thiet-bi-phong-kham-2",
  outsideRefraction: "visi-dalat/b1-41-truoc-phong-khuc-xa",
  refractionRoom1: "visi-dalat/b1-42-trong-khuc-xa-1",
  refractionRoom1Equipment: "visi-dalat/b1-43-thiet-bi-khuc-xa-1",
  refractionRoom2: "visi-dalat/b1-44-trong-khuc-xa-2",
  refractionRoom2Equipment: "visi-dalat/b1-45-thiet-bi-khuc-xa-2",
  restroomB1: "visi-dalat/b1-46-nha-ve-sinh-b1",
  outsideImaging: "visi-dalat/b1-47-truoc-phong-chuan-doan",
  imagingRoom: "visi-dalat/b1-48-trong-phong-chuan-doan",
  imagingEquipment1: "visi-dalat/b1-49-thiet-bi-chuan-doan-1",
  imagingEquipment2: "visi-dalat/b1-50-thiet-bi-chuan-doan-2",
  imagingEquipment3: "visi-dalat/b1-51-thiet-bi-chuan-doan-3",
  imagingEquipment4: "visi-dalat/b1-52-thiet-bi-chuan-doan-4",
  imagingEquipment5: "visi-dalat/b1-53-thiet-bi-chuan-doan-5",
  outsideMinorSurgery: "visi-dalat/b1-54-truoc-phong-tieu-phau",
  minorSurgeryRoom: "visi-dalat/b1-55-trong-phong-tieu-phau",
  minorSurgeryEquipment: "visi-dalat/b1-56-thiet-bi-tieu-phau",
  // --- Tầng B2 (57) + mặt tiền (58, 59) ---
  elevatorB2: "visi-dalat/b2-57-thang-may-b2",
  outsideB2: "visi-dalat/b2-58-ben-ngoai-b2-1",
  outsideB2B: "visi-dalat/b2-59-ben-ngoai-b2-2",
} as const;

const TOUR_SCENE_LABELS: Record<SceneId, Record<Locale, string>> = {
  outdoor: { vi: "Lối vào từ đường chính", en: "Entrance from Main Street", km: "ច្រកចូលពីផ្លូវធំ" },
  // --- Tầng 1 ---
  porch: { vi: "Hiên trước cửa", en: "Front Porch", km: "រានហាលមុខទ្វារ" },
  outsideOpticalDesk: { vi: "Trước cửa quầy kính", en: "Outside Optical Counter", km: "ខាងមុខបញ្ជរវ៉ែនតា" },
  insideOpticalDesk: { vi: "Bên trong quầy kính", en: "Inside Optical Counter", km: "ខាងក្នុងបញ្ជរវ៉ែនតា" },
  opticalEquipment: { vi: "Thiết bị quầy kính", en: "Optical Equipment", km: "ឧបករណ៍បញ្ជរវ៉ែនតា" },
  outsideMainLobby: { vi: "Trước sảnh chính", en: "Front of Main Lobby", km: "ខាងមុខសាលធំ" },
  checkinDesk: { vi: "Quầy check-in", en: "Check-in Desk", km: "បញ្ជរចុះឈ្មោះ" },
  insidePharmacy: { vi: "Bên trong quầy thuốc", en: "Inside Pharmacy", km: "ខាងក្នុងឱសថស្ថាន" },
  waitingArea: { vi: "Khu vực chờ", en: "Waiting Area", km: "កន្លែងរង់ចាំ" },
  emergencyArea: { vi: "Khu vực cấp cứu", en: "Emergency Area", km: "កន្លែងសង្គ្រោះបន្ទាន់" },
  elevatorFloor1: { vi: "Thang máy tầng 1", en: "Floor 1 Elevator", km: "ជណ្តើរយន្តជាន់ទី១" },
  // --- Tầng 2 ---
  elevatorFloor2: { vi: "Thang máy tầng 2", en: "Floor 2 Elevator", km: "ជណ្តើរយន្តជាន់ទី២" },
  // --- Tầng 3 ---
  elevatorFloor3: { vi: "Thang máy tầng 3", en: "Floor 3 Elevator", km: "ជណ្តើរយន្តជាន់ទី៣" },
  lobbyFloor3: { vi: "Sảnh tầng 3", en: "Floor 3 Lobby", km: "សាលជាន់ទី៣" },
  lobbyFloor3Center: { vi: "Giữa sảnh tầng 3", en: "Floor 3 Lobby Center", km: "កណ្តាលសាលជាន់ទី៣" },
  patientRoom1: { vi: "Phòng bệnh nhân 1", en: "Patient Room 1", km: "បន្ទប់អ្នកជំងឺ ១" },
  insidePatientRoom1: { vi: "Bên trong phòng bệnh nhân 1", en: "Inside Patient Room 1", km: "ខាងក្នុងបន្ទប់អ្នកជំងឺ ១" },
  patientRoom1Equipment: { vi: "Thiết bị phòng bệnh nhân 1", en: "Patient Room 1 Equipment", km: "ឧបករណ៍បន្ទប់អ្នកជំងឺ ១" },
  patientRoom2: { vi: "Phòng bệnh nhân 2", en: "Patient Room 2", km: "បន្ទប់អ្នកជំងឺ ២" },
  insidePatientRoom2: { vi: "Bên trong phòng bệnh nhân 2", en: "Inside Patient Room 2", km: "ខាងក្នុងបន្ទប់អ្នកជំងឺ ២" },
  restroomFloor3: { vi: "Nhà vệ sinh tầng 3", en: "Floor 3 Restroom", km: "បន្ទប់ទឹកជាន់ទី៣" },
  patientRoom3: { vi: "Phòng bệnh nhân 3", en: "Patient Room 3", km: "បន្ទប់អ្នកជំងឺ ៣" },
  insidePatientRoom3: { vi: "Bên trong phòng bệnh nhân 3", en: "Inside Patient Room 3", km: "ខាងក្នុងបន្ទប់អ្នកជំងឺ ៣" },
  checkinDeskFloor3: { vi: "Quầy check-in tầng 3", en: "Floor 3 Check-in Desk", km: "បញ្ជរចុះឈ្មោះជាន់ទី៣" },
  outsideLab: { vi: "Trước phòng xét nghiệm", en: "Outside Laboratory", km: "ខាងមុខមន្ទីរពិសោធន៍" },
  insideLab: { vi: "Bên trong phòng xét nghiệm", en: "Inside Laboratory", km: "ខាងក្នុងមន្ទីរពិសោធន៍" },
  labEquipment: { vi: "Thiết bị phòng xét nghiệm", en: "Laboratory Equipment", km: "ឧបករណ៍មន្ទីរពិសោធន៍" },
  // --- Tầng 4 ---
  elevatorFloor4: { vi: "Thang máy tầng 4", en: "Floor 4 Elevator", km: "ជណ្តើរយន្តជាន់ទី៤" },
  lobbyFloor4: { vi: "Sảnh tầng 4", en: "Floor 4 Lobby", km: "សាលជាន់ទី៤" },
  lobbyFloor4B: { vi: "Sảnh tầng 4 (góc 2)", en: "Floor 4 Lobby (View 2)", km: "សាលជាន់ទី៤ (ទិដ្ឋភាព២)" },
  restroomFloor4: { vi: "Nhà vệ sinh tầng 4", en: "Floor 4 Restroom", km: "បន្ទប់ទឹកជាន់ទី៤" },
  outsidePatientRoom4: { vi: "Trước phòng bệnh nhân tầng 4", en: "Outside Floor 4 Patient Room", km: "ខាងមុខបន្ទប់អ្នកជំងឺជាន់ទី៤" },
  insidePatientRoom4: { vi: "Bên trong phòng bệnh nhân tầng 4", en: "Inside Floor 4 Patient Room", km: "ខាងក្នុងបន្ទប់អ្នកជំងឺជាន់ទី៤" },
  // --- Tầng B1 ---
  elevatorB1: { vi: "Thang máy B1", en: "B1 Elevator", km: "ជណ្តើរយន្ត B1" },
  lobbyB1: { vi: "Sảnh B1", en: "B1 Lobby", km: "សាល B1" },
  lobbyB1B: { vi: "Sảnh B1 (góc 2)", en: "B1 Lobby (View 2)", km: "សាល B1 (ទិដ្ឋភាព២)" },
  examRoom1: { vi: "Bên trong phòng khám 1", en: "Inside Exam Room 1", km: "ខាងក្នុងបន្ទប់ពិនិត្យ ១" },
  examRoom1Equipment: { vi: "Thiết bị phòng khám 1", en: "Exam Room 1 Equipment", km: "ឧបករណ៍បន្ទប់ពិនិត្យ ១" },
  examRoom2: { vi: "Bên trong phòng khám 2", en: "Inside Exam Room 2", km: "ខាងក្នុងបន្ទប់ពិនិត្យ ២" },
  examRoom2Equipment: { vi: "Thiết bị phòng khám 2", en: "Exam Room 2 Equipment", km: "ឧបករណ៍បន្ទប់ពិនិត្យ ២" },
  outsideRefraction: { vi: "Trước phòng khúc xạ", en: "Outside Refraction Room", km: "ខាងមុខបន្ទប់វាស់កម្រិតភ្នែក" },
  refractionRoom1: { vi: "Bên trong phòng khúc xạ 1", en: "Inside Refraction Room 1", km: "ខាងក្នុងបន្ទប់វាស់កម្រិតភ្នែក ១" },
  refractionRoom1Equipment: { vi: "Thiết bị phòng khúc xạ 1", en: "Refraction Room 1 Equipment", km: "ឧបករណ៍បន្ទប់វាស់កម្រិតភ្នែក ១" },
  refractionRoom2: { vi: "Bên trong phòng khúc xạ 2", en: "Inside Refraction Room 2", km: "ខាងក្នុងបន្ទប់វាស់កម្រិតភ្នែក ២" },
  refractionRoom2Equipment: { vi: "Thiết bị phòng khúc xạ 2", en: "Refraction Room 2 Equipment", km: "ឧបករណ៍បន្ទប់វាស់កម្រិតភ្នែក ២" },
  restroomB1: { vi: "Nhà vệ sinh B1", en: "B1 Restroom", km: "បន្ទប់ទឹក B1" },
  outsideImaging: { vi: "Trước phòng chẩn đoán", en: "Outside Diagnostic Room", km: "ខាងមុខបន្ទប់រោគវិនិច្ឆ័យ" },
  imagingRoom: { vi: "Bên trong phòng chẩn đoán", en: "Inside Diagnostic Room", km: "ខាងក្នុងបន្ទប់រោគវិនិច្ឆ័យ" },
  imagingEquipment1: { vi: "Thiết bị chẩn đoán 1", en: "Diagnostic Equipment 1", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ១" },
  imagingEquipment2: { vi: "Thiết bị chẩn đoán 2", en: "Diagnostic Equipment 2", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ២" },
  imagingEquipment3: { vi: "Thiết bị chẩn đoán 3", en: "Diagnostic Equipment 3", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ៣" },
  imagingEquipment4: { vi: "Thiết bị chẩn đoán 4", en: "Diagnostic Equipment 4", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ៤" },
  imagingEquipment5: { vi: "Thiết bị chẩn đoán 5", en: "Diagnostic Equipment 5", km: "ឧបករណ៍រោគវិនិច្ឆ័យ ៥" },
  outsideMinorSurgery: { vi: "Trước phòng tiểu phẫu", en: "Outside Minor Surgery Room", km: "ខាងមុខបន្ទប់វះកាត់តូច" },
  minorSurgeryRoom: { vi: "Bên trong phòng tiểu phẫu", en: "Inside Minor Surgery Room", km: "ខាងក្នុងបន្ទប់វះកាត់តូច" },
  minorSurgeryEquipment: { vi: "Thiết bị tiểu phẫu", en: "Minor Surgery Equipment", km: "ឧបករណ៍វះកាត់តូច" },
  // --- Tầng B2 + mặt tiền ---
  elevatorB2: { vi: "Thang máy B2", en: "B2 Elevator", km: "ជណ្តើរយន្ត B2" },
  outsideB2: { vi: "Bên ngoài B2", en: "Outside B2", km: "ខាងក្រៅ B2" },
  outsideB2B: { vi: "Bên ngoài B2 (góc 2)", en: "Outside B2 (View 2)", km: "ខាងក្រៅ B2 (ទិដ្ឋភាព២)" },
};

function isValidSceneId(id: string): id is SceneId {
  return id === "outdoor" || id in TOUR_SCENE_PUBLIC_IDS;
}

const CONTENT: Record<Locale, { introText: string }> = {
  vi: {
    introText:
      "Chào mừng quý khách đến với Bệnh viện Mắt VISI Đà Lạt — địa chỉ thăm khám nhãn khoa quen thuộc tại 64 Bùi Thị Xuân, Phường Xuân Hương, thành phố Đà Lạt. Với không gian thăm khám hiện đại và đội ngũ bác sĩ chuyên khoa giàu kinh nghiệm, quý khách có thể tự do xoay góc nhìn, phóng to từng khu vực hoặc nhấn vào các điểm tương tác để tìm hiểu cơ sở vật chất, phòng khám, khu xét nghiệm và khu nội trú trước khi đến bệnh viện. Hãy để VISI Đà Lạt đồng hành cùng quý khách trong hành trình chăm sóc và bảo vệ đôi mắt.",
  },
  en: {
    introText:
      "Welcome to VISI Eye Hospital Da Lat — a trusted eye care destination at 64 Bui Thi Xuan, Xuan Huong Ward, Da Lat City. With modern examination facilities and a highly experienced team of ophthalmologists, you can freely rotate the view, zoom into any area, or tap interactive points to explore our clinics, laboratory, and inpatient areas before your visit. Let VISI Da Lat accompany you on the journey to protect your eyesight.",
  },
  km: {
    introText:
      "សូមស្វាគមន៍មកកាន់មន្ទីរពេទ្យភ្នែក VISI ដាឡាត់ — ទីតាំងថែទាំភ្នែកដែលអ្នកទុកចិត្ត នៅលេខ 64 ផ្លូវ Bui Thi Xuan សង្កាត់ Xuan Huong ក្រុងដាឡាត់។ ជាមួយបរិក្ខារពិនិត្យទំនើប និងក្រុមវេជ្ជបណ្ឌិតឯកទេសភ្នែកដែលមានបទពិសោធន៍ លោកអ្នកអាចបង្វិលទិដ្ឋភាព ពង្រីកតំបន់នានា ឬចុចលើចំណុចអន្តរកម្ម ដើម្បីស្វែងយល់ពីបន្ទប់ពិនិត្យ មន្ទីរពិសោធន៍ និងកន្លែងសម្រាកព្យាបាល មុនពេលមកដល់មន្ទីរពេទ្យ។",
  },
};

type Hotspot = {
  id: string;
  yaw: string;
  pitch: string;
  label: Record<Locale, string>;
  note: Record<Locale, string>;
  targetSceneId?: SceneId;
};

/**
 * Điều hướng trong tour — mỗi cảnh liệt kê sẵn các lối đi sang cảnh khác.
 * `to` = cảnh đích; `yaw` / `pitch` = vị trí dấu chấm trên ảnh 360 (độ).
 *
 * ⚠️ yaw/pitch hiện là GIÁ TRỊ MẶC ĐỊNH (chia đều vòng tròn), chưa khớp cửa thật
 * vì bộ ảnh Đà Lạt chưa được canh dấu như Sóc Trăng. Cách canh tay:
 *   1. `npm run dev` rồi mở `/trai-nghiem/hanh-trinh?devcoords=1`
 *   2. Kéo góc nhìn tới đúng cửa / lối đi dẫn sang cảnh đích → góc phải dưới hiện yaw/pitch
 *   3. Điền số đó vào dòng `{ to: "<cảnh đích>", ... }` của cảnh đang đứng → lưu → xem lại
 * Trong mỗi cảnh: cảnh KẾ TIẾP theo chuỗi tham quan đứng đầu tiên (mặc định yaw 0).
 */
type SceneExit = { to: SceneId; yaw: number; pitch: number };

const SCENE_EXITS: Record<SceneId, SceneExit[]> = {
  outdoor: [
    { to: "porch", yaw: 0, pitch: -8 },
    { to: "outsideB2", yaw: 120, pitch: -8 },
    { to: "outsideMainLobby", yaw: 240, pitch: -8 },
  ],
  porch: [
    { to: "outdoor", yaw: 0, pitch: -8 },
    { to: "outsideOpticalDesk", yaw: 120, pitch: -8 },
    { to: "outsideMainLobby", yaw: 240, pitch: -8 },
  ],
  outsideOpticalDesk: [
    { to: "porch", yaw: 0, pitch: -8 },
    { to: "insideOpticalDesk", yaw: 180, pitch: -8 },
  ],
  insideOpticalDesk: [
    { to: "outsideOpticalDesk", yaw: 0, pitch: -8 },
    { to: "opticalEquipment", yaw: 180, pitch: -8 },
  ],
  opticalEquipment: [
    { to: "insideOpticalDesk", yaw: 0, pitch: -8 },
    { to: "outsideMainLobby", yaw: 180, pitch: -8 },
  ],
  outsideMainLobby: [
    { to: "opticalEquipment", yaw: 0, pitch: -8 },
    { to: "checkinDesk", yaw: 72, pitch: -8 },
    { to: "outdoor", yaw: 144, pitch: -8 },
    { to: "waitingArea", yaw: 216, pitch: -8 },
    { to: "porch", yaw: 288, pitch: -8 },
  ],
  checkinDesk: [
    { to: "outsideMainLobby", yaw: 0, pitch: -8 },
    { to: "insidePharmacy", yaw: 120, pitch: -8 },
    { to: "waitingArea", yaw: 240, pitch: -8 },
  ],
  insidePharmacy: [
    { to: "checkinDesk", yaw: 0, pitch: -8 },
    { to: "waitingArea", yaw: 180, pitch: -8 },
  ],
  waitingArea: [
    { to: "insidePharmacy", yaw: 0, pitch: -8 },
    { to: "emergencyArea", yaw: 90, pitch: -8 },
    { to: "outsideMainLobby", yaw: 180, pitch: -8 },
    { to: "checkinDesk", yaw: 270, pitch: -8 },
  ],
  emergencyArea: [
    { to: "waitingArea", yaw: 0, pitch: -8 },
    { to: "elevatorFloor1", yaw: 180, pitch: -8 },
  ],
  elevatorFloor1: [
    { to: "emergencyArea", yaw: 0, pitch: -8 },
    { to: "elevatorFloor2", yaw: 120, pitch: -8 },
    { to: "elevatorB1", yaw: 240, pitch: -8 },
  ],
  elevatorFloor2: [
    { to: "elevatorFloor1", yaw: 0, pitch: -8 },
    { to: "elevatorFloor3", yaw: 180, pitch: -8 },
  ],
  elevatorFloor3: [
    { to: "elevatorFloor2", yaw: 0, pitch: -8 },
    { to: "lobbyFloor3", yaw: 120, pitch: -8 },
    { to: "elevatorFloor4", yaw: 240, pitch: -8 },
  ],
  lobbyFloor3: [
    { to: "elevatorFloor3", yaw: 0, pitch: -8 },
    { to: "lobbyFloor3Center", yaw: 120, pitch: -8 },
    { to: "outsideLab", yaw: 240, pitch: -8 },
  ],
  lobbyFloor3Center: [
    { to: "lobbyFloor3", yaw: 0, pitch: -8 },
    { to: "patientRoom1", yaw: 90, pitch: -8 },
    { to: "checkinDeskFloor3", yaw: 180, pitch: -8 },
    { to: "patientRoom2", yaw: 270, pitch: -8 },
  ],
  patientRoom1: [
    { to: "lobbyFloor3Center", yaw: 0, pitch: -8 },
    { to: "insidePatientRoom1", yaw: 180, pitch: -8 },
  ],
  insidePatientRoom1: [
    { to: "patientRoom1", yaw: 0, pitch: -8 },
    { to: "patientRoom1Equipment", yaw: 180, pitch: -8 },
  ],
  patientRoom1Equipment: [
    { to: "insidePatientRoom1", yaw: 0, pitch: -8 },
    { to: "patientRoom2", yaw: 180, pitch: -8 },
  ],
  patientRoom2: [
    { to: "patientRoom1Equipment", yaw: 0, pitch: -8 },
    { to: "insidePatientRoom2", yaw: 120, pitch: -8 },
    { to: "lobbyFloor3Center", yaw: 240, pitch: -8 },
  ],
  insidePatientRoom2: [
    { to: "patientRoom2", yaw: 0, pitch: -8 },
    { to: "restroomFloor3", yaw: 180, pitch: -8 },
  ],
  restroomFloor3: [
    { to: "insidePatientRoom2", yaw: 0, pitch: -8 },
    { to: "patientRoom3", yaw: 180, pitch: -8 },
  ],
  patientRoom3: [
    { to: "restroomFloor3", yaw: 0, pitch: -8 },
    { to: "insidePatientRoom3", yaw: 180, pitch: -8 },
  ],
  insidePatientRoom3: [
    { to: "patientRoom3", yaw: 0, pitch: -8 },
    { to: "checkinDeskFloor3", yaw: 180, pitch: -8 },
  ],
  checkinDeskFloor3: [
    { to: "insidePatientRoom3", yaw: 0, pitch: -8 },
    { to: "outsideLab", yaw: 120, pitch: -8 },
    { to: "lobbyFloor3Center", yaw: 240, pitch: -8 },
  ],
  outsideLab: [
    { to: "checkinDeskFloor3", yaw: 0, pitch: -8 },
    { to: "insideLab", yaw: 120, pitch: -8 },
    { to: "lobbyFloor3", yaw: 240, pitch: -8 },
  ],
  insideLab: [
    { to: "outsideLab", yaw: 0, pitch: -8 },
    { to: "labEquipment", yaw: 180, pitch: -8 },
  ],
  labEquipment: [
    { to: "insideLab", yaw: 0, pitch: -8 },
    { to: "elevatorFloor4", yaw: 180, pitch: -8 },
  ],
  elevatorFloor4: [
    { to: "labEquipment", yaw: 0, pitch: -8 },
    { to: "lobbyFloor4", yaw: 120, pitch: -8 },
    { to: "elevatorFloor3", yaw: 240, pitch: -8 },
  ],
  lobbyFloor4: [
    { to: "elevatorFloor4", yaw: 0, pitch: -8 },
    { to: "lobbyFloor4B", yaw: 120, pitch: -8 },
    { to: "outsidePatientRoom4", yaw: 240, pitch: -8 },
  ],
  lobbyFloor4B: [
    { to: "lobbyFloor4", yaw: 0, pitch: -8 },
    { to: "restroomFloor4", yaw: 180, pitch: -8 },
  ],
  restroomFloor4: [
    { to: "lobbyFloor4B", yaw: 0, pitch: -8 },
    { to: "outsidePatientRoom4", yaw: 180, pitch: -8 },
  ],
  outsidePatientRoom4: [
    { to: "restroomFloor4", yaw: 0, pitch: -8 },
    { to: "insidePatientRoom4", yaw: 120, pitch: -8 },
    { to: "lobbyFloor4", yaw: 240, pitch: -8 },
  ],
  insidePatientRoom4: [
    { to: "outsidePatientRoom4", yaw: 0, pitch: -8 },
    { to: "elevatorB1", yaw: 180, pitch: -8 },
  ],
  elevatorB1: [
    { to: "insidePatientRoom4", yaw: 0, pitch: -8 },
    { to: "lobbyB1", yaw: 90, pitch: -8 },
    { to: "elevatorB2", yaw: 180, pitch: -8 },
    { to: "elevatorFloor1", yaw: 270, pitch: -8 },
  ],
  lobbyB1: [
    { to: "elevatorB1", yaw: 0, pitch: -8 },
    { to: "lobbyB1B", yaw: 72, pitch: -8 },
    { to: "examRoom1", yaw: 144, pitch: -8 },
    { to: "outsideRefraction", yaw: 216, pitch: -8 },
    { to: "outsideMinorSurgery", yaw: 288, pitch: -8 },
  ],
  lobbyB1B: [
    { to: "lobbyB1", yaw: 0, pitch: -8 },
    { to: "examRoom1", yaw: 90, pitch: -8 },
    { to: "examRoom2", yaw: 180, pitch: -8 },
    { to: "outsideImaging", yaw: 270, pitch: -8 },
  ],
  examRoom1: [
    { to: "lobbyB1B", yaw: 0, pitch: -8 },
    { to: "examRoom1Equipment", yaw: 120, pitch: -8 },
    { to: "lobbyB1", yaw: 240, pitch: -8 },
  ],
  examRoom1Equipment: [
    { to: "examRoom1", yaw: 0, pitch: -8 },
    { to: "examRoom2", yaw: 180, pitch: -8 },
  ],
  examRoom2: [
    { to: "examRoom1Equipment", yaw: 0, pitch: -8 },
    { to: "examRoom2Equipment", yaw: 120, pitch: -8 },
    { to: "lobbyB1B", yaw: 240, pitch: -8 },
  ],
  examRoom2Equipment: [
    { to: "examRoom2", yaw: 0, pitch: -8 },
    { to: "outsideRefraction", yaw: 180, pitch: -8 },
  ],
  outsideRefraction: [
    { to: "examRoom2Equipment", yaw: 0, pitch: -8 },
    { to: "refractionRoom1", yaw: 120, pitch: -8 },
    { to: "lobbyB1", yaw: 240, pitch: -8 },
  ],
  refractionRoom1: [
    { to: "outsideRefraction", yaw: 0, pitch: -8 },
    { to: "refractionRoom1Equipment", yaw: 180, pitch: -8 },
  ],
  refractionRoom1Equipment: [
    { to: "refractionRoom1", yaw: 0, pitch: -8 },
    { to: "refractionRoom2", yaw: 180, pitch: -8 },
  ],
  refractionRoom2: [
    { to: "refractionRoom1Equipment", yaw: 0, pitch: -8 },
    { to: "refractionRoom2Equipment", yaw: 180, pitch: -8 },
  ],
  refractionRoom2Equipment: [
    { to: "refractionRoom2", yaw: 0, pitch: -8 },
    { to: "restroomB1", yaw: 180, pitch: -8 },
  ],
  restroomB1: [
    { to: "refractionRoom2Equipment", yaw: 0, pitch: -8 },
    { to: "outsideImaging", yaw: 180, pitch: -8 },
  ],
  outsideImaging: [
    { to: "restroomB1", yaw: 0, pitch: -8 },
    { to: "imagingRoom", yaw: 90, pitch: -8 },
    { to: "lobbyB1B", yaw: 180, pitch: -8 },
    { to: "outsideMinorSurgery", yaw: 270, pitch: -8 },
  ],
  imagingRoom: [
    { to: "outsideImaging", yaw: 0, pitch: -8 },
    { to: "imagingEquipment1", yaw: 180, pitch: -8 },
  ],
  imagingEquipment1: [
    { to: "imagingRoom", yaw: 0, pitch: -8 },
    { to: "imagingEquipment2", yaw: 180, pitch: -8 },
  ],
  imagingEquipment2: [
    { to: "imagingEquipment1", yaw: 0, pitch: -8 },
    { to: "imagingEquipment3", yaw: 180, pitch: -8 },
  ],
  imagingEquipment3: [
    { to: "imagingEquipment2", yaw: 0, pitch: -8 },
    { to: "imagingEquipment4", yaw: 180, pitch: -8 },
  ],
  imagingEquipment4: [
    { to: "imagingEquipment3", yaw: 0, pitch: -8 },
    { to: "imagingEquipment5", yaw: 180, pitch: -8 },
  ],
  imagingEquipment5: [
    { to: "imagingEquipment4", yaw: 0, pitch: -8 },
    { to: "outsideMinorSurgery", yaw: 180, pitch: -8 },
  ],
  outsideMinorSurgery: [
    { to: "imagingEquipment5", yaw: 0, pitch: -8 },
    { to: "minorSurgeryRoom", yaw: 90, pitch: -8 },
    { to: "lobbyB1", yaw: 180, pitch: -8 },
    { to: "outsideImaging", yaw: 270, pitch: -8 },
  ],
  minorSurgeryRoom: [
    { to: "outsideMinorSurgery", yaw: 0, pitch: -8 },
    { to: "minorSurgeryEquipment", yaw: 180, pitch: -8 },
  ],
  minorSurgeryEquipment: [
    { to: "minorSurgeryRoom", yaw: 0, pitch: -8 },
    { to: "elevatorB2", yaw: 180, pitch: -8 },
  ],
  elevatorB2: [
    { to: "minorSurgeryEquipment", yaw: 0, pitch: -8 },
    { to: "outsideB2", yaw: 120, pitch: -8 },
    { to: "elevatorB1", yaw: 240, pitch: -8 },
  ],
  outsideB2: [
    { to: "elevatorB2", yaw: 0, pitch: -8 },
    { to: "outsideB2B", yaw: 120, pitch: -8 },
    { to: "outdoor", yaw: 240, pitch: -8 },
  ],
  outsideB2B: [
    { to: "outsideB2", yaw: 0, pitch: -8 },
  ],
};

function navNote(label: Record<Locale, string>): Record<Locale, string> {
  /** Phòng khi label thiếu (sceneId lạ từ dữ liệu canh tay) — không để nổ cả tour. */
  const safe = label ?? { vi: "", en: "", km: "" };
  return {
    vi: `Đi tới: ${safe.vi}`,
    en: `Go to: ${safe.en}`,
    km: `ធ្វើដំណើរទៅ៖ ${safe.km}`,
  };
}

function buildSceneHotspots(): Partial<Record<SceneId, Hotspot[]>> {
  const result: Partial<Record<SceneId, Hotspot[]>> = {};
  for (const sceneId of Object.keys(SCENE_EXITS) as SceneId[]) {
    result[sceneId] = SCENE_EXITS[sceneId].map((exit) => ({
      id: `${sceneId}-to-${exit.to}`,
      yaw: `${exit.yaw.toFixed(2)}deg`,
      pitch: `${exit.pitch.toFixed(2)}deg`,
      targetSceneId: exit.to,
      label: TOUR_SCENE_LABELS[exit.to],
      note: navNote(TOUR_SCENE_LABELS[exit.to]),
    }));
  }
  return result;
}

const SCENE_HOTSPOTS: Partial<Record<SceneId, Hotspot[]>> = buildSceneHotspots();


function findHotspotById(spotId: string): Hotspot | undefined {
  for (const list of Object.values(SCENE_HOTSPOTS)) {
    if (!list) continue;
    const h = list.find((s) => s.id === spotId);
    if (h) return h;
  }
  return undefined;
}

function createHotspotMarkerHtml(spot: Hotspot, locale: Locale = "vi"): string {
  const labelText = spot.label[locale] || spot.label.vi || "";
  const safeTitle = labelText.replace(/"/g, "&quot;");
  return `<div class="immersive360-spot-dot" title="${safeTitle}"></div>`;
}

/** Chấm đang được chọn để sửa ở chế độ `?edit=1` — to, màu cam, dễ thấy. */
function createEditingMarkerHtml(spot: Hotspot, locale: Locale = "vi"): string {
  const labelText = spot.label[locale] || spot.label.vi || "";
  const safeTitle = labelText.replace(/"/g, "&quot;");
  return (
    `<div title="${safeTitle}" style="display:flex;align-items:center;justify-content:center;` +
    `width:34px;height:34px;border-radius:50%;background:#f97316;border:3px solid #ffffff;` +
    `box-shadow:0 0 0 6px rgba(249,115,22,0.35);font:700 16px/1 Arial,sans-serif;color:#fff;">✎</div>`
  );
}

function probeAudioLoadable(url: string, timeoutMs = 3200): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    const audio = new Audio();
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(tid);
      audio.removeEventListener("canplay", onCan);
      audio.removeEventListener("error", onErr);
      resolve(ok);
    };
    const tid = window.setTimeout(() => finish(false), timeoutMs);
    const onCan = () => finish(true);
    const onErr = () => finish(false);
    audio.addEventListener("canplay", onCan, { once: true });
    audio.addEventListener("error", onErr, { once: true });
    audio.preload = "auto";
    audio.src = url;
  });
}

/** Prefer long narration: optional *_note.mp3, else Web Speech on hotspot `note`, else {id}.mp3 */
async function resolveSpotNarration(
  loc: Locale,
  spotId: string,
  cache: Map<string, string | "tts" | "none">,
): Promise<{ kind: "url"; src: string } | { kind: "tts"; text: string } | null> {
  const ck = `${loc}:${spotId}`;
  const hit = cache.get(ck);
  if (hit === "none") return null;
  if (hit === "tts") {
    const spot = findHotspotById(spotId);
    const text = spot?.note[loc]?.trim();
    return text ? { kind: "tts", text } : null;
  }
  if (hit) return { kind: "url", src: hit };

  const noteSrc = `/audio_new/${loc}/${spotId}_note.mp3`;
  if (await probeAudioLoadable(noteSrc)) {
    cache.set(ck, noteSrc);
    return { kind: "url", src: noteSrc };
  }

  const spot = findHotspotById(spotId);
  const text = spot?.note[loc]?.trim();
  if (text && typeof window !== "undefined" && window.speechSynthesis) {
    cache.set(ck, "tts");
    return { kind: "tts", text };
  }

  const baseSrc = `/audio_new/${loc}/${spotId}.mp3`;
  if (await probeAudioLoadable(baseSrc)) {
    cache.set(ck, baseSrc);
    return { kind: "url", src: baseSrc };
  }

  cache.set(ck, "none");
  return null;
}

/**
 * Intro narration cho tour. Đà Lạt CHƯA có file thu âm `public/audio_new/{locale}/intro.mp3`
 * (file cũ là giọng Sóc Trăng — đã xoá). Để trống để không phát nhầm giọng chi nhánh khác;
 * khi có thu âm mới chỉ cần điền lại đường dẫn.
 */
const AUDIO_TRACKS: Record<Locale, { intro?: string }> = {
  vi: {},
  en: {},
  km: {},
};

/** Ambient when entering a scene ? public/audio_new/{locale}/scene_{sceneId}.mp3 */
function sceneAmbientSrc(loc: Locale, sceneId: SceneId): string {
  return `/audio_new/${loc}/scene_${sceneId}.mp3`;
}

const MIN_PITCH_RAD = (-52 * Math.PI) / 180;
const MAX_PITCH_RAD = (75 * Math.PI) / 180;

function preloadImage(url: string, timeoutMs = 12000): Promise<boolean> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }
    const img = new Image();
    let settled = false;
    const settle = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = window.setTimeout(() => settle(false), timeoutMs);
    img.crossOrigin = "anonymous";
    img.onload = () => settle(true);
    img.onerror = () => settle(false);
    img.src = url;
  });
}

function degStringToRad(value: string) {
  return (Number.parseFloat(value) * Math.PI) / 180;
}

function shortestArcRad(from: number, to: number) {
  return ((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
}

/** Sidebar jump: short scene title audio. Hotspot path: keep spot narration (detailed); do not play scene_*.mp3. */
type SceneNavigationAudio = { mode: "sidebar" } | { mode: "hotspot" };

export default function ExperienceImmersiveOutdoor({
  imageSrc,
  fallbackSrc,
  imageAlt,
  journeyFromUrl = null,
  onJourneyUrlChange,
}: Props) {
  const [locale, setLocale] = useState<Locale>("vi");
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [spotCardPos, setSpotCardPos] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [viewerSrc, setViewerSrc] = useState<string>(imageSrc);
  const [activeSceneId, setActiveSceneId] = useState<SceneId>("outdoor");
  const [loadState, setLoadState] = useState<LoadState>("loading");

  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const outdoorSrcRef = useRef<string>(imageSrc);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const lastAudioRef = useRef<{ key: string; at: number }>({ key: "", at: 0 });
  const movingRef = useRef(false);
  const localeRef = useRef<Locale>("vi");
  const activeSpotIdRef = useRef<string | null>(null);
  const activeSceneIdRef = useRef<SceneId>("outdoor");
  const hasPlayedLobbyReturnAudioRef = useRef(false);
  const spotNarrationUrlCacheRef = useRef(new Map<string, string | "tts" | "none">());
  const spotNarrationGenRef = useRef(0);
  /** Intro tự phát bị chặn (autoplay) — phát lại sau lần chạm đầu tiên lên tour. */
  const pendingIntroReplayRef = useRef(false);

  const [visionFilter, setVisionFilter] = useState<VisionFilterMode>("none");
  const [orcaLabsOpen, setOrcaLabsOpen] = useState(false);
  const [forcedOrcaSection, setForcedOrcaSection] = useState<
    "1" | "2" | "3" | "4" | "5" | null
  >(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const goToSceneRef = useRef<
    | ((
        sceneId: SceneId,
        audioContext?: SceneNavigationAudio,
        options?: { skipBroadcast?: boolean },
      ) => Promise<NavigateSceneResult>)
    | null
  >(null);
  const initialSceneFromUrlAppliedRef = useRef(false);
  /** Tăng mỗi khi Viewer PSV được tạo lại — để effect áp cảnh từ URL chạy sau khi có `viewerRef`. */
  const [panoEngineGeneration, setPanoEngineGeneration] = useState(0);
  /** `?devcoords=1` — hiện yaw/pitch hiện tại để canh tay bảng `SCENE_EXITS`. */
  const [devCoords, setDevCoords] = useState<{ yaw: number; pitch: number } | null>(null);
  const devCoordsEnabledRef = useRef(false);

  /** `?pick=1` — bấm vào ảnh để lấy toạ độ điểm chạm vừa chọn. */
  const [pickMode, setPickMode] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{
    sceneId: string;
    yaw: number;
    pitch: number;
  } | null>(null);
  /** Giữ cú bấm để bỏ qua click phát sinh sau thao tác kéo ảnh. */
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const pickModeRef = useRef(false);

  /**
   * `?edit=1` — chế độ sửa điểm chạm bằng tay: bấm vào chấm để chọn lối đi,
   * rồi bấm vào ảnh để đặt chấm sang vị trí mới (tự lưu vào data/tour-hotspot-overrides.json).
   */
  const [editMode, setEditMode] = useState(false);
  const editModeRef = useRef(false);
  const [editingSpot, setEditingSpot] = useState<{ sceneId: SceneId; to: SceneId } | null>(null);
  const editingSpotRef = useRef<{ sceneId: SceneId; to: SceneId } | null>(null);
  /** Toạ độ ĐÃ LƯU xuống file (committed). */
  const [hotspotOverrides, setHotspotOverrides] = useState<
    Record<string, { yaw: number; pitch: number }>
  >({});
  const hotspotOverridesRef = useRef<Record<string, { yaw: number; pitch: number }>>({});
  /** Liên kết đích ĐÃ LƯU (committed). */
  const [exitsOverrides, setExitsOverrides] = useState<Record<string, SceneId[]>>({});
  const exitsOverridesRef = useRef<Record<string, SceneId[]>>({});
  /** Bản committed riêng — để huỷ pending mà không mất dữ liệu file. */
  const committedOverridesRef = useRef<Record<string, { yaw: number; pitch: number }>>({});
  const committedExitsRef = useRef<Record<string, SceneId[]>>({});
  /**
   * Thay đổi ĐANG CHỜ LƯU (chưa ghi file): chấm di chuyển ngay để xem trước,
   * bấm nút LƯU mới ghi xuống `data/tour-hotspot-overrides.json`.
   */
  const pendingCoordsRef = useRef<Record<string, { yaw: number; pitch: number }>>({});
  const [pendingCoords, setPendingCoords] = useState<
    Record<string, { yaw: number; pitch: number }>
  >({});
  const pendingExitsRef = useRef<Record<string, SceneId[]>>({});
  const [pendingExits, setPendingExits] = useState<Record<string, SceneId[]>>({});
  /** Toạ độ cần XOÁ khỏi file khi LƯU (chấm bị xoá). */
  const pendingDeleteCoordsRef = useRef<Set<string>>(new Set());
  const [dirtyCount, setDirtyCount] = useState(0);
  type EditSaveState = "idle" | "dirty" | "saving" | "saved" | "error";
  const [saveState, setSaveState] = useState<EditSaveState>("idle");
  const saveStateRef = useRef<EditSaveState>("idle");
  saveStateRef.current = saveState;

  /** Đích đang chọn trong ô "Thêm chấm mới". */
  const [addTargetTo, setAddTargetTo] = useState<SceneId | "">("");

  /** Cảnh báo khi tải lại / đóng trang còn thay đổi chưa LƯU. */
  useEffect(() => {
    if (!editMode) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStateRef.current === "dirty") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [editMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const on = params.get("devcoords") === "1";
    const editing = params.get("edit") === "1";
    devCoordsEnabledRef.current = on || editing;
    if (!on && !editing) setDevCoords(null);
    const picking = params.get("pick") === "1";
    pickModeRef.current = picking;
    setPickMode(picking);
    editModeRef.current = editing;
    setEditMode(editing);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("orcax-lang");
    if (saved && (saved === "vi" || saved === "en" || saved === "km")) {
      setLocale(saved as Locale);
    }

    const handleLangChange = (e: any) => {
      if (e.detail && (e.detail === "vi" || e.detail === "en" || e.detail === "km")) {
        setLocale(e.detail as Locale);
      }
    };
    window.addEventListener("orcax-lang-change", handleLangChange);
    return () => window.removeEventListener("orcax-lang-change", handleLangChange);
  }, []);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);
  useEffect(() => {
    spotNarrationUrlCacheRef.current = new Map();
  }, [locale]);
  useEffect(() => {
    activeSpotIdRef.current = activeSpotId;
  }, [activeSpotId]);
  useEffect(() => {
    activeSceneIdRef.current = activeSceneId;
  }, [activeSceneId]);

  useEffect(() => {
    if (!journeyFromUrl?.id || !isValidTourJourneyId(journeyFromUrl.id)) return;
    const def = getTourJourney(journeyFromUrl.id);
    const idx = def.steps.findIndex((s) => s.sceneId === activeSceneId);
    const step = Math.max(0, Math.min(journeyFromUrl.step, def.steps.length - 1));
    if (idx < 0) return;
    if (!goToSceneRef.current) return;
    if (idx === step) return;
    /** `step` > `idx`: query đã tăng bước (vd. sau `router.replace`) nhưng 360 còn ở cảnh trước / bootstrap về cổng — ép `goToScene` theo URL, không được `onJourneyUrlChange(idx)` kéo `step` lùi về 0. */
    if (step > idx) {
      const sid = def.steps[step]?.sceneId;
      if (isValidSceneId(sid) && sid !== activeSceneId) {
        void goToSceneRef.current(sid as SceneId, { mode: "sidebar" }, { skipBroadcast: true });
      }
      return;
    }
    /** `step` < `idx`: người dùng đi hotspot/sidebar tới bước sau so với URL — cập nhật query. */
    if (onJourneyUrlChange) onJourneyUrlChange(journeyFromUrl.id, idx);
  }, [activeSceneId, journeyFromUrl?.id, journeyFromUrl?.step, onJourneyUrlChange]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel("orcax-tour-sync");
    broadcastChannelRef.current = bc;
    bc.onmessage = (ev: MessageEvent) => {
      const d = ev.data as { type?: string; sceneId?: string };
      if (d?.type === "scene" && d.sceneId && isValidSceneId(d.sceneId)) {
        void goToSceneRef.current?.(d.sceneId, { mode: "sidebar" }, { skipBroadcast: true });
      }
    };
    return () => {
      bc.close();
      broadcastChannelRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (loadState !== "ready" || initialSceneFromUrlAppliedRef.current) return;
    if (!viewerRef.current || !goToSceneRef.current) return;

    let cancelled = false;
    const go = goToSceneRef.current;

    void (async () => {
      const journeyId =
        journeyFromUrl?.id && isValidTourJourneyId(journeyFromUrl.id)
          ? journeyFromUrl.id
          : (() => {
              const j = new URLSearchParams(window.location.search).get("journey");
              return isValidTourJourneyId(j) ? j : null;
            })();

      if (journeyId) {
        const params = new URLSearchParams(window.location.search);
        const stepFromUrl = Math.max(0, parseInt(params.get("step") || "0", 10) || 0);
        const stepFromProps =
          journeyFromUrl?.id === journeyId ? journeyFromUrl.step : stepFromUrl;
        const def = getTourJourney(journeyId);
        const si = Math.min(Math.max(0, stepFromProps), def.steps.length - 1);
        const sid = def.steps[si].sceneId;
        if (isValidSceneId(sid)) {
          if (IS_FLOOR_4_LOCKED && isFloor4Scene(sid)) {
            if (!cancelled) initialSceneFromUrlAppliedRef.current = true;
            return;
          }
          const r = await go(sid, { mode: "sidebar" }, { skipBroadcast: true });
          if (!cancelled) initialSceneFromUrlAppliedRef.current = true;
          if (!cancelled && !r.ok) {
            console.warn("[Immersive] Không áp dụng được cảnh từ URL hành trình:", sid, r);
          }
        } else if (!cancelled) {
          initialSceneFromUrlAppliedRef.current = true;
        }
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const scene = params.get("scene");
      if (scene && isValidSceneId(scene)) {
        if (IS_FLOOR_4_LOCKED && isFloor4Scene(scene)) {
          if (!cancelled) initialSceneFromUrlAppliedRef.current = true;
          return;
        }
        const r = await go(scene, { mode: "sidebar" }, { skipBroadcast: true });
        if (!cancelled) initialSceneFromUrlAppliedRef.current = true;
        if (!cancelled && !r.ok) {
          console.warn("[Immersive] Không áp dụng được ?scene= từ URL:", scene, r);
        }
      } else if (!cancelled) {
        initialSceneFromUrlAppliedRef.current = true;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadState, journeyFromUrl?.id, journeyFromUrl?.step, panoEngineGeneration]);

  const getSceneHotspots = (sceneId: SceneId) => {
    const coordOverrides = hotspotOverridesRef.current;
    /**
     * Danh sách đích: override từ file canh tay, còn thiếu thì dùng SCENE_EXITS.
     * Lưu ý: mảng rỗng là truthy trong JS — phải kiểm tra length.
     */
    const overrideList = exitsOverridesRef.current[sceneId];
    /**
     * Override TỒN TẠI (kể cả mảng rỗng = cảnh không có chấm) thì ưu tiên tuyệt đối;
     * chỉ fallback về SCENE_EXITS khi chưa có override nào cho cảnh này.
     */
    const baseList = Array.isArray(overrideList)
      ? overrideList
      : (SCENE_EXITS[sceneId] || []).map((e) => e.to);
    const known = baseList.filter((to) => Boolean(TOUR_SCENE_LABELS[to]));
    const exitList = known.length > 0 ? known : baseList;
    const count = exitList.length;
    const spots: Hotspot[] = exitList.map((to, index) => {
      const label = TOUR_SCENE_LABELS[to] ?? { vi: to, en: to, km: to };
      const fallback =
        SCENE_HOTSPOTS[sceneId]?.find((s) => s.targetSceneId === to) ??
        ({
          id: `${sceneId}-to-${to}`,
          yaw: `${((index * 360) / Math.max(1, count)).toFixed(2)}deg`,
          pitch: "-8.00deg",
          label,
          note: navNote(label),
          targetSceneId: to,
        } as Hotspot);
      const saved = coordOverrides[`${sceneId}|${to}`];
      return saved
        ? {
            ...fallback,
            yaw: `${saved.yaw.toFixed(2)}deg`,
            pitch: `${saved.pitch.toFixed(2)}deg`,
          }
        : fallback;
    });
    if (IS_FLOOR_4_LOCKED) {
      return spots.filter((s) => !s.targetSceneId || !isFloor4Scene(s.targetSceneId));
    }
    return spots;
  };
  const getActiveSpotById = (spotId: string) =>
    getSceneHotspots(activeSceneIdRef.current).find(
      (spot) => spot.id === spotId,
    );

  const resetView = () => {
    const viewer = viewerRef.current as any;
    if (!viewer) return;
    viewer.animate?.({ yaw: 0, pitch: 0, zoom: 40, speed: "8rpm" });
  };

  const getSceneSrc = (sceneId: SceneId) => {
    if (sceneId === "outdoor") return outdoorSrcRef.current;
    return (
      resolveExperienceImage(
        TOUR_SCENE_PUBLIC_IDS[sceneId],
        outdoorSrcRef.current,
        {
          width: 4096,
          height: 2048,
          crop: "fill",
          quality: 100,
          format: "jpg",
        },
      ) || outdoorSrcRef.current
    );
  };

  const applySceneMarkers = (viewer: Viewer, sceneId: SceneId) => {
    /**
     * Lấy plugin bằng chuỗi "markers" (không dùng class import) — tránh trường hợp
     * pluginInterop không nhận diện class sau khi bundle, dẫn tới setMarkers bị nuốt.
     */
    try {
      const markersPlugin = viewer.getPlugin("markers") as any;
      const sceneMarkers = getSceneHotspots(sceneId).map((spot) => {
        const isBeingEdited =
          editModeRef.current &&
          editingSpotRef.current?.sceneId === sceneId &&
          editingSpotRef.current?.to === spot.targetSceneId;
        return {
          id: spot.id,
          position: { yaw: spot.yaw, pitch: spot.pitch },
          html: isBeingEdited
            ? createEditingMarkerHtml(spot, localeRef.current || locale)
            : createHotspotMarkerHtml(spot, localeRef.current || locale),
          anchor: "center center",
        };
      });
      /**
       * Add/update TỪNG marker thay vì setMarkers hàng loạt: PSV v5 setMarkers
       * (clear + add) có thể văng "already exists" nếu removeMarker lỗi giữa chừng,
       * làm MẤT TOÀN BỘ chấm của cảnh. Cách này lỗi 1 chấm chỉ bỏ qua chấm đó.
       */
      const existingIds = new Set<string>(
        (markersPlugin?.getMarkers?.() || []).map((m: any) => String(m.id)),
      );
      sceneMarkers.forEach((m) => {
        try {
          if (existingIds.has(m.id)) {
            markersPlugin.updateMarker(m, false);
          } else {
            markersPlugin.addMarker(m, false);
          }
        } catch {
          /* bỏ qua marker lỗi lẻ */
        }
      });
      // Xoá marker của cảnh khác còn sót (chuyển cảnh nhưng clear/add bị gián đoạn trước đó)
      const wantedIds = new Set(sceneMarkers.map((m) => m.id));
      (markersPlugin?.getMarkers?.() || [])
        .filter((m: any) => !wantedIds.has(String(m.id)))
        .forEach((m: any) => {
          try {
            markersPlugin.removeMarker(String(m.id), false);
          } catch {
            /* bỏ qua */
          }
        });
      markersPlugin?.renderMarkers?.();
    } catch (err) {
      console.warn("[Tour] Không áp được marker cho cảnh:", sceneId, err);
    }
  };

  /** Chế độ `?edit=1`: chọn một chấm (theo marker id `<scene>-to-<to>`) để đặt lại vị trí. */
  const selectEditingSpot = (markerId: string) => {
    const now = Date.now();
    if (now - editActionGuardRef.current < 250) return;
    editActionGuardRef.current = now;
    const sceneId = activeSceneIdRef.current;
    const prefix = `${sceneId}-to-`;
    if (!markerId.startsWith(prefix)) return;
    const to = markerId.slice(prefix.length) as SceneId;
    const spot = getSceneHotspots(sceneId).find((s) => s.targetSceneId === to);
    if (!spot) return;
    editingSpotRef.current = { sceneId, to };
    setEditingSpot({ sceneId, to });
    const v = viewerRef.current;
    if (v) applySceneMarkers(v, sceneId);
  };

  /** Gộp committed + pending thành giá trị hiệu lực và vẽ lại marker. */
  const recomputeEffective = (opts?: { applyMarkers?: boolean }) => {
    hotspotOverridesRef.current = {
      ...committedOverridesRef.current,
      ...pendingCoordsRef.current,
    };
    setHotspotOverrides(hotspotOverridesRef.current);
    exitsOverridesRef.current = {
      ...committedExitsRef.current,
      ...pendingExitsRef.current,
    };
    setExitsOverrides(exitsOverridesRef.current);
    setPendingCoords({ ...pendingCoordsRef.current });
    setPendingExits({ ...pendingExitsRef.current });
    setDirtyCount(
      Object.keys(pendingCoordsRef.current).length +
        Object.keys(pendingExitsRef.current).length,
    );
    const v = viewerRef.current;
    if (v && opts?.applyMarkers !== false) {
      applySceneMarkers(v, activeSceneIdRef.current);
    }
  };

  /**
   * Chế độ `?edit=1`: đặt chấm đang chọn sang yaw/pitch mới.
   * Chỉ ghi vào trạng thái CHỜ LƯU — bấm nút LƯU mới ghi file.
   */
  const placeEditingSpot = (yaw: number, pitch: number) => {
    const target = editingSpotRef.current;
    if (!target) return;
    pendingCoordsRef.current[`${target.sceneId}|${target.to}`] = { yaw, pitch };
    setSaveState("dirty");
    recomputeEffective();
  };

  /**
   * Chế độ `?edit=1`: đổi đích của chấm đang chọn (chuyển qua hình khác khi bấm chấm).
   * Chỉ ghi vào trạng thái CHỜ LƯU — bấm nút LƯU mới ghi file.
   */
  const changeEditingTarget = (nextTo: SceneId) => {
    const target = editingSpotRef.current;
    if (!target || target.to === nextTo) return;
    const current =
      exitsOverridesRef.current[target.sceneId] ||
      SCENE_EXITS[target.sceneId].map((e) => e.to);
    const targets = current.map((t) => (t === target.to ? nextTo : t));
    pendingExitsRef.current[target.sceneId] = targets;
    /** Toạ độ cũ của đích cũ không còn đúng đích mới — xoá pending toạ độ tương ứng. */
    delete pendingCoordsRef.current[`${target.sceneId}|${target.to}`];
    setSaveState("dirty");
    editingSpotRef.current = { sceneId: target.sceneId, to: nextTo };
    setEditingSpot(editingSpotRef.current);
    recomputeEffective();
  };

  /**
   * Chế độ `?edit=1`: THÊM một chấm mới trỏ tới `nextTo`.
   * Chấm mới xuất hiện ở vị trí mặc định — bấm vào ảnh để đặt, rồi LƯU.
   */
  const addEditingSpot = (nextTo: SceneId) => {
    const sceneId = activeSceneIdRef.current;
    if (!nextTo || nextTo === sceneId) return;
    const current =
      exitsOverridesRef.current[sceneId] ||
      SCENE_EXITS[sceneId].map((e) => e.to);
    if (current.includes(nextTo)) return; // đã có chấm tới đích này
    pendingExitsRef.current[sceneId] = [...current, nextTo];
    setSaveState("dirty");
    editingSpotRef.current = { sceneId, to: nextTo };
    setEditingSpot(editingSpotRef.current);
    recomputeEffective();
    /** Quay camera nhìn về chấm mới để người dùng thấy ngay chấm vừa thêm. */
    const v = viewerRef.current;
    if (v) {
      const newSpot = getSceneHotspots(sceneId).find(
        (s) => s.targetSceneId === nextTo,
      );
      if (newSpot) {
        void (v as any).animate?.({
          yaw: degStringToRad(newSpot.yaw),
          pitch: Math.max(degStringToRad(newSpot.pitch), (-15 * Math.PI) / 180),
          zoom: 40,
          speed: 600,
          easing: "outCubic",
        });
      }
    }
  };

  /** Chống bấm xoá double (DOM click + PSV synthesized click cùng lúc). */
  const editActionGuardRef = useRef(0);

  /**
   * Chế độ `?edit=1`: XOÁ chấm đang chọn khỏi cảnh.
   * Toạ độ đã lưu của chấm đó cũng được xoá khi bấm LƯU.
   */
  const deleteEditingSpot = () => {
    const target = editingSpotRef.current;
    if (!target) return;
    const now = Date.now();
    if (now - editActionGuardRef.current < 400) return;
    editActionGuardRef.current = now;
    const current =
      exitsOverridesRef.current[target.sceneId] ||
      SCENE_EXITS[target.sceneId].map((e) => e.to);
    const targets = current.filter((t) => t !== target.to);
    pendingExitsRef.current[target.sceneId] = targets;
    delete pendingCoordsRef.current[`${target.sceneId}|${target.to}`];
    pendingDeleteCoordsRef.current.add(`${target.sceneId}|${target.to}`);
    editingSpotRef.current = null;
    setEditingSpot(null);
    setSaveState("dirty");
    recomputeEffective();
  };

  /** Chế độ `?edit=1`: ghi toàn bộ thay đổi chờ lưu xuống file qua API. */
  const saveAllChanges = async () => {
    if (saveStateRef.current === "saving") return;
    setSaveState("saving");
    try {
      let last: {
        overrides?: Record<string, { yaw: number; pitch: number }>;
        exits?: Record<string, SceneId[]>;
      } | null = null;
      for (const [key, val] of Object.entries(pendingCoordsRef.current)) {
        const [sceneId, to] = key.split("|");
        const res = await fetch("/api/tour-hotspots", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sceneId, to, yaw: val.yaw, pitch: val.pitch }),
        });
        const json = await res.json();
        if (!res.ok || !json?.ok) {
          throw new Error(String(json?.error || res.status));
        }
        last = json;
      }
      for (const [sceneId, targets] of Object.entries(pendingExitsRef.current)) {
        const res = await fetch("/api/tour-hotspots", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "setExits", sceneId, targets }),
        });
        const json = await res.json();
        if (!res.ok || !json?.ok) {
          throw new Error(String(json?.error || res.status));
        }
        last = json;
      }
      for (const key of Array.from(pendingDeleteCoordsRef.current)) {
        const [sceneId, to] = key.split("|");
        const res = await fetch("/api/tour-hotspots", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sceneId, to }),
        });
        const json = await res.json();
        if (res.ok && json?.ok) {
          last = json;
        }
      }
      pendingDeleteCoordsRef.current.clear();
      if (last) {
        committedOverridesRef.current = last.overrides || {};
        committedExitsRef.current = last.exits || {};
      }
      pendingCoordsRef.current = {};
      pendingExitsRef.current = {};
      setSaveState("saved");
      recomputeEffective();
      window.setTimeout(() => setSaveState("idle"), 2500);
    } catch (err) {
      console.warn("[EditHotspot] Lưu thất bại:", err);
      setSaveState("error");
    }
  };

  /**
   * Chế độ `?edit=1`: hoàn toạ độ của chấm đang chọn về giá trị đã lưu/mặc định.
   * Huỷ pending nếu có, rồi xoá override đã lưu trên file (nếu có).
   */
  const resetEditingSpot = async () => {
    const target = editingSpotRef.current;
    if (!target) return;
    delete pendingCoordsRef.current[`${target.sceneId}|${target.to}`];
    try {
      const res = await fetch("/api/tour-hotspots", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sceneId: target.sceneId, to: target.to }),
      });
      const json = await res.json();
      if (res.ok && json?.ok) {
        committedOverridesRef.current = json.overrides || {};
        committedExitsRef.current = json.exits || {};
      }
    } catch (err) {
      console.warn("[EditHotspot] Reset thất bại:", err);
    }
    recomputeEffective();
    setSaveState(
      Object.keys(pendingCoordsRef.current).length +
        Object.keys(pendingExitsRef.current).length >
        0
        ? "dirty"
        : "idle",
    );
  };

  /** Nạp toạ độ + liên kết đã canh tay từ `data/tour-hotspot-overrides.json` (qua API) — chạy lại khi viewer tạo mới. */
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tour-hotspots")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: unknown) => {
        if (cancelled || !json || typeof json !== "object") return;
        const payload = json as {
          overrides?: Record<string, { yaw: number; pitch: number }>;
          exits?: Record<string, SceneId[]>;
        };
        committedOverridesRef.current = payload.overrides || {};
        committedExitsRef.current = payload.exits || {};
        recomputeEffective({ applyMarkers: false });
        const v = viewerRef.current;
        if (v) applySceneMarkers(v, activeSceneIdRef.current);
      })
      .catch(() => {
        /* không có file/JSON lỗi — dùng toạ độ mặc định */
      });
    return () => {
      cancelled = true;
    };
  }, [panoEngineGeneration]);

  const goToScene = async (
    sceneId: SceneId,
    audioContext: SceneNavigationAudio = { mode: "sidebar" },
    options?: { skipBroadcast?: boolean },
  ): Promise<NavigateSceneResult> => {
    const viewer = viewerRef.current as any;
    if (!viewer) return { ok: false, reason: "no_viewer" };
    /**
     * PSV v5: gọi `setPanorama` khi texture cũ CÒN ĐANG TẢI sẽ treo promise
     * vĩnh viễn (cảnh đứng im, chấm không chuyển). Chờ viewer bắn `ready`
     * trước — timeout 15s đề phòng sự kiện lỡ mất.
     */
    if (viewer.state && viewer.state.ready === false) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 15000);
        const onReady = () => {
          window.clearTimeout(timer);
          viewer.removeEventListener("ready", onReady);
          resolve();
        };
        viewer.addEventListener("ready", onReady);
      });
    }
    if (sceneId === activeSceneIdRef.current) return { ok: true };

    if (IS_FLOOR_4_LOCKED && isFloor4Scene(sceneId)) {
      console.warn(`[Lockdown] Access to 4th floor scene "${sceneId}" is currently blocked.`);
      return { ok: false, reason: "floor4_locked" };
    }
    const targetSrc = getSceneSrc(sceneId);
    const ok = await preloadImage(targetSrc);
    if (!ok) {
      console.warn(
        `[goToScene] Lỗi: Không thể tải hình ảnh cho scene "${sceneId}". Path URL: ${targetSrc}. Có thể ảnh lỗi 404 hoặc đường dẫn public ID sai!`,
      );
      const publicId = sceneId === "outdoor" ? "outdoor" : (TOUR_SCENE_PUBLIC_IDS as Record<string, string>)[sceneId];
      alert(
        `Không thể chuyển đến cảnh "${sceneId}" vì hình ảnh không tồn tại. Vui lòng kiểm tra lại URL Cloudinary (Public ID: ${publicId}).`,
      );
      return { ok: false, reason: "preload_failed" };
    }

    setActiveSpotId(null);
    setSpotCardPos(null);
    if (audioContext.mode === "sidebar") {
      stopAudio();
    }

    /**
     * `setPanorama` với transition fade dựa vào requestAnimationFrame — khi tab bị
     * ẩn (rAF dừng) promise có thể KHÔNG bao giờ resolve, khiến cảnh đứng im và
     * chấm mới không được vẽ. Race với timeout 10s: hết giờ thì vẫn tiếp tục các
     * bước sau (marker + state) thay vì treo cả tour.
     */
    await Promise.race([
      viewer.setPanorama?.(targetSrc, {
        transition: { effect: "fade", rotation: true },
        showLoader: false,
      }),
      new Promise((r) => setTimeout(r, 10000)),
    ]);
    await Promise.race([
      viewer.animate?.({
        pitch: 0,
        zoom: 34,
        speed: 560,
        easing: "outCubic",
      }),
      new Promise((r) => setTimeout(r, 6000)),
    ]);

    applySceneMarkers(viewer, sceneId);
    setActiveSceneId(sceneId);

    if (audioContext.mode === "hotspot") {
      return { ok: true };
    }

    const fromScene = activeSceneIdRef.current;
    /** Sảnh tầng 1 của Đà Lạt — chỉ đọc audio giới thiệu lần đầu quay lại sảnh. */
    const isReturnToLobby = sceneId === "outsideMainLobby";
    let canPlaySceneAudio = true;

    if (isReturnToLobby && fromScene !== "outdoor") {
      canPlaySceneAudio = !hasPlayedLobbyReturnAudioRef.current;
    }

    const sceneSrc = sceneAmbientSrc(localeRef.current, sceneId);
    if (sceneSrc && canPlaySceneAudio) {
      playAudio(sceneSrc, `scene:${sceneId}:${localeRef.current}`);
      if (isReturnToLobby && fromScene !== "outdoor") {
        hasPlayedLobbyReturnAudioRef.current = true;
      }
    }

    if (!options?.skipBroadcast) {
      try {
        broadcastChannelRef.current?.postMessage({ type: "scene", sceneId });
      } catch {
        /* noop */
      }
    }
    return { ok: true };
  };

  const moveToHotspot = async (viewer: Viewer, spot: Hotspot) => {
    const v = viewer as any;
    if (!v?.animate || movingRef.current) return;
    movingRef.current = true;
    await v.stopAnimation?.();
    const currentPos = v.getPosition?.() || { yaw: 0, pitch: 0 };
    const currentZoom = v.getZoomLevel?.() ?? 40;
    const zoomOut = Math.max(28, currentZoom - 8);
    const zoomIn = Math.min(58, Math.max(46, currentZoom + 10));
    const targetYaw = degStringToRad(spot.yaw);
    const targetPitch = degStringToRad(spot.pitch);
    const yawDelta = shortestArcRad(currentPos.yaw, targetYaw);
    const pitchDelta = targetPitch - currentPos.pitch;
    const shouldTurnFirst = Math.abs(yawDelta) > (18 * Math.PI) / 180;
    try {
      if (shouldTurnFirst) {
        await v.animate({
          yaw: currentPos.yaw + yawDelta * 0.45,
          pitch: currentPos.pitch + pitchDelta * 0.25,
          zoom: zoomOut,
          speed: 520,
          easing: "outCubic",
        });
      }
      await v.animate({
        yaw: targetYaw,
        pitch: targetPitch,
        zoom: zoomIn,
        speed: shouldTurnFirst ? 920 : 760,
        easing: "inOutCubic",
      });
    } finally {
      movingRef.current = false;
    }
  };

  const stopAudio = () => {
    const player = audioPlayerRef.current;
    if (player) {
      player.pause();
      player.currentTime = 0;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const playAudio = (src: string, key: string) => {
    if (typeof window === "undefined") return;
    const now = Date.now();
    if (lastAudioRef.current.key === key && now - lastAudioRef.current.at < 900)
      return;
    lastAudioRef.current = { key, at: now };
    stopAudio();

    const player = new Audio(src);
    player.preload = "auto";
    audioPlayerRef.current = player;
    void player.play().catch((err: unknown) => {
      if (isIgnorableHtmlAudioPlayError(err)) {
        const name =
          err && typeof err === "object" && "name" in err
            ? String((err as { name?: string }).name)
            : "";
        if (name === "NotAllowedError" && key.startsWith("intro:")) {
          pendingIntroReplayRef.current = true;
          lastAudioRef.current = { key: "", at: 0 };
        }
        return;
      }
      console.warn("[Audio] play failed:", err);
    });
  };

  const playSpotNarration = (targetLocale: Locale, spotId: string) => {
    if (typeof window === "undefined") return;
    const key = `spot:${targetLocale}:${spotId}`;
    const now = Date.now();
    if (lastAudioRef.current.key === key && now - lastAudioRef.current.at < 900) {
      return;
    }
    lastAudioRef.current = { key, at: now };
    spotNarrationGenRef.current += 1;
    const gen = spotNarrationGenRef.current;
    stopAudio();
    void (async () => {
      const resolved = await resolveSpotNarration(
        targetLocale,
        spotId,
        spotNarrationUrlCacheRef.current,
      );
      if (gen !== spotNarrationGenRef.current) return;
      if (!resolved) {
        console.warn("[Immersive] No narration for hotspot:", spotId);
        return;
      }
      if (resolved.kind === "url") {
        const player = new Audio(resolved.src);
        player.preload = "auto";
        audioPlayerRef.current = player;
        void player.play().catch((err: unknown) => {
          if (isIgnorableHtmlAudioPlayError(err)) return;
          console.warn("[Audio] Spot narration:", err);
        });
        return;
      }
      const u = new SpeechSynthesisUtterance(resolved.text);
      u.lang =
        targetLocale === "vi"
          ? "vi-VN"
          : targetLocale === "km"
            ? "km-KH"
            : "en-US";
      window.speechSynthesis.speak(u);
    })();
  };

  const playNarration = (
    targetLocale: Locale,
    kind: "intro" | "spot",
    spotId?: string,
  ) => {
    if (kind === "intro") {
      const src = AUDIO_TRACKS[targetLocale].intro;
      if (src) playAudio(src, `intro:${targetLocale}`);
      return;
    }
    if (spotId) playSpotNarration(targetLocale, spotId);
  };

  const updateSpotCardPosition = (viewer: Viewer) => {
    if (!activeSpotIdRef.current || !stageRef.current) return;
    const spot = getActiveSpotById(activeSpotIdRef.current);
    if (!spot) return;
    const point = viewer.dataHelper.sphericalCoordsToViewerCoords({
      yaw: degStringToRad(spot.yaw),
      pitch: degStringToRad(spot.pitch),
    });
    if (!point) return;
    const boxWidth = 320;
    const boxHeight = 140;
    const margin = 12;
    const maxX = Math.max(
      margin,
      stageRef.current.clientWidth - boxWidth - margin,
    );
    const maxY = Math.max(
      margin,
      stageRef.current.clientHeight - boxHeight - margin,
    );
    setSpotCardPos({
      x: Math.max(margin, Math.min(point.x + 20, maxX)),
      y: Math.max(margin, Math.min(point.y - 12, maxY)),
    });
  };

  const openSpot = async (
    spotId: string,
    viewer?: Viewer,
    moveToSpot = false,
    withAudio = true,
    shouldNavigate = true,
  ) => {
    const spot = getActiveSpotById(spotId);
    if (!spot) return;
    setActiveSpotId(spotId);

    const navigates = !!(shouldNavigate && spot.targetSceneId);

    if (withAudio && navigates) {
      playNarration(localeRef.current, "spot", spotId);
    }

    if (viewer && moveToSpot) {
      await moveToHotspot(viewer, spot);
    }

    if (navigates) {
      await goToScene(
        spot.targetSceneId!,
        withAudio ? { mode: "hotspot" } : { mode: "sidebar" },
      );
    } else if (withAudio) {
      playNarration(localeRef.current, "spot", spotId);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const bootstrapSource = async () => {
      setLoadState("loading");
      setActiveSpotId(null);
      const candidates = [imageSrc, fallbackSrc].filter(Boolean) as string[];
      let selected: string | undefined;
      for (const candidate of candidates) {
        const ok = await preloadImage(candidate);
        if (cancelled) return;
        if (ok) {
          selected = candidate;
          break;
        }
      }
      if (!selected) {
        setLoadState("error");
        return;
      }
      outdoorSrcRef.current = selected;
      setViewerSrc(selected);
      setActiveSceneId("outdoor");
      setLoadState("ready");
    };
    bootstrapSource();
    return () => {
      cancelled = true;
    };
  }, [imageSrc, fallbackSrc]);

  useEffect(() => {
    if (loadState !== "ready") return;
    window.setTimeout(() => {
      playNarration(locale, "intro");
    }, 260);
    return () => {
      stopAudio();
    };
  }, [loadState, locale]);

  useEffect(() => {
    if (!stageRef.current || loadState !== "ready") return;

    const viewer = new Viewer({
      container: stageRef.current,
      panorama: viewerSrc,
      caption: imageAlt,
      defaultYaw: 0,
      defaultPitch: 0,
      defaultZoomLvl: 28,
      touchmoveTwoFingers: false,
      mousewheel: true,
      navbar: ["zoom", "move", "fullscreen"],
      plugins: [
        [
          MarkersPlugin,
          {
            markers: getSceneHotspots("outdoor").map((spot) => ({
              id: spot.id,
              position: { yaw: spot.yaw, pitch: spot.pitch },
              html: createHotspotMarkerHtml(spot, localeRef.current || locale),
              anchor: "center center",
            })),
          },
        ],
      ],
    });
    viewerRef.current = viewer;
    /** Đặt marker ngay sau khi viewer sẵn sàng — không phụ thuộc event "ready". */
    applySceneMarkers(viewer, "outdoor");
    viewer.addEventListener("ready", () => {
      applySceneMarkers(viewer, "outdoor");
    });
    setPanoEngineGeneration((g) => g + 1);

    const markersPlugin = viewer.getPlugin(MarkersPlugin) as any;

    const onPositionUpdated = () => {
      const current = (viewer as any).getPosition?.();
      if (!current || typeof current.pitch !== "number") return;
      const clampedPitch = Math.max(
        MIN_PITCH_RAD,
        Math.min(MAX_PITCH_RAD, current.pitch),
      );
      if (Math.abs(clampedPitch - current.pitch) >= 0.0001) {
        (viewer as any).rotate?.({ yaw: current.yaw, pitch: clampedPitch });
      }
      if (devCoordsEnabledRef.current) {
        const radToDeg = (r: number) => (r * 180) / Math.PI;
        setDevCoords({
          yaw: ((radToDeg(current.yaw) % 360) + 360) % 360,
          pitch: radToDeg(clampedPitch),
        });
      }
      updateSpotCardPosition(viewer);
    };

    (viewer as any).addEventListener?.("position-updated", onPositionUpdated);

    (viewer as any).addEventListener?.("zoom-updated", () =>
      updateSpotCardPosition(viewer),
    );

    /**
     * Chế độ chọn điểm chạm (`?pick=1`): click vào ảnh → đổi toạ độ màn hình sang
     * spherical (yaw/pitch) và hiện ra để copy vào bảng `SCENE_EXITS`.
     * Bỏ qua khi người dùng vừa kéo ảnh (di chuyển > 6px).
     */
    const onPointerDown = (e: PointerEvent) => {
      pointerDownRef.current = { x: e.clientX, y: e.clientY };
    };
    const onClickPick = (e: MouseEvent) => {
      const down = pointerDownRef.current;
      pointerDownRef.current = null;
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;

      const targetEl = e.target as HTMLElement | null;
      /**
       * Click vào chấm marker → tự xử lý điều hướng/chọn chấm NGAY TẠI ĐÂY
       * (marker element có id dạng `psv-marker-<markerId>`), KHÔNG phụ thuộc
       * event `select-marker` của PSV — cơ chế đó không ổn định khi marker là
       * DOM element (đôi khi PSV không bắn, khiến chấm "mất" chức năng bấm).
       */
      const markerHit = targetEl?.closest?.(".psv-marker") as HTMLElement | null;
      if (markerHit) {
        const markerId = (markerHit.id || "").replace(/^psv-marker-/, "");
        if (markerId) {
          if (editModeRef.current) {
            selectEditingSpot(markerId);
          } else {
            void openSpot(markerId, viewer, true, true);
          }
        }
        return;
      }
      /**
       * Chỉ nhận click ĐẴNG TRÊN ẢNH (canvas). Panel sửa điểm, dropdown, navbar…
       * nằm đè lên khung ảnh — click vào đó phải bỏ qua, nếu không chấm sẽ nhảy theo.
       */
      const onCanvas =
        targetEl instanceof HTMLCanvasElement ||
        Boolean(targetEl?.closest?.(".psv-canvas-container"));
      if (!onCanvas) return;

      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const dataHelper = (viewer as any).dataHelper;
      const pos = dataHelper?.viewerCoordsToSphericalCoords?.({ x, y });
      if (!pos) return;
      const radToDeg = (r: number) => (r * 180) / Math.PI;
      const yaw = +((((radToDeg(pos.yaw) % 360) + 360) % 360).toFixed(2));
      const pitch = +(Math.max(-90, Math.min(90, radToDeg(pos.pitch))).toFixed(2));

      if (pickModeRef.current) {
        setPickedCoords({ sceneId: activeSceneIdRef.current, yaw, pitch });
        return;
      }
      if (editModeRef.current) {
        placeEditingSpot(yaw, pitch);
      }
    };

    const stageEl = stageRef.current;
    stageEl?.addEventListener("pointerdown", onPointerDown);
    stageEl?.addEventListener("click", onClickPick);

    markersPlugin?.addEventListener?.("select-marker", (event: any) => {
      const markerId: string | undefined = event?.marker?.id;
      if (!markerId) return;
      if (editModeRef.current) {
        selectEditingSpot(markerId);
        return;
      }
      openSpot(markerId, viewer, true, true);
    });
    markersPlugin?.addEventListener?.("enter-marker", (event: any) => {
      if (event?.marker?.id)
        openSpot(event.marker.id, undefined, false, false, false);
    });
    markersPlugin?.addEventListener?.("leave-marker", () => {
      setActiveSpotId(null);
      setSpotCardPos(null);
    });

    return () => {
      (viewer as any).removeEventListener?.(
        "position-updated",
        onPositionUpdated,
      );
      stageEl?.removeEventListener("pointerdown", onPointerDown);
      stageEl?.removeEventListener("click", onClickPick);
      stopAudio();
      initialSceneFromUrlAppliedRef.current = false;
      viewer.destroy();
      viewerRef.current = null;
    };
  }, [viewerSrc, imageAlt, loadState]);

  useEffect(() => {
    const v = viewerRef.current;
    if (v) {
      applySceneMarkers(v, activeSceneId);
      if (activeSpotId) updateSpotCardPosition(v);
    }
  }, [activeSpotId, locale, activeSceneId]);

  goToSceneRef.current = goToScene;

  const visionStageClasses: Record<VisionFilterMode, string> = {
    none: "",
    cataract: "immersive360-vision-cataract",
    glaucoma: "immersive360-vision-glaucoma",
    amd: "immersive360-vision-amd",
    conjunctivitis: "immersive360-vision-conjunctivitis",
  };
  const visionStageClass = visionStageClasses[visionFilter];

  const editBtnStyle: React.CSSProperties = {
    cursor: "pointer",
    padding: "4px 10px",
    borderRadius: 6,
    border: "1px solid rgba(255,255,255,0.3)",
    background: "rgba(255,255,255,0.12)",
    color: "#f8fafc",
    fontFamily: "inherit",
    fontSize: 12,
  };

  const activeJourneyId =
    journeyFromUrl?.id && isValidTourJourneyId(journeyFromUrl.id) ? journeyFromUrl.id : null;
  const journeyStepClamped =
    activeJourneyId != null
      ? Math.max(
          0,
          Math.min(
            journeyFromUrl!.step,
            getTourJourney(activeJourneyId).steps.length - 1,
          ),
        )
      : 0;

  const handleJourneyStep = async (nextStep: number) => {
    if (!activeJourneyId || !onJourneyUrlChange) return;
    const def = getTourJourney(activeJourneyId);
    const n = Math.max(0, Math.min(nextStep, def.steps.length - 1));
    const sid = def.steps[n].sceneId;
    /** Phải chuyển cảnh xong rồi mới cập nhật `step` trên URL — nếu không, effect đồng bộ URL↔cảnh sẽ thấy step mới nhưng ảnh 360 vẫn ở bước cũ và kéo step lùi (thường về cổng / ngoài trời). */
    if (isValidSceneId(sid)) {
      const r = await goToScene(sid as SceneId, { mode: "sidebar" }, { skipBroadcast: true });
      if (!r.ok) return;
    }
    onJourneyUrlChange(activeJourneyId, n);
  };

  const handleJourneySceneOnly = (sceneId: string) => {
    if (!isValidSceneId(sceneId)) return;
    void goToScene(sceneId as SceneId, { mode: "sidebar" }, { skipBroadcast: true });
  };

  const handleJourneyExit = () => {
    onJourneyUrlChange?.(null, 0);
  };

  const handleJourneyPick = async (id: TourJourneyId) => {
    if (!onJourneyUrlChange) return;
    const sid = getTourJourney(id).steps[0].sceneId;
    if (isValidSceneId(sid)) {
      const r = await goToScene(sid as SceneId, { mode: "sidebar" }, { skipBroadcast: true });
      if (!r.ok) return;
    }
    onJourneyUrlChange(id, 0);
  };

  return (
    <main
      className="immersive360-root"
      onPointerDownCapture={() => {
        if (!pendingIntroReplayRef.current) return;
        pendingIntroReplayRef.current = false;
        const loc = localeRef.current;
        const introSrc = AUDIO_TRACKS[loc].intro;
        if (introSrc) playAudio(introSrc, `intro:${loc}`);
      }}
    >
      <div className={`immersive360-stage-wrap ${visionStageClass}`.trim()}>
        <div className="immersive360-stage" ref={stageRef}>
          <div className="immersive360-hint">
            Kéo để xoay, cuộn để zoom, chạm chấm sáng để di chuyển
          </div>
          {loadState === "loading" && (
            <div className="immersive360-loading">Đang tải ảnh 360...</div>
          )}
          {loadState === "error" && (
            <div className="immersive360-error">
              Lỗi tải ảnh 360. Vui lòng thử lại sau.
            </div>
          )}
          {devCoords && (
            <div
              style={{
                position: "absolute",
                right: 12,
                top: 12,
                zIndex: 40,
                padding: "8px 12px",
                borderRadius: 8,
                background: "rgba(15,23,42,0.88)",
                color: "#f8fafc",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: 12,
                lineHeight: 1.5,
                pointerEvents: "none",
                whiteSpace: "pre",
              }}
            >
              {`scene: ${activeSceneId}\nyaw:   ${devCoords.yaw.toFixed(2)}\npitch: ${devCoords.pitch.toFixed(2)}`}
            </div>
          )}
          {editMode && (
            <div
              style={{
                position: "absolute",
                right: 12,
                /* Nâng lên trên nút OrcaX AI (fixed bottom:20, z:130) — nếu không nút AI
                   đè lên nút ＋ Thêm / LƯU khiến click chuột thật rơi vào nút AI */
                bottom: 84,
                zIndex: 131,
                maxWidth: 430,
                padding: "10px 14px",
                borderRadius: 10,
                background: "rgba(15,23,42,0.94)",
                color: "#f8fafc",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: 12,
                lineHeight: 1.7,
              }}
            >
              <div style={{ color: "#fdba74", fontWeight: 700, marginBottom: 2 }}>
                CHẾ ĐỘ SỬA ĐIỂM CHẠM (?edit=1)
              </div>
              <div style={{ opacity: 0.85 }}>
                B1: bấm vào chấm cần sửa (chấm sẽ thành màu cam ✎).
              </div>
              <div style={{ opacity: 0.85 }}>
                B2: bấm vào ảnh ở vị trí thật của cửa — chấm chạy theo.
              </div>
              <div style={{ opacity: 0.85 }}>
                B3: bấm <strong>LƯU</strong> để ghi xuống file cho chắc.
              </div>
              {editingSpot ? (
                <>
                  <div style={{ margin: "6px 0 2px", color: "#fdba74" }}>
                    Đang sửa: {TOUR_SCENE_LABELS[editingSpot.sceneId].vi}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "flex-start",
                      margin: "4px 0 6px",
                    }}
                  >
                    {(() => {
                      const targetPublicId =
                        editingSpot.to === "outdoor"
                          ? undefined
                          : TOUR_SCENE_PUBLIC_IDS[editingSpot.to];
                      const thumb =
                        targetPublicId
                          ? getCloudinaryImageUrl(targetPublicId, {
                              width: 320,
                              height: 160,
                              crop: "fill",
                              quality: 70,
                              format: "jpg",
                            })
                          : outdoorSrcRef.current;
                      return thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={TOUR_SCENE_LABELS[editingSpot.to].vi}
                          style={{
                            width: 96,
                            height: 48,
                            objectFit: "cover",
                            borderRadius: 6,
                            border: "1px solid rgba(255,255,255,0.3)",
                            flexShrink: 0,
                          }}
                        />
                      ) : null;
                    })()}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ opacity: 0.85 }}>
                        Bấm chấm này sẽ chuyển qua hình:
                      </div>
                      <div style={{ fontWeight: 700 }}>
                        {TOUR_SCENE_LABELS[editingSpot.to].vi}
                      </div>
                      <select
                        value={editingSpot.to}
                        onChange={(e) =>
                          changeEditingTarget(e.target.value as SceneId)
                        }
                        style={{
                          marginTop: 4,
                          width: "100%",
                          padding: "4px 6px",
                          borderRadius: 6,
                          background: "rgba(255,255,255,0.14)",
                          color: "#f8fafc",
                          border: "1px solid rgba(255,255,255,0.3)",
                          fontFamily: "inherit",
                          fontSize: 12,
                        }}
                      >
                        {(Object.keys(TOUR_SCENE_LABELS) as SceneId[]).map((id) => (
                          <option key={id} value={id} style={{ color: "#0f172a" }}>
                            {TOUR_SCENE_LABELS[id].vi}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div style={{ opacity: 0.75 }}>
                    {(() => {
                      const key = `${editingSpot.sceneId}|${editingSpot.to}`;
                      const pending = pendingCoords[key];
                      const committed = hotspotOverrides[key];
                      if (pending) {
                        return `đang chờ LƯU: yaw ${pending.yaw} · pitch ${pending.pitch}`;
                      }
                      return committed
                        ? `đã lưu: yaw ${committed.yaw} · pitch ${committed.pitch}`
                        : "còn toạ độ mặc định (chưa canh)";
                    })()}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => void resetEditingSpot()}
                      style={editBtnStyle}
                    >
                      Reset vị trí
                    </button>
                    <button
                      type="button"
                      onClick={deleteEditingSpot}
                      style={{ ...editBtnStyle, color: "#fca5a5", borderColor: "rgba(252,165,165,0.5)" }}
                    >
                      Xoá chấm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        editingSpotRef.current = null;
                        setEditingSpot(null);
                        const v = viewerRef.current;
                        if (v) applySceneMarkers(v, activeSceneIdRef.current);
                      }}
                      style={editBtnStyle}
                    >
                      Bỏ chọn
                    </button>
                  </div>
                  {/* Thêm chấm mới: ô select TỰ CHỌN SẴN đích đầu tiên còn trống — bấm ＋ Thêm là thêm được ngay */}
                  {(() => {
                    const curTargets =
                      exitsOverrides[activeSceneId] ||
                      SCENE_EXITS[activeSceneId]?.map((x) => x.to) ||
                      [];
                    const availableScenes = (
                      Object.keys(TOUR_SCENE_LABELS) as SceneId[]
                    ).filter(
                      (id) => id !== activeSceneId && !curTargets.includes(id),
                    );
                    const effectiveAddTarget: SceneId | "" = availableScenes.includes(
                      addTargetTo as SceneId,
                    )
                      ? (addTargetTo as SceneId)
                      : (availableScenes[0] ?? "");
                    return (
                      <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                        <div style={{ opacity: 0.85, marginBottom: 4 }}>
                          Thêm chấm mới trỏ tới:
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <select
                            value={effectiveAddTarget}
                            onChange={(e) => setAddTargetTo(e.target.value as SceneId)}
                            style={{
                              flex: 1,
                              padding: "4px 6px",
                              borderRadius: 6,
                              background: "rgba(255,255,255,0.14)",
                              color: "#f8fafc",
                              border: "1px solid rgba(255,255,255,0.3)",
                              fontFamily: "inherit",
                              fontSize: 12,
                            }}
                          >
                            {availableScenes.map((id) => (
                              <option key={id} value={id} style={{ color: "#0f172a" }}>
                                {TOUR_SCENE_LABELS[id].vi}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (effectiveAddTarget) {
                                addEditingSpot(effectiveAddTarget as SceneId);
                              }
                            }}
                            disabled={!effectiveAddTarget}
                            style={{ ...editBtnStyle, fontWeight: 700 }}
                          >
                            ＋ Thêm
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div style={{ marginTop: 4, opacity: 0.75 }}>
                  {dirtyCount > 0
                    ? `● ${dirtyCount} thay đổi CHƯA LƯU — bấm chấm khác để tiếp tục, hoặc lưu từ chấm đang chọn.`
                    : "Chưa chọn chấm nào — hãy bấm vào một chấm trên ảnh."}
                </div>
              )}
              {saveState === "error" && (
                <div style={{ marginTop: 6, color: "#fca5a5" }}>
                  ⚠ Lỗi khi lưu — kiểm tra console, thử bấm LƯU lại.
                </div>
              )}
              {/* Nút LƯU đặt RIÊNG — luôn hiển thị khi có thay đổi chờ, kể cả sau khi xoá chấm */}
              <div style={{ display: "flex", gap: 10, marginTop: 8, alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => void saveAllChanges()}
                  disabled={saveState === "saving" || dirtyCount === 0}
                  style={{
                    ...editBtnStyle,
                    fontWeight: 700,
                    cursor:
                      saveState === "saving" || dirtyCount === 0
                        ? "default"
                        : "pointer",
                    background:
                      dirtyCount > 0 && saveState !== "saving"
                        ? "#16a34a"
                        : "rgba(255,255,255,0.12)",
                    borderColor:
                      dirtyCount > 0 && saveState !== "saving"
                        ? "#22c55e"
                        : "rgba(255,255,255,0.3)",
                  }}
                >
                  {saveState === "saving"
                    ? "Đang lưu…"
                    : dirtyCount > 0
                      ? `LƯU (${dirtyCount})`
                      : saveState === "saved"
                        ? "✓ Đã lưu"
                        : "LƯU"}
                </button>
                {dirtyCount > 0 && (
                  <span style={{ color: "#fde68a" }}>
                    ● {dirtyCount} thay đổi chưa lưu
                  </span>
                )}
              </div>
              <div style={{ marginTop: 6, opacity: 0.55, fontSize: 11 }}>
                Đổi cảnh bằng sidebar vẫn hoạt động bình thường.
              </div>
            </div>
          )}
          {pickMode && (
            <div
              style={{
                position: "absolute",
                left: 12,
                bottom: 12,
                zIndex: 41,
                maxWidth: 420,
                padding: "10px 14px",
                borderRadius: 10,
                background: "rgba(15,23,42,0.94)",
                color: "#f8fafc",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: 12,
                lineHeight: 1.7,
              }}
            >
              {pickedCoords ? (
                <>
                  <div style={{ color: "#86efac", marginBottom: 4 }}>
                    Đã chọn — copy dòng dưới vào SCENE_EXITS:
                  </div>
                  <div
                    style={{
                      userSelect: "all",
                      background: "rgba(255,255,255,0.1)",
                      padding: "6px 8px",
                      borderRadius: 6,
                      marginBottom: 6,
                    }}
                  >
                    {`{ to: "<canh-dich>", yaw: ${pickedCoords.yaw}, pitch: ${pickedCoords.pitch} },`}
                  </div>
                  <div style={{ opacity: 0.75, marginBottom: 6 }}>
                    {`cảnh: ${pickedCoords.sceneId} · yaw ${pickedCoords.yaw} · pitch ${pickedCoords.pitch}`}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const text = `{ to: "<canh-dich>", yaw: ${pickedCoords.yaw}, pitch: ${pickedCoords.pitch} },`;
                      void navigator.clipboard?.writeText(text);
                    }}
                    style={{
                      cursor: "pointer",
                      padding: "4px 10px",
                      borderRadius: 6,
                      border: "1px solid rgba(255,255,255,0.3)",
                      background: "rgba(255,255,255,0.12)",
                      color: "#f8fafc",
                      fontFamily: "inherit",
                      fontSize: 12,
                    }}
                  >
                    Copy
                  </button>
                </>
              ) : (
                <>
                  <div style={{ color: "#fde68a", marginBottom: 2 }}>
                    CHẾ ĐỘ CHỌN ĐIỂM CHẠM
                  </div>
                  <div style={{ opacity: 0.8 }}>
                    Bấm vào đúng vị trí cửa / lối đi trên ảnh để lấy yaw · pitch.
                    Kéo ảnh vẫn dùng được, không bị tính là chọn.
                  </div>
                </>
              )}
            </div>
          )}
          {activeSpotId && (
            <aside
              className="immersive360-info immersive360-info-modern"
              style={
                spotCardPos
                  ? { left: `${spotCardPos.x}px`, top: `${spotCardPos.y}px` }
                  : undefined
              }
            >
              <h2>{getActiveSpotById(activeSpotId)?.label[locale]}</h2>
              <p>{getActiveSpotById(activeSpotId)?.note[locale]}</p>
            </aside>
          )}
        </div>
      </div>
      <ExperienceSidebar
        activeSceneId={activeSceneId}
        onSceneChange={(id) => {
          void goToScene(id);
        }}
        locale={locale}
        onLocaleChange={setLocale}
        onReset={resetView}
        onExit={() => (window.location.href = "/trai-nghiem")}
        sceneLabels={TOUR_SCENE_LABELS}
        onOpenJourneySelection={
          onJourneyUrlChange
            ? () => {
                setForcedOrcaSection("5");
                setOrcaLabsOpen(true);
              }
            : undefined
        }
      />

      {activeJourneyId && (
        <TourJourneyNavigator
          locale={locale}
          journeyId={activeJourneyId}
          stepIndex={journeyStepClamped}
          activeSceneId={activeSceneId}
          onStepIndexChange={handleJourneyStep}
          onGoToScene={handleJourneySceneOnly}
          onExit={handleJourneyExit}
        />
      )}
      <TourOrcaLabsPanel
        isOpen={orcaLabsOpen}
        onOpenChange={setOrcaLabsOpen}
        locale={locale}
        activeSceneId={activeSceneId}
        onNavigateScene={(id) => goToScene(id, { mode: "sidebar" })}
        onRemoteTourScene={(id) =>
          void goToScene(id, { mode: "sidebar" }, { skipBroadcast: true })
        }
        visionFilter={visionFilter}
        onVisionFilterChange={setVisionFilter}
        journeyForQr={
          activeJourneyId
            ? { id: activeJourneyId, stepIndex: journeyStepClamped }
            : null
        }
        onJourneyPick={onJourneyUrlChange ? handleJourneyPick : undefined}
        forcedOrcaSection={forcedOrcaSection}
        onForcedOrcaSectionConsumed={() => setForcedOrcaSection(null)}
      />
    </main>
  );
}





