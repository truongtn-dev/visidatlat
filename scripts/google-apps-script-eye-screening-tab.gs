/**
 * ORCA-X Hub — AI Selfie mắt (tour) · Sheet dễ đọc cho bác sĩ / điều phối
 *
 * =============================================================================
 * VẤN ĐỀ: JSON trong cột Score / Category trên tab "Khac"
 * =============================================================================
 * Tab Khac chuẩn chỉ có 6 cột:
 *   Timestamp | Source | Name | Phone | Metadata | Original_JSON
 * Nếu hàng tiêu đề của bạn có THÊM "Score", "Category" (8 cột giống BangXepHang),
 * thì mỗi lần appendRow 6 ô → cột E,F sẽ nhầm: Metadata/JSON lọt vào "Score","Category".
 *
 * Cách xử lý nhanh:
 * - Sửa hàng 1 tab Khac đúng 6 tên cột như trên, HOẶC
 * - Dùng tab riêng EyeScreeningSelfie bên dưới (khuyến nghị).
 *
 * =============================================================================
 * CHÈN VÀO doPost() — bước 1: ROUTING (đặt TRƯỚC nhánh minigame/score)
 * =============================================================================
 *
 *    if (
 *      source.indexOf("tour-eye-screening-selfie") >= 0 ||
 *      source.indexOf("visi-eye-screen") >= 0
 *    ) {
 *      tabName = "EyeScreeningSelfie";
 *    }
 *
 * =============================================================================
 * bước 2: HEADERS
 * =============================================================================
 *
 *    } else if (tabName === "EyeScreeningSelfie") {
 *      headers = [
 *        "Timestamp",
 *        "Source",
 *        "Nguoi_gui",
 *        "Loai_anh",
 *        "Model_AI",
 *        "Tra_loi_day_du",
 *        "Tom_tat",
 *        "Ghi_chu",
 *        "Ky_thuat_JSON"
 *      ];
 *    }
 *
 * =============================================================================
 * bước 3: SAU khối MAP DATA (sau khi có metadata, rawJson), THÊM biến:
 * =============================================================================
 *
 *    var nameEye = String(data.name || "").trim();
 *    var mimeEye = String(data.mimeType || "").trim();
 *    var modelEye = String(data.model || "").trim();
 *    var traLoiEye = String(data.geminiReply || "");
 *    var tomTatEye = String(data.doctorSummary || "").trim();
 *    var ghiChuEye = (typeof data.metadata === "string")
 *      ? data.metadata
 *      : (typeof data.metadata === "object" ? JSON.stringify(data.metadata) : "");
 *
 *    var kyThuatJson = JSON.stringify({
 *      mimeType: mimeEye,
 *      model: modelEye,
 *      doDaiKyTuTraLoi: traLoiEye.length,
 *      source: String(data.source || "")
 *    });
 *
 * =============================================================================
 * bước 4: BUILD ROW — thêm nhánh:
 * =============================================================================
 *
 *    } else if (tabName === "EyeScreeningSelfie") {
 *      rowData = [
 *        timestamp,
 *        source,
 *        nameEye,
 *        mimeEye,
 *        modelEye,
 *        traLoiEye,
 *        tomTatEye,
 *        ghiChuEye,
 *        kyThuatJson
 *      ];
 *    }
 *
 * (Bỏ dùng rawJson đầy đủ cho dòng này — tránh nhân đôi văn bản trong ô.)
 *
 * Deploy → phiên bản Web app mới.
 *
 * Payload từ Next.js /api/visi-eye-screen: metadata = chuỗi tiếng Việt thuần;
 * doctorSummary = ~2 dòng đầu; geminiReply = bản đầy đủ.
 */
