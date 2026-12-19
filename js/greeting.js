/**
 * Cảnh "vợ chồng đọc lời mời" ngay sau khi mở thiệp.
 *  - Ảnh cưới chuyển động nhẹ (zoom chậm, đung đưa, ánh sáng lướt qua, lấp lánh)
 *  - Giọng tiếng Việt đọc lời mời bằng giọng đọc có sẵn của máy (speechSynthesis),
 *    chữ hiện từng dòng theo giọng đọc. Máy không có giọng tiếng Việt → chỉ hiện chữ.
 *
 *  - Có video (vd. video AI hai bạn đọc lời mời): video thay cho ảnh. videoVoice = true
 *    nghĩa là tiếng trong video chính là lời mời; false = video chỉ có hình, chạy lặp không tiếng.
 *
 *   const g = Greeting.create(el, { photo, pos, lines, voice, rate, audio, cues, video, videoVoice, onSpeak, onDone });
 *   g.prime();   // gọi NGAY trong lúc khách bấm (bắt buộc trên iPhone)
 *   g.play();    // hiện cảnh + đọc
 */
(function () {
  "use strict";

  // Đoạn im lặng 0,1 giây (WAV) để "mở khoá" phát tiếng ngay lúc khách bấm, trước khi giọng AI về
  const SILENT = (() => {
    const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const str = (o, t) => [...t].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
    str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, "data"); v.setUint32(40, n, true);
    b.fill(128, 44);
    return "data:audio/wav;base64," + btoa(String.fromCharCode(...b));
  })();
  // iPhone/iPad (kể cả iPad báo là Mac): giọng máy ở đây bị tắt khi gạt im lặng mà vẫn báo là đang đọc
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const AC = window.AudioContext || window.webkitAudioContext;

  // Phát giọng AI qua Web Audio (giống tiếng pháo hoa) thay vì thẻ <audio>:
  // iPhone không cho hai thẻ <audio> (giọng đọc + nhạc nền) giành nhau nữa, và vẫn kêu khi để im lặng.
  // Có cùng vài thuộc tính của thẻ <audio> mà phần dưới dùng: play, pause, currentTime, duration, muted, paused, ended.
  function webAudioRec() {
    const ls = {};
    let ctx = null, gain = null, node = null, startAt = 0, pos = 0, tick = 0, readyCtx;
    const ctxReady = new Promise((r) => (readyCtx = r));
    const emit = (e) => (ls[e] || []).forEach((f) => f());
    const r = {
      buf: null, paused: true, ended: false, preload: "auto", src: "",
      get muted() { return !!this._m; },
      set muted(v) { this._m = !!v; if (gain) gain.gain.value = v ? 0 : 1; },
      get duration() { return this.buf ? this.buf.duration : NaN; },
      get currentTime() { return this.paused || !ctx ? pos : ctx.currentTime - startAt; },
      set currentTime(v) { pos = v; },
      ctxReady,
      addEventListener(e, f) { (ls[e] = ls[e] || []).push(f); },
      play() {
        // Lần đầu (ngay trong lúc khách bấm): tạo và "mở khoá" bộ phát tiếng
        if (!ctx) {
          try {
            // Dùng chung bộ phát tiếng với pháo hoa (fireworks.js): mỗi trang chỉ một bộ
            ctx = window.__weddingAC || (window.__weddingAC = new AC());
            gain = ctx.createGain();
            gain.gain.value = r._m ? 0 : 1;
            gain.connect(ctx.destination);
            const b = ctx.createBufferSource();
            b.buffer = ctx.createBuffer(1, 1, 22050);
            b.connect(ctx.destination);
            b.start(0);
            readyCtx(ctx);
          } catch (e) { ctx = null; return Promise.reject(e); }
        }
        if (ctx.state === "suspended") ctx.resume();
        if (!r.buf) return Promise.resolve(); // chưa có giọng: lần này chỉ để mở khoá
        stop();
        node = ctx.createBufferSource();
        node.buffer = r.buf;
        node.connect(gain);
        const me = node;
        node.onended = () => {
          if (node !== me) return; // bị dừng tay
          node = null; clearInterval(tick);
          pos = r.buf.duration; r.paused = true; r.ended = true;
          emit("ended");
        };
        startAt = ctx.currentTime - pos;
        node.start(0, pos);
        r.paused = false; r.ended = false;
        clearInterval(tick);
        tick = setInterval(() => emit("timeupdate"), 120);
        // Chỉ báo "đang phát" khi bộ phát chạy thật (iPhone có thể vẫn đang khoá)
        const ok = () => { if (!r.paused && ctx.state === "running") emit("playing"); };
        if (ctx.state === "running") setTimeout(ok, 0);
        else ctx.resume().then(ok, () => {});
        return Promise.resolve();
      },
      pause() {
        if (r.paused) return;
        pos = r.currentTime;
        stop();
        r.paused = true;
      },
    };
    function stop() {
      clearInterval(tick);
      const n = node; node = null;
      if (n) { try { n.onended = null; n.stop(0); } catch (e) {} }
    }
    // Giải mã file mp3 (Safari cũ chỉ có kiểu gọi lại)
    r.decode = (ab) => r.ctxReady.then((c) => new Promise((ok, bad) => {
      const p = c.decodeAudioData(ab, ok, bad);
      if (p && p.then) p.then(ok, bad);
    }));
    return r;
  }

  const synth = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window ? window.speechSynthesis : null;

  // Chọn giọng tiếng Việt tốt nhất có trên máy
  function pickVoice() {
    if (!synth) return null;
    const vi = synth.getVoices().filter((v) => /^vi([-_]|$)/i.test(v.lang));
    return (
      vi.find((v) => /linh|hoai ?my|hoài ?my|namminh|nam minh/i.test(v.name)) ||
      vi.find((v) => /google/i.test(v.name)) ||
      vi[0] ||
      null
    );
  }
  if (synth) {
    synth.getVoices();
    if (synth.addEventListener) synth.addEventListener("voiceschanged", () => synth.getVoices());
  }

  function create(el, o) {
    const textBox = el.querySelector(".greet__text");
    const enterBtn = el.querySelector(".greet__enter");
    const voiceBtn = el.querySelector(".greet__voice");
    const img = el.querySelector(".greet__photo img");
    const bg = el.querySelector(".greet__bg");
    const lines = o.lines || [];
    // Video thay cho ảnh (ảnh vẫn dùng làm khung chờ trong lúc video tải)
    let vid = null;
    if (o.video) {
      vid = document.createElement("video");
      vid.src = o.video;
      vid.poster = o.photo || "";
      vid.preload = "auto";
      vid.muted = true;
      vid.loop = !o.videoVoice;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      vid.style.objectPosition = o.pos || "50% 30%";
      img.replaceWith(vid);
      el.classList.add("has-video");
    }
    // Tiếng lời mời: tiếng trong video (videoVoice) → file ghi âm → giọng AI có tên khách
    // (o.audioPromise, tạo trên máy chủ) → giọng máy. File/video phát được cả khi iPhone để im lặng.
    const named = !(vid && o.videoVoice) && !o.audio && o.audioPromise;
    const wa = named && AC ? webAudioRec() : null;
    const rec = vid && o.videoVoice ? vid : o.audio ? new Audio(o.audio) : wa ? wa : named ? new Audio(SILENT) : null;
    if (rec && rec !== vid) rec.preload = "auto";
    if (vid && rec === vid) vid.muted = false;
    // recOk = rec đã có tiếng thật để phát (giọng AI chưa về thì rec chỉ là đoạn im lặng để mở khoá)
    let recOk = !!rec && !named;
    // Giọng AI về thì gắn vào rec (đã được mở khoá lúc khách bấm)
    const namedReady = !named ? Promise.resolve()
      : wa
        ? o.audioPromise
          .then((v) => v && fetch(v.src).then((res) => res.arrayBuffer()).then(wa.decode).then((buf) => ({ buf, cues: v.cues })))
          .then((v) => { if (v && v.buf && !recBegun) { wa.buf = v.buf; if (v.cues) o.cues = v.cues; recOk = true; } }, () => {})
        : o.audioPromise.then((v) => { if (v && !recBegun) { rec.src = v.src; if (v.cues) o.cues = v.cues; recOk = true; } }, () => {});
    const wantVoice = recOk || named || (o.voice !== false && !!synth);
    let started = false, finished = false, heard = false, autoTimer, timers = [];
    if (!wantVoice) voiceBtn.hidden = true;

    // Nạp ảnh sẵn để lúc hiện không bị trống
    img.src = o.photo;
    img.style.objectPosition = o.pos || "50% 30%";
    bg.style.backgroundImage = `url("${o.photo}")`;

    // Dựng các dòng chữ
    const rows = lines.map((l) => {
      const p = document.createElement("p");
      p.className = `greet__line greet__line--${l.kind || "text"}`;
      p.textContent = l.text;
      textBox.appendChild(p);
      return p;
    });

    // Vài đốm lấp lánh bay lên
    const sp = el.querySelector(".greet__sparkles");
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("i");
      s.style.left = `${8 + Math.random() * 84}%`;
      s.style.top = `${10 + Math.random() * 70}%`;
      s.style.setProperty("--d", `${(Math.random() * 6).toFixed(2)}s`);
      s.style.setProperty("--t", `${(5 + Math.random() * 4).toFixed(2)}s`);
      s.style.setProperty("--s", `${(3 + Math.random() * 4).toFixed(1)}px`);
      sp.appendChild(s);
    }

    const show = (i) => rows[i] && rows[i].classList.add("is-on");
    const speaking = (i) => rows.forEach((r, k) => r.classList.toggle("is-speaking", k === i));

    function finish() {
      if (finished) return;
      finished = true;
      speaking(-1);
      rows.forEach((_, i) => show(i));
      el.classList.add("is-done");
      o.onSpeak && o.onSpeak(false);
      later();
    }
    // Đọc xong một lúc thì tự vào thiệp; nếu máy chặn giọng đọc thì chờ lâu hơn để khách kịp bấm nghe
    function later() {
      clearTimeout(autoTimer);
      // Đọc xong thì để khách ngắm thêm một lúc; máy không đọc được thì chờ lâu để khách kịp đọc chữ hoặc bấm nghe
      autoTimer = setTimeout(leave, el.classList.contains("needs-tap") || !heard ? 15000 : 5000);
    }

    function leave() {
      clearTimeout(autoTimer);
      timers.forEach(clearTimeout);
      if (el.classList.contains("is-leaving")) return;
      if (rec) rec.pause();
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
      if (vid) vid.pause();
      if (!finished) { finished = true; o.onSpeak && o.onSpeak(false); }
      el.classList.add("is-leaving");
      o.onDone && o.onDone();
      setTimeout(() => (el.hidden = true), 1100);
    }

    enterBtn.addEventListener("click", (e) => { e.stopPropagation(); leave(); });
    // Nút loa: khách tự bấm để nghe (lần bấm này luôn được trình duyệt cho phép đọc)
    voiceBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      el.classList.remove("needs-tap");
      clearTimeout(autoTimer);
      rows.forEach((_, i) => show(i));
      speakAll(true, () => { speaking(-1); o.onSpeak && o.onSpeak(false); later(); });
      o.onSpeak && o.onSpeak(true);
    });
    // Chạm vào ảnh để vào thiệp, nhưng chỉ khi lời mời đã đọc xong (tránh lỡ tay bỏ qua giọng đọc)
    el.addEventListener("click", () => started && finished && leave());

    // fromTap = đang trong lúc khách bấm: phải gọi speak() ngay, không được chờ
    function playRec(onEnd) {
      recBegun = true;
      try { rec.currentTime = 0; } catch (e) {}
      rec.muted = false;
      if (vid && rec === vid) vid.loop = false;
      const p = rec.play();
      if (p && p.catch) p.catch(() => {});
      return true;
    }
    if (rec) {
      rec.addEventListener("playing", () => { if (rec.muted || !recOk) return; heard = true; el.classList.remove("needs-tap"); });
      // Chữ hiện theo mốc giây trong o.cues, hoặc chia đều theo độ dài file
      rec.addEventListener("timeupdate", () => {
        if (!recOk) return;
        const d = rec.duration || 8, t = rec.currentTime;
        const cues = o.cues && o.cues.length ? o.cues : lines.map((_, i) => (i * d * 0.85) / lines.length);
        let cur = -1;
        cues.forEach((c, i) => { if (t >= c) { show(i); cur = i; } });
        speaking(cur);
      });
      rec.addEventListener("ended", () => { if (!recOk) return; (recEnd || finish)(); recEnd = null; });
    }
    let recEnd = null, recBegun = false;

    function speakAll(fromTap, onEnd) {
      if (recOk) { recEnd = onEnd ? () => setTimeout(onEnd, 400) : () => setTimeout(finish, 500); return playRec(); }
      if (!synth) return false;
      const voice = pickVoice();
      // Máy có danh sách giọng mà không có tiếng Việt → đọc sẽ sai giọng, nên chỉ hiện chữ
      if (!voice && synth.getVoices().length) {
        voiceBtn.hidden = true;
        return false;
      }
      const busy = synth.speaking || synth.pending;
      if (busy) synth.cancel();
      // Safari hay bỏ mất câu nói ngay sau cancel() → chờ một chút (trừ khi đang trong lúc bấm)
      if (busy && !fromTap) { setTimeout(() => queue(voice, onEnd), 150); return true; }
      queue(voice, onEnd);
      return true;
    }
    function queue(voice, onEnd) {
      if (synth.paused) synth.resume();
      lines.forEach((l, i) => {
        const u = new SpeechSynthesisUtterance(l.say || l.text);
        u.lang = voice ? voice.lang : "vi-VN";
        if (voice) u.voice = voice;
        u.rate = o.rate || 0.92;
        u.pitch = 1.05;
        u.volume = 1;
        u.onstart = () => { heard = true; el.classList.remove("needs-tap"); show(i); speaking(i); };
        if (i === lines.length - 1) {
          u.onend = () => setTimeout(onEnd || finish, 500);
          u.onerror = () => setTimeout(onEnd || finish, 300);
        }
        synth.speak(u);
      });
    }

    return {
      // iPhone chỉ cho đọc nếu lần đọc đầu tiên nằm trong lúc bấm → đọc một câu rỗng, im lặng
      prime() {
        if (!wantVoice) return;
        if (rec) { // mở khoá file ghi âm ngay trong lúc bấm: phát rồi dừng liền
          rec.muted = true;
          const p = rec.play();
          const stop = () => { rec.pause(); rec.muted = false; try { rec.currentTime = 0; } catch (e) {} };
          if (p && p.then) p.then(stop, () => (rec.muted = false)); else stop();
          if (!named || !synth) return; // giọng AI có thể lỗi → mở khoá luôn giọng máy để dự phòng
        }
        try {
          const u = new SpeechSynthesisUtterance("");
          u.lang = "vi-VN";
          synth.speak(u);
        } catch (e) {}
      },
      play() {
        if (started) return;
        started = true;
        el.hidden = false;
        requestAnimationFrame(() => el.classList.add("is-in"));
        // Video chỉ có hình: chạy ngay (không tiếng thì trình duyệt luôn cho tự phát)
        if (vid && rec !== vid) { const p = vid.play(); if (p && p.catch) p.catch(() => {}); }

        const t0 = 1100; // đợi ảnh hiện rõ rồi mới đọc
        let voiced = false;
        // Giọng AI chưa về thì chờ thêm tối đa 9 giây; không kịp hoặc lỗi → giọng máy đọc (vẫn có tên).
        // Riêng iPhone: giọng máy im lặng khi gạt im lặng mà vẫn chạy như đang đọc → mời khách bấm nút loa.
        const wait = named && !recOk ? 9000 : 0;
        const go = () => {
          if (finished || el.classList.contains("is-leaving")) return;
          if (iOS && named && !recOk) {
            voiced = false;
            el.classList.add("needs-tap");
            return;
          }
          voiced = wantVoice && speakAll(false);
          if (voiced) o.onSpeak && o.onSpeak(true);
          // Sau 2,5 giây vẫn chưa nghe tiếng → máy đã chặn đọc tự động: mời khách chạm nút loa
          if (voiced) timers.push(setTimeout(() => {
            if (heard) return;
            if (rec) rec.pause();
            if (synth) synth.cancel();
            if (vid && rec === vid) { vid.muted = true; vid.loop = true; vid.play().catch(() => {}); } // vẫn cho hình chuyển động
            voiced = false;
            el.classList.add("needs-tap");
            o.onSpeak && o.onSpeak(false);
          }, 2500));
        };
        timers.push(setTimeout(() => {
          if (!wait) return go();
          voiced = true; // đang chờ giọng: để chữ đợi giọng, không hiện trước
          let done = false;
          const once = () => { if (!done) { done = true; go(); } };
          namedReady.then(once);
          timers.push(setTimeout(once, wait));
        }, t0));

        // Dự phòng: chữ vẫn hiện theo nhịp dù máy không đọc được hoặc đọc chậm
        let at = t0 + 200;
        lines.forEach((l, i) => {
          const gap = 700 + l.text.length * 70;
          const late = () => !rows[i].classList.contains("is-on") && show(i);
          // Đang đọc thì cho giọng dẫn nhịp, chỉ hiện bù khi giọng chậm hơn hẳn
          timers.push(setTimeout(() => (voiced ? timers.push(setTimeout(late, 1500)) : late()), at));
          at += gap;
        });
        // Không có giọng → xong sau khi chữ cuối hiện; có giọng → chờ đọc xong (tối đa ~14 giây)
        timers.push(setTimeout(() => !voiced && finish(), at + 400));
        // File/video dài hơn 14 giây mà vẫn đang phát có tiếng → chờ phát xong
        const cap = () => (rec && !rec.paused && !rec.ended && !rec.muted ? timers.push(setTimeout(cap, 1000)) : finish());
        timers.push(setTimeout(cap, t0 + 14000));
        timers.push(setTimeout(() => el.classList.add("can-skip"), 1500));
      },
    };
  }

  window.Greeting = { create };
})();
