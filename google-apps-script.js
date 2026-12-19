/**
 * ============================================================
 *  GOOGLE APPS SCRIPT — Quản lý khách mời & nhận RSVP
 *  (khách nhà trai và nhà gái nằm ở hai tab riêng để khỏi nhầm)
 * ============================================================
 *  Cách dùng (xem chi tiết trong README.md):
 *   1. Mở Google Sheet → Tiện ích mở rộng → Apps Script
 *   2. Xoá code cũ, dán TOÀN BỘ file này vào, bấm Lưu
 *   3. Sửa 3 dòng CẤU HÌNH bên dưới (nếu cần)
 *   4. Chọn hàm "setup" trên thanh công cụ → Chạy (cấp quyền khi được hỏi)
 *      → Sheet có các tab: "Khách nhà trai", "Khách nhà gái", "RSVP nhà trai", "RSVP nhà gái", "Cài đặt"
 *      → Đã có tab "Khách mời" / "RSVP" kiểu cũ: dữ liệu tự chép sang tab mới theo cột "Nhà",
 *        tab cũ được giữ lại với tên "(cũ) …" để đối chiếu, không bị xoá.
 *   5. Lần đầu: Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web
 *        - Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai
 *        → Copy URL (…/exec) dán vào js/config.js → rsvp.endpoint
 *      Cập nhật code về sau: Triển khai → Quản lý tùy chọn triển khai → ✏️ Chỉnh sửa
 *        → Phiên bản: "Phiên bản mới" → Triển khai. URL giữ nguyên, không cần sửa config.
 */

// ---------- CẤU HÌNH ----------
const SITE_URL = "https://tuanvu-hohien.vercel.app/"; // địa chỉ thiệp trên Vercel
const COUPLE = "Tuấn Vũ & Hồ Hiền"; // tên cặp đôi, dùng trong lời mời
const ROWS = 1000; // số dòng khách mời được tạo sẵn công thức

// ---------- Hai nhà: mỗi nhà một tab khách và một tab RSVP ----------
const SIDES = {
  trai: { label: "Nhà trai", guests: "Khách nhà trai", rsvp: "RSVP nhà trai", invite: "R2C2", color: "#b3202a" },
  gai: { label: "Nhà gái", guests: "Khách nhà gái", rsvp: "RSVP nhà gái", invite: "R3C2", color: "#c2185b" },
};
// Khách mở link không có &nha= (không rõ nhà) → ghi vào tab này
const RSVP_OTHER = "RSVP chưa rõ nhà";
const SETTINGS_SHEET = "Cài đặt";
// Tab của bản cũ (một tab chung cho cả hai nhà)
const OLD_GUEST_SHEET = "Khách mời";
const OLD_RSVP_SHEET = "RSVP";

const GUEST_HEADERS = ["Tên khách (trên thiệp)", "SĐT", "Nhóm", "Link thiệp", "Lời mời (copy gửi Zalo)", "Đã gửi", "Phản hồi"];
const RSVP_HEADERS = ["Thời gian", "Họ tên", "SĐT", "Tham dự", "Số người", "Lời chúc", "Tên trên link"];

/** Chạy để dựng cấu trúc Sheet. Chạy lại nhiều lần cũng không mất dữ liệu đã nhập. */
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

  // --- Mỗi nhà: tab RSVP rồi tab khách (tab khách có công thức đọc tab RSVP cùng nhà) ---
  Object.keys(SIDES).forEach((key) => {
    const sd = SIDES[key];
    const rs = getOrCreate_(ss, sd.rsvp);
    rs.getRange(1, 1, 1, RSVP_HEADERS.length).setValues([RSVP_HEADERS]);
    styleHeader_(rs, RSVP_HEADERS.length, sd.color);
    rs.setColumnWidth(6, 320);
    buildGuestSheet_(ss, key);
  });
  const ro = getOrCreate_(ss, RSVP_OTHER);
  ro.getRange(1, 1, 1, RSVP_HEADERS.length).setValues([RSVP_HEADERS]);
  styleHeader_(ro, RSVP_HEADERS.length, "#777777");
  ro.setColumnWidth(6, 320);

  const moved = migrateOld_(ss);

  // Xếp thứ tự tab: khách nhà trai, khách nhà gái, RSVP nhà trai, RSVP nhà gái, RSVP chưa rõ nhà, Cài đặt
  [SIDES.trai.guests, SIDES.gai.guests, SIDES.trai.rsvp, SIDES.gai.rsvp, RSVP_OTHER, SETTINGS_SHEET].forEach((name, i) => {
    ss.setActiveSheet(ss.getSheetByName(name));
    ss.moveActiveSheet(i + 1);
  });
  ss.setActiveSheet(ss.getSheetByName(SIDES.trai.guests));

  SpreadsheetApp.getUi().alert(
    "Đã tạo xong hai tab khách nhà trai và nhà gái!" +
      (moved ? `\n\nĐã chép ${moved} dòng từ tab cũ sang tab mới. Tab cũ giữ lại với tên "(cũ) …", xem lại rồi xoá khi không cần.` : "") +
      "\n\nNhớ triển khai lại: Triển khai → Quản lý tùy chọn triển khai → Chỉnh sửa → Phiên bản mới."
  );
}

