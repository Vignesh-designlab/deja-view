/* Déjà View. One script, four parts: drawing, the round itself, results, and rooms.
   A round is always worked out from a start time and a clock, so everyone in a room sees the same
   thing at the same moment, and a reload drops you back into the round where it is now. */
const $ = (s) => document.querySelector(s),
  el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
const save = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem("dv." + k)) ?? d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("dv." + k, JSON.stringify(v));
    } catch (e) {}
  },
};
const tab = {
  get(k) {
    try {
      return JSON.parse(sessionStorage.getItem("dv." + k));
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      sessionStorage.setItem("dv." + k, JSON.stringify(v));
    } catch (e) {}
  },
};
const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const COUNT = 3,
  cfg = { look: save.get("look", 5), build: save.get("build", 30), rounds: save.get("rounds", 5) };
const show = (id) => {
  const was = $("#" + id).hidden;
  for (const s of ["home", "lobby", "game", "result", "final", "podium"]) $("#" + s).hidden = s !== id;
  if (was) scrollTo(0, 0);
};
const people = (n) => (n === 1 ? "1 person" : n + " people");

/* ---------- drawing a screen on an artboard ---------- */
const place = (e, it, x, y) => {
  e.style.left = (x / W) * 100 + "%";
  e.style.top = (y / H) * 100 + "%";
  e.style.width = (it.w / W) * 100 + "%";
  e.style.height = (it.h / H) * 100 + "%";
};
const byArea = (a) => a.slice().sort((p, q) => q.w * q.h - p.w * p.h); // small pieces always sit on top
function paint(box, sc, pos, mode) {
  box.textContent = "";
  for (const it of byArea(sc.items)) {
    const v = mode === "original" ? [it.x, it.y] : pos[it.id];
    if (!v) continue;
    const d = el("div", "pc");
    d.innerHTML = pieceSVG(it, sc.accent);
    place(d, it, v[0], v[1]);
    if (mode === "overlay") d.style.opacity = 0.55;
    box.appendChild(d);
  }
  if (mode !== "overlay") return;
  const r = scoreScreen(sc.items, pos);
  let s = "",
    t = "";
  sc.items.forEach((it, i) => {
    const q = r.pieces[i],
      v = pos[it.id];
    if (q.d === 0) {
      s += `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="6" fill="none" stroke="#0b8a5b" stroke-width="3"/>`;
      return;
    }
    s += `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="6" fill="none" stroke="#e0116a" stroke-width="2.5" stroke-dasharray="7 5"/>`;
    const cx = it.x + it.w / 2,
      cy = it.y + it.h / 2,
      lab = v ? Math.round(q.d) + "px" : it.label + " missing",
      lw = lab.length * 9.6 + 16;
    let lx = cx,
      ly = cy;
    if (v) {
      const x = v[0] + it.w / 2,
        y = v[1] + it.h / 2;
      s += `<path d="M${x} ${y}L${cx} ${cy}" stroke="#e0116a" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="#e0116a"/>`;
      lx = (x + cx) / 2;
      ly = (y + cy) / 2;
    }
    lx = Math.max(lw / 2 + 4, Math.min(W - lw / 2 - 4, lx));
    t += `<rect x="${lx - lw / 2}" y="${ly - 13}" width="${lw}" height="26" rx="4" fill="#e0116a"/><text x="${lx}" y="${ly + 6}" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">${lab}</text>`;
  });
  box.insertAdjacentHTML("beforeend", `<svg class="marks" viewBox="0 0 ${W} ${H}">${s}${t}</svg>`);
}

/* ---------- a round ---------- */
let G = null,
  cur = null,
  tick = null; // G is a solo game; in a room it is null and ROOM is used
const markSeen = (key) => {
  const s = save.get("seen", {});
  s[key] = Math.max(0, ...Object.values(s)) + 1;
  save.set("seen", s);
};
function start(list, practice) {
  G = { list, practice, i: 0, out: [] };
  soloRound();
}
function soloRound() {
  round({
    key: G.list[G.i],
    step: G.practice ? "Practice" : `Screen ${G.i + 1} of ${G.list.length}`,
    look: cfg.look,
    build: cfg.build,
    now: () => Date.now(),
    startAt: Date.now(),
    onDone: soloDone,
  });
}
function round(o) {
  stopRound();
  const sc = SCREENS[o.key];
  cur = { ...o, sc, pos: o.pos || {}, phase: "" };
  if (o.key !== "signin.a" && !o.pos) markSeen(o.key);
  $("#gName").textContent = sc.name;
  $("#gStep").textContent = o.step;
  $("#quit").textContent = !G ? "Leave room" : ROOM ? "Back to lobby" : "Quit";
  $("#board").textContent = "";
  $("#tray").textContent = "";
  $("#tray").appendChild(
    el(
      "p",
      "",
      `${sc.items.length} components. Remember where each one sits, what it lines up with and the gaps between them.`,
    ),
  ).id = "hint";
  showCancel();
  show("game");
  tick = setInterval(step, 60);
  step();
}
function stopRound() {
  clearInterval(tick);
  if (cur) {
    endDrag();
    cur.phase = "over";
  }
}
function step() {
  const s = (cur.now() - cur.startAt) / 1000,
    c = $("#clock"),
    a = COUNT,
    b = a + cur.look,
    z = b + cur.build,
    fill = (v) => ($("#barFill").style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`);
  const phase = s < a ? "count" : s < b ? "look" : s < z ? "build" : "end";
  if (phase !== cur.phase) {
    cur.phase = phase;
    if (phase === "count") {
      $("#board").textContent = "";
      $("#board").appendChild(el("div", "num")).id = "count";
    }
    if (phase === "look") paint($("#board"), cur.sc, {}, "original");
    if (phase === "build") openBuild();
    if (phase === "end") return finish();
  }
  if (phase === "count") {
    $("#count").textContent = a - s > 1 ? "Ready" : "Look";
    c.textContent = cur.look;
    c.className = "num";
    return fill(1);
  }
  const left = phase === "look" ? b - s : z - s;
  c.textContent = Math.ceil(left);
  c.className = "num" + (phase === "build" && left <= 5 ? " low" : "");
  fill(left / (phase === "look" ? cur.look : cur.build));
}
function openBuild() {
  $("#board").textContent = "";
  const tray = $("#tray");
  tray.textContent = "";
  for (const it of shuffle(cur.sc.items)) {
    const b = el("button", "tile");
    b.type = "button";
    b.dataset.id = it.id;
    const th = el("span", "thumb");
    th.innerHTML = pieceSVG(it, cur.sc.accent);
    b.append(th, el("span", "", it.label));
    b.addEventListener("pointerdown", (e) => grab(e, it, b));
    b.addEventListener("click", (e) => {
      if (e.detail === 0 && !cur.pos[it.id]) {
        drop(it, Math.round((W - it.w) / 16) * 8, Math.round((H - it.h) / 16) * 8);
        pieceEl(it.id).focus();
        keep();
      }
    });
    tray.appendChild(b);
  }
  const d = el("button", "btn", "I'm done");
  d.id = "done";
  d.type = "button";
  d.onclick = finish;
  tray.appendChild(d);
  for (const it of cur.sc.items) if (cur.pos[it.id]) drop(it, ...cur.pos[it.id]);
}
function finish() {
  if (cur.phase === "over") return;
  const used = Math.min(cur.build, Math.max(0, (cur.now() - cur.startAt) / 1000 - COUNT - cur.look));
  stopRound();
  cur.onDone(cur.pos, Math.round(used * 10) / 10);
}
/* Remember the pieces placed so far, so a reload in a room does not lose them. */
function keep() {
  if (cur && cur.id && cur.phase === "build") tab.set("live", { id: cur.id, pos: cur.pos });
}

/* ---------- drag, snap to 8px, smart guides ---------- */
let D = null;
const pieceEl = (id) => $(`#board .pc[data-id="${id}"]`),
  tile = (id) => $(`#tray .tile[data-id="${id}"]`);
const snap = (v, m) => Math.max(0, Math.min(m, Math.round(v / GRID) * GRID));
function drop(it, x, y) {
  cur.pos[it.id] = [x, y];
  let e = pieceEl(it.id);
  if (!e) {
    e = el("button", "pc live");
    e.type = "button";
    e.dataset.id = it.id;
    e.setAttribute("aria-label", it.label + ". Arrow keys move it, Delete removes it.");
    e.innerHTML = pieceSVG(it, cur.sc.accent);
    e.style.zIndex = 1 + byArea(cur.sc.items).findIndex((q) => q.id === it.id);
    e.addEventListener("pointerdown", (v) => grab(v, it, e));
    e.addEventListener("keydown", (v) => {
      const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[v.key],
        p = cur.pos[it.id];
      if (m) {
        v.preventDefault();
        const k = v.shiftKey ? 40 : 8;
        drop(it, snap(p[0] + m[0] * k, W - it.w), snap(p[1] + m[1] * k, H - it.h));
        guides(it);
      } else if (v.key === "Delete" || v.key === "Backspace") {
        v.preventDefault();
        lift(it);
        tile(it.id).focus();
      }
      keep();
    });
    e.addEventListener("blur", () => guides(null));
    $("#board").appendChild(e);
  }
  place(e, it, x, y);
  tile(it.id).classList.add("used");
}
function lift(it) {
  delete cur.pos[it.id];
  const e = pieceEl(it.id);
  if (e) e.remove();
  tile(it.id).classList.remove("used");
  guides(null);
}
function grab(e, it, src) {
  if (cur.phase !== "build" || e.button > 0 || D) return;
  const onBoard = src.classList.contains("pc");
  if (!onBoard && cur.pos[it.id]) return;
  e.preventDefault();
  const b = $("#board").getBoundingClientRect(),
    k = b.width / W;
  const p = onBoard ? cur.pos[it.id] : null;
  D = {
    it,
    id: e.pointerId,
    b,
    k,
    gx: p ? (e.clientX - b.left) / k - p[0] : it.w / 2,
    gy: p ? (e.clientY - b.top) / k - p[1] : it.h / 2,
  };
  const g = $("#ghost");
  g.innerHTML = pieceSVG(it, cur.sc.accent);
  g.hidden = true;
  g.style.width = it.w * k + "px";
  g.style.height = it.h * k + "px";
  move(e);
}
function move(e) {
  if (!D || e.pointerId !== D.id) return;
  const { it, k } = D,
    b = (D.b = $("#board").getBoundingClientRect()),
    g = $("#ghost");
  const inside = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom;
  if (inside) {
    g.hidden = true;
    drop(it, snap((e.clientX - b.left) / k - D.gx, W - it.w), snap((e.clientY - b.top) / k - D.gy, H - it.h));
    pieceEl(it.id).classList.add("drag");
    guides(it);
  } else {
    if (cur.pos[it.id]) lift(it);
    g.hidden = false;
    g.style.left = e.clientX - D.gx * k + "px";
    g.style.top = e.clientY - D.gy * k + "px";
  }
}
function endDrag() {
  keep();
  if (!D) return;
  $("#ghost").hidden = true;
  const e = pieceEl(D.it.id);
  if (e) e.classList.remove("drag");
  D = null;
  guides(null);
}
addEventListener("pointermove", move);
addEventListener("pointerup", (e) => {
  if (D && e.pointerId === D.id) {
    move(e);
    endDrag();
  }
});
addEventListener("pointercancel", () => endDrag());
function guides(it) {
  const old = $("#board .marks");
  if (old) old.remove();
  if (!it) return;
  const [x, y] = cur.pos[it.id];
  let s = "";
  for (const o of cur.sc.items) {
    const q = cur.pos[o.id];
    if (!q || o === it) continue;
    const y0 = Math.min(y, q[1]),
      y1 = Math.max(y + it.h, q[1] + o.h),
      x0 = Math.min(x, q[0]),
      x1 = Math.max(x + it.w, q[0] + o.w);
    for (const [a, b] of [
      [x, q[0]],
      [x + it.w, q[0] + o.w],
    ])
      if (a === b) s += `M${a} ${y0}V${y1}`;
    for (const [a, b] of [
      [y, q[1]],
      [y + it.h, q[1] + o.h],
    ])
      if (a === b) s += `M${x0} ${a}H${x1}`;
  }
  if (s)
    $("#board").insertAdjacentHTML(
      "beforeend",
      `<svg class="marks" style="z-index:20" viewBox="0 0 ${W} ${H}"><path d="${s}" stroke="#e0116a" stroke-width="1.5" fill="none"/></svg>`,
    );
}

/* ---------- results ---------- */
const METS = {
  placement: ["Placement", "How close each piece is to its original spot"],
  layout: ["Layout", "Pieces are still beside, above and below the right neighbours"],
  alignment: ["Alignment", "Edges that lined up still line up"],
  spacing: ["Spacing", "Gaps between neighbours match"],
};
const verdict = (s) =>
  s >= 970
    ? "Pixel perfect"
    : s >= 850
      ? "That would pass design QA"
      : s >= 650
        ? "Close, with a few redlines"
        : s >= 400
          ? "The bones are there"
          : s > 0
            ? "A bold redesign"
            : "Nothing made it onto the canvas";
let shown = null,
  mode = "overlay"; // the rebuild on the big board: {key,pos,title}
function view(m) {
  mode = m;
  paint($("#rBoard"), SCREENS[shown.key], shown.pos, m);
  for (const b of $("#rMode").children) b.setAttribute("aria-pressed", b.dataset.v === m);
  $("#rKey").textContent = {
    overlay: "Green: exact. Pink dashes: where a piece belonged, and how far off it landed.",
    yours: "The rebuild on its own.",
    original: "The screen you saw.",
  }[m];
}
for (const [v, t] of [
  ["overlay", "Compare"],
  ["yours", "Rebuild"],
  ["original", "Original"],
]) {
  const b = el("button", "", t);
  b.type = "button";
  b.dataset.v = v;
  b.onclick = () => view(v);
  $("#rMode").appendChild(b);
}
function result(key, pos, r, title) {
  shown = { key, pos };
  $("#rTitle").textContent = title;
  $("#rScore").textContent = r.total;
  $("#rOf").textContent = `out of 1000. ${r.right} of ${r.n} pieces in the right spot.`;
  const m = $("#mets");
  m.textContent = "";
  for (const k in METS) {
    const d = el("div", "met"),
      h = el("div");
    h.append(el("span", "", METS[k][0]), el("span", "", `${r.parts[k]} / ${WEIGHTS[k]}`));
    const i = el("i"),
      b = el("b");
    b.style.width = (r.parts[k] / WEIGHTS[k]) * 100 + "%";
    i.appendChild(b);
    d.append(h, i, el("small", "", METS[k][1]));
    m.appendChild(d);
  }
  $("#rMode").hidden = $("#rBoard").hidden = false;
  view(mode);
}
function soloDone(pos) {
  const key = cur.key,
    r = scoreScreen(cur.sc.items, pos);
  G.out.push({ key, pos, r });
  mode = "overlay";
  result(key, pos, r, verdict(r.total));
  $("#roomRes").hidden = $("#claim").hidden = true;
  $("#rWait").textContent = "";
  $("#next").hidden = $("#next").disabled = false;
  $("#next").textContent = G.practice
    ? ROOM
      ? "Back to the lobby"
      : "Back to start"
    : G.i + 1 < G.list.length
      ? "Next screen"
      : "See final score";
  showCancel();
  show("result");
  $("#next").focus({ preventScroll: true });
}
$("#next").onclick = () => {
  if (!G) return hostNext();
  if (G.practice) {
    G = null;
    return ROOM ? sync() : show("home");
  }
  if (++G.i < G.list.length) soloRound();
  else final();
};
function thumb(key, pos, name, val, tag = "div") {
  const d = el(tag),
    b = el("div", "board"),
    p = el("div", "cap");
  paint(b, SCREENS[key], pos, "yours");
  p.append(el("span", "", name), el("span", "", val));
  d.append(b, p);
  return d;
}
function final() {
  const bestKey = G.out.length === 5 ? "best" : "best" + G.out.length; // a best for each game length
  const t = G.out.reduce((s, o) => s + o.r.total, 0),
    best = save.get(bestKey, 0),
    avg = t / G.out.length;
  if (t > best) save.set(bestKey, t);
  $("#fTitle").textContent = verdict(avg);
  $("#fScore").textContent = t;
  $("#fOf").textContent =
    `out of ${G.out.length * 1000}. ` + (t > best ? "Your best so far." : `Your best is ${best}.`);
  $("#fList").replaceChildren(...G.out.map((o) => thumb(o.key, o.pos, SCREENS[o.key].name, o.r.total)));
  show("final");
}

/* ---------- rooms ----------
   rooms/CODE/host            uid of whoever runs the game
             /state           {status, g: game number, i: screen, list, look, build, startAt}
             /players/UID     {name, online, joinedAt}
             /subs/gN/rN/UID  {done, t: seconds used, pos}   scores are worked out from pos by every
                              browser, so nobody can send in a made-up number */
const LETTERS = "BCDFGHJKLMNPQRSTVWXZ";
let store = null,
  CODE = "",
  ROOM = null,
  unsub = [],
  joined = null,
  roundId = "",
  pick = null,
  poll = null,
  scores = new Map(),
  said = "";
const base = (p) => `rooms/${CODE}/${p}`,
  isHost = () => !!ROOM && ROOM.host === store.uid,
  plist = () => Object.entries(ROOM.players).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
const nameOf = (id) => ROOM.players[id]?.name || "Someone";
const fail = (t) => {
  $("#homeErr").textContent = t;
};
async function connect() {
  if (store) return;
  store = FIREBASE_CONFIG ? await firebaseStore(FIREBASE_CONFIG) : localStore();
  store.link((up) => {
    $("#net").hidden = up || !ROOM;
    if (up && ROOM && joined) present();
  });
}
const say = (p) =>
  p.catch((e) => {
    console.warn(e);
    $("#net").textContent = "That didn't save. Check your connection and try again.";
    $("#net").hidden = false;
    setTimeout(() => {
      $("#net").hidden = true;
      $("#net").textContent = "Connection lost. Trying to reconnect.";
    }, 4000);
  });
/* Say who I am, and have the server mark me offline if I vanish. */
async function present() {
  await store.set(base("players/" + store.uid), joined);
  await store.bye(base(`players/${store.uid}/online`), false);
}
function myName() {
  const n = $("#name").value.trim().replace(/\s+/g, " ").slice(0, 16);
  if (!n) {
    fail("Add a name first, so people know who they're playing.");
    $("#name").focus();
    return "";
  }
  save.set("name", n);
  return n;
}
let busy = false;
async function enter(code) {
  const name = myName();
  if (!name || busy) return;
  busy = true;
  fail("");
  try {
    await connect();
    if (code) {
      if (!(await store.get(`rooms/${code}/host`))) {
        fail(`There's no room called ${code}. Check the code with whoever shared it.`);
        return;
      }
      CODE = code;
    } else {
      for (let n = 0; ; n++) {
        CODE = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join("");
        if (!(await store.get(`rooms/${CODE}/host`))) break;
        if (n > 8) throw Error("no free code");
      }
      await store.set(base("host"), store.uid);
      await store.set(base("state"), { status: "lobby", g: 0, i: 0, look: cfg.look, build: cfg.build });
    }
    const before = await store.get(base("players/" + store.uid));
    joined = { name, online: true, joinedAt: before?.joinedAt || store.now() };
    await present();
    try {
      history.replaceState(null, "", "#" + CODE);
    } catch (e) {}
    tab.set("room", CODE);
    G = null;
    roundId = "";
    scores.clear();
    unsub = [
      store.on(
        "rooms/" + CODE,
        (v) => {
          if (!v || !v.state) return;
          ROOM = clean(v);
          sync();
        },
        () => leave(),
      ),
    ];
    if (!FIREBASE_CONFIG) unsub.push(addBots(store, "rooms/" + CODE));
    poll = setInterval(() => {
      if (ROOM && !G && !$("#result").hidden) roomResult();
    }, 500);
  } catch (e) {
    console.error(e);
    CODE = "";
    fail("Couldn't reach the game server. Check your connection and try again.");
  } finally {
    busy = false;
  }
}
/* Everything in a room was written by some browser, so check its shape before drawing it. */
function clean(v) {
  const players = {};
  for (const [id, p] of Object.entries(v.players || {}))
    if (p && p.name)
      players[id] = {
        name: String(p.name).slice(0, 16),
        online: p.online === true,
        joinedAt: +p.joinedAt || 0,
      };
  const s = v.state,
    list = Object.values(s.list || {}).filter((k) => Object.hasOwn(SCREENS, k)),
    ok = list.length && s.i < list.length;
  return {
    host: v.host,
    players,
    subs: v.subs || {},
    state: {
      status: ok ? s.status : "lobby",
      g: +s.g || 0,
      i: +s.i || 0,
      look: +s.look || 5,
      build: +s.build || 30,
      startAt: +s.startAt || 0,
      list,
    },
  };
}
function subsOf(i) {
  const { g, list } = ROOM.state,
    raw = ROOM.subs["g" + g]?.["r" + i] || {},
    out = {};
  for (const [id, s] of Object.entries(raw)) {
    if (!s || !ROOM.players[id]) continue;
    const k = `${g}/${i}/${id}`;
    if (!scores.has(k)) {
      const pos = {};
      for (const it of SCREENS[list[i]].items) {
        const p = s.pos?.[it.id];
        if (p && Number.isFinite(+p[0]) && Number.isFinite(+p[1])) pos[it.id] = [+p[0], +p[1]];
      }
      scores.set(k, { pos, t: +s.t || 0, r: scoreScreen(SCREENS[list[i]].items, pos) });
    }
    out[id] = scores.get(k);
  }
  return out;
}
/* Standings after screen i. Equal totals go to whoever used less time. */
function standings(i) {
  const rows = plist().map(([id, p]) => ({ id, name: p.name, total: 0, time: 0, last: null, played: 0 }));
  for (let n = 0; n <= i; n++) {
    const s = subsOf(n);
    for (const r of rows) {
      const x = s[r.id];
      r.last = x ? x.r.total : null;
      if (x) {
        r.total += x.r.total;
        r.time += x.t;
        r.played++;
      } else r.time += ROOM.state.build;
    }
  }
  return rows
    .filter((r) => r.played || ROOM.players[r.id].online)
    .sort((a, b) => b.total - a.total || a.time - b.time);
}
const endsAt = () => {
  const s = ROOM.state;
  return s.startAt + (COUNT + s.look + s.build) * 1000;
};
/* People we still expect a rebuild from: here since before the screen went up, and not finished. */
function waiting() {
  const s = ROOM.state,
    done = subsOf(s.i);
  if (store.now() > endsAt() + 2500) return [];
  return plist()
    .filter(([id, p]) => p.online && !done[id] && p.joinedAt < s.startAt + COUNT * 1000)
    .map(([id]) => id);
}

/* Called on every change in the room. Shows whichever screen the room is on. */
function sync() {
  const s = ROOM.state,
    playing = s.status === "play";
  if (G && !playing) return; // practising on my own while the lobby fills up
  if (!playing) {
    if (cur && cur.id) stopRound();
    roundId = "";
    if (s.status === "final") return podium();
    return lobby();
  }
  showCancel();
  const id = `${CODE}/${s.g}/${s.i}`;
  if (id !== roundId) {
    roundId = id;
    G = null;
    pick = null;
    said = "";
    stopRound();
    const live = tab.get("live"),
      back = live && live.id === id,
      early = joined.joinedAt < s.startAt + COUNT * 1000;
    if (!subsOf(s.i)[store.uid] && (back || early) && store.now() < endsAt()) {
      tab.set("live", { id, pos: back ? live.pos : {} });
      return round({
        id,
        key: s.list[s.i],
        step: `Screen ${s.i + 1} of ${s.list.length}`,
        look: s.look,
        build: s.build,
        now: store.now,
        startAt: s.startAt,
        pos: back ? live.pos : null,
        onDone: roomDone,
      });
    }
    mode = "overlay";
  }
  if (cur && cur.id === id && cur.phase !== "over") return;
  roomResult();
}
function roomDone(pos, t) {
  const s = ROOM.state;
  mode = "overlay";
  pick = store.uid;
  scores.set(`${s.g}/${s.i}/${store.uid}`, { pos, t, r: scoreScreen(SCREENS[s.list[s.i]].items, pos) });
  say(store.set(base(`subs/g${s.g}/r${s.i}/${store.uid}`), { done: true, t, pos }));
}

function lobby() {
  const host = isHost(),
    on = plist().filter(([, p]) => p.online),
    hostOn = ROOM.players[ROOM.host]?.online;
  $("#roomCode").textContent = CODE;
  $("#linkText").textContent = FIREBASE_CONFIG
    ? ""
    : "This is a try-out in your browser only, so the link won't work for anyone else.";
  $("#count2").textContent = people(on.length) + " here";
  drawPeople(on);
  $("#startRoom").hidden = !host;
  $("#lobbyOpt").hidden = !host;
  $("#lobbyMsg").textContent = host
    ? "Start when everyone's here. Latecomers can still join."
    : hostOn
      ? `${nameOf(ROOM.host)} will start the game.`
      : "";
  lobbyClaim(!host && !hostOn);
  press();
  show("lobby");
}
/* Only touches what changed, so nobody's character restarts when someone else joins. */
function drawPeople(on) {
  const box = $("#people"),
    all = plist().map(([id]) => id),
    ids = on.map(([id]) => id);
  for (const l of [...box.children]) if (!ids.includes(l.dataset.id)) l.remove();
  on.forEach(([id, p], i) => {
    let l = [...box.children].find((x) => x.dataset.id === id);
    const n = String(all.indexOf(id));
    if (!l) {
      l = el("li", "new");
      l.dataset.id = id;
      l.append(el("div"), el("span"), el("small"));
    }
    if (l.dataset.n !== n) {
      l.dataset.n = n;
      l.firstChild.innerHTML = avatarSVG(+n);
    }
    l.children[1].textContent = p.name;
    l.children[2].textContent = [id === ROOM.host && "Host", id === store.uid && "You"]
      .filter(Boolean)
      .join(", ");
    if (box.children[i] !== l) box.insertBefore(l, box.children[i] || null);
  });
  box.style.setProperty("--toon", (on.length <= 4 ? 230 : on.length <= 9 ? 150 : 118) + "px");
}
function lobbyClaim(on) {
  let b = $("#lobbyClaim");
  if (!on) {
    if (b) b.remove();
    return;
  }
  if (b) return;
  b = el("button", "btn", "Take over as host");
  b.id = "lobbyClaim";
  b.onclick = claim;
  $("#lobbyMsg").textContent = "The host has left. Anyone can take over.";
  $("#warm").before(b);
}
const claim = () => say(store.set(base("host"), store.uid));
function hostStart() {
  if (!isHost()) return;
  const s = ROOM.state,
    list = deal(cfg.rounds, save.get("seen", {}));
  say(
    store.set(base("state"), {
      status: "play",
      g: s.g + 1,
      i: 0,
      list,
      look: cfg.look,
      build: cfg.build,
      startAt: store.now() + 400,
    }),
  );
}
/* Cancel takes everyone back to the lobby, so it asks once more on the button itself. */
let sure = null;
const cancels = document.querySelectorAll("[data-cancel]");
function showCancel() {
  for (const b of cancels) b.hidden = !!G || !isHost();
}
function calm() {
  clearTimeout(sure);
  sure = null;
  for (const b of cancels) b.textContent = "Cancel game";
}
for (const b of cancels)
  b.onclick = () => {
    if (G || !isHost()) return;
    if (!sure) {
      b.textContent = "Cancel for everyone?";
      sure = setTimeout(calm, 4000);
      return;
    }
    calm();
    say(store.set(base("state"), { ...ROOM.state, status: "lobby" }));
  };
function hostNext() {
  if (!isHost() || waiting().length) return;
  const s = ROOM.state,
    more = s.i + 1 < s.list.length;
  say(
    store.set(
      base("state"),
      more ? { ...s, i: s.i + 1, startAt: store.now() + 400 } : { ...s, status: "final" },
    ),
  );
}

function table(box, rows, upto, prev) {
  const h = el("tr");
  for (const t of ["", "Name", prev ? "This screen" : "Best screen", "Total"]) h.appendChild(el("th", "", t));
  box.replaceChildren(
    h,
    ...rows.map((r, n) => {
      const tr = el("tr", r.id === store.uid ? "me" : ""),
        was = prev ? prev.findIndex((p) => p.id === r.id) : -1,
        d = was - n;
      const nm = el("td", "", r.name);
      if (prev && upto > 0 && was >= 0 && d > 0) nm.appendChild(el("span", "up", `  up ${d}`));
      let mid = r.last;
      if (!prev) {
        mid = 0;
        for (let i = 0; i <= upto; i++) mid = Math.max(mid, subsOf(i)[r.id]?.r.total || 0);
      }
      tr.append(el("td", "", n + 1), nm, el("td", "", mid == null ? "–" : mid), el("td", "", r.total));
      return tr;
    }),
  );
}
/* After a screen: my own score at once, then the leaderboard and gallery when everyone is in. */
function roomResult() {
  const s = ROOM.state;
  if (s.status !== "play") return;
  const subs = subsOf(s.i),
    wait = waiting(),
    over = !wait.length,
    mine = subs[store.uid],
    host = isHost();
  const ids = Object.keys(subs).sort((a, b) => subs[b].r.total - subs[a].r.total || subs[a].t - subs[b].t);
  if (!over) pick = mine ? store.uid : null;
  else if (!pick || !subs[pick]) pick = mine ? store.uid : ids[0] || null;
  const sig = JSON.stringify([roundId, pick, over, wait, ids, host, ROOM.host, ROOM.players]);
  if (sig === said) return show("result");
  said = sig;
  const key = s.list[s.i];
  if (pick) {
    const x = subs[pick];
    result(key, x.pos, x.r, pick === store.uid ? verdict(x.r.total) : `${nameOf(pick)}'s rebuild`);
  } else {
    $("#rTitle").textContent = over ? "Nobody finished this one" : "You've joined mid-screen";
    $("#rBoard").hidden = $("#rMode").hidden = true;
    $("#mets").textContent = $("#rScore").textContent = $("#rKey").textContent = "";
    $("#rOf").textContent = over ? "" : "You're in from the next one.";
  }
  const last = s.i + 1 >= s.list.length,
    hostOn = ROOM.players[ROOM.host]?.online,
    b = $("#next");
  b.hidden = !host;
  b.disabled = !over;
  b.textContent = over
    ? last
      ? "Show final standings"
      : "Next screen"
    : `Waiting for ${people(wait.length)}`;
  $("#claim").hidden = host || hostOn;
  $("#rWait").textContent = !over
    ? `Still building: ${wait.map(nameOf).join(", ")}.`
    : host
      ? ""
      : hostOn
        ? `${nameOf(ROOM.host)} will ${last ? "show the final standings" : "start the next screen"}.`
        : "The host has left.";
  $("#roomRes").hidden = !over;
  if (over) {
    table($("#rTable"), standings(s.i), s.i, s.i ? standings(s.i - 1) : []);
    $("#gallery").replaceChildren(
      ...ids.map((id) => {
        const t = thumb(
          key,
          subs[id].pos,
          nameOf(id) + (id === store.uid ? " (you)" : ""),
          subs[id].r.total,
          "button",
        );
        t.type = "button";
        t.dataset.id = id;
        t.setAttribute("aria-pressed", id === pick);
        t.onclick = () => {
          pick = id;
          roomResult();
          $("#rTitle").scrollIntoView({
            block: "start",
            behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth",
          });
        };
        return t;
      }),
    );
  }
  show("result");
}
function podium() {
  const s = ROOM.state,
    last = s.list.length - 1,
    rows = standings(last),
    top = rows[0],
    host = isHost(),
    hostOn = ROOM.players[ROOM.host]?.online;
  $("#pTitle").textContent =
    !top || !top.total ? "No winner today" : top.id === store.uid ? "You win" : top.name + " wins";
  const me = rows.findIndex((r) => r.id === store.uid);
  $("#pSub").textContent = top
    ? `${top.total} out of ${s.list.length * 1000}.` +
      (me > 0
        ? ` You came ${me + 1}${["st", "nd", "rd"][((me + 1) % 10) - 1] && ![11, 12, 13].includes(me + 1) ? ["st", "nd", "rd"][((me + 1) % 10) - 1] : "th"} with ${rows[me].total}.`
        : "")
    : "";
  table($("#pTable"), rows, last, null);
  const all = [],
    sum = {};
  s.list.forEach((key, i) => {
    for (const [id, x] of Object.entries(subsOf(i))) {
      all.push({ key, id, ...x });
      const q = (sum[id] ??= { id, alignment: 0, spacing: 0, exact: 0, quick: null });
      q.alignment += x.r.parts.alignment;
      q.spacing += x.r.parts.spacing;
      q.exact += x.r.pieces.filter((p) => p.d === 0).length;
      if (x.r.total >= 700) q.quick = Math.min(q.quick ?? 999, x.t);
    }
  });
  const best = (f, sign = 1) =>
      Object.values(sum)
        .filter((q) => f(q))
        .sort((a, b) => sign * (f(b) - f(a)))[0],
    aw = [];
  const add = (t, q, v) => {
    if (q) aw.push([t, `${nameOf(q.id)}, ${v(q)}`]);
  };
  add(
    "Straightest edges",
    best((q) => q.alignment),
    (q) => `${q.alignment} of ${s.list.length * 150} for alignment`,
  );
  add(
    "Most even gaps",
    best((q) => q.spacing),
    (q) => `${q.spacing} of ${s.list.length * 150} for spacing`,
  );
  add(
    "Most pieces exactly right",
    best((q) => q.exact),
    (q) => people(q.exact).replace(/person|people/, q.exact === 1 ? "piece" : "pieces"),
  );
  add(
    "Quickest good rebuild",
    best((q) => q.quick, -1),
    (q) => `${q.quick} seconds for 700 or more`,
  );
  $("#awards").replaceChildren(
    ...aw.map(([t, v]) => {
      const d = el("div");
      d.append(el("dt", "", t), el("dd", "", v));
      return d;
    }),
  );
  $("#bests").replaceChildren(
    ...s.list
      .map((key, i) => {
        const x = all.filter((o) => o.key === key).sort((a, b) => b.r.total - a.r.total || a.t - b.t)[0];
        return x && thumb(key, x.pos, `${SCREENS[key].name}: ${nameOf(x.id)}`, x.r.total);
      })
      .filter(Boolean),
  );
  $("#roomAgain").hidden = !host && hostOn;
  $("#roomAgain").textContent = host ? "Play again" : "Take over as host";
  $("#pWait").textContent = host
    ? ""
    : hostOn
      ? `${nameOf(ROOM.host)} can start another game.`
      : "The host has left.";
  show("podium");
}
function leave() {
  if (!store || !CODE) return;
  stopRound();
  for (const u of unsub) u();
  unsub = [];
  clearInterval(poll);
  if (joined) store.set(base(`players/${store.uid}/online`), false).catch(() => {});
  joined = ROOM = G = null;
  roundId = CODE = "";
  tab.set("room", null);
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch (e) {}
  $("#net").hidden = true;
  invite("");
  show("home");
}

/* ---------- start page and buttons ---------- */
function press() {
  for (const g of document.querySelectorAll("[data-set]"))
    for (const b of g.children) b.setAttribute("aria-pressed", cfg[g.dataset.set] === +b.dataset.v);
}
for (const g of document.querySelectorAll("[data-set]"))
  for (const v of { rounds: [3, 5, 8], look: [3, 5, 8], build: [20, 30, 45] }[g.dataset.set]) {
    const b = el("button", "", g.dataset.set === "rounds" ? v : v + "s");
    b.type = "button";
    b.dataset.v = v;
    b.onclick = () => {
      cfg[g.dataset.set] = v;
      save.set(g.dataset.set, v);
      press();
    };
    g.appendChild(b);
  }
press();
$("#play").onclick = $("#again").onclick = () => start(deal(cfg.rounds, save.get("seen", {})));
$("#practice").onclick = $("#warm").onclick = () => start(["signin.a"], true);
$("#toHome").onclick = () => show("home");
$("#quit").onclick = () => {
  if (!G) return leave();
  stopRound();
  G = null;
  if (ROOM) sync();
  else show("home");
};
$("#create").onclick = $("#pretend").onclick = () => enter("");
$("#code").oninput = (e) => {
  e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, "");
};
$("#joinForm").onsubmit = (e) => {
  e.preventDefault();
  const c = $("#code").value;
  if (c.length !== 4) return fail("Room codes are four letters.");
  enter(c);
};
$("#startRoom").onclick = hostStart;
$("#roomAgain").onclick = () =>
  isHost() ? say(store.set(base("state"), { ...ROOM.state, status: "lobby" })) : claim();
$("#leave").onclick = $("#pLeave").onclick = leave;
$("#claim").onclick = claim;
$("#copy").onclick = async (e) => {
  const url = location.href.split("#")[0] + "#" + CODE;
  try {
    await navigator.clipboard.writeText(url);
    e.target.textContent = "Link copied";
    setTimeout(() => {
      $("#copy").textContent = "Copy invite link";
    }, 2000);
  } catch (x) {
    $("#linkText").textContent = url;
  }
};
$("#name").value = save.get("name", "");
function invite(c) {
  $("#invited").hidden = !c;
  $("#ways").hidden = !!c || !FIREBASE_CONFIG;
  $("#pretend").hidden = !!FIREBASE_CONFIG;
  $("#joinLink").textContent = `Join room ${c}`;
  $("#joinLink").onclick = () => enter(c);
}
$("#notLink").onclick = () => {
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch (e) {}
  invite("");
};
const fromLink = () => (/^#[B-Z]{4}$/i.test(location.hash) ? location.hash.slice(1).toUpperCase() : "");
invite(FIREBASE_CONFIG ? fromLink() : "");
addEventListener("hashchange", () => {
  const c = fromLink();
  if (FIREBASE_CONFIG && c && c !== CODE) {
    leave();
    invite(c);
  }
});
/* The example uses the sign-in screen so it never spoils a real one. */
const ex = { img: [32, 32], tt: [512, 120], em: [512, 208], pw: [544, 312], go: [512, 424] };
paint($("#demo"), SCREENS["signin.a"], ex, "overlay");
$("#demoCap").textContent =
  `An example rebuild, worth ${scoreScreen(SCREENS["signin.a"].items, ex).total} of 1000. Green is exact, pink shows how far off a piece landed.`;
/* Reloaded mid-game: go straight back in. */
if (FIREBASE_CONFIG && fromLink() && tab.get("room") === fromLink() && $("#name").value) enter(fromLink());
