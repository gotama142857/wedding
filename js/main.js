(function () {
  "use strict";
  const W = window.WEDDING;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ============================================================
  //  Ngày giờ (luôn theo giờ Việt Nam)
  // ============================================================
  const TZ = "Asia/Ho_Chi_Minh";
  const part = (iso, opts) => new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, ...opts }).format(new Date(iso));
  const pad = (n) => String(n).padStart(2, "0");
  const D = (iso) => ({
    weekday: part(iso, { weekday: "long" }).replace(/^./, (c) => c.toUpperCase()),
    day: part(iso, { day: "2-digit" }),
    month: part(iso, { month: "2-digit" }),
    year: part(iso, { year: "numeric" }),
    time: part(iso, { hour: "2-digit", minute: "2-digit", hour12: false }),
  });
  const dateDots = (iso) => { const d = D(iso); return `${d.day} . ${d.month} . ${d.year}`; };
  const dateWords = (iso) => { const d = D(iso); return `${d.weekday}, ngày ${d.day} tháng ${d.month} năm ${d.year}`; };

  // ============================================================
  //  Khách mời & nhà mời (từ link): ?to=Anh%20Nam&nha=trai|gai
  // ============================================================
  const params = new URLSearchParams(location.search);
  const guest = (params.get("to") || "").trim().slice(0, 60);
  const nhaParam = (params.get("nha") || "").toLowerCase();
  const side = W.families && W.families[nhaParam] ? nhaParam : null;
  const fam = side ? W.families[side] : null;
  if (side) document.body.dataset.side = side;

  const events = W.events
    .filter((e) => !side || e.host === side || e.host === "chung")
    .sort((a, b) => new Date(a.start) - new Date(b.start));
  const mainEvent = side ? events.find((e) => e.main && e.host === side) || events[0] || null : null;
  const mainDate = mainEvent ? mainEvent.start : W.weddingDate;
  const mainLunar = mainEvent ? mainEvent.lunar || "" : W.weddingLunar || "";

  // Nhà gái mời → tên cô dâu đứng trước
  const first = side === "gai" ? W.bride : W.groom;
  const second = side === "gai" ? W.groom : W.bride;

  // ============================================================
  //  Đổ dữ liệu vào trang
  // ============================================================
  const md = D(mainDate);
  const binds = {
    firstName: esc(first.name),
    secondName: esc(second.name),
    firstFull: esc(first.fullName),
    secondFull: esc(second.fullName),
    coupleText: `${esc(first.name)} &amp; ${esc(second.name)}`,
    ceremony: esc(fam ? fam.ceremony : "Thiệp mời cưới"),
    weekday: esc(md.weekday),
    day: md.day,
    monthYear: `${md.month} . ${md.year}`,
    dateDots: dateDots(mainDate),
    lunar: esc(mainLunar ? `( ${mainLunar} )` : ""),
    inviteText: fam ? `tới dự ${esc(fam.ceremony)} của con chúng tôi` : "tới dự lễ thành hôn của chúng tôi",
    rsvpDeadline: esc(W.rsvp.deadline),
    // Chữ chạy vòng quanh con dấu ngày cưới ở trang bìa
    stampText: esc(`${md.weekday} • ${md.day} . ${md.month} . ${md.year} • Save the date •`.toLocaleUpperCase("vi")),
    stampLabel: esc(`Ngày cưới: ${md.weekday}, ${dateDots(mainDate)}`),
  };
  $$("[data-bind]").forEach((el) => (el.innerHTML = binds[el.dataset.bind] ?? ""));
  $$("[data-bind-label]").forEach((el) => el.setAttribute("aria-label", binds[el.dataset.bindLabel] ?? ""));
  document.title = W.meta.title;
  $('meta[name="description"]').content = W.meta.description;
  if (guest) {
    $$("[data-guest]").forEach((el) => (el.textContent = guest)); // textContent → không chèn HTML
    document.title = `Kính mời ${guest} — ${W.meta.title}`;
    $('meta[name="description"]').content = `Trân trọng kính mời ${guest} đến chung vui cùng gia đình chúng tôi.`;
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  // Tách tên thành từng ký tự để chạy hiệu ứng
  let charIndex = 0;
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map((w) => `<span class="w">${[...w].map((ch) => `<span class="ch" style="--c:${charIndex++}">${esc(ch)}</span>`).join("")}</span>`)
      .join(" ");
    el.setAttribute("aria-label", words.join(" "));
  });

  // ============================================================
  //  Ảnh bìa & ảnh nền
  //  Ảnh = "đường/dẫn.jpg" hoặc { src, mobile, pos }
  // ============================================================
  const toPhoto = (v) => (!v ? null : typeof v === "string" ? { src: v } : v.src ? v : null);
  // Đổi sang URL đầy đủ: url() tương đối trong biến CSS sẽ bị tính theo thư mục css/ → sai đường dẫn
  const cssUrl = (src) => `url("${new URL(src, document.baseURI).href.replace(/"/g, "%22")}")`;
  function setBg(el, v) {
    const ph = toPhoto(v);
    if (!el || !ph) return false;
    el.style.setProperty("--bg-d", cssUrl(ph.src));
    if (ph.mobile) el.style.setProperty("--bg-m", cssUrl(ph.mobile));
    if (ph.pos) el.style.setProperty("--bg-pos", ph.pos);
    return true;
  }
  // Tải trước ảnh bìa đúng kích thước màn hình để trang bìa hiện ngay khi mở thiệp
  const cover = toPhoto(W.coverPhoto);
  if (cover && setBg($("#heroMedia"), cover)) {
    $(".hero").classList.add("has-photo");
    new Image().src = innerWidth <= 720 && cover.mobile ? cover.mobile : cover.src;
  }
  $$("[data-bg]").forEach((el) => {
    if (setBg(el, W.backgrounds?.[el.dataset.bg])) el.parentElement.classList.add("has-bg");
    else el.remove();
  });

  // Hai gia đình (nhà mời đứng trước), hai cột như thiệp in
  const famOrder = side === "gai" ? ["gai", "trai"] : ["trai", "gai"];
  $("#families").innerHTML = famOrder
    .filter((k) => W.families?.[k])
    .map((k, i) => {
      const f = W.families[k];
      return `<div class="family ink" style="--d:${i + 1}">
        <p class="eyebrow">${esc(f.label)}</p>
        <p class="family__parents">${esc(f.father)}<br />${esc(f.mother)}</p>
        <p class="family__address">${esc(f.address)}</p>
      </div>`;
    })
    .join(`<div class="families__sep" aria-hidden="true"></div>`);

  // Cô dâu chú rể trên thiệp mời: vai trò, thứ bậc con trong nhà, họ tên
  $("#inviteCouple").innerHTML = (side === "gai" ? ["bride", "groom"] : ["groom", "bride"])
    .map((key) => {
      const p = W[key];
      return `<div class="ip">
        <span class="ip__role">${key === "groom" ? "Chú rể" : "Cô dâu"}${p.rank ? ` · ${esc(p.rank)}` : ""}</span>
        <span class="ip__name">${esc(p.fullName)}</span>
      </div>`;
    })
    .join(`<span class="invite__amp" aria-hidden="true">&amp;</span>`);

  // Thời gian – địa điểm: ngày chia ba ô (thứ | ngày | tháng năm) như thiệp in
  const whenDate = (iso) => {
    const d = D(iso);
    return `<div class="w-date" aria-label="${esc(dateWords(iso))}">
      <span>${esc(d.weekday)}</span><strong>${d.day}</strong><span>Tháng ${d.month} · ${d.year}</span>
    </div>`;
  };
  $("#inviteWhen").innerHTML = mainEvent
    ? `<span class="w-time">Vào lúc ${D(mainEvent.start).time}</span>
       ${whenDate(mainEvent.start)}
       ${mainEvent.lunar ? `<span class="w-lunar">( ${esc(mainEvent.lunar)} )</span>` : ""}
       <span class="w-venue">Tại ${esc(mainEvent.venue)}</span>
       <span class="w-addr">${esc(mainEvent.address)}</span>`
    : `${whenDate(W.weddingDate)}
       ${W.weddingLunar ? `<span class="w-lunar">( ${esc(W.weddingLunar)} )</span>` : ""}
       <span class="w-addr">Chi tiết các nghi lễ ở phần Lịch trình bên dưới</span>`;

  // Cô dâu & chú rể (nhà gái mời → cô dâu trước)
  const personOrder = side === "gai" ? ["bride", "groom"] : ["groom", "bride"];
  const coupleList = $("#coupleList");
  coupleList.setAttribute("data-reveal-group", "");
  coupleList.innerHTML = personOrder
    .map((key) => {
      const p = W[key];
      const role = key === "groom" ? "Chú rể" : "Cô dâu";
      const initial = [...((p.name || "").trim().split(/\s+/).pop() || " ")][0];
      // Ảnh: chuỗi hoặc { src, pos, zoom } — zoom phóng to quanh điểm pos để cắt riêng một người
      const ph = toPhoto(p.photo);
      const imgStyle = ph
        ? [ph.pos && `object-position:${esc(ph.pos)};transform-origin:${esc(ph.pos)}`, ph.zoom && `--zoom:${Number(ph.zoom) || 1}`].filter(Boolean).join(";")
        : "";
      const portrait = ph
        ? `<div class="portrait"><img src="${esc(ph.src)}" alt="${esc(p.fullName)}" loading="lazy" decoding="async" style="${imgStyle}" /></div>`
        : `<div class="portrait portrait--mono" aria-hidden="true"><span>${esc(initial)}</span></div>`;
      return `<article class="person person--${key}">
        <div class="portrait-wrap">${portrait}</div>
        <p class="eyebrow person__role">${role}${p.rank ? ` · ${esc(p.rank)}` : ""}</p>
        <h3 class="person__name"><span class="person__sign">${esc(p.name)}</span><span class="person__full">${esc(p.fullName)}</span></h3>
        ${p.bio ? `<p class="person__bio">${esc(p.bio)}</p>` : ""}
      </article>`;
    })
    .join(`<div class="couple__knot" aria-hidden="true"><span>囍</span></div>`);

  // Sự kiện
  const toGCal = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calLink = (e) =>
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: `${e.title} — ${first.name} & ${second.name}`,
      dates: `${toGCal(e.start)}/${toGCal(e.end || e.start)}`,
      location: `${e.venue}, ${e.address}`,
    });
  const hostLabel = (h) => W.families?.[h]?.label || "Hai họ";
  // Mỗi sự kiện là một tấm vé mời: cuống ngày | đường răng cưa | nội dung. Lễ chính in vé đỏ.
  $("#eventList").innerHTML = events
    .map((e) => {
      const s = D(e.start);
      const time = e.end ? `${s.time} — ${D(e.end).time}` : s.time;
      const isMain = e.main && (!side || e.host === side);
      return `<article class="ev${isMain ? " ev--main" : ""}">
        <div class="ev__date">
          <span class="ev__weekday">${esc(s.weekday)}</span>
          <span class="ev__day">${s.day}</span>
          <span class="ev__month">Tháng ${s.month}</span>
          <span class="ev__year">${s.year}</span>
        </div>
        <div class="ev__body">
          <p class="ev__host">${esc(hostLabel(e.host))}${isMain ? `<span class="ev__badge">Lễ chính</span>` : ""}</p>
          <h3 class="ev__title">${esc(e.title)}</h3>
          <p class="ev__time">${time}</p>
          ${e.lunar ? `<p class="ev__lunar">${esc(e.lunar)}</p>` : ""}
          <p class="ev__venue">${esc(e.venue)}</p>
          <p class="ev__addr">${esc(e.address)}</p>
          <div class="ev__actions">
            ${e.mapUrl ? `<a class="btn btn--sm" href="${esc(e.mapUrl)}" target="_blank" rel="noopener">Chỉ đường</a>` : ""}
            <a class="btn btn--sm" href="${esc(calLink(e))}" target="_blank" rel="noopener">Lưu lịch</a>
          </div>
        </div>
      </article>`;
    })
    .join("");

  // Đường thời gian tự vẽ dần theo cuộn; mốc nào đã cuộn tới thì sáng lên
  (function initTimeline() {
    const list = $("#eventList");
    const items = $$(".ev", list);
    if (!items.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mark = innerHeight * 0.62, r = list.getBoundingClientRect();
      const p = reduceMotion ? 1 : Math.min(1, Math.max(0, (mark - r.top) / r.height));
      list.style.setProperty("--tp", p.toFixed(4));
      items.forEach((it) => it.classList.toggle("is-reached", reduceMotion || it.getBoundingClientRect().top + 28 < mark));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    update();
  })();

  // ============================================================
  //  Album: cổng cưới, ảnh dọc chiếu trong lòng cổng, chuyển ảnh xoay xoắn ốc
  // ============================================================
  const rawGallery = W.gallery || [];
  // Nhận cả kiểu cũ (theo concept) lẫn mảng ảnh phẳng
  const albumPhotos = rawGallery
    .flatMap((g) => (g && g.photos ? g.photos : [g]))
    .map(toPhoto)
    .filter(Boolean);

  const lb = $("#lightbox");
  const lbImg = $(".lightbox__stage img", lb);
  const lbList = albumPhotos;
  const lbConcept = "Album ảnh cưới";
  let lbIndex = 0;
  let galleryResume = () => {}; // cổng album tự chuyển ảnh lại sau khi đóng ảnh lớn

  if (!albumPhotos.length) $("#gallery").remove();
  else {
    const gate = $("#album");
    const stage = $(".gate__photo", gate);
    const countEl = $(".gate__count b", gate);
    const n = albumPhotos.length;
    $(".gate__total", gate).textContent = pad(n);
    if (n < 2) $(".gate__bar", gate).hidden = true;

    // Hoa hồng kết đều dọc vòm (tâm vòm 200,190; giữa thân vòm bán kính 137), chừa chỗ huy hiệu 囍 trên đỉnh,
    // rồi rủ xuống hai cột một đoạn
    const rose = (x, y, sz, red, rot = 0) =>
      `<use href="#${red ? "gtRoseRd" : "gtRoseW"}" x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})" />`;
    const leaf = (x, y, deg) =>
      `<use href="#gtLeaf" x="-9" y="-4" width="18" height="8" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(0)})" />`;
    const baby = (x, y, deg) =>
      `<use href="#gtBaby" x="-6" y="-6" width="12" height="12" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(0)})" />`;
    const at = (r, d) => [200 + r * Math.cos((d * Math.PI) / 180), 190 - r * Math.sin((d * Math.PI) / 180)];
    let leaves = "", roses = "";
    for (let d = 180, k = 0; d >= 0; d -= 11, k++) {
      if (Math.abs(d - 90) < 19) continue;
      const out = 90 - d; // hướng chĩa ra ngoài vòm
      const [lx, ly] = at(153, d - 5.5), [bx, by] = at(156, d + 5.5), [ix, iy] = at(124, d - 5.5);
      leaves += leaf(lx, ly, out + 90) + leaf(ix, iy, out - 90) + baby(bx, by, out);
      const [x, y] = at(137, d);
      const red = k % 3 === 1;
      roses += rose(x, y, red ? 19 : k % 2 ? 22 : 26, red, k * 41);
    }
    // Hoa rủ xuống hai cột, nhỏ dần
    [206, 232, 256, 278, 298].forEach((y, k) => {
      const sz = 24 - k * 3, red = k % 2 === 1;
      leaves += leaf(49, y + 6, 200 - k * 8) + leaf(351, y + 6, -20 + k * 8);
      if (k < 4) leaves += baby(77, y + 10, 30) + baby(323, y + 10, -30);
      roses += rose(63, y, sz, red, k * 50) + rose(337, y, sz, red, k * 70 + 20);
    });
    $(".gate__roses", gate).innerHTML = leaves + roses;

    // Đường xoắn ốc mờ phía sau ảnh, hiện ra trong lúc chuyển ảnh
    const sw = [];
    for (let t = 0; t <= 1.0001; t += 0.01) {
      const th = t * Math.PI * 7, r = 94 * t;
      sw.push(`${(r * Math.cos(th)).toFixed(1)} ${(r * Math.sin(th)).toFixed(1)}`);
    }
    $(".gate__swirl path", gate).setAttribute("d", "M" + sw.join(" L"));

    const makeImg = (k) => {
      const img = document.createElement("img");
      const ph = albumPhotos[k];
      img.src = ph.src;
      img.alt = `Ảnh cưới ${k + 1} / ${n}`;
      img.decoding = "async";
      img.draggable = false;
      if (ph.pos) img.style.objectPosition = ph.pos;
      return img;
    };
    const preload = (k) => { new Image().src = albumPhotos[k].src; };

    let idx = 0, busy = false, timer = 0, inView = false;
    let cur = makeImg(0);
    cur.className = "is-on";
    stage.appendChild(cur);
    if (n > 1) preload(1);

    // Ảnh cũ xoáy vào giữa rồi biến mất, ảnh mới xoáy từ giữa nở ra (dir = -1: xoáy ngược chiều)
    const SWIRL = reduceMotion ? 700 : 1750;
    function go(dir) {
      if (busy || n < 2) return;
      busy = true;
      clearTimeout(timer);
      const k = (idx + dir + n) % n;
      const next = makeImg(k);
      let started = false;
      const run = () => {
        if (started) return;
        started = true;
        const prev = cur;
        stage.insertBefore(next, prev);
        prev.className = "is-out" + (dir < 0 ? " is-rev" : "");
        next.className = "is-in" + (dir < 0 ? " is-rev" : "");
        gate.classList.toggle("is-rev", dir < 0);
        gate.classList.add("is-swirling");
        idx = k;
        countEl.textContent = pad(k + 1);
        setTimeout(() => {
          prev.parentNode && prev.parentNode.removeChild(prev);
          next.className = "is-on";
          cur = next;
          busy = false;
          gate.classList.remove("is-swirling");
          preload((k + dir + n) % n);
          schedule();
        }, SWIRL);
      };
      if (next.complete) run();
      else { next.onload = next.onerror = run; setTimeout(run, 2500); }
    }
    // Tự chuyển ảnh khi khách đang xem tới cổng
    function schedule(wait = 4200) {
      clearTimeout(timer);
      if (n < 2 || !inView || document.hidden || lb.classList.contains("is-open")) return;
      timer = setTimeout(() => go(1), wait);
    }
    new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) schedule(2600); else clearTimeout(timer); }, { threshold: 0.45 })
      .observe(gate);
    document.addEventListener("visibilitychange", () => schedule());
    galleryResume = () => schedule();

    $$(".gate__nav", gate).forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.go))));
    // Vuốt trái/phải trên cổng để chuyển ảnh, chạm để xem ảnh lớn
    let sx = null, swiped = false;
    stage.addEventListener("touchstart", (ev) => { sx = ev.touches[0].clientX; swiped = false; }, { passive: true });
    stage.addEventListener("touchend", (ev) => {
      if (sx === null) return;
      const dx = ev.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); }
    });
    stage.addEventListener("click", () => {
      if (swiped) { swiped = false; return; }
      clearTimeout(timer);
      openLb(idx);
    });
  }

  // ---------- Trình xem ảnh ----------
  function showLb(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    lb.classList.add("is-loading");
    const src = lbList[lbIndex].src;
    const done = () => { lbImg.src = src; lb.classList.remove("is-loading"); };
    const pre = new Image();
    pre.onload = pre.onerror = () => setTimeout(done, 160);
    pre.src = src;
    $("#lbConcept").textContent = lbConcept;
    $("#lbCount").textContent = `${lbIndex + 1} / ${lbList.length}`;
    lb.classList.toggle("is-single", lbList.length < 2);
  }
  function openLb(i) {
    if (!lbList.length) return;
    lbImg.removeAttribute("src");
    showLb(i);
    lb.classList.add("is-open");
    document.body.classList.add("is-locked");
  }
  const closeLb = () => {
    if (!lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    galleryResume();
  };
  lb.addEventListener("click", (ev) => {
    const act = ev.target.closest("[data-lb]")?.dataset.lb;
    if (act === "prev") showLb(lbIndex - 1);
    else if (act === "next") showLb(lbIndex + 1);
    else if (act === "close" || !ev.target.closest(".lightbox__stage img")) closeLb();
  });
  document.addEventListener("keydown", (ev) => {
    if (!lb.classList.contains("is-open")) return;
    if (ev.key === "Escape") closeLb();
    if (ev.key === "ArrowLeft") showLb(lbIndex - 1);
    if (ev.key === "ArrowRight") showLb(lbIndex + 1);
  });
  // Vuốt trái/phải trên điện thoại
  let touchX = null;
  lb.addEventListener("touchstart", (ev) => (touchX = ev.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (ev) => {
    if (touchX === null) return;
    const dx = ev.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50 && lbList.length > 1) showLb(lbIndex + (dx < 0 ? 1 : -1));
  });

  // ============================================================
  //  Mừng cưới: chỉ hiện QR khi khách mở bao lì xì
  // ============================================================
  const modal = $("#giftModal");
  if (W.gifts?.enabled) {
    // Số tài khoản hiển thị theo nhóm 4 số cho dễ đọc; khi sao chép vẫn là số liền
    const group4 = (n) => String(n).replace(/\s+/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");
    const accounts = W.gifts.accounts || [];
    // Tên file khi khách lưu ảnh QR: bỏ dấu cho dễ tìm trong máy
    const fileName = (a) => "QR-" + String(a.owner || a.bank || "mung-cuoi")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
      .trim().replace(/\s+/g, "-") + ".png";
    $("#giftList").innerHTML =
      // Điện thoại: hai thẻ chung một chỗ, chọn Chú rể / Cô dâu để đổi (mã QR to, dễ quét)
      (accounts.length > 1
        ? `<div class="gift-tabs" role="tablist">${accounts
            .map((a, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${esc(a.role || a.owner)}</button>`)
            .join("")}</div>`
        : "") +
      accounts
        .map(
          (a, i) => `<article class="gift${i === 0 ? " is-active" : ""}" style="--i:${i}">
            <span class="gift__seal" aria-hidden="true">囍</span>
            ${a.role ? `<p class="gift__role">${esc(a.role)}</p>` : ""}
            <p class="gift__owner">${esc(a.owner)}</p>
            ${a.qr ? `<div class="gift__qrbox"><img class="gift__qr" src="${esc(a.qr)}" alt="Mã QR ${esc(a.bank)} của ${esc(a.owner)}" loading="lazy" /></div>` : ""}
            <p class="gift__bank">${esc(a.bank)}</p>
            ${a.number ? `<p class="gift__number">${esc(group4(a.number))}</p>` : ""}
            <div class="gift__actions">
              ${a.number ? `<button type="button" class="gift__btn gift__copy" data-copy="${esc(a.number)}" data-bank="${esc(a.bank)}">Sao chép số tài khoản</button>` : ""}
              ${a.qr ? `<a class="gift__btn" href="${esc(a.qr)}" download="${esc(fileName(a))}">Lưu mã QR</a>` : ""}
            </div>
          </article>`
        )
        .join("");
    $("#giftList").addEventListener("click", (ev) => {
      const tab = ev.target.closest("[data-tab]");
      if (!tab) return;
      const k = Number(tab.dataset.tab);
      $$("[data-tab]", modal).forEach((b) => b.setAttribute("aria-selected", b === tab));
      $$(".gift", modal).forEach((g, i) => g.classList.toggle("is-active", i === k));
    });
    const toast = $("#giftToast");
    let toastTimer;
    $("#giftList").addEventListener("click", async (ev) => {
      const btn = ev.target.closest("[data-copy]");
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add("is-copied");
        btn.textContent = "Đã sao chép";
        toast.textContent = `Đã sao chép số tài khoản ${btn.dataset.bank}`;
        toast.classList.add("is-show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
        setTimeout(() => { btn.classList.remove("is-copied"); btn.textContent = "Sao chép số tài khoản"; }, 2200);
      } catch {
        prompt("Sao chép số tài khoản:", btn.dataset.copy);
      }
    });
    const giftBtn = $("#giftOpen");
    const openModal = () => {
      modal.classList.add("is-open");
      document.body.classList.add("is-locked");
      setTimeout(() => $(".modal__close", modal).focus(), 60);
    };
    const closeModal = () => {
      if (!modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      document.body.classList.remove("is-locked");
      giftBtn.classList.remove("is-opening");
      giftBtn.focus();
    };
    // Bấm bao lì xì: nắp mở, thiệp ló lên một nhịp rồi mới hiện hộp mừng cưới
    giftBtn.addEventListener("click", () => {
      if (reduceMotion) return openModal();
      giftBtn.classList.add("is-opening");
      setTimeout(openModal, 700);
    });
    modal.addEventListener("click", (ev) => (ev.target === modal || ev.target.closest("[data-close]")) && closeModal());
    document.addEventListener("keydown", (ev) => ev.key === "Escape" && closeModal());
  } else {
    $("#gifts").remove();
    modal.remove();
  }

  // ============================================================
  //  RSVP
  // ============================================================
  const form = $("#rsvpForm");
  if (!W.rsvp?.enabled) $("#rsvp").remove();
  else {
    const done = $(".rsvp__done", form);
    if (guest) form.elements.name.value = guest;
    // "Rất tiếc" → ẩn ô số người
    form.addEventListener("change", (ev) => {
      if (ev.target.name === "attend") form.dataset.attend = ev.target.value;
    });
    $("#rsvpAgain").addEventListener("click", () => {
      form.classList.remove("is-sent");
      done.hidden = true;
      if (guest) form.elements.name.value = guest;
      form.elements.name.focus({ preventScroll: true });
    });
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const status = $("#rsvpStatus");
      const nameField = form.elements.name;
      const missing = !nameField.value.trim();
      nameField.closest(".field").classList.toggle("is-invalid", missing);
      if (missing) {
        status.textContent = "Vui lòng nhập họ tên.";
        nameField.focus();
        return;
      }
      const data = {
        ...Object.fromEntries(new FormData(form)),
        guestParam: guest || "",
        side: side || "",
        submittedAt: new Date().toISOString(),
      };
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      status.textContent = "Đang gửi…";
      try {
        if (data.website) {
          // bot đã điền ô bẫy → giả vờ thành công, không gửi
        } else if (W.rsvp.endpoint) {
          await fetch(W.rsvp.endpoint, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(data),
          });
        } else {
          const list = JSON.parse(localStorage.getItem("rsvp-demo") || "[]");
          list.push(data);
          localStorage.setItem("rsvp-demo", JSON.stringify(list));
          console.info("[RSVP demo] Chưa cấu hình endpoint, dữ liệu lưu localStorage:", data);
        }
        // Lời cảm ơn có tên khách (textContent → không chèn HTML)
        $(".rsvp__thanks-name", done).textContent = String(data.name).trim();
        $(".rsvp__thanks-text", done).textContent = data.attend === "yes"
          ? "Hẹn gặp bạn trong ngày vui của chúng mình."
          : "Tiếc quá! Cảm ơn lời chúc của bạn, chúng mình đã nhận được.";
        status.textContent = "";
        form.reset();
        form.dataset.attend = "yes";
        done.hidden = false;
        requestAnimationFrame(() => form.classList.add("is-sent"));
      } catch (err) {
        status.textContent = "Có lỗi xảy ra, vui lòng thử lại.";
        console.error(err);
      } finally {
        btn.disabled = false;
      }
    });
  }

  // ============================================================
  //  Nhạc nền (danh sách phát)
  // ============================================================
  const music = createPlayer(W.music || {});

  function createPlayer(M) {
    const audio = $("#bgMusic");
    const box = $("#music");
    const toggleBtn = $("#musicToggle");
    const nextBtn = $("#musicNext");
    const titleEl = $("#musicTitle");
    let list = (M.playlist?.length ? M.playlist : M.src ? [{ src: M.src }] : []).filter((t) => t && t.src);
    if (!M.enabled || !list.length) return { start() {}, prime() {}, hold() {}, resume() {} };
    if (M.shuffle) list = [...list].sort(() => Math.random() - 0.5);

    const volume = Math.min(1, Math.max(0, M.volume ?? 0.6));
    // held = đang nhường cho giọng đọc lời mời; live = nhạc đã thật sự được cho phát (không còn là lần mở khoá im lặng)
    let idx = 0, wantPlay = false, held = false, live = false, failures = 0, fadeTimer, titleTimer;

    nextBtn.hidden = list.length < 2;
    audio.loop = list.length === 1;

    const nameOf = (t) => t.title || decodeURIComponent(t.src.split("/").pop().replace(/\.[^.]+$/, ""));
    const load = (i) => { idx = (i + list.length) % list.length; audio.src = list[idx].src; };
    const setUI = (on) => { toggleBtn.classList.toggle("is-playing", on); toggleBtn.setAttribute("aria-pressed", on); };

    // Tăng/giảm âm lượng theo số bước (iOS khoá volume nhưng callback vẫn chạy đúng)
    function fade(to, ms, done) {
      clearInterval(fadeTimer);
      const from = audio.volume, steps = Math.max(1, Math.round(ms / 50));
      let k = 0;
      fadeTimer = setInterval(() => {
        k++;
        try { audio.volume = from + (to - from) * (k / steps); } catch {}
        if (k >= steps) { clearInterval(fadeTimer); done && done(); }
      }, 50);
    }
    function showTitle() {
      titleEl.textContent = "♪  " + nameOf(list[idx]);
      titleEl.classList.add("is-show");
      clearTimeout(titleTimer);
      titleTimer = setTimeout(() => titleEl.classList.remove("is-show"), 3500);
    }
    async function play() {
      wantPlay = true;
      held = false;
      live = true;
      audio.muted = false;
      if (!audio.src) load(idx);
      try {
        audio.volume = 0;
        await audio.play();
        setUI(true);
        fade(volume, 1800);
      } catch (err) {
        setUI(false);
        if (err.name === "NotAllowedError") wantPlay = false;
      }
    }
    function pause() { wantPlay = false; setUI(false); fade(0, 400, () => audio.pause()); }
    // iPhone chỉ cho một nguồn tiếng phát tại một lúc: khi giọng đọc lời mời
    // bắt đầu, máy tự dừng nhạc nền. Gọi hàm này để phát tiếp nếu khách chưa tắt.
    function resume() {
      if (!wantPlay || held) return;
      live = true;
      audio.muted = false;
      if (!audio.paused) return fade(volume, 1500);
      try { audio.volume = 0; } catch {}
      const p = audio.play();
      if (p && p.then) p.then(() => fade(volume, 1500), () => waitTap());
    }
    // Nếu máy vẫn chặn phát lại thì chờ lần chạm kế tiếp của khách (chạm, cuộn) rồi phát
    let tapWaiting = false;
    function waitTap() {
      if (tapWaiting) return;
      tapWaiting = true;
      const go = () => {
        ["touchend", "click", "keydown"].forEach((ev) => document.removeEventListener(ev, go, true));
        tapWaiting = false;
        resume();
      };
      ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, go, true));
    }
    function next() { load(idx + 1); if (wantPlay) play(); }

    audio.addEventListener("playing", () => { if (!live) return; failures = 0; setUI(true); showTitle(); });
    // Nút nhạc luôn khớp với việc nhạc có đang kêu thật hay không
    audio.addEventListener("pause", () => setUI(false));
    audio.addEventListener("ended", () => !audio.loop && next());
    audio.addEventListener("error", () => {
      console.warn("[Nhạc] Không phát được:", list[idx].src);
      if (++failures >= list.length) { box.hidden = true; wantPlay = false; return; } // mọi bài đều lỗi → ẩn
      next();
    });
    toggleBtn.addEventListener("click", () => (audio.paused || !wantPlay ? play() : pause()));
    nextBtn.addEventListener("click", () => { wantPlay = true; next(); });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) audio.pause();
      else if (wantPlay && live && !held) audio.play().catch(() => {});
    });

    return {
      start() {
        box.hidden = false;
        if (M.autoplay !== false) play();
      },
      // Gọi ngay trong lúc khách bấm mở thiệp: chỉ "mở khoá" nhạc (phát im lặng rồi dừng liền)
      // để iPhone cho phát sau, chưa cho nhạc kêu. Nhạc bắt đầu khi lời mời đọc xong (resume).
      prime() {
        box.hidden = false;
        if (M.autoplay === false) return;
        wantPlay = true;
        if (!audio.src) load(idx);
        audio.muted = true;
        try { audio.volume = 0; } catch {}
        const p = audio.play();
        const stop = () => { if (!live) { audio.pause(); try { audio.currentTime = 0; } catch {} } audio.muted = false; };
        if (p && p.then) p.then(stop, () => (audio.muted = false)); else stop();
      },
      // Giọng đọc lời mời bắt đầu → dừng hẳn nhạc (iPhone không cho chỉnh nhỏ âm lượng);
      // đọc xong → phát nhạc (lần đầu, hoặc phát tiếp nếu khách chưa tắt)
      hold(on) {
        held = !!on;
        if (on) { if (!audio.paused) fade(0, 400, () => held && audio.pause()); }
        else resume();
      },
      resume,
    };
  }

  // ============================================================
  //  Mở thiệp: con dấu → nắp lật → thiệp trượt lên → vào trang
  // ============================================================
  const opening = $("#opening");
  const envelope = $("#envelope");
  const FX = W.fireworks || {};
  const fireworks = window.Fireworks && FX.enabled !== false && !reduceMotion
    ? Fireworks.create($("#fireworks"), { sound: FX.sound !== false, volume: FX.volume })
    : null;
  // Ảnh động vợ chồng đọc lời mời (hiện giữa lúc mở phong bì và trang bìa)
  const GR = W.greeting || {};
  // Giọng AI đọc lời mời CÓ TÊN KHÁCH (tên trong ?to=), tạo trên Vercel (api/voice.py).
  // Gọi ngay khi trang vừa mở để lúc khách bấm mở thiệp là đã có sẵn.
  // Lỗi / chạy ở máy không có api → giọng đọc của máy (vẫn đọc tên).
  const namedVoice = GR.enabled !== false && GR.namedVoice !== false && !GR.audio && !(GR.video && GR.videoVoice)
    ? (() => {
        const qs = new URLSearchParams({ to: guest || "Quý khách" });
        if (side) qs.set("nha", side);
        return fetch(`api/voice?${qs}`)
          .then((r) => (r.ok && /audio/.test(r.headers.get("content-type") || "")
            ? r.blob().then((b) => ({ b, cues: (r.headers.get("X-Cues") || "").split(",").map(Number) }))
            : null))
          .then((v) => v && v.b.size
            ? { src: URL.createObjectURL(v.b), cues: v.cues.length === 4 && v.cues.every((x) => !isNaN(x)) ? v.cues : null }
            : null)
          .catch(() => null);
      })()
    : null;
  const greeting = window.Greeting && GR.enabled !== false && (GR.photo || GR.video)
    ? Greeting.create($("#greet"), {
        photo: GR.photo,
        pos: GR.pos,
        voice: GR.voice,
        rate: GR.rate,
        audio: GR.audio,
        cues: GR.cues,
        audioPromise: namedVoice,
        video: GR.video,
        videoVoice: GR.videoVoice,
        lines: [
          { kind: "eyebrow", text: "Trân trọng kính mời" },
          { kind: "guest", text: guest || "Quý khách" },
          { kind: "text", text: fam ? `đến dự ${fam.ceremony} của` : "đến chung vui trong ngày cưới của" },
          { kind: "couple", text: `${first.name} & ${second.name}`, say: `${first.name} và ${second.name}` },
        ],
        onSpeak: (on) => music.hold(on),
        onDone: enterSite,
      })
    : null;

  let entered = false;
  function enterSite() {
    if (entered) return;
    entered = true;
    music.resume();
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-opened");
    initReveal();
    initParallax();
  }

  // Phong bì nghiêng nhẹ theo chuột (máy tính) hoặc theo ngón tay đang chạm (điện thoại)
  if (!reduceMotion) {
    const body = $(".env__body", envelope);
    const tilt = (x, y) => {
      if (envelope.classList.contains("is-open")) return;
      const r = envelope.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (innerWidth / 2)));
      const dy = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / (innerHeight / 2)));
      body.style.setProperty("--ry", `${(dx * 9).toFixed(2)}deg`);
      body.style.setProperty("--rx", `${(-dy * 7).toFixed(2)}deg`);
    };
    opening.addEventListener("pointermove", (e) => tilt(e.clientX, e.clientY));
    opening.addEventListener("pointerleave", () => { body.style.setProperty("--rx", "0deg"); body.style.setProperty("--ry", "0deg"); });
  }

  // Hoa hồng rơi ngay từ lúc vào trang, suốt màn phong bì, màn chào và trang chính
  if (!reduceMotion) startPetals();

  $("#openBtn").addEventListener("click", () => {
    if (envelope.classList.contains("is-open")) return;
    opening.classList.add("is-open");
    envelope.classList.add("is-open");
    // iPhone đang gạt chế độ im lặng vẫn phát tiếng (iOS 17 trở lên); phải đặt trước khi phát bất cứ gì
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
    // Mọi thứ có tiếng phải được gọi ngay trong lúc bấm thì iPhone mới cho phát
    if (fireworks) fireworks.unlock();
    // Có màn chào: nhạc chỉ được mở khoá, đợi lời mời đọc xong mới phát (không chồng lên giọng đọc)
    if (greeting) { music.prime(); greeting.prime(); }
    else music.start();
    if (fireworks) setTimeout(() => fireworks.show(), 450); // bắn khi con dấu vừa vỡ, nắp thiệp lật lên

    // Đợi thiệp rút ra và hiện tên khách một nhịp rồi mới sang màn chào
    const enterAt = reduceMotion ? 0 : 2900;
    setTimeout(() => {
      opening.classList.add("is-leaving");
      if (greeting) greeting.play();
      else enterSite();
    }, enterAt);
    setTimeout(() => opening.classList.add("is-gone"), enterAt + (reduceMotion ? 0 : 1000));
  });

  // ============================================================
  //  Hiện dần khi cuộn
  // ============================================================
  function initReveal() {
    $$("[data-reveal-group]").forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty("--d", Math.min(i, 6))));
    const items = [...$$("[data-reveal]"), ...$$("[data-reveal-group] > *")]
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          io.unobserve(el);
          el.classList.add("is-in");
          const d = Number(el.style.getPropertyValue("--d") || 0) * 110;
          setTimeout(() => el.classList.add("is-done"), 1500 + d);
        }),
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  // Chiều sâu khi cuộn: chữ Hỷ chìm + ảnh bìa + các dải ảnh nền trôi chậm hơn nội dung
  function initParallax() {
    if (reduceMotion) return;
    const mark = $(".hero__watermark");
    const media = $(".hero.has-photo .hero__media");
    const layers = $$("[data-parallax]");
    let ticking = false;
    const update = () => {
      const y = scrollY, vh = innerHeight;
      if (y < vh * 1.2) {
        mark.style.setProperty("--py", `${y * 0.35}px`);
        if (media) media.style.setProperty("--py", `${y * 0.25}px`);
      }
      for (const el of layers) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue; // ngoài màn hình → bỏ qua
        const center = r.top + r.height / 2 - vh / 2;
        // Lớp ảnh dư ra 14% mỗi mép → không cho lệch quá 12% để mép ảnh không bao giờ lộ ra
        const max = r.height * 0.12;
        const py = Math.max(-max, Math.min(max, center * -0.12));
        el.style.setProperty("--py", `${py.toFixed(1)}px`);
      }
      ticking = false;
    };
    addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  // ============================================================
  //  Cánh hoa hồng rơi (canvas)
  //  Mỗi cánh là ảnh vẽ sẵn có đổ bóng, mặt trước đậm và mặt sau
  //  nhạt. Cánh xoay lật trong không gian 3 chiều quanh một trục tự
  //  đổi hướng, rơi chậm khi nằm ngang, trôi theo gió nhẹ đổi chiều.
  //  Ít cánh, phần lớn rơi ở hai bên mép để không che chữ.
  // ============================================================
  function startPetals() {
    const cv = $("#petals");
    const ctx = cv.getContext("2d");
    const dpr = Math.min(2, devicePixelRatio || 1);
    // Màu theo thứ tự: mép trên (sáng), giữa, gốc cánh (đậm)
    const palettes = [
      ["#e25a62", "#c3262f", "#7a0e16"],
      ["#e25a62", "#c3262f", "#7a0e16"],
      ["#f08990", "#d6434d", "#951b24"],
      ["#f6bcc0", "#e9878e", "#bf4f58"],
      ["#fbe1e2", "#f2b1b5", "#d37b82"],
    ];
    const SP = Math.round(72 * dpr); // cạnh ảnh vẽ sẵn (px thiết bị)
    const U = SP * 0.42;             // nửa chiều dài cánh trong ảnh

    // Hình cánh hồng: thân bầu, mép trên tròn rộng có vết lõm nhỏ lệch
    // tâm, gốc hẹp bo tròn; hai bên không đều nhau như cánh thật
    function petalPath(g, k) {
      const L = U * k.wide * (1 + k.asym), R = U * k.wide * (1 - k.asym), a = k.asym * U;
      g.beginPath();
      g.moveTo(-0.08 * U, U);
      g.bezierCurveTo(-0.45 * L, 0.85 * U, -0.94 * L, 0.36 * U, -0.92 * L, -0.2 * U);
      g.bezierCurveTo(-0.9 * L, -0.7 * U, -0.62 * L, -0.98 * U, -0.22 * U + a, -0.97 * U);
      g.quadraticCurveTo(a, (-0.97 + k.dip) * U, 0.16 * U + a, -0.99 * U);
      g.bezierCurveTo(0.56 * R, -1.0 * U, 0.92 * R, -0.72 * U, 0.94 * R, -0.18 * U);
      g.bezierCurveTo(0.96 * R, 0.38 * U, 0.46 * R, 0.86 * U, 0.08 * U, U);
      g.quadraticCurveTo(0, 1.04 * U, -0.08 * U, U);
      g.closePath();
    }
    function sprite(pal, k, back) {
      const c = document.createElement("canvas");
      c.width = c.height = SP;
      const g = c.getContext("2d");
      g.translate(SP / 2, SP / 2);
      petalPath(g, k);
      // Thân cánh một màu, mép trên hơi đậm, gốc sáng dần như cánh hồng thật.
      // Mặt sau nhạt hơn mặt trước.
      const edge = back ? pal[1] : pal[2], body = back ? pal[0] : pal[1], base = back ? "#fff4f1" : pal[0];
      const lg = g.createLinearGradient(0, -U, 0, U);
      lg.addColorStop(0, edge);
      lg.addColorStop(0.28, body);
      lg.addColorStop(0.72, body);
      lg.addColorStop(1, base);
      g.fillStyle = lg;
      g.fill();
      g.save();
      g.clip();
      // Vệt sáng lệch một bên: cánh cong lòng chảo đón ánh sáng
      const hx = (k.asym > 0 ? -0.32 : 0.32) * U;
      const rg = g.createRadialGradient(hx, -0.2 * U, 0, hx, -0.2 * U, U * 0.85);
      rg.addColorStop(0, `rgba(255,255,255,${back ? 0.3 : 0.22})`);
      rg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = rg;
      g.fillRect(-U, -U, 2 * U, 2 * U);
      // Bóng mờ sát mép tạo độ dày, cánh không còn phẳng như giấy
      petalPath(g, k);
      g.strokeStyle = `rgba(70,0,10,${back ? 0.07 : 0.15})`;
      g.lineWidth = U * 0.16;
      g.stroke();
      // Gân giữa rất mờ
      g.strokeStyle = `rgba(90,0,12,${back ? 0.04 : 0.07})`;
      g.lineWidth = Math.max(1, 0.7 * dpr);
      g.beginPath();
      g.moveTo(0, 0.95 * U);
      g.quadraticCurveTo(0.05 * U, 0, k.asym * U, -0.7 * U);
      g.stroke();
      g.restore();
      return c;
    }
    const shapes = Array.from({ length: 5 }, () => ({
      asym: (Math.random() - 0.5) * 0.24,
      wide: 0.7 + Math.random() * 0.2,
      dip: 0.02 + Math.random() * 0.05,
    }));
    const kinds = [];
    palettes.forEach((pal) => shapes.forEach((k) => kinds.push({ f: sprite(pal, k, false), b: sprite(pal, k, true) })));

    let w = 0, h = 0, petals = [], running = true, last = performance.now(), clock = 0;
    function resize() {
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    // 2/3 số cánh rơi ở hai dải mép, phần còn lại rải giữa
    const pickX = () => {
      if (Math.random() < 0.66) {
        const side = Math.random() * w * 0.28;
        return Math.random() < 0.5 ? side : w - side;
      }
      return w * 0.28 + Math.random() * w * 0.44;
    };
    const unit = () => {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      return [r * Math.cos(t), r * Math.sin(t), u];
    };
    // Màn hình lớn thì cánh to hơn một chút cho cân
    const big = innerWidth > 900 ? 1.25 : 1;
    function make(first) {
      const z = Math.random();                  // 0 xa, 1 gần
      const depth = 0.55 + z * 0.45;
      return {
        x: pickX(),
        y: first ? -h * 0.15 + Math.random() * h * 1.05 : -30 - Math.random() * h * 0.3,
        s: (6 + Math.random() * 5) * depth * big, // nửa chiều dài cánh (px)
        fall: (34 + Math.random() * 24) * depth, // px/giây
        alpha: 0.42 + z * 0.4,
        k: kinds[(Math.random() * kinds.length) | 0],
        axis: unit(),
        drift: unit(),                          // trục xoay đổi hướng chậm
        ang: Math.random() * Math.PI * 2,
        spin: (1.1 + Math.random() * 1.6) * (Math.random() < 0.5 ? -1 : 1),
        sway: Math.random() * Math.PI * 2,
        swaySpd: 0.6 + Math.random() * 0.7,
        swayAmp: (10 + Math.random() * 16) * depth,
        depth,
      };
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t; clock += dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      // Gió nhẹ đổi chiều chậm
      const wind = 9 * Math.sin(clock * 0.13) + 5 * Math.sin(clock * 0.31 + 1.7);
      for (const p of petals) {
        // Trục xoay trôi dần sang hướng khác để cánh lật không đều
        const ax = p.axis, dr = p.drift;
        ax[0] += (dr[0] - ax[0]) * 0.15 * dt; ax[1] += (dr[1] - ax[1]) * 0.15 * dt; ax[2] += (dr[2] - ax[2]) * 0.15 * dt;
        const n = Math.hypot(ax[0], ax[1], ax[2]) || 1;
        const x = ax[0] / n, y = ax[1] / n, z = ax[2] / n;
        if (Math.random() < dt * 0.25) p.drift = unit();
        p.ang += p.spin * dt;
        const c = Math.cos(p.ang), s = Math.sin(p.ang), C = 1 - c;
        // Ma trận xoay quanh trục (Rodrigues), chiếu thẳng xuống mặt màn hình
        const r00 = c + x * x * C, r01 = x * y * C - z * s, r02 = x * z * C + y * s;
        const r10 = y * x * C + z * s, r11 = c + y * y * C;
        const r22 = c + z * z * C;
        // Cánh nằm ngang cản gió nên rơi chậm, nghiêng thì trượt sang bên
        const flat = Math.abs(r22);
        p.sway += p.swaySpd * dt;
        p.y += p.fall * (1.15 - 0.45 * flat) * dt;
        p.x += (wind * p.depth + Math.cos(p.sway) * p.swayAmp + r02 * 14 * p.depth) * dt;

        if (p.y > h + 30 || p.x < -60 || p.x > w + 60) { Object.assign(p, make(false)); continue; }
        let a = p.alpha;
        if (p.y < 40) a *= Math.max(0, (p.y + 20) / 60);
        if (p.y > h * 0.88) a *= Math.max(0, (h + 30 - p.y) / (h * 0.12 + 30));
        if (a <= 0.01) continue;
        const f = (p.s * dpr) / U;
        ctx.globalAlpha = a * (0.82 + 0.18 * flat) * Math.min(1, clock / 2);
        ctx.setTransform(f * r00, f * r10, f * r01, f * r11, p.x * dpr, p.y * dpr);
        ctx.drawImage(r22 >= 0 ? p.k.f : p.k.b, -SP / 2, -SP / 2);
      }
      requestAnimationFrame(frame);
    }
    resize();
    const count = Math.round(Math.min(14, Math.max(7, innerWidth / 85)));
    petals = Array.from({ length: count }, () => make(true));
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) { last = performance.now(); requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }
})();
