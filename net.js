/* Two stores with the same small interface, so the game does not care which one it runs on:
     uid               this player's id
     now()             shared server clock in ms
     get / set / on    read, write and watch a path
     bye(path, value)  written by the server when this player disconnects
     link(fn)          fn(true|false) as the connection comes and goes */
const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";

async function firebaseStore(config) {
  const [a, u, d] = await Promise.all(
    ["app", "auth", "database"].map((m) => import(`${SDK}firebase-${m}.js`)),
  );
  const app = a.initializeApp(config);
  const auth = u.getAuth(app);
  const db = d.getDatabase(app);
  // Used by the local tests only.
  if (config.emulator) {
    u.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    d.connectDatabaseEmulator(db, "127.0.0.1", 9000);
  }
  await auth.authStateReady();
  if (!auth.currentUser) await u.signInAnonymously(auth);
  let offset = 0;
  d.onValue(d.ref(db, ".info/serverTimeOffset"), (s) => (offset = s.val() || 0));
  return {
    uid: auth.currentUser.uid,
    now: () => Date.now() + offset,
    get: async (path) => (await d.get(d.ref(db, path))).val(),
    set: (path, v) => d.set(d.ref(db, path), v),
    on: (path, fn, fail) => d.onValue(d.ref(db, path), (s) => fn(s.val()), fail),
    bye: (path, v) => d.onDisconnect(d.ref(db, path)).set(v),
    link: (fn) => d.onValue(d.ref(db, ".info/connected"), (s) => fn(s.val() === true)),
  };
}

function localStore() {
  const root = {};
  const subs = new Set();
  const read = (path) => path.split("/").reduce((o, k) => o?.[k], root) ?? null;
  return {
    uid: "you",
    now: () => Date.now(),
    get: async (path) => structuredClone(read(path)),
    async set(path, v) {
      const keys = path.split("/");
      const last = keys.pop();
      const parent = keys.reduce((o, k) => (o[k] ??= {}), root);
      if (v === null) delete parent[last];
      else parent[last] = structuredClone(v);
      for (const s of subs) s.fn(structuredClone(read(s.path)));
    },
    on(path, fn) {
      const s = { path, fn };
      subs.add(s);
      fn(structuredClone(read(path)));
      return () => subs.delete(s);
    },
    bye: async () => {},
    link: (fn) => fn(true),
  };
}

/* Pretend teammates for the local try-out: each places pieces with a different amount of error. */
const BOTS = [
  ["Kern", 14],
  ["Serif", 34],
  ["Gutter", 60],
  ["Baseline", 95],
  ["Lorem", 170],
];
function addBots(store, base) {
  let seen = "";
  BOTS.forEach(([name], i) =>
    setTimeout(
      () => store.set(`${base}/players/bot${i}`, { name, online: true, joinedAt: store.now() }),
      500 + i * 450,
    ),
  );
  return store.on(`${base}/state`, (st) => {
    if (!st || st.status !== "play") return;
    const key = st.g + "/" + st.i;
    if (key === seen) return;
    seen = key;
    const items = SCREENS[st.list[st.i]].items;
    const opens = st.startAt - store.now() + (COUNT + st.look) * 1000;
    BOTS.forEach(([, err], b) => {
      const used = st.build * (0.45 + Math.random() * 0.5);
      const pos = {};
      for (const it of items) {
        if (Math.random() < err / 1800) continue;
        const off = () => (Math.random() + Math.random() - 1) * err * 1.6;
        const fit = (v, max) => Math.max(0, Math.min(max, Math.round(v / GRID) * GRID));
        pos[it.id] = [fit(it.x + off(), W - it.w), fit(it.y + off(), H - it.h)];
      }
      setTimeout(
        () => store.set(`${base}/subs/g${st.g}/r${st.i}/bot${b}`, { done: true, t: used, pos }),
        opens + used * 1000,
      );
    });
  });
}
