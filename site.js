const $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, move = root.classList.contains("move"), top_ = $$(".top")[0];

const HOME = new URL(".", document.currentScript.src).href, upright = innerHeight > innerWidth;
if (upright) $$("[data-tall]").forEach(v => v.poster = `${HOME}img/${v.dataset.tall}.webp`);

// The clips are encrypted. They are fetched and opened here, so there is no video file or link to save.
const KEY = "silly questions, real facts, no free downloads";
const key = crypto.subtle && crypto.subtle.digest("SHA-256", new TextEncoder().encode(KEY)).then(k => crypto.subtle.importKey("raw", k, "AES-CTR", false, ["decrypt"]));
async function open_(v) {
  const n = upright && v.dataset.tall || v.dataset.film;
  if (location.protocol === "file:") v.src = `${HOME}film/${n}.mp4`;   // the copy on the owner's computer
  else {
    const r = await fetch(`${HOME}clips/${n}.goo`); if (!r.ok) return;   // the still picture stays
    const b = await r.arrayBuffer(), clear = await crypto.subtle.decrypt({ name: "AES-CTR", counter: b.slice(0, 16), length: 128 }, await key, b.slice(16));
    v.src = URL.createObjectURL(new Blob([clear], { type: "video/mp4" }));
    if (!v.again) v.addEventListener("canplaythrough", () => URL.revokeObjectURL(v.src), { once: true });   // the address stops working at once
    v.onerror = () => { if (!v.again) { v.again = true; open_(v).catch(() => {}); } };   // a browser that asks for the address again gets one that stays
  }
  if (v.seen) v.play().catch(() => {});
}

// films play only while they can be seen, and are fetched a screen before that
if (move) {
  const io = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: on }) => { v.seen = on; if (v.src) on ? v.play().catch(() => {}) : v.pause(); }), { rootMargin: "30% 0px" });
  const soon = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: on }) => { if (on) { soon.unobserve(v); open_(v).catch(() => {}); } }), { rootMargin: "120% 0px" });
  $$("video").forEach(v => { io.observe(v); soon.observe(v); });
}

// the first film cuts between light and dark pictures: the type changes with the cut
const reel = $$(".reel")[0], hero = $$(".hero")[0];
if (reel && window.CUTS.length) {
  const ink = () => {
    const now = CUTS.findLast(c => reel.currentTime >= c.t - .02).ink;
    if (hero.dataset.ink !== now) { hero.dataset.ink = now; hero.classList.toggle("dark", now === "dark"); hero.classList.toggle("light", now !== "dark"); head(); }
  };
  if (reel.requestVideoFrameCallback) { const f = () => { ink(); reel.requestVideoFrameCallback(f); }; reel.requestVideoFrameCallback(f); }
  else reel.addEventListener("timeupdate", ink);
}

// the top line takes its colour from whatever is under it
const zones = $$("section[data-ink],article[data-ink],footer[data-ink],.next[data-ink]"), stick = $$(".stick")[0];
let last = 0;   // going down hides the top line, going up brings it back
function head() {
  if (!document.body.classList.contains("front")) return;
  const under = zones.filter(z => { const r = z.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }).pop();
  if (under) top_.dataset.ink = under.dataset.ink;
  if (Math.abs(scrollY - last) > 6) { top_.classList.toggle("away", scrollY > last && scrollY > innerHeight * .5); last = scrollY; }
  if (stick && !gliding) glide();
}

// lines, then grey, then colour: the edges follow the scroll softly instead of jumping with each step of the wheel
let at = 0, then = 0, gliding = 0;
function glide(now) {
  const r = stick.parentNode.getBoundingClientRect(), seen = r.top < innerHeight && r.bottom > 0, clamp = x => Math.min(1, Math.max(0, x)), goal = move ? clamp(-r.top / (r.height - innerHeight)) : 1;
  if (!move || !seen || Math.abs(goal - at) < .0004) at = goal;
  else if (now) at += (goal - at) * (1 - Math.exp(-Math.min(64, now - then) / 110));
  then = now || performance.now(); gliding = at === goal ? 0 : requestAnimationFrame(glide);
  const a = clamp((at - .12) / .3), b = clamp((at - .52) / .3);
  wipe(".wire", a); wipe(".clay", b); stick.dataset.n = b > .5 ? 2 : a > .5 ? 1 : 0;
}
function wipe(s, x) {   // the frame slides right and its picture slides back by the same amount, which costs almost nothing to draw
  const f = $$(s, stick)[0]; f.style.transform = `translate3d(${x * 100}%,0,0)`; f.firstChild.style.transform = `translate3d(${-x * 100}%,0,0)`;
}
let wait; const later = () => wait ||= requestAnimationFrame(() => { wait = 0; head(); });
addEventListener("scroll", later, { passive: true }); addEventListener("resize", later); head();

// the eyes in the name watch the pointer
if (move && matchMedia("(hover:hover)").matches) addEventListener("pointermove", ({ clientX: x, clientY: y }) => $$("header .e,.giant .e").forEach(el => {
  const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(.36, d / r.width * .36);
  el.style.setProperty("--x", dx / d * k - .3); el.style.setProperty("--y", dy / d * k + .06);
}), { passive: true });

// films page: one collection at a time, kept in the address
const tabs = $$(".tabs input");
if (tabs.length) {
  const show = c => $$(".all .card").forEach(x => x.hidden = c !== "all" && x.dataset.c !== c);
  const read = () => { const t = tabs.find(t => t.value === location.hash.slice(1)) || tabs[0]; t.checked = true; show(t.value); };
  tabs.forEach(t => t.addEventListener("change", () => { history.replaceState(null, "", t.value === "all" ? location.pathname : "#" + t.value); show(t.value); }));
  addEventListener("hashchange", read); read();
}

// a film opens here; YouTube refuses that from a file on disk or inside another page, so there the link opens YouTube
$$("[data-yt]").forEach(a => a.addEventListener("click", ev => {
  if (self !== top || location.protocol === "file:" || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault();
  const d = document.createElement("dialog"); d.className = a.dataset.shape;
  d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0" title="Film" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe><button>Close</button>`;
  document.body.append(d); d.addEventListener("close", () => d.remove()); d.addEventListener("click", () => d.close()); d.showModal();
}));
