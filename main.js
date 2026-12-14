(() => {
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;

  const scenes = { intro: $("intro"), galaxy: $("galaxyScene"), letter: $("letterScene") };
  function show(name) {
    Object.entries(scenes).forEach(([k, el]) => el.classList.toggle("active", k === name));
  }

  /* =====================================================
     GALAXY
  ===================================================== */
  const canvas = $("galaxy");
  const ctx = canvas.getContext("2d");
  let W, H, DPR;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function gauss() {
    return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // realistic star colours
  const WARM = ["#ffe9c4", "#ffd9a0", "#ffc98a", "#fff4e0", "#ffb27a"];
  const COOL = ["#aac4ff", "#c7d8ff", "#e6eeff", "#ffffff", "#9db7ff"];
  const MID  = ["#ffffff", "#fff4ea", "#ffe0b5", "#cfdcff", "#ffd2a1"];
  const ACC  = ["#ff8fb8", "#b79bff", "#7fe0ff", "#ff9d6e"];

  // soft glow sprites
  function glowSprite(r, g, b) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, `rgba(${r},${g},${b},1)`);
    grd.addColorStop(0.35, `rgba(${r},${g},${b},0.35)`);
    grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grd;
    x.fillRect(0, 0, 128, 128);
    return c;
  }
  const G_WHITE  = glowSprite(255, 255, 255);
  const G_CORE   = glowSprite(255, 214, 160);
  const G_PINK   = glowSprite(255, 110, 170);
  const G_BLUE   = glowSprite(90, 130, 255);
  const G_VIOLET = glowSprite(170, 110, 255);

  // spiral galaxy stars
  const COUNT = W < 700 ? 2400 : 3800;
  const ARMS = 4;
  const TWIST = 4.2;
  const stars = [];
  for (let i = 0; i < COUNT; i++) {
    const bulge = Math.random() < 0.22;
    let r, a, y;
    if (bulge) {
      r = Math.pow(Math.random(), 2.2) * 0.3;
      a = Math.random() * TAU;
      y = gauss() * 0.09 * (1 - r * 2);
    } else {
      r = 0.08 + Math.pow(Math.random(), 1.35) * 0.92;
      const arm = Math.floor(Math.random() * ARMS);
      a = (arm * TAU) / ARMS + r * TWIST + gauss() * 0.34;
      y = gauss() * 0.035 * (1.1 - r);
    }
    let color;
    const roll = Math.random();
    if (roll < 0.035) color = pick(ACC);
    else if (r < 0.3) color = pick(WARM);
    else if (r < 0.6) color = pick(MID);
    else color = Math.random() < 0.6 ? pick(COOL) : pick(MID);

    stars.push({
      x: r * Math.cos(a),
      y,
      z: r * Math.sin(a),
      size: 0.6 + Math.pow(Math.random(), 3) * 1.9,
      a: 0.4 + Math.random() * 0.6,
      c: color,
      halo: Math.random() < 0.04,
      tw: Math.random() * TAU,
      ts: 0.6 + Math.random() * 1.8,
    });
  }

  // nebula clouds along the arms
  const clouds = [];
  for (let i = 0; i < 34; i++) {
    const r = 0.2 + Math.random() * 0.75;
    const arm = Math.floor(Math.random() * ARMS);
    const a = (arm * TAU) / ARMS + r * TWIST + gauss() * 0.15;
    clouds.push({
      x: r * Math.cos(a),
      y: gauss() * 0.02,
      z: r * Math.sin(a),
      s: 0.18 + Math.random() * 0.22,
      a: 0.05 + Math.random() * 0.07,
      g: pick([G_PINK, G_BLUE, G_VIOLET, G_BLUE]),
    });
  }

  // far background stars
  const bg = [];
  for (let i = 0; i < 520; i++) {
    bg.push({
      x: Math.random(),
      y: Math.random(),
      d: Math.random(),
      s: 0.4 + Math.random() * 1.2,
      c: pick(COOL.concat(MID)),
      tw: Math.random() * TAU,
      ts: 0.5 + Math.random() * 1.5,
    });
  }

  // words placed on the galaxy (fixed spots, they only move when he moves the galaxy)
  const WORDS = [
    { t: ["mi amor"], r: 0.55, big: true, glow: "#ff7fb0" },
    { t: ["you're actually a gem"], r: 0.86, glow: "#8fb4ff" },
    { t: ["thoughtful"], r: 0.5, glow: "#b79bff" },
    { t: ["loyal"], r: 0.82, glow: "#ffb27a" },
    { t: ["kind"], r: 0.52, glow: "#7fe0ff" },
    { t: ["very consistent man"], r: 0.88, glow: "#ff9fc8" },
    { t: ["handsome"], r: 0.58, glow: "#ffd28a" },
    { t: ["cutie"], r: 0.84, glow: "#ff7fb0" },
    { t: ["my dear Visali"], r: 0.6, big: true, glow: "#ff7fb0" },
    { t: ["you deserves everything"], r: 0.9, glow: "#9fc0ff" },
    { t: ["I truly appreciate", "for your existence in my life"], r: 0.62, glow: "#c9a8ff" },
    { t: ["Moi aapni ke morom kore"], r: 0.8, big: true, glow: "#ff7fb0" },
  ];
  WORDS.forEach((w, i) => {
    w.a = (i / WORDS.length) * TAU + (i % 2) * 0.12;
    w.y = (Math.random() - 0.5) * 0.1;
  });

  // ---- fixed slant (change these two numbers to slant it more or less) ----
  const TILT = 1.0;    // how much the galaxy lies back (0 = facing you, 1.57 = edge on)
  const ROLL = -0.28;  // sideways slant of the whole galaxy
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const cr = Math.cos(ROLL), sr = Math.sin(ROLL);

  // ---- pointer control: left / right only ----
  let tx = 0, sx = 0;
  function setPointer(x) { tx = (x / W - 0.5) * 2; }
  window.addEventListener("mousemove", (e) => setPointer(e.clientX));
  window.addEventListener("touchstart", (e) => setPointer(e.touches[0].clientX), { passive: true });
  window.addEventListener("touchmove", (e) => setPointer(e.touches[0].clientX), { passive: true });

  const CAM = 2.6;
  let running = false, startT = 0;

  // projection helper (rotate around the galaxy's axis, tilt, roll, then perspective)
  const P = { x: 0, y: 0, z: 0, k: 1 };
  function project(x, y, z, ca, sa, cx, cy, F) {
    const x1 = x * ca + z * sa;
    const z1 = -x * sa + z * ca;
    const y2 = y * ct - z1 * st;
    const z2 = y * st + z1 * ct;
    const rx = x1 * cr - y2 * sr;
    const ry = x1 * sr + y2 * cr;
    const s = F / (CAM + z2);
    P.x = cx + rx * s;
    P.y = cy + ry * s;
    P.z = z2;
    P.k = CAM / (CAM + z2);
    return s;
  }

  function frame(t) {
    if (!running) return;
    if (!startT) startT = t;
    const el = t - startT;
    const time = t / 1000;
    const fade = clamp(el / 3500, 0, 1);

    sx += (tx - sx) * 0.07; // smooth follow
    const ang = sx * Math.PI; // full turn from left edge to right edge
    const ca = Math.cos(ang), sa = Math.sin(ang);

    const cx = W / 2, cy = H * 0.47;
    const base = Math.min(W * 0.48, H * 0.55);
    const F = base * CAM;

    // background
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#02030a";
    ctx.fillRect(0, 0, W, H);

    // far stars (slight parallax)
    for (const b of bg) {
      const px = b.x * W - sx * b.d * 18;
      const py = b.y * H;
      ctx.globalAlpha = fade * (0.25 + 0.5 * b.d) * (0.6 + 0.4 * Math.sin(time * b.ts + b.tw));
      ctx.fillStyle = b.c;
      ctx.fillRect(px, py, b.s, b.s);
    }

    ctx.globalCompositeOperation = "lighter";

    // nebula clouds
    for (const c of clouds) {
      const s = project(c.x, c.y, c.z, ca, sa, cx, cy, F);
      const size = c.s * s * 2;
      ctx.globalAlpha = c.a * fade;
      ctx.drawImage(c.g, P.x - size / 2, P.y - size / 2, size, size);
    }

    // core glow
    {
      project(0, 0, 0, ca, sa, cx, cy, F);
      const s = F / CAM;
      const big = s * 0.9;
      ctx.globalAlpha = 0.55 * fade;
      ctx.drawImage(G_CORE, P.x - big / 2, P.y - big / 2, big, big);
      const sm = s * 0.35;
      ctx.globalAlpha = 0.7 * fade;
      ctx.drawImage(G_WHITE, P.x - sm / 2, P.y - sm / 2, sm, sm);
    }

    // stars
    for (const s_ of stars) {
      project(s_.x, s_.y, s_.z, ca, sa, cx, cy, F);
      const px = P.x, py = P.y, k = P.k;
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;

      const tw = 0.65 + 0.35 * Math.sin(time * s_.ts + s_.tw);
      const sz = s_.size * (0.7 + k * 0.5);
      ctx.globalAlpha = s_.a * tw * fade * (0.6 + 0.4 * k);
      ctx.fillStyle = s_.c;
      if (sz > 1.4) {
        ctx.beginPath();
        ctx.arc(px, py, sz / 2, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      if (s_.halo) {
        const h = sz * 9;
        ctx.globalAlpha = 0.22 * tw * fade;
        ctx.drawImage(G_WHITE, px - h / 2, py - h / 2, h, h);
      }
    }

    // ---- words ----
    ctx.globalCompositeOperation = "source-over";
    const items = [];
    WORDS.forEach((w, i) => {
      const wx = w.r * Math.cos(w.a);
      const wz = w.r * Math.sin(w.a);
      project(wx, w.y, wz, ca, sa, cx, cy, F);
      // depth: 1 = right in front, 0 = far at the back
      const depth = clamp(-P.z / (w.r * ct + 0.0001), -1, 1);
      const near = (depth + 1) / 2;
      items.push({ w, i, px: P.x, py: P.y, z: P.z, near });
    });
    items.sort((a, b) => b.z - a.z); // back first, front last

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const it of items) {
      const { w, i, px, py, near } = it;
      const appear = clamp((el - 2500 - i * 350) / 1800, 0, 1);
      if (appear <= 0) continue;

      const e = near * near * (3 - 2 * near); // smooth ease

      // text: big + clear in front, tiny + faded in back
      const scale = 0.18 + 0.82 * e;
      const fs = Math.max(2, base * 0.1 * scale * (w.big ? 1.25 : 1));
      const textAlpha = clamp((e - 0.18) / 0.35, 0, 1) * (0.25 + 0.75 * e) * appear;

      if (textAlpha > 0.01) {
        ctx.font = `italic 500 ${fs}px "Cormorant Garamond", Georgia, serif`;
        ctx.globalAlpha = textAlpha;
        ctx.shadowColor = w.glow;
        ctx.shadowBlur = 14 * e;
        ctx.fillStyle = w.big ? "#ffe3ef" : "#ffffff";
        w.t.forEach((line, li) => {
          const off = (li - (w.t.length - 1) / 2) * fs * 1.15;
          ctx.fillText(line, px, py + off);
        });
        ctx.shadowBlur = 0;
      }

      // at the back it becomes just a small glowing circle
      const dotAlpha = (1 - clamp((e - 0.05) / 0.3, 0, 1)) * 0.85 * appear;
      if (dotAlpha > 0.01) {
        ctx.globalAlpha = dotAlpha;
        ctx.fillStyle = w.glow;
        ctx.shadowColor = w.glow;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }

  function startGalaxy() {
    running = true;
    startT = 0;
    requestAnimationFrame(frame);
    // button appears after he has had time to play with the galaxy
    setTimeout(() => $("letterBtn").classList.add("show"), 22000);
  }

  /* =====================================================
     LETTER
  ===================================================== */
  const LETTER = `we may have never met personally, you may be far away, but you taught me a lot of lessons.

you shaped me Visali. I still haven't deleted our conversation on Facebook messenger. It keeps repeating my mind. I don't know if it's guilt or my conscience. I am young. naive. and, growing...

I wish you all the best. you were truly a gem Visali. and I did lost it. I hope you don't look at me and felt if you were just a convenience of mine. I never look at you that way Lee. I just keep found myself getting back, pulled back. Who am I without mistakes? I am taking full accountable from everything.

I don't have expectations from this, this is just a genuine appreciation, I ask claude for help lol they coded everything here. Anyways, you have a very special place in my life...

this sentences cannot get out of my mind.
"I knew someday u comeback." you were tipsy.
"if u ever read this, remember that u lost a fucking loyal gem." I feel it through my bones.


I hope the world will be kind to you my dear.
that's it hehe byeee mwuah`;

  function buildLetter() {
    const box = $("letter");
    const spans = [];
    const lines = LETTER.split("\n");
    let prevEmpty = false;

    lines.forEach((line, idx) => {
      if (line.trim() === "") {
        if (!prevEmpty) {
          const g = document.createElement("span");
          g.className = "gap";
          box.appendChild(g);
        }
        prevEmpty = true;
        return;
      }
      prevEmpty = false;
      const parts = line.match(/[^.!?…]+(?:[.!?…]+["”']*)?\s*/g) || [line];
      parts.forEach((p) => {
        const sp = document.createElement("span");
        sp.className = "s";
        sp.textContent = p;
        box.appendChild(sp);
        spans.push(sp);
      });
      const next = lines[idx + 1];
      if (next !== undefined && next.trim() !== "") box.appendChild(document.createElement("br"));
    });
    return spans;
  }

  function playLetter() {
    const spans = buildLetter();
    const scroller = scenes.letter;
    let i = 0;

    function next() {
      if (i >= spans.length) return;
      const sp = spans[i++];
      sp.classList.add("on");

      const rect = sp.getBoundingClientRect();
      if (rect.bottom > window.innerHeight * 0.72) {
        scroller.scrollBy({ top: rect.bottom - window.innerHeight * 0.55, behavior: "smooth" });
      }
      const delay = 900 + sp.textContent.length * 42;
      setTimeout(next, delay);
    }
    setTimeout(next, 1800);
  }

  /* =====================================================
     FLOW
  ===================================================== */
  $("readBtn").addEventListener("click", () => {
    show("galaxy");
    setTimeout(startGalaxy, 300);
  });

  $("letterBtn").addEventListener("click", () => {
    show("letter");
    setTimeout(() => { running = false; }, 2000);
    playLetter();
  });
})();