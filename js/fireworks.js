/**
 * Màn pháo hoa chúc mừng khi mở thiệp (canvas + âm thanh tổng hợp bằng Web Audio).
 * Không dùng thư viện, không dùng file âm thanh: tiếng pháo được tạo trực tiếp
 * trong trình duyệt nên không vướng bản quyền.
 *
 *   const fx = Fireworks.create(canvas, { sound: true, volume: 0.4 });
 *   fx.unlock();   // gọi NGAY trong sự kiện bấm (iPhone mới cho phát tiếng)
 *   fx.show();     // bắn một màn pháo hoa ~6 giây rồi tự dừng
 */
(function () {
  "use strict";

  const PAL = {
    gold: ["#ffd27a", "#ffbf47", "#fff3c4"],
    red: ["#ff3b4e", "#ff7a86", "#ffd1d4"],
    white: ["#ffffff", "#fff4e6", "#ffe3a3"],
    pink: ["#ff5f8f", "#ffb3c8", "#ffffff"],
    violet: ["#c38bff", "#ffb3f0", "#ffffff"],
    teal: ["#6ff0e0", "#c7fff6", "#ffffff"],
  };
  const pick = (a) => a[(Math.random() * a.length) | 0];

  // ------------------------------------------------------------
  //  Âm thanh: tiếng rít bay lên, tiếng nổ trầm có vang, lách tách
  // ------------------------------------------------------------
  function createSound(volume) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    let ac, master, echo, noise;

    function ensure() {
      if (ac) return true;
      try {
        // iPhone: cho phép phát tiếng kể cả khi máy đang để rung (Safari 16.4+)
        if (navigator.audioSession) navigator.audioSession.type = "playback";
      } catch {}
      try { ac = new AC(); } catch { return false; }
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 6;
      comp.connect(ac.destination);
      master = ac.createGain();
      master.gain.value = volume;
      master.connect(comp);
      // Tiếng vang như pháo nổ giữa trời: trễ + phản hồi, lọc bớt tiếng cao
      echo = ac.createGain(); echo.gain.value = 0.18;
      const d = ac.createDelay(1); d.delayTime.value = 0.21;
      const fb = ac.createGain(); fb.gain.value = 0.2;
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
      echo.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master);
      // 2 giây nhiễu trắng dùng chung
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      return true;
    }
    const src = () => { const s = ac.createBufferSource(); s.buffer = noise; return s; };
    const env = (g, t, peak, attack, decay) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    };

    return {
      unlock() {
        if (!ensure()) return;
        if (ac.state === "suspended") ac.resume();
        const s = ac.createBufferSource(); // 1 mẫu im lặng để "mở khoá" iOS
        s.buffer = ac.createBuffer(1, 1, ac.sampleRate);
        s.connect(ac.destination); s.start(0);
      },
      launch(whistle) {
        if (!ac) return;
        const t = ac.currentTime;
        const s = src();
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass"; bp.Q.value = 3;
        bp.frequency.setValueAtTime(600, t);
        bp.frequency.exponentialRampToValueAtTime(3000, t + 0.8);
        const g = ac.createGain(); env(g, t, 0.035, 0.12, 0.7);
        s.connect(bp).connect(g).connect(master);
        s.start(t, Math.random() * 1, 0.95);
        if (whistle) { // pháo rít
          const o = ac.createOscillator();
          o.type = "triangle";
          o.frequency.setValueAtTime(700 + Math.random() * 200, t);
          o.frequency.exponentialRampToValueAtTime(2200 + Math.random() * 600, t + 0.9);
          const og = ac.createGain(); env(og, t, 0.05, 0.15, 0.8);
          o.connect(og).connect(master);
          o.start(t); o.stop(t + 1);
        }
      },
      // Lách tách khẽ khi trái tim tan ra
      sparkle() {
        if (!ac) return;
        const t = ac.currentTime;
        const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 3000;
        hp.connect(master);
        for (let i = 0; i < 18; i++) {
          const at = t + Math.random() * 1.4;
          const c = src();
          const cg = ac.createGain(); env(cg, at, 0.015 + Math.random() * 0.035, 0.002, 0.025);
          c.connect(cg).connect(hp);
          c.start(at, Math.random() * 1.9, 0.05);
        }
      },
      burst(size = 1, crackle = 1) {
        if (!ac) return;
        const t = ac.currentTime;
        // Tiếng nổ lớn: nhiễu qua lọc thấp, có vang
        const s = src();
        const lp = ac.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(1300, t);
        lp.frequency.exponentialRampToValueAtTime(140, t + 1.2);
        const g = ac.createGain(); env(g, t, 0.45 * size, 0.015, 1.1);
        s.connect(lp).connect(g);
        g.connect(master); g.connect(echo);
        s.start(t, Math.random() * 0.4, 1.7);
        // Tiếng "bùm" trầm dội vào ngực
        const o = ac.createOscillator(); o.type = "sine";
        o.frequency.setValueAtTime(110, t);
        o.frequency.exponentialRampToValueAtTime(32, t + 0.6);
        const og = ac.createGain(); env(og, t, 0.28 * size, 0.012, 0.4);
        o.connect(og); og.connect(master); og.connect(echo);
        o.start(t); o.stop(t + 0.7);
        // Lách tách
        if (crackle <= 0) return;
        const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2200;
        hp.connect(master);
        const n = Math.round((8 + Math.random() * 6) * crackle);
        const span = 0.8 + crackle * 0.6;
        for (let i = 0; i < n; i++) {
          const at = t + 0.3 + Math.random() * span;
          const c = src();
          const cg = ac.createGain(); env(cg, at, 0.02 + Math.random() * 0.05, 0.002, 0.025);
          c.connect(cg).connect(hp);
          c.start(at, Math.random() * 1.9, 0.05);
        }
      },
    };
  }

  // ------------------------------------------------------------
  //  Hình ảnh
  // ------------------------------------------------------------
  function create(canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const sound = opts.sound === false ? null : createSound(Math.min(1, Math.max(0, opts.volume ?? 0.4)));
    let w = 0, h = 0, R = 200, small = false, maxSparks = 2000;
    let rockets = [], sparks = [], glows = [], running = false, last = 0, pending = 0;

    function resize() {
      const dpr = Math.min(small ? 1.5 : 2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      small = w < 700;
      // Bán kính chùm nổ: lấp gần kín màn hình
      R = Math.min(w, h) * (small ? 0.5 : 0.36);
      maxSparks = small ? 1300 : 2400;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Trái tim (đường cong tham số), chuẩn hoá về ~1
    const heart = (t) => [
      (16 * Math.sin(t) ** 3) / 17,
      -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17,
    ];

    const HEART_GROW = 55, HEART_HOLD = 30; // số khung (~60 khung/giây)
    const easeOut = (x) => 1 - Math.pow(1 - x, 3);
    const FRICTION = 0.955; // vận tốc giảm mỗi khung → quãng đi ≈ v / (1 - 0.955)
    const speedFor = (radius) => radius * (1 - FRICTION);

    function addSpark(p) {
      if (sparks.length >= maxSparks) return;
      sparks.push(p);
    }

    function fire(sh) {
      const g = 0.28;
      const ty = h * sh.y;
      rockets.push({
        x: w * sh.x + (Math.random() - 0.5) * w * 0.08, y: h + 10,
        tx: w * sh.x, vy: -Math.sqrt(2 * g * (h + 10 - ty)), g, sh,
      });
      sound && sound.launch(false);
    }

    function explode(r) {
      const sh = r.sh;
      const size = sh.size || 1;
      const pal = sh.pal;
      const radius = R * size;
      const v0 = speedFor(radius);
      const k = small ? 0.65 : 1; // điện thoại: ít hạt hơn cho mượt
      const base = { x: r.x, y: r.y };
      const make = (vx, vy, o = {}) => {
        const life = (o.life || 70) + Math.random() * 25;
        addSpark({
          ...base, px: r.x, py: r.y, vx, vy, life, max: life,
          c: o.c || pick(pal), s: o.s || 1.6 + Math.random() * 1.1,
          f: o.f || FRICTION, gr: o.gr ?? 0.035, strobe: o.strobe, trail: o.trail ?? 1,
        });
      };

      switch (sh.type) {
        case "ring": { // vòng tròn nghiêng
          const n = Math.round(90 * k), tilt = 0.35 + Math.random() * 0.6, rot = Math.random() * Math.PI;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            let x = Math.cos(a), y = Math.sin(a) * tilt;
            const cx = x * Math.cos(rot) - y * Math.sin(rot), cy = x * Math.sin(rot) + y * Math.cos(rot);
            make(cx * v0, cy * v0);
          }
          for (let i = 0; i < 30 * k; i++) { const a = Math.random() * Math.PI * 2, v = v0 * 0.3 * Math.random(); make(Math.cos(a) * v, Math.sin(a) * v, { c: "#fff4e6", life: 50 }); }
          break;
        }
        case "willow": { // liễu vàng rủ xuống, cháy lâu
          const n = Math.round(130 * k);
          for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2, v = v0 * (0.55 + Math.random() * 0.45);
            make(Math.cos(a) * v, Math.sin(a) * v, { life: 140, f: 0.945, gr: 0.05, s: 1.4, trail: 2.2, c: pick(PAL.gold) });
          }
          break;
        }
        case "heart": { // trái tim nở từ nhỏ tới to, giữ một nhịp rồi tan ra
          const layers = [[1, Math.round(170 * k), pal], [0.62, Math.round(80 * k), PAL.white]];
          for (const [scale, n, colors] of layers) {
            for (let i = 0; i < n; i++) {
              const [hx, hy] = heart((i / n) * Math.PI * 2);
              addSpark({
                x: r.x, y: r.y, px: r.x, py: r.y, vx: 0, vy: 0, life: 80, max: 80,
                c: pick(colors), s: scale === 1 ? 2.2 : 1.6, f: 0.955, gr: 0.03, trail: 1,
                form: {
                  cx: r.x, cy: r.y, hx: hx * scale, hy: hy * scale, R: radius, t: 0,
                  release: HEART_GROW + HEART_HOLD + Math.random() * 28,
                },
              });
            }
          }
          setTimeout(() => sound && sound.sparkle(), ((HEART_GROW + HEART_HOLD) * 16.67) | 0);
          break;
        }
        case "double": { // hai lớp cầu khác màu
          const n = Math.round(110 * k), inner = sh.pal2 || PAL.white;
          for (let i = 0; i < n; i++) sphere(v0, (vx, vy) => make(vx, vy));
          for (let i = 0; i < n * 0.6; i++) sphere(v0 * 0.55, (vx, vy) => make(vx, vy, { c: pick(inner) }));
          break;
        }
        case "strobe": { // hạt nhấp nháy lấp lánh
          const n = Math.round(140 * k);
          for (let i = 0; i < n; i++) sphere(v0, (vx, vy) => make(vx, vy, { strobe: true, life: 110, gr: 0.03, c: pick(PAL.white) }));
          break;
        }
        default: { // peony / chrysanthemum: quả cầu lớn
          const n = Math.round(150 * k);
          for (let i = 0; i < n; i++) sphere(v0, (vx, vy) => make(vx, vy, { trail: sh.type === "chrys" ? 2 : 1, life: sh.type === "chrys" ? 85 : 72 }));
        }
      }
      glows.push({ x: r.x, y: r.y, r: radius * 1.3, life: 1, c: pal[0] });
      sound && sound.burst(Math.min(1.1, size), sh.type === "strobe" || sh.type === "willow" ? 1.3 : 0.8);
    }

    // Điểm ngẫu nhiên trên mặt cầu, chiếu xuống 2D → chùm tròn đầy như thật
    function sphere(v, cb) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const j = v * (0.92 + Math.random() * 0.12);
      cb(Math.cos(a) * s * j, Math.sin(a) * s * j);
    }

    function frame(t) {
      if (!running) return;
      const dt = Math.min(2.5, (t - last) / 16.67);
      last = t;

      // Xoá mờ dần để để lại vệt sáng
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // Ánh sáng loé lên quanh chỗ nổ
      for (let i = glows.length - 1; i >= 0; i--) {
        const gl = glows[i];
        gl.life -= 0.06 * dt;
        if (gl.life <= 0) { glows.splice(i, 1); continue; }
        const grd = ctx.createRadialGradient(gl.x, gl.y, 0, gl.x, gl.y, gl.r);
        grd.addColorStop(0, gl.c);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.22 * gl.life;
        ctx.fillStyle = grd;
        ctx.fillRect(gl.x - gl.r, gl.y - gl.r, gl.r * 2, gl.r * 2);
      }

      // Pháo đang bay lên, kéo theo đuôi lửa
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += (r.tx - r.x) * 0.035 * dt;
        r.y += r.vy * dt;
        r.vy += r.g * dt;
        addSpark({ x: r.x, y: r.y, px: r.x, py: r.y, vx: (Math.random() - 0.5) * 0.6, vy: 1 + Math.random(), life: 22, max: 22, c: "#ffcf7a", s: 1.2, f: 0.92, gr: 0.02, trail: 0 });
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff6dc";
        ctx.beginPath(); ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2); ctx.fill();
        if (r.vy >= -0.8) { explode(r); rockets.splice(i, 1); }
      }

      // Hạt pháo: vẽ thành vệt ngắn theo hướng bay
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        if (p.form) { // hạt đang xếp thành hình trái tim
          const fm = p.form;
          fm.t += dt;
          const sc = fm.t < HEART_GROW
            ? 0.06 + 0.94 * easeOut(fm.t / HEART_GROW)
            : 1 + Math.sin((fm.t - HEART_GROW) * 0.18) * 0.015; // nhịp đập rất nhẹ
          p.px = p.x; p.py = p.y;
          p.x = fm.cx + fm.hx * fm.R * sc;
          p.y = fm.cy + fm.hy * fm.R * sc + Math.max(0, fm.t - HEART_GROW) * 0.12;
          if (fm.t >= fm.release) { // tan ra: hạt toả nhẹ ra ngoài rồi rơi, mờ dần
            const sp = 0.6 + Math.random() * 1.6;
            p.vx = fm.hx * sp + (Math.random() - 0.5) * 0.8;
            p.vy = fm.hy * sp + (Math.random() - 0.5) * 0.8;
            p.life = p.max = 60 + Math.random() * 50;
            p.strobe = Math.random() < 0.35;
            p.form = null;
          }
          ctx.globalAlpha = 1;
          ctx.strokeStyle = p.c;
          ctx.lineWidth = p.s;
          ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
          continue;
        }
        const f = Math.pow(p.f, dt);
        p.vx *= f; p.vy *= f;
        p.vy += p.gr * dt;
        p.px = p.x; p.py = p.y;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
        let a = p.life / p.max;
        if (p.strobe && a < 0.75 && Math.random() < 0.45) continue; // nhấp nháy
        a = Math.min(1, a * 1.4);
        ctx.globalAlpha = a;
        if (p.trail) {
          ctx.strokeStyle = p.c;
          ctx.lineWidth = p.s;
          ctx.beginPath();
          ctx.moveTo(p.px - p.vx * p.trail, p.py - p.vy * p.trail);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.c;
          ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
        }
      }
      ctx.globalAlpha = 1;

      if (rockets.length || sparks.length || glows.length || pending) requestAnimationFrame(frame);
      else stop();
    }

    function stop() {
      running = false;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      canvas.classList.remove("is-active");
      removeEventListener("resize", resize);
    }

    // Kịch bản màn pháo hoa (~6 giây): [ms, ngang, độ cao, kiểu, màu, cỡ]
    function plan() {
      const P = PAL;
      const seq = [
        [0, 0.28, 0.3, "peony", P.gold, 1],
        [250, 0.72, 0.26, "peony", P.red, 1],
        [650, 0.5, 0.22, "ring", P.white, 1.05],
        [1000, 0.2, 0.36, "chrys", P.pink, 0.95],
        [1250, 0.82, 0.34, "chrys", P.violet, 0.95],
        [1700, 0.5, 0.3, "peony", P.red, 1.1],
        [2300, 0.3, 0.24, "willow", P.gold, 1.1],
        [2500, 0.7, 0.22, "willow", P.gold, 1.1],
        [3000, 0.5, 0.35, "double", P.red, 1, P.gold],
        [3350, 0.15, 0.28, "strobe", P.white, 0.9],
        [3550, 0.85, 0.3, "ring", P.teal, 0.95],
        [3900, 0.38, 0.2, "peony", P.pink, 1],
        [4100, 0.62, 0.24, "double", P.violet, 1, P.white],
        // Màn kết: bắn dồn dập
        [4500, 0.18, 0.3, "peony", P.gold, 0.9],
        [4600, 0.82, 0.3, "peony", P.red, 0.9],
        [4720, 0.35, 0.22, "chrys", P.white, 0.95],
        [4820, 0.65, 0.22, "chrys", P.pink, 0.95],
        [4950, 0.5, 0.33, "ring", P.gold, 1.1],
        [5080, 0.25, 0.18, "strobe", P.white, 0.9],
        [5180, 0.75, 0.18, "strobe", P.white, 0.9],
        [5400, 0.3, 0.3, "willow", P.gold, 1.2],
        [5500, 0.7, 0.3, "willow", P.gold, 1.2],
        // Kết thúc bằng một trái tim duy nhất ở giữa
        [6200, 0.5, 0.38, "heart", P.red, 1.05],
      ];
      return seq.map(([at, x, y, type, pal, size, pal2]) => ({ at, x, y, type, pal, size, pal2 }));
    }

    return {
      unlock() { sound && sound.unlock(); },
      show() {
        resize();
        addEventListener("resize", resize);
        canvas.classList.add("is-active");
        const shots = plan();
        pending = shots.length;
        shots.forEach((sh) => setTimeout(() => { pending--; fire(sh); }, sh.at));
        if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      },
    };
  }

  window.Fireworks = { create };
})();
