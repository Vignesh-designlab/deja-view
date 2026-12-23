/* Christmas dressing: hats for the characters, snow, lights and a snowy footer.
   XMAS is set in the head of index.html and is true from 1 December to 6 January. */
const BROWN = "#b8743c";
const HATS = {
  santa: `<path d="M-17 -4C-15 -22 -4 -33 11 -31C23 -29 29 -19 28 -8C22 -15 15 -15 17 -4Z" fill="#e5263c" ${OUT}/>
    <circle cx="28" cy="-6" r="6.5" fill="#fff" ${OUT}/><rect x="-21" y="-8" width="42" height="11" rx="5.5" fill="#fff" ${OUT}/>`,
  elf: `<path d="M-17 -4C-13 -20 -6 -32 6 -42C7 -28 14 -16 17 -4Z" fill="#1fa463" ${OUT}/>
    <circle cx="6" cy="-42" r="5" fill="#ffd23f" ${OUT}/><path d="M-20 -8H20L16 4L8 -2L0 5L-8 -2L-16 4Z" fill="#e5263c" ${OUT}/>`,
  antlers: [-1, 1]
    .map((s) => {
      const d = `M${s * 9} 4Q${s * 12} -14 ${s * 25} -27M${s * 13} -11Q${s * 25} -9 ${s * 31} -15M${s * 18} -19Q${s * 15} -26 ${s * 13} -32`;
      return (
        ink(d, 9) + `<path d="${d}" fill="none" stroke="${BROWN}" stroke-width="4.5" stroke-linecap="round"/>`
      );
    })
    .join(""),
};
/* What each of the 18 characters wears, in cast order: [hat, x, y, tilt, size]. */
const WEARS = [
  ["santa", 39, 28, -16, 0.8],
  ["santa", 80, 50, 8, 0.85],
  ["antlers", 60, 42, 0, 1],
  ["santa", 50, 28, -8, 1],
  ["elf", 60, 23, 6, 0.95],
  ["santa", 33, 31, -10, 0.8],
  ["antlers", 54, 19, 0, 0.95],
  ["santa", 60, 18, 4, 0.9],
  ["santa", 37, 24, -16, 0.9],
  ["santa", 62, 27, 6, 1],
  ["antlers", 60, 33, 0, 1],
  ["elf", 60, 17, -6, 0.8],
  ["santa", 60, 17, 0, 1],
  ["elf", 60, 24, 0, 0.75],
  ["santa", 60, 19, -6, 1],
  ["antlers", 60, 29, 0, 0.9],
  ["elf", 29, 37, -18, 0.75],
  ["santa", 80, 28, 8, 1],
];
function hatFor(n) {
  if (!XMAS) return "";
  const [kind, x, y, tilt, size] = WEARS[n % WEARS.length];
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${size})">${HATS[kind]}</g>`;
}
const redNose = (n) =>
  XMAS && WEARS[n % WEARS.length][0] === "antlers"
    ? `<circle cy="4.5" r="4.6" fill="#ff2d46" stroke="#1b1d3a" stroke-width="2"/>`
    : "";

