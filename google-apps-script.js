/**
 * ============================================================
 *  GOOGLE APPS SCRIPT — Quản lý khách mời & nhận RSVP
 * ============================================================
 *  Cách dùng (xem chi tiết trong README.md):
 *   1. Tạo Google Sheet mới → Tiện ích mở rộng → Apps Script
 *   2. Xoá code mẫu, dán TOÀN BỘ file này vào, bấm Lưu
 *   3. Sửa 3 dòng CẤU HÌNH bên dưới
 *   4. Chọn hàm "setup" trên thanh công cụ → Chạy (cấp quyền khi được hỏi)
 *      → Sheet tự có 3 tab: "Khách mời", "RSVP", "Cài đặt"
 *   5. Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web
 *      - Thực thi với tư cách: Tôi
 *      - Người có quyền truy cập: Bất kỳ ai
 *      → Copy URL (…/exec) dán vào js/config.js → rsvp.endpoint
 */

// ---------- CẤU HÌNH ----------
const SITE_URL = "https://tuanvu-hohien.vercel.app/"; // địa chỉ thiệp trên Vercel
const COUPLE = "Tuấn Vũ & Hồ Hiền"; // tên cặp đôi, dùng trong lời mời
const ROWS = 1000; // số dòng khách mời được tạo sẵn công thức

// ---------- Tên các tab ----------
const GUEST_SHEET = "Khách mời";
const RSVP_SHEET = "RSVP";
const SETTINGS_SHEET = "Cài đặt";

const RSVP_HEADERS = ["Thời gian", "Họ tên", "SĐT", "Tham dự", "Số người", "Lời chúc", "Nhà", "Tên trên link"];

/** Chạy 1 lần để dựng cấu trúc Sheet. Chạy lại cũng không mất dữ liệu khách đã nhập. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- Tab Cài đặt ---
  const st = getOrCreate_(ss, SETTINGS_SHEET);
  st.getRange("A1:A3").setValues([["Địa chỉ thiệp"], ["Lời mời — Nhà trai"], ["Lời mời — Nhà gái"]]).setFontWeight("bold");
  if (!st.getRange("B1").getValue()) {
    st.getRange("B1:B3").setValues([
      [SITE_URL],
      [`Trân trọng kính mời {ten} tới dự Lễ Thành Hôn của ${COUPLE}.\nThiệp mời: {link}`],
      [`Trân trọng kính mời {ten} tới dự Lễ Vu Quy của ${COUPLE}.\nThiệp mời: {link}`],
    ]);
  }
  st.getRange("C1:C3").setValues([
    ["← đổi thành tên miền Vercel thật"],
    ["Dùng {ten} và {link}"],
    ["Dùng {ten} và {link}"],
  ]).setFontColor("#888888");
  st.setColumnWidth(1, 170);
  st.setColumnWidth(2, 520);
  st.getRange("B1:B3").setWrap(true);

  // --- Tab RSVP ---
  const rs = getOrCreate_(ss, RSVP_SHEET);
  rs.getRange(1, 1, 1, RSVP_HEADERS.length).setValues([RSVP_HEADERS]);
  styleHeader_(rs, RSVP_HEADERS.length);
  rs.setColumnWidth(6, 320);

  // --- Tab Khách mời ---
  const gs = getOrCreate_(ss, GUEST_SHEET);
  const headers = ["Tên khách (trên thiệp)", "Nhà", "SĐT", "Nhóm", "Link thiệp", "Lời mời (copy gửi Zalo)", "Đã gửi", "Phản hồi"];
  gs.getRange(1, 1, 1, headers.length).setValues([headers]);
  styleHeader_(gs, headers.length);

  // Công thức viết dạng R1C1 → giống hệt nhau cho mọi dòng
  const S = `'${SETTINGS_SHEET}'`;
  gs.getRange(2, 5, ROWS).setFormulaR1C1(
    `=IF(RC1="","",${S}!R1C2&"?to="&ENCODEURL(TRIM(RC1))&IF(RC2="Nhà gái","&nha=gai",IF(RC2="Nhà trai","&nha=trai","")))`
  );
  gs.getRange(2, 6, ROWS).setFormulaR1C1(
    `=IF(RC1="","",SUBSTITUTE(SUBSTITUTE(IF(RC2="Nhà gái",${S}!R3C2,${S}!R2C2),"{ten}",TRIM(RC1)),"{link}",RC5))`
  );
  gs.getRange(2, 8, ROWS).setFormulaR1C1(
    `=IF(RC1="","",IF(COUNTIF(${RSVP_SHEET}!C8,TRIM(RC1))=0,"",IF(COUNTIFS(${RSVP_SHEET}!C8,TRIM(RC1),${RSVP_SHEET}!C4,"Có")>0,"✓ Tham dự","✗ Vắng")))`
  );

  // Ô chọn Nhà trai / Nhà gái + ô tick "Đã gửi"
  gs.getRange(2, 2, ROWS).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(["Nhà trai", "Nhà gái"], true).build()
  );
  gs.getRange(2, 7, ROWS).insertCheckboxes();

  [220, 90, 120, 120, 300, 360, 70, 110].forEach((w, i) => gs.setColumnWidth(i + 1, w));
  gs.getRange(2, 5, ROWS, 2).setFontColor("#555555");
  ss.setActiveSheet(gs);
  ss.moveActiveSheet(1);

  SpreadsheetApp.getUi().alert("Đã tạo xong! Hãy sửa địa chỉ thiệp ở tab 'Cài đặt', rồi nhập khách vào tab 'Khách mời'.");
}

/** Nhận phản hồi RSVP từ thiệp. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.website) return json_({ ok: true }); // bot điền ô bẫy → bỏ qua
    if (!clean_(d.name)) return json_({ ok: false, error: "missing name" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const rs = getOrCreate_(ss, RSVP_SHEET);
    if (rs.getLastRow() === 0) rs.appendRow(RSVP_HEADERS);

    rs.appendRow([
      new Date(),
      clean_(d.name),
      clean_(d.phone, 30),
      d.attend === "yes" ? "Có" : "Không",
      d.guests === "4" ? "4+" : clean_(d.guests, 5),
      clean_(d.message, 1000),
      d.side === "gai" ? "Nhà gái" : d.side === "trai" ? "Nhà trai" : "",
      clean_(d.guestParam, 80),
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Mở URL /exec trên trình duyệt để kiểm tra đã triển khai thành công. */
function doGet() {
  return ContentService.createTextOutput("RSVP endpoint đang hoạt động ✓");
}

// ---------- Tiện ích ----------
function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function styleHeader_(sheet, cols) {
  sheet.getRange(1, 1, 1, cols).setFontWeight("bold").setBackground("#b3202a").setFontColor("#ffffff");
  sheet.setFrozenRows(1);
}

/** Cắt độ dài & chặn chèn công thức (=, +, -, @ ở đầu sẽ được lưu dạng chữ). */
function clean_(v, max) {
  let s = String(v == null ? "" : v).trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
