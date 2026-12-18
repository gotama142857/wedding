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
    // Câu trích dẫn: ngắt dòng sau dấu phẩy để chia thành các vế cân đối
    quote: String(W.quote || "")
      .split(/(?<=,)\s+/)
      .map((l) => `<span class="photo-band__line">${esc(l)}</span>`)
      .join(" "),
    rsvpDeadline: esc(W.rsvp.deadline),
  };
  $$("[data-bind]").forEach((el) => (el.innerHTML = binds[el.dataset.bind] ?? ""));
  document.title = W.meta.title;
  $('meta[name="description"]').content = W.meta.description;
  if (guest) {
    $$("[data-guest]").forEach((el) => (el.textContent = guest)); // textContent → không chèn HTML
    document.title = `Kính mời ${guest} — ${W.meta.title}`;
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

  // Hai gia đình (nhà mời đứng trước)
  const famOrder = side === "gai" ? ["gai", "trai"] : ["trai", "gai"];
  $("#families").innerHTML = famOrder
    .filter((k) => W.families?.[k])
    .map((k) => {
      const f = W.families[k];
      return `<div class="family">
        <p class="eyebrow">${esc(f.label)}</p>
        <p class="family__parents">${esc(f.father)}<br />${esc(f.mother)}</p>
        <p class="family__address">${esc(f.address)}</p>
      </div>`;
    })
    .join(`<div class="families__sep" aria-hidden="true"></div>`);

  // Thời gian – địa điểm trên thiệp mời
  $("#inviteWhen").innerHTML = mainEvent
    ? `<span class="w-time">Vào lúc ${D(mainEvent.start).time}</span>
       <span class="w-date">${esc(dateWords(mainEvent.start))}</span>
       ${mainEvent.lunar ? `<span class="w-lunar">( ${esc(mainEvent.lunar)} )</span>` : ""}
       <span class="w-venue">Tại ${esc(mainEvent.venue)}</span>
       <span class="w-addr">${esc(mainEvent.address)}</span>`
    : `<span class="w-date">${esc(dateWords(W.weddingDate))}</span>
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
      const f = W.families?.[key === "groom" ? "trai" : "gai"];
      const initial = [...((p.name || "").trim().split(/\s+/).pop() || " ")][0];
      const portrait = p.photo
        ? `<div class="portrait"><img src="${esc(p.photo)}" alt="${esc(p.fullName)}" loading="lazy" /></div>`
        : `<div class="portrait portrait--mono" aria-hidden="true"><span>${esc(initial)}</span></div>`;
      return `<article class="person">
        ${portrait}
        <p class="eyebrow person__role">${role}</p>
        <h3 class="person__name">${esc(p.fullName)}</h3>
        ${p.rank && f ? `<p class="person__rank">${esc(p.rank)} của ${esc(f.father)} &amp; ${esc(f.mother)}</p>` : ""}
        ${p.bio ? `<p class="person__bio">${esc(p.bio)}</p>` : ""}
      </article>`;
    })
    .join("");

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
  $("#eventList").innerHTML = events
    .map((e) => {
      const s = D(e.start);
      const time = e.end ? `${s.time} — ${D(e.end).time}` : s.time;
      return `<article class="ev">
        <div class="ev__date">
          <span class="ev__day">${s.day}</span>
          <span class="ev__month">Tháng ${s.month} · ${s.year}</span>
          <span class="ev__weekday">${esc(s.weekday)}</span>
        </div>
        <div class="ev__body">
          <p class="eyebrow">${esc(hostLabel(e.host))}</p>
          <h3 class="ev__title">${esc(e.title)}</h3>
          <p class="ev__time">${time}</p>
          ${e.lunar ? `<p class="ev__lunar">${esc(e.lunar)}</p>` : ""}
          <p class="ev__venue">${esc(e.venue)}</p>
          <p class="ev__addr">${esc(e.address)}</p>
        </div>
        <div class="ev__actions">
          ${e.mapUrl ? `<a class="btn btn--sm" href="${esc(e.mapUrl)}" target="_blank" rel="noopener">Chỉ đường</a>` : ""}
          <a class="btn btn--sm" href="${esc(calLink(e))}" target="_blank" rel="noopener">Lưu lịch</a>
        </div>
      </article>`;
    })
    .join("");

  // ============================================================
  //  Album theo concept
  // ============================================================
  const rawGallery = W.gallery || [];
  const concepts = (rawGallery.length && typeof rawGallery[0] === "string"
    ? [{ name: "Album", type: "", photos: rawGallery }] // kiểu cũ: mảng đường dẫn
    : rawGallery
  ).filter((c) => c && c.photos && c.photos.length);

  const lb = $("#lightbox");
  const lbImg = $(".lightbox__stage img", lb);
  let lbList = [], lbIndex = 0, lbConcept = "";

  if (!concepts.length) $("#gallery").remove();
  else {
    const tabs = $("#conceptTabs");
    const info = $("#conceptInfo");
    const album = $("#album");
    let current = -1;

    tabs.innerHTML = concepts
      .map((c, i) => `<button class="concept-tab" role="tab" aria-selected="false" data-c="${i}">
          <span class="concept-tab__no">${pad(i + 1)}</span>
          <span class="concept-tab__name">${esc(c.name)}</span>
          ${c.type ? `<span class="concept-tab__type">${esc(c.type)}</span>` : ""}
        </button>`)
      .join("");
    if (concepts.length < 2) tabs.hidden = true;

    const ARROW = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;

    function renderConcept(i) {
      const c = concepts[i];
      const photos = c.photos.map(toPhoto).filter(Boolean);
      info.innerHTML = `
        <p class="eyebrow">${c.type ? esc(c.type) + " · " : ""}${photos.length} ảnh</p>
        <h3 class="concept-info__name">${esc(c.name)}</h3>
        ${c.note ? `<p class="concept-info__note">${esc(c.note)}</p>` : ""}`;
      album.innerHTML = `
        <div class="slider ${photos.length < 2 ? "is-single" : ""}">
          <div class="slider__track" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${esc(c.name)}">
            ${photos
              .map(
                (ph, k) => `<figure class="slide" data-k="${k}" role="group" aria-roledescription="slide" aria-label="${k + 1} / ${photos.length}">
                  <img src="${esc(ph.src)}" alt="${esc(c.name)} — ảnh ${k + 1}" loading="${k < 3 ? "eager" : "lazy"}" decoding="async" draggable="false"
                       ${ph.pos ? `style="object-position:${esc(ph.pos)}"` : ""} />
                </figure>`
              )
              .join("")}
          </div>
          <button class="slider__nav slider__nav--prev" data-nav="-1" aria-label="Ảnh trước">${ARROW("M15 5l-7 7 7 7")}</button>
          <button class="slider__nav slider__nav--next" data-nav="1" aria-label="Ảnh tiếp">${ARROW("M9 5l7 7-7 7")}</button>
        </div>
        <div class="slider__bar">
          <span class="slider__count"><b>01</b> / ${pad(photos.length)}</span>
          <span class="slider__progress"><i></i></span>
          <span class="slider__hint">Vuốt để xem thêm</span>
        </div>`;
      lbList = photos;
      lbConcept = c.name;
      slider.mount($(".slider", album), photos.length);
    }

    // ---------- Bộ điều khiển slider (dùng lại cho mọi concept) ----------
    const slider = (() => {
      let track, slides = [], count = 0, active = 0, timer = null, pauseUntil = 0, hovering = false, inView = false;
      let raf = 0, drag = null, moved = false;
      const AUTOPLAY_MS = 4500;

      function layout() {
        if (!slides.length) return;
        // Đệm hai đầu để ảnh đầu & cuối cũng nằm được chính giữa
        const w = track.clientWidth;
        track.style.setProperty("--padL", `${Math.max(16, (w - slides[0].offsetWidth) / 2)}px`);
        track.style.setProperty("--padR", `${Math.max(16, (w - slides[count - 1].offsetWidth) / 2)}px`);
        goTo(active, false);
      }
      function nearest() {
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0, dist = Infinity;
        slides.forEach((sl, k) => {
          const d = Math.abs(sl.offsetLeft + sl.offsetWidth / 2 - mid);
          if (d < dist) { dist = d; best = k; }
        });
        return best;
      }
      function setActive(k) {
        active = k;
        slides.forEach((sl, j) => sl.classList.toggle("is-active", j === k));
        const bar = track.closest(".album");
        $(".slider__count b", bar).textContent = pad(k + 1);
        $(".slider__progress i", bar).style.width = `${((k + 1) / count) * 100}%`;
      }
      function goTo(k, smooth = true) {
        if (!slides.length) return;
        k = (k + count) % count;
        const sl = slides[k];
        track.scrollTo({ left: sl.offsetLeft + sl.offsetWidth / 2 - track.clientWidth / 2, behavior: smooth && !reduceMotion ? "smooth" : "auto" });
        setActive(k);
      }
      const hold = (ms = 8000) => (pauseUntil = Date.now() + ms); // khách vừa thao tác → tạm ngưng tự chạy

      function tick() {
        const lbOpen = lb.classList.contains("is-open");
        if (count > 1 && inView && !hovering && !lbOpen && !document.hidden && Date.now() > pauseUntil) goTo(active + 1);
      }

      const io = new IntersectionObserver((en) => (inView = en[0].isIntersecting), { threshold: 0.35 });

      function mount(root, n) {
        clearInterval(timer);
        io.disconnect();
        track = $(".slider__track", root);
        slides = $$(".slide", root);
        count = n;
        active = 0;
        setActive(0);
        $$("img", track).forEach((img) => !img.complete && img.addEventListener("load", layout, { once: true }));
        requestAnimationFrame(layout);

        track.addEventListener("scroll", () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => { const k = nearest(); if (k !== active) setActive(k); });
        }, { passive: true });
        ["touchstart", "wheel"].forEach((t) => track.addEventListener(t, () => hold(), { passive: true }));
        root.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && (hovering = true));
        root.addEventListener("pointerleave", () => (hovering = false));
        root.addEventListener("click", (e) => {
          const nav = e.target.closest("[data-nav]");
          if (nav) { hold(); return goTo(active + Number(nav.dataset.nav)); }
          const sl = e.target.closest(".slide");
          if (!sl || moved) return;
          const k = Number(sl.dataset.k);
          if (k === active) openLb(k); // bấm ảnh giữa → phóng to
          else { hold(); goTo(k); }    // bấm ảnh bên cạnh → trượt tới
        });
        track.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); hold(); goTo(active + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); hold(); goTo(active - 1); }
        });

        // Kéo bằng chuột trên máy tính (điện thoại dùng vuốt sẵn có của trình duyệt)
        track.addEventListener("pointerdown", (e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          drag = { x: e.clientX, left: track.scrollLeft };
          moved = false;
          hold();
        });

        if (n > 1) {
          io.observe(root);
          timer = setInterval(tick, AUTOPLAY_MS);
        }
      }
      // Gắn một lần cho cả trang (không gắn lại mỗi lần đổi concept)
      addEventListener("pointermove", (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
        if (moved) track.scrollLeft = drag.left - dx;
      });
      addEventListener("pointerup", () => {
        if (!drag) return;
        drag = null;
        track.classList.remove("is-dragging");
        if (moved) { goTo(nearest()); setTimeout(() => (moved = false), 50); }
      });
      addEventListener("resize", () => track && layout());
      return { mount };
    })();

    function selectConcept(i) {
      if (i === current) return;
      $$(".concept-tab", tabs).forEach((t, k) => t.setAttribute("aria-selected", k === i));
      const first = current === -1;
      current = i;
      if (first || reduceMotion) return renderConcept(i);
      album.classList.add("is-leaving");
      info.classList.add("is-leaving");
      setTimeout(() => {
        renderConcept(i);
        album.classList.remove("is-leaving");
        info.classList.remove("is-leaving");
      }, 380);
    }

    tabs.addEventListener("click", (ev) => {
      const t = ev.target.closest("[data-c]");
      if (t) selectConcept(Number(t.dataset.c));
    });
    album.addEventListener("click", (ev) => {
      const f = ev.target.closest("[data-k]");
      if (f) openLb(Number(f.dataset.k));
    });
    selectConcept(0);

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
    $("#giftList").innerHTML = W.gifts.accounts
      .map(
        (a, i) => `<div class="gift" style="--i:${i}">
          ${a.qr ? `<img class="gift__qr" src="${esc(a.qr)}" alt="Mã QR ${esc(a.bank)}" loading="lazy" />` : `<div class="gift__qr gift__qr--empty">MÃ QR</div>`}
          <div class="gift__bank">${esc(a.bank)}</div>
          <p class="gift__owner">${esc(a.owner)}</p>
          <p class="gift__number">${esc(a.number)}</p>
          <button class="btn btn--sm" data-copy="${esc(a.number)}">Sao chép số tài khoản</button>
        </div>`
      )
      .join("");
    $("#giftList").addEventListener("click", async (ev) => {
      const btn = ev.target.closest("[data-copy]");
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const old = btn.textContent;
        btn.textContent = "Đã sao chép ✓";
        setTimeout(() => (btn.textContent = old), 1800);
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
      giftBtn.focus();
    };
    giftBtn.addEventListener("click", openModal);
    modal.addEventListener("click", (ev) => (ev.target === modal || ev.target.closest("[data-close]")) && closeModal());
    document.addEventListener("keydown", (ev) => ev.key === "Escape" && closeModal());
  } else {
    $("#gifts").remove();
    modal.remove();
  }

  // ============================================================
  //  Đếm ngược
  // ============================================================
  const target = new Date(mainDate).getTime();
  const cd = Object.fromEntries($$("[data-cd]").map((el) => [el.dataset.cd, el]));
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    cd.d.textContent = d; cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s);
  };
  tick();
  setInterval(tick, 1000);

  // ============================================================
  //  RSVP
  // ============================================================
  const form = $("#rsvpForm");
  if (!W.rsvp?.enabled) $("#rsvp").remove();
  else {
    if (guest) form.elements.name.value = guest;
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
        status.textContent = data.attend === "yes" ? "Cảm ơn bạn! Hẹn gặp bạn trong ngày vui." : "Cảm ơn lời chúc của bạn.";
        form.reset();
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
    if (!M.enabled || !list.length) return { start() {}, duck() {} };
    if (M.shuffle) list = [...list].sort(() => Math.random() - 0.5);

    const volume = Math.min(1, Math.max(0, M.volume ?? 0.6));
    let idx = 0, wantPlay = false, failures = 0, fadeTimer, titleTimer;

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
    function next() { load(idx + 1); if (wantPlay) play(); }

    audio.addEventListener("playing", () => { failures = 0; showTitle(); });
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
      else if (wantPlay) audio.play().catch(() => {});
    });

    return {
      start() {
        box.hidden = false;
        if (M.autoplay !== false) play();
      },
      // Nhỏ nhạc lại khi có giọng đọc, đọc xong thì trả về như cũ
      duck(on) {
        if (!wantPlay || audio.paused) return;
        fade(on ? volume * 0.25 : volume, on ? 600 : 1500);
      },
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
  const greeting = window.Greeting && GR.enabled !== false && GR.photo
    ? Greeting.create($("#greet"), {
        photo: GR.photo,
        pos: GR.pos,
        voice: GR.voice,
        rate: GR.rate,
        audio: GR.audio,
        cues: GR.cues,
        lines: [
          { kind: "eyebrow", text: "Trân trọng kính mời" },
          { kind: "guest", text: guest || "Quý khách" },
          { kind: "text", text: fam ? `đến dự ${fam.ceremony} của` : "đến chung vui trong ngày cưới của" },
          { kind: "couple", text: `${first.name} & ${second.name}`, say: `${first.name} và ${second.name}` },
        ],
        onSpeak: (on) => music.duck(on),
        onDone: enterSite,
      })
    : null;

  let entered = false;
  function enterSite() {
    if (entered) return;
    entered = true;
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-opened");
    initReveal();
    initParallax();
    if (!reduceMotion) setTimeout(startPetals, 600);
  }

  $("#openBtn").addEventListener("click", () => {
    if (envelope.classList.contains("is-open")) return;
    opening.classList.add("is-open");
    envelope.classList.add("is-open");
    // iPhone đang gạt chế độ im lặng vẫn phát tiếng (iOS 17 trở lên); phải đặt trước khi phát bất cứ gì
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
    // Mọi thứ có tiếng phải được gọi ngay trong lúc bấm thì iPhone mới cho phát
    if (fireworks) fireworks.unlock();
    music.start();
    if (greeting) greeting.prime();
    if (fireworks) setTimeout(() => fireworks.show(), 450); // bắn khi con dấu vừa vỡ, nắp thiệp lật lên

    const enterAt = reduceMotion ? 0 : 1900;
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
    const items = [...$$("[data-reveal]"), ...$$("[data-reveal-group] > *"), ...$$(".album")]; // album: dải ảnh trượt vào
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
  //  Cánh hoa rơi (canvas, nhẹ, tự dừng khi ẩn tab)
  // ============================================================
  function startPetals() {
    const cv = $("#petals");
    const ctx = cv.getContext("2d");
    const colors = ["#c3262f", "#a5161f", "#d9545c", "#e8858b", "#f1b5b9"];
    let w = 0, h = 0, petals = [], running = true, last = performance.now();

    function resize() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const make = (spread) => ({
      x: Math.random() * w,
      y: spread ? -Math.random() * h : -20,
      s: 5 + Math.random() * 7,
      vy: 0.35 + Math.random() * 0.55,
      vx: -0.15 + Math.random() * 0.3,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.03,
      sway: Math.random() * Math.PI * 2,
      sw: 0.008 + Math.random() * 0.014,
      flip: Math.random() * Math.PI * 2,
      c: colors[(Math.random() * colors.length) | 0],
      a: 0.5 + Math.random() * 0.35,
    });
    function draw(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.35 + Math.abs(Math.cos(p.flip)) * 0.65);
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s * 0.95, -p.s * 0.55, p.s * 0.65, p.s * 0.7, 0, p.s);
      ctx.bezierCurveTo(-p.s * 0.65, p.s * 0.7, -p.s * 0.95, -p.s * 0.55, 0, -p.s);
      ctx.fill();
      ctx.restore();
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min(3, (t - last) / 16.67);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.sway += p.sw * dt;
        p.x += (p.vx + Math.sin(p.sway) * 0.55) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.flip += 0.02 * dt;
        if (p.y > h + 24 || p.x < -40 || p.x > w + 40) Object.assign(p, make(false));
        draw(p);
      }
      requestAnimationFrame(frame);
    }
    resize();
    petals = Array.from({ length: Math.round(Math.min(24, Math.max(10, w / 50))) }, () => make(true));
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) { last = performance.now(); requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }
})();
