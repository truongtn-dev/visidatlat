/**
 * AEyeSessions + AEyePatients — cột đọc được cho bác sĩ (bớt JSON trơ)
 *
 * App OrcaX đã gửi thêm:
 *   summaryDoctorText  — tiếng Việt, ngăn bởi " · "
 *   metricsDoctorText  — chỉ số chính dạng chữ
 *
 * =============================================================================
 * 1) Sửa doPost — nhánh AEyeSessions, phần MAP DATA (sau summary/metricsJson)
 * =============================================================================
 * Thay vì gán thẳng summary/metrics vào ô, ưu tiên văn bản bác sĩ:
 *
 *    var summaryJson = (typeof data.summary === "object") ? JSON.stringify(data.summary) : (data.summary || "");
 *    var metricsJson = (typeof data.metrics === "object") ? JSON.stringify(data.metrics) : (data.metrics || "");
 *
 *    var summaryDoctor = String(data.summaryDoctorText || "").trim();
 *    var metricsDoctor = String(data.metricsDoctorText || "").trim();
 *
 *    // Cột Summary / Metrics_JSON: đọc được; JSON đầy đủ vẫn trong Original_JSON
 *    var summaryCell = summaryDoctor || summaryJson;
 *    var metricsCell = metricsDoctor || metricsJson;
 *
 * =============================================================================
 * 2) Sửa BUILD ROW cho AEyeSessions
 * =============================================================================
 * Dùng summaryCell và metricsCell thay cho summary và metricsJson:
 *
 *    } else if (tabName === "AEyeSessions") {
 *      rowData = [
 *        timestamp,
 *        source,
 *        hospitalId,
 *        patientId,
 *        patientName,
 *        phone,
 *        sessionId,
 *        moduleName,
 *        status,
 *        summaryCell,
 *        metricsCell,
 *        metadata,
 *        rawJson
 *      ];
 *    }
 *
 * =============================================================================
 * 3) (Tuỳ chọn) Thu gọn cột Original_JSON
 * =============================================================================
 * rawJson hiện = JSON.stringify(data) — rất dài. Có thể thay bằng:
 *
 *    var rawJson = JSON.stringify({
 *      source: data.source,
 *      sessionId: data.sessionId,
 *      patientId: data.patientId,
 *      status: data.status,
 *      protocolVersion: data.protocolVersion,
 *      hasFullPayload: true
 *    });
 *
 * …nếu bạn không cần audit đầy đủ trong Sheet (dữ liệu gốc đã có ở Summary/Metrics JSON trong DB khác).
 *
 * =============================================================================
 * 4) AEyePatients — cột Original_JSON
 * =============================================================================
 * Trong getOrCreatePatientCore_, khi appendRow, thay rawJson bằng chuỗi rỗng hoặc ghi chú ngắn:
 *
 *    var patientNote = "Trùng thông tin cột Hospital / Phone / Patient";
 *    ...
 *    sheet.appendRow([..., patientNote]); // thay cho rawJson dài
 *
 * Hoặc giữ JSON rút gọn:
 *    var rawJson = JSON.stringify({ hospitalId: hospitalId, phone: phone, patientId: newPatientId });
 */
