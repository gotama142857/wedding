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
    const img = el.querySelector(".greet__photo img");
    const bg = el.querySelector(".greet__bg");
    const lines = o.lines || [];
    const wantVoice = o.voice !== false && !!synth;
    let started = false, finished = false, autoTimer, timers = [];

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
      autoTimer = setTimeout(leave, 3200); // đọc xong một lúc thì tự vào thiệp
    }

    function leave() {
      clearTimeout(autoTimer);
      timers.forEach(clearTimeout);
      if (el.classList.contains("is-leaving")) return;
      if (synth && !finished) synth.cancel();
      if (!finished) { finished = true; o.onSpeak && o.onSpeak(false); }
      el.classList.add("is-leaving");
      o.onDone && o.onDone();
      setTimeout(() => (el.hidden = true), 1100);
    }

    enterBtn.addEventListener("click", (e) => { e.stopPropagation(); leave(); });
    el.addEventListener("click", () => started && leave());

    function speakAll() {
      const voice = pickVoice();
      // Máy có danh sách giọng mà không có tiếng Việt → đọc sẽ sai giọng, nên chỉ hiện chữ
      if (!voice && synth.getVoices().length) return false;
      synth.cancel();
      lines.forEach((l, i) => {
        const u = new SpeechSynthesisUtterance(l.say || l.text);
        u.lang = voice ? voice.lang : "vi-VN";
        if (voice) u.voice = voice;
        u.rate = o.rate || 0.92;
        u.pitch = 1.05;
        u.volume = 1;
        u.onstart = () => { show(i); speaking(i); };
        if (i === lines.length - 1) {
          u.onend = () => setTimeout(finish, 500);
          u.onerror = () => setTimeout(finish, 300);
        }
        synth.speak(u);
      });
      return true;
    }

    return {
      // iPhone chỉ cho đọc nếu lần đọc đầu tiên nằm trong lúc bấm → đọc một câu rỗng, im lặng
      prime() {
        if (!wantVoice) return;
        try {
          const u = new SpeechSynthesisUtterance(" ");
          u.volume = 0;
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
          voiced = wantVoice && speakAll();
          if (voiced) o.onSpeak && o.onSpeak(true);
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
