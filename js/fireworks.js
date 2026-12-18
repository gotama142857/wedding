/**
 * Pháo hoa chúc mừng khi mở thiệp (canvas + âm thanh tổng hợp bằng Web Audio).
 * Không dùng thư viện, không dùng file âm thanh: tiếng nổ được tạo trực tiếp
 * trong trình duyệt nên không vướng bản quyền.
 *
 *   const fx = Fireworks.create(canvas, { sound: true, volume: 0.5 });
 *   fx.unlock();   // gọi NGAY trong sự kiện bấm (iPhone mới cho phát tiếng)
 *   fx.show();     // bắn một tràng pháo hoa ~3 giây rồi tự dừng
 */
(function () {
  "use strict";

  const PALETTES = [
    ["#ffd27a", "#ffbf47", "#fff3c4"], // vàng kim
    ["#ff4d5a", "#ff8a92", "#ffd1d4"], // đỏ – hồng
    ["#ffffff", "#ffe9e0", "#ffd27a"], // trắng – vàng
    ["#ff6f91", "#ffc2d1", "#ffffff"], // hồng phấn
  ];

  // ------------------------------------------------------------
  //  Âm thanh: tiếng bay lên, tiếng nổ trầm, tiếng lách tách
  // ------------------------------------------------------------
  function createSound(volume) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    let ac, master, noise;

    function ensure() {
      if (ac) return true;
      try {
        // iPhone: cho phép phát tiếng kể cả khi máy đang để rung (Safari 16.4+)
        if (navigator.audioSession) navigator.audioSession.type = "playback";
      } catch {}
      try { ac = new AC(); } catch { return false; }
      const comp = ac.createDynamicsCompressor();
      comp.connect(ac.destination);
      master = ac.createGain();
      master.gain.value = volume;
      master.connect(comp);
      // 2 giây nhiễu trắng dùng chung cho mọi tiếng
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return true;
    }

    function noiseSrc(offset = 0) {
      const s = ac.createBufferSource();
      s.buffer = noise;
      return { s, offset: offset % 1.5 };
    }

    return {
      // Phải gọi trong lúc người dùng bấm
      unlock() {
        if (!ensure()) return;
        if (ac.state === "suspended") ac.resume();
        const b = ac.createBuffer(1, 1, ac.sampleRate); // phát 1 mẫu im lặng để "mở khoá" iOS
        const s = ac.createBufferSource();
        s.buffer = b; s.connect(ac.destination); s.start(0);
      },
      launch() {
        if (!ac) return;
        const t = ac.currentTime;
        const { s, offset } = noiseSrc(Math.random() * 1.5);
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass"; bp.Q.value = 4;
        bp.frequency.setValueAtTime(700, t);
        bp.frequency.exponentialRampToValueAtTime(2600, t + 0.6);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.07, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
        s.connect(bp).connect(g).connect(master);
        s.start(t, offset, 0.7);
      },
      burst(size = 1) {
        if (!ac) return;
        const t = ac.currentTime;
        // Tiếng nổ: nhiễu qua bộ lọc thấp, tắt dần
        const { s, offset } = noiseSrc(Math.random() * 1.5);
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(1400, t);
        lp.frequency.exponentialRampToValueAtTime(160, t + 0.9);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.75 * size, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
        s.connect(lp).connect(g).connect(master);
        s.start(t, offset, 1.4);
        // Nhịp trầm "bùm"
        const o = ac.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(95, t);
        o.frequency.exponentialRampToValueAtTime(38, t + 0.4);
        const og = ac.createGain();
        og.gain.setValueAtTime(0.0001, t);
        og.gain.exponentialRampToValueAtTime(0.55 * size, t + 0.01);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        o.connect(og).connect(master);
        o.start(t); o.stop(t + 0.5);
        // Lách tách sau tiếng nổ
        const hp = ac.createBiquadFilter();
        hp.type = "highpass"; hp.frequency.value = 2500;
        hp.connect(master);
        const n = 14 + ((Math.random() * 10) | 0);
        for (let i = 0; i < n; i++) {
          const at = t + 0.25 + Math.random() * 0.9;
          const c = ac.createBufferSource();
          c.buffer = noise;
          const cg = ac.createGain();
          cg.gain.setValueAtTime(0.04 + Math.random() * 0.1, at);
          cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
          c.connect(cg).connect(hp);
          c.start(at, Math.random() * 1.5, 0.04);
        }
      },
    };
  }

  // ------------------------------------------------------------
  //  Hình ảnh
  // ------------------------------------------------------------
  function create(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const sound = opts.sound === false ? null : createSound(Math.min(1, Math.max(0, opts.volume ?? 0.5)));
    let w = 0, h = 0, unit = 1, rockets = [], sparks = [], running = false, last = 0, timers = [];

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      unit = Math.min(1.25, Math.max(0.65, Math.min(w, h) / 700));
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Hình trái tim (đường cong tham số quen thuộc), chuẩn hoá về ~1
    function heart(t) {
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return [x / 17, -y / 17];
    }

    function fire({ x, y, palette, heartShape = false, size = 1 }) {
      const g = 0.3;
      const dist = h + 10 - y;
      rockets.push({
        x: x + (Math.random() - 0.5) * 30, y: h + 10,
        tx: x, vy: -Math.sqrt(2 * g * dist), g, palette, heartShape, size,
      });
      sound && sound.launch();
    }

    function explode(r) {
      const count = Math.round((r.heartShape ? 90 : 70) * (w < 600 ? 0.75 : 1));
      const speed = (r.heartShape ? 4.2 : 3.6) * unit * r.size;
      for (let i = 0; i < count; i++) {
        let vx, vy;
        if (r.heartShape) {
          const [hx, hy] = heart((i / count) * Math.PI * 2);
          vx = hx * speed; vy = hy * speed;
        } else {
          const a = Math.random() * Math.PI * 2;
          const v = speed * (0.35 + Math.random() * 0.65);
          vx = Math.cos(a) * v; vy = Math.sin(a) * v;
        }
        const life = 55 + Math.random() * 35;
        sparks.push({
          x: r.x, y: r.y, vx, vy, life, max: life,
          c: r.palette[(Math.random() * r.palette.length) | 0],
          s: (1.3 + Math.random() * 1.2) * unit,
        });
      }
      // vài tia sáng lấp lánh rơi chậm
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, v = Math.random() * 1.2 * unit;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 90, max: 90, c: "#fff6d8", s: 1 * unit, tw: true });
      }
      sound && sound.burst(r.size);
    }

    function frame(t) {
      if (!running) return;
      const dt = Math.min(3, (t - last) / 16.67);
      last = t;

      // Xoá mờ dần để để lại vệt sáng
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += (r.tx - r.x) * 0.04 * dt;
        r.y += r.vy * dt;
        r.vy += r.g * dt;
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff1c9";
        ctx.beginPath(); ctx.arc(r.x, r.y, 1.8 * unit, 0, Math.PI * 2); ctx.fill();
        if (r.vy >= -1) { explode(r); rockets.splice(i, 1); }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        const f = Math.pow(0.955, dt);
        p.vx *= f; p.vy *= f;
        p.vy += 0.04 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        let a = p.life / p.max;
        if (p.tw) a *= 0.4 + Math.random() * 0.6;
        ctx.globalAlpha = Math.min(1, a * 1.3);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (rockets.length || sparks.length || timers.length) requestAnimationFrame(frame);
      else stop();
    }

    function stop() {
      running = false;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      canvas.classList.remove("is-active");
      removeEventListener("resize", resize);
    }

    return {
      unlock() { sound && sound.unlock(); },
      show() {
        resize();
        addEventListener("resize", resize);
        canvas.classList.add("is-active");
        const small = w < 600;
        // Lịch bắn: [thời điểm ms, vị trí ngang, độ cao, bảng màu, trái tim?]
        const plan = [
          [0, 0.3, 0.32, 0],
          [380, 0.72, 0.26, 1],
          [800, 0.5, 0.3, 1, true],
          [1300, 0.2, 0.4, 2],
          [1650, 0.8, 0.38, 3],
          [2100, 0.42, 0.22, 0],
          [2500, 0.62, 0.34, 2],
        ].filter((_, i) => !small || i !== 4);
        timers = plan.map(([at, px, py, pal, hs]) => setTimeout(() => {
          timers.shift();
          fire({ x: w * px, y: h * py, palette: PALETTES[pal], heartShape: !!hs, size: hs ? 1.15 : 0.85 + Math.random() * 0.3 });
        }, at));
        if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      },
    };
  }

  window.Fireworks = { create };
})();