if (XMAS) {
  const add = (cls, html) => {
    const d = document.createElement("div");
    d.className = cls;
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = html;
    document.body.append(d);
    return d;
  };
  /* Lights: one swag of wire with five bulbs, repeated across the top. */
  const bulbs = ["#ff4d5e", "#ffd23f", "#45d18a", "#5bb8ff", "#ff8fc0"];
  const swag = `<svg viewBox="0 0 240 44" width="240" height="44"><path d="M0 4Q120 40 240 4" fill="none" stroke="#0b1f1a" stroke-width="2.5"/>${bulbs
    .map((c, i) => {
      const x = 24 + i * 48,
        t = x / 240,
        y = 4 + 72 * t * (1 - t);
      return `<g transform="translate(${x} ${y})"><rect x="-3" y="-2" width="6" height="6" fill="#0b1f1a"/><path class="bulb" style="animation-delay:-${i * 0.55}s" d="M0 3C6 3 7 10 5 14Q0 21 -5 14C-7 10 -6 3 0 3Z" fill="${c}"/></g>`;
    })
    .join("")}</svg>`;
  add("lights", swag.repeat(14));
  /* The footer scene: hills of snow, pines, presents and a snowman. */
  const pine = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0H6V-16H-6Z" fill="#7a4a26"/><path d="M0 -112L30 -70H18L42 -38H24L52 -8H-52L-24 -38H-42L-18 -70H-30Z" fill="#2a9d6a"/><path d="M0 -112L30 -70Q22 -76 15 -69Q8 -78 0 -70Q-8 -78 -15 -69Q-22 -76 -30 -70Z" fill="#fff"/><g class="bulb"><circle cx="-12" cy="-48" r="4" fill="#ffd23f"/><circle cx="20" cy="-22" r="4" fill="#ff4d5e"/></g><g class="bulb" style="animation-delay:-1.2s"><circle cx="12" cy="-46" r="4" fill="#ff8fc0"/><circle cx="-22" cy="-20" r="4" fill="#5bb8ff"/></g></g>`;
  const gift = (x, y, w, h, a, b) =>
    `<g transform="translate(${x} ${y})"><rect y="${-h}" width="${w}" height="${h}" rx="3" fill="${a}"/><path d="M${w / 2} 0V${-h}M0 ${-h / 2}H${w}" stroke="${b}" stroke-width="6"/><path d="M${w / 2} ${-h}q-16 -16 -16 -4t16 4q16 -16 16 -4t-16 4" fill="none" stroke="${b}" stroke-width="4"/></g>`;
  const snowman = `<g transform="translate(1010 132)"><path d="M-22 -48L-46 -64M22 -48L46 -68" stroke="#7a4a26" stroke-width="4" stroke-linecap="round"/><circle cy="-22" r="28" fill="#f4f8ff"/><circle cy="-64" r="20" fill="#f4f8ff"/><path d="M-18 -50Q0 -40 18 -50L17 -43Q0 -33 -17 -43Z" fill="#e5263c"/><path d="M8 -42L16 -22L7 -20L2 -39Z" fill="#c81d32"/><circle cx="-7" cy="-68" r="2.6" fill="#1b1d3a"/><circle cx="7" cy="-68" r="2.6" fill="#1b1d3a"/><path d="M0 -64L15 -60L0 -58Z" fill="#ff8f3d"/><g transform="translate(-2 -80) rotate(-8) scale(.85)">${HATS.santa}</g></g>`;
  add(
    "scene",
    `<svg viewBox="0 0 1200 170" preserveAspectRatio="xMinYMax slice"><path d="M0 110Q200 50 460 104T900 92T1200 84V170H0Z" fill="#cfe2f5"/>${pine(120, 112, 0.8)}${pine(205, 124, 1.05)}${pine(1105, 118, 0.95)}${snowman}<path d="M0 134Q260 92 560 138T1200 118V170H0Z" fill="#fff"/>${gift(268, 134, 40, 34, "#e5263c", "#ffd23f")}${gift(314, 137, 30, 24, "#5bb8ff", "#fff")}</svg>`,
  );

  /* Snow falls behind everything, so it never crosses the design canvas or the pieces. */
  const cv = document.createElement("canvas"),
    cx = cv.getContext("2d"),
    still = matchMedia("(prefers-reduced-motion:reduce)");
  cv.className = "snow";
  cv.setAttribute("aria-hidden", "true");
  document.body.append(cv);
  let w, h, flakes, last;
  const size = () => {
    const k = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    cv.width = w * k;
    cv.height = h * k;
    cx.setTransform(k, 0, 0, k, 0, 0);
    flakes = Array.from({ length: Math.min(140, Math.round((w * h) / 9000)) }, () => {
      const d = Math.random();
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + d * 3,
        v: 18 + d * 42,
        p: Math.random() * 7,
      };
    });
  };
  const draw = (t) => {
    const dt = Math.min(0.05, (t - (last ?? t)) / 1000);
    last = t;
    cx.clearRect(0, 0, w, h);
    cx.fillStyle = "#ffffffa0";
    cx.beginPath();
    for (const f of flakes) {
      f.y += f.v * dt;
      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      const x = f.x + Math.sin(t / 1400 + f.p) * 14;
      cx.moveTo(x + f.r, f.y);
      cx.arc(x, f.y, f.r, 0, 7);
    }
    cx.fill();
    if (!still.matches) requestAnimationFrame(draw);
  };
  size();
  addEventListener("resize", () => {
    size();
    if (still.matches) draw(0);
  });
  still.addEventListener("change", () => !still.matches && requestAnimationFrame(draw));
  requestAnimationFrame(draw);
}