/** Dựng tab khách của một nhà: tiêu đề, công thức link / lời mời / phản hồi, ô tick "Đã gửi". */
function buildGuestSheet_(ss, key) {
  const sd = SIDES[key];
  const gs = getOrCreate_(ss, sd.guests);
  gs.getRange(1, 1, 1, GUEST_HEADERS.length).setValues([GUEST_HEADERS]);
  styleHeader_(gs, GUEST_HEADERS.length, sd.color);

  // Công thức viết dạng R1C1 → giống hệt nhau cho mọi dòng
  const S = `'${SETTINGS_SHEET}'`;
  const R = `'${sd.rsvp}'`;
  gs.getRange(2, 4, ROWS).setFormulaR1C1(`=IF(RC1="","",${S}!R1C2&"?to="&ENCODEURL(TRIM(RC1))&"&nha=${key}")`);
  gs.getRange(2, 5, ROWS).setFormulaR1C1(
    `=IF(RC1="","",SUBSTITUTE(SUBSTITUTE(${S}!${sd.invite},"{ten}",TRIM(RC1)),"{link}",RC4))`
  );
  // Phản hồi: chỉ dò trong tab RSVP của đúng nhà này (khách trùng tên ở nhà kia không bị lẫn)
  gs.getRange(2, 7, ROWS).setFormulaR1C1(
    `=IF(RC1="","",IF(COUNTIF(${R}!C7,TRIM(RC1))=0,"",IF(COUNTIFS(${R}!C7,TRIM(RC1),${R}!C4,"Có")>0,"✓ Tham dự","✗ Vắng")))`
  );
  gs.getRange(2, 6, ROWS).insertCheckboxes();
  [220, 120, 120, 300, 360, 70, 110].forEach((w, i) => gs.setColumnWidth(i + 1, w));
  gs.getRange(2, 4, ROWS, 2).setFontColor("#555555");
  return gs;
}

/**
 * Chép dữ liệu từ tab chung kiểu cũ ("Khách mời", "RSVP") sang tab theo nhà, chỉ khi tab mới còn trống.
 * Tab cũ được đổi tên thành "(cũ) …" chứ không xoá. Trả về số dòng đã chép.
 */
function migrateOld_(ss) {
  let moved = 0;
  const sideOf = (label) => (label === SIDES.gai.label ? "gai" : label === SIDES.trai.label ? "trai" : "");

  // Khách cũ: A tên · B nhà · C SĐT · D nhóm · G đã gửi
  const og = ss.getSheetByName(OLD_GUEST_SHEET);
  if (og && og.getLastRow() > 1) {
    const rows = og.getRange(2, 1, og.getLastRow() - 1, 8).getValues().filter((r) => String(r[0]).trim());
    Object.keys(SIDES).forEach((key) => {
      const gs = ss.getSheetByName(SIDES[key].guests);
      if (hasData_(gs, 1)) return; // tab mới đã có khách → không chép đè
      // Khách cũ chưa chọn nhà → cho vào nhà trai (giống link không có &nha= ở bản cũ)
      const mine = rows.filter((r) => (sideOf(r[1]) || "trai") === key);
      if (!mine.length) return;
      gs.getRange(2, 1, mine.length, 3).setValues(mine.map((r) => [r[0], r[2], r[3]]));
      gs.getRange(2, 6, mine.length, 1).setValues(mine.map((r) => [r[6] === true]));
      moved += mine.length;
    });
    og.setName("(cũ) " + OLD_GUEST_SHEET);
  }

  // RSVP cũ: A thời gian · B họ tên · C SĐT · D tham dự · E số người · F lời chúc · G nhà · H tên trên link
  const orv = ss.getSheetByName(OLD_RSVP_SHEET);
  if (orv && orv.getLastRow() > 1) {
    const rows = orv.getRange(2, 1, orv.getLastRow() - 1, 8).getValues().filter((r) => String(r[1]).trim());
    const groups = { trai: [], gai: [], "": [] };
    rows.forEach((r) => groups[sideOf(r[6])].push([r[0], r[1], r[2], r[3], r[4], r[5], r[7]]));
    [["trai", SIDES.trai.rsvp], ["gai", SIDES.gai.rsvp], ["", RSVP_OTHER]].forEach(([key, name]) => {
      const rs = ss.getSheetByName(name);
      if (!groups[key].length || hasData_(rs, 2)) return;
      rs.getRange(2, 1, groups[key].length, RSVP_HEADERS.length).setValues(groups[key]);
      moved += groups[key].length;
    });
    orv.setName("(cũ) " + OLD_RSVP_SHEET);
  }
  return moved;
}

/** Nhận phản hồi RSVP từ thiệp, ghi vào tab RSVP của đúng nhà mời (theo &nha= trên link). */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.website) return json_({ ok: true }); // bot điền ô bẫy → bỏ qua
    if (!clean_(d.name)) return json_({ ok: false, error: "missing name" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sd = SIDES[d.side];
    const rs = getOrCreate_(ss, sd ? sd.rsvp : RSVP_OTHER);
    if (rs.getLastRow() === 0) rs.appendRow(RSVP_HEADERS);

    rs.appendRow([
      new Date(),
      clean_(d.name),
      clean_(d.phone, 30),
      d.attend === "yes" ? "Có" : "Không",
      d.guests === "4" ? "4+" : clean_(d.guests, 5),
      clean_(d.message, 1000),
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
  return ContentService.createTextOutput("RSVP endpoint đang hoạt động ✓ (tách nhà trai / nhà gái)");
}

// ---------- Tiện ích ----------
function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

/** Tab đã có dữ liệu thật ở cột col (bỏ qua dòng tiêu đề và các ô chỉ có công thức trống)? */
function hasData_(sheet, col) {
  if (!sheet || sheet.getLastRow() < 2) return false;
  return sheet.getRange(2, col, sheet.getLastRow() - 1, 1).getValues().some((r) => String(r[0]).trim());
}

function styleHeader_(sheet, cols, color) {
  sheet.getRange(1, 1, 1, cols).setFontWeight("bold").setBackground(color || "#b3202a").setFontColor("#ffffff");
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
