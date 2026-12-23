/* The cast: UI parts with faces. Everyone in a room gets a different one, in the order they joined.
   Each entry is [idle movement, body, face x, face y, mouth, arm y]. Drawn on a 120 × 130 stage. */
const OUT = `stroke="#1b1d3a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const shape = (d, fill) => `<path d="${d}" fill="${fill}" ${OUT}/>`;
const box = (x, y, w, h, r, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${OUT}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${OUT}/>`;
const ink = (d, w = 3.5) => `<path d="${d}" fill="none" ${OUT.replace("3.5", w)}/>`;
const CAST = [
  ["hop", shape("M34 14V96L54 79L66 107L82 100L70 73L97 71Z", "#ff6fa3"), 54, 60, "grin", 72],
  [
    "sway",
    box(10, 40, 100, 56, 28, "#3cc48a") + `<g class="slide">${dot(80, 68, 22, "#fff")}</g>`,
    80,
    66,
    "smile",
    80,
  ],
  ["squash", box(12, 50, 96, 48, 14, "#1f4fbf") + box(12, 42, 96, 48, 14, "#5b8cff"), 60, 63, "open", 78],
  ["sway", shape("M24 26H96V80L78 98H24Z", "#ffb27a") + shape("M96 80H78V98Z", "#e8864a"), 58, 58, "cat", 76],
  [
    "float",
    shape("M60 20C90 20 106 36 106 58S90 94 62 94L38 106L42 91C24 86 14 74 14 58S30 20 60 20Z", "#a58bff"),
    60,
    56,
    "open",
    72,
  ],
  [
    "squash",
    shape("M14 36Q14 28 22 28H46L56 38H98Q106 38 106 46V90Q106 98 98 98H22Q14 98 14 90Z", "#19b3a6") +
      ink("M16 52H104"),
    60,
    70,
    "smile",
    78,
  ],
  [
    "look",
    ink("M78 78L98 100", 16) +
      `<path d="M78 78L98 100" stroke="#ffb52e" stroke-width="9" stroke-linecap="round"/>` +
      dot(54, 54, 37, "#f2574c") +
      dot(54, 54, 26, "#eaf6ff"),
    54,
    54,
    "oh",
    82,
  ],
  [
    "swing",
    dot(60, 99, 9, "#d9661f") +
      shape(
        "M60 18C84 18 90 38 91 60C92 76 104 80 104 92H16C16 80 28 76 29 60C30 38 36 18 60 18Z",
        "#ff8f3d",
      ) +
      dot(60, 16, 6, "#ff8f3d"),
    60,
    62,
    "grin",
    80,
  ],
  [
    "beat",
    shape(
      "M60 102C22 78 12 62 12 46C12 30 24 20 37 20C48 20 56 27 60 36C64 27 72 20 83 20C96 20 108 30 108 46C108 62 98 78 60 102Z",
      "#ff5277",
    ),
    60,
    54,
    "cat",
    74,
  ],
  [
    "float",
    shape(
      "M32 96C16 96 8 85 8 73C8 60 18 52 29 52C32 34 46 24 62 24C80 24 92 37 93 52C105 53 112 62 112 74C112 87 103 96 90 96Z",
      "#e3f1ff",
    ),
    60,
    66,
    "smile",
    82,
  ],
  ["sway", box(12, 32, 96, 66, 9, "#fff") + ink("M14 36L60 64L106 36"), 60, 75, "smile", 78],
  [
    "squash",
    ink("M38 54V38C38 10 82 10 82 38V54", 14) +
      `<path d="M38 54V38C38 10 82 10 82 38V54" fill="none" stroke="#efe0ff" stroke-width="7"/>` +
      box(20, 48, 80, 52, 12, "#c58bff"),
    60,
    70,
    "flat",
    80,
  ],
  [
    "hop",
    shape("M60 112C32 80 22 66 22 48C22 26 39 12 60 12S98 26 98 48C98 66 88 80 60 112Z", "#2fa8e8"),
    60,
    46,
    "one",
    74,
  ],
  [
    "swing",
    shape("M60 10L74 42L109 45L82 68L91 102L60 84L29 102L38 68L11 45L46 42Z", "#ff9a2e"),
    60,
    60,
    "grin",
    66,
  ],
  [
    "float",
    `<circle cx="60" cy="60" r="33" fill="none" stroke="#1b1d3a" stroke-width="25"/><circle cx="60" cy="60" r="33" fill="none" stroke="#e8e6ff" stroke-width="18"/><g class="turn"><circle cx="60" cy="60" r="33" fill="none" stroke="#7a5cff" stroke-width="18" stroke-dasharray="58 150"/></g>` +
      dot(60, 60, 25, "#fff"),
    60,
    59,
    "sleep",
    84,
  ],
  [
    "squash",
    shape("M26 42H94L87 100H33Z", "#8fd694") +
      ink("M46 88V93M60 88V93M74 88V93") +
      `<g class="lid">${box(18, 30, 84, 13, 6, "#5fb56a") + ink("M50 30V22H70V30")}</g>`,
    60,
    65,
    "oh",
    74,
  ],
  [
    "hop",
    box(22, 34, 76, 66, 14, "#3f7bff") +
      `<path d="M38 28L54 42L88 6" fill="none" stroke="#1b1d3a" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 28L54 42L88 6" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    60,
    70,
    "open",
    80,
  ],
  [
    "sway",
    box(10, 26, 100, 72, 10, "#fff") +
      shape("M10 46V36Q10 26 20 26H100Q110 26 110 36V46Z", "#ff7f9f") +
      [24, 36, 48].map((x) => `<circle cx="${x}" cy="36" r="3.6" fill="#1b1d3a"/>`).join(""),
    60,
    68,
    "cat",
    80,
  ],
];
const MOUTH = {
  smile: ink("M-7 9Q0 16 7 9", 3),
  grin: `<path d="M-9 8H9Q8 19 0 19T-9 8Z" fill="#7d1535" ${OUT.replace("3.5", 2.5)}/>`,
  open: `<path d="M-6 9H6Q6 19 0 19T-6 9Z" fill="#7d1535" ${OUT.replace("3.5", 2.5)}/><path d="M-3 16Q0 13 3 16Q0 19 -3 16Z" fill="#ff8fa8"/>`,
  cat: ink("M-8 9Q-4 14 0 9Q4 14 8 9", 3),
  oh: `<ellipse cy="12" rx="3.6" ry="4.6" fill="#7d1535" ${OUT.replace("3.5", 2)}/>`,
  flat: ink("M-6 11Q1 13 7 8", 3),
  one: ink("M-7 19Q0 25 7 19", 3),
  sleep: `<ellipse cy="11" rx="3" ry="3.6" fill="#7d1535"/>`,
};
function avatarSVG(n) {
  const [move, body, x, y, mouth, arm] = CAST[n % CAST.length];
  const eye = (ex) =>
    `<circle cx="${ex}" r="5.4" fill="#1b1d3a"/><circle cx="${ex + 1.8}" cy="-2" r="1.9" fill="#fff"/>`;
  const eyes =
    mouth === "one"
      ? `<circle r="16" fill="#fff" ${OUT}/><g class="gaze"><circle r="8" fill="#1b1d3a"/><circle cx="3" cy="-3" r="2.8" fill="#fff"/></g>`
      : mouth === "sleep"
        ? ink("M-15 0Q-10 5 -5 0M5 0Q10 5 15 0", 3)
        : eye(-10) + eye(10);
  const cheeks =
    mouth === "one"
      ? ""
      : `<g fill="#ff5c8a" opacity=".45"><ellipse cx="-17" cy="8" rx="4" ry="2.8"/><ellipse cx="17" cy="8" rx="4" ry="2.8"/></g>`;
  const beat = `style="animation-delay:-${((n * 0.73) % 4).toFixed(2)}s"`;
  const slides = n % CAST.length === 1;
  // The toggle's face lives on its knob, so it slides with it.
  const face = `<g class="${slides ? "slide" : ""}"><g transform="translate(${x} ${y})"><g class="blink" ${beat}>${eyes}</g>${cheeks}<g transform="translate(0 ${redNose(n) ? 5 : 0})">${MOUTH[mouth]}</g>${redNose(n)}</g>${slides ? hatFor(n) : ""}</g>`;
  return `<svg class="toon" viewBox="-6 -6 132 140" aria-hidden="true"><ellipse class="shade" cx="60" cy="125" rx="30" ry="4.5"/><g class="limb"><path d="M48 92V120h-6M72 92V120h6"/></g><g class="${move}" ${beat}><g class="limb"><path d="M52 ${arm - 4}Q12 ${arm - 2} 3 ${arm + 13}"/><path class="wave" ${beat} d="M68 ${arm - 2}Q110 ${arm + 2} 118 ${arm - 17}"/></g>${body}${face}${slides ? "" : hatFor(n)}</g></svg>`;
}
