/**
 * Cảnh "vợ chồng đọc lời mời" ngay sau khi mở thiệp.
 *  - Ảnh cưới chuyển động nhẹ (zoom chậm, đung đưa, ánh sáng lướt qua, lấp lánh)
 *  - Giọng tiếng Việt đọc lời mời bằng giọng đọc có sẵn của máy (speechSynthesis),
 *    chữ hiện từng dòng theo giọng đọc. Máy không có giọng tiếng Việt → chỉ hiện chữ.
 *
 *   const g = Greeting.create(el, { photo, pos, lines, voice, rate, onSpeak, onDone });
 *   g.prime();   // gọi NGAY trong lúc khách bấm (bắt buộc trên iPhone)
 *   g.play();    // hiện cảnh + đọc
 */
(function () {
  "use strict";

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
    // Có file ghi âm (vd. hai bạn tự đọc) → phát file, không dùng giọng máy.
    // File phát được cả khi iPhone đang để im lặng; giọng máy thì không.
    const rec = o.audio ? new Audio(o.audio) : null;
    if (rec) rec.preload = "auto";
    const wantVoice = rec ? true : o.voice !== false && !!synth;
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
      autoTimer = setTimeout(leave, el.classList.contains("needs-tap") ? 9000 : 3200);
    }

    function leave() {
      clearTimeout(autoTimer);
      timers.forEach(clearTimeout);
      if (el.classList.contains("is-leaving")) return;
      if (rec) rec.pause(); else if (synth && (synth.speaking || synth.pending)) synth.cancel();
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
    el.addEventListener("click", () => started && leave());

    // fromTap = đang trong lúc khách bấm: phải gọi speak() ngay, không được chờ
    function playRec(onEnd) {
      try { rec.currentTime = 0; } catch (e) {}
      const p = rec.play();
      if (p && p.catch) p.catch(() => {});
      return true;
    }
    if (rec) {
      rec.addEventListener("playing", () => { if (rec.muted) return; heard = true; el.classList.remove("needs-tap"); });
      // Chữ hiện theo mốc giây trong o.cues, hoặc chia đều theo độ dài file
      rec.addEventListener("timeupdate", () => {
        const d = rec.duration || 8, t = rec.currentTime;
        const cues = o.cues && o.cues.length ? o.cues : lines.map((_, i) => (i * d * 0.85) / lines.length);
        let cur = -1;
        cues.forEach((c, i) => { if (t >= c) { show(i); cur = i; } });
        speaking(cur);
      });
      rec.addEventListener("ended", () => { (recEnd || finish)(); recEnd = null; });
    }
    let recEnd = null;

    function speakAll(fromTap, onEnd) {
      if (rec) { recEnd = onEnd ? () => setTimeout(onEnd, 400) : () => setTimeout(finish, 500); return playRec(); }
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
          return;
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

        const t0 = 1100; // đợi ảnh hiện rõ rồi mới đọc
        let voiced = false;
        timers.push(setTimeout(() => {
          voiced = wantVoice && speakAll(false);
          if (voiced) o.onSpeak && o.onSpeak(true);
          // Sau 2,5 giây vẫn chưa nghe tiếng → máy đã chặn đọc tự động: mời khách chạm nút loa
          if (voiced) timers.push(setTimeout(() => {
            if (heard) return;
            if (rec) rec.pause(); else synth.cancel();
            voiced = false;
            el.classList.add("needs-tap");
            o.onSpeak && o.onSpeak(false);
          }, 2500));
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
        timers.push(setTimeout(finish, t0 + 14000));
        timers.push(setTimeout(() => el.classList.add("can-skip"), 1500));
      },
    };
  }

  window.Greeting = { create };
})();
