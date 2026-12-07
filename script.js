// Year
document.getElementById("year").textContent = new Date().getFullYear();

// Nav: border on scroll + mobile menu
const nav = document.querySelector(".nav");
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 10), { passive: true });
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// "#top" links: the sticky header can't be scrolled to, so scroll the page to 0
document.querySelectorAll('a[href="#top"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", location.pathname + location.search);
  })
);

// Light / dark theme: follows the system, toggle overrides for this visit
const themeBtn = document.getElementById("themeBtn");
const themeMeta = document.querySelector('meta[name="theme-color"]');
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  themeBtn.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
  if (themeMeta) themeMeta.setAttribute("content", t === "light" ? "#f6f6f2" : "#0b0b0c");
}
applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  sessionStorage.setItem("theme", next);
  applyTheme(next);
});
// Follow the system theme live (e.g. macOS auto dark mode) unless switched by hand this visit
matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
  if (!sessionStorage.getItem("theme")) applyTheme(e.matches ? "light" : "dark");
});

// Reveal on scroll + count-up stats
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = target; return; }
  const start = performance.now();
  const dur = 1400;
  const tick = (now) => {
    const t = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Stagger the pieces inside each revealed section
const groups = [
  [".stats .stat", "", 0.12],
  [".section-head > *", "rv-left", 0.1],
  [".about-grid > *", "", 0.15],
  [".skills-grid .skill-card", "", 0.08],
  [".skills-grid .chips li", "rv-pop", 0.025],
  [".timeline .job", "", 0.15],
  [".job-body > ul:not(.chips) li", "rv-left", 0.06],
  [".projects .project", "", 0.12],
  [".edu-grid .edu-card", "", 0.12],
  [".contact > *", "", 0.1],
];
if (!reduceMotion) {
  groups.forEach(([sel, variant, step]) => {
    const parents = new Map();
    document.querySelectorAll(sel).forEach((el) => {
      const key = el.parentElement;
      const i = parents.get(key) || 0;
      parents.set(key, i + 1);
      el.classList.add("rv-item");
      if (variant) el.classList.add(variant);
      const base = sel.includes("chips") ? 0.25 : 0;
      el.style.setProperty("--d", `${base + i * step}s`);
    });
  });
  // Once an item has arrived, drop its slow transition so hover effects feel normal
  document.addEventListener("transitionend", (e) => {
    const el = e.target;
    if (e.propertyName === "opacity" && el.classList && el.classList.contains("rv-item") && el.closest(".in")) el.classList.add("rv-done");
  });
}

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const el = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
        if (el.classList.contains("in")) return;
        el.classList.add("in");
        el.querySelectorAll("[data-count]").forEach(countUp);
      } else if (!entry.isIntersecting) {
        // Fully off screen: reset so the animation plays again next time
        el.classList.remove("in");
        el.querySelectorAll(".rv-done").forEach((item) => item.classList.remove("rv-done"));
      }
    });
  },
  { threshold: [0, 0.15] }
);
document.querySelectorAll(".reveal, .project-visual").forEach((el) => io.observe(el));

// Terminal typing animation
const lines = [
  [{ c: "c", t: "// whoami" }],
  [{ c: "k", t: "const " }, { c: "", t: "jawahar = {" }],
  [{ c: "", t: "  role: " }, { c: "s", t: "'Full Stack Developer'" }, { c: "", t: "," }],
  [{ c: "", t: "  company: " }, { c: "s", t: "'Appilite Inc.'" }, { c: "", t: "," }],
  [{ c: "", t: "  stack: [" }, { c: "s", t: "'React'" }, { c: "", t: ", " }, { c: "s", t: "'Node.js'" }, { c: "", t: ", " }, { c: "s", t: "'PostgreSQL'" }, { c: "", t: "]," }],
  [{ c: "", t: "  experience: " }, { c: "s", t: "'2 years'" }, { c: "", t: "," }],
  [{ c: "", t: "  apisShipped: " }, { c: "s", t: "'60+'" }, { c: "", t: "," }],
  [{ c: "", t: "  basedIn: " }, { c: "s", t: "'Chennai, India'" }, { c: "", t: "," }],
  [{ c: "", t: "  openTo: " }, { c: "s", t: "'Full Stack roles'" }],
  [{ c: "", t: "};" }],
  [{ c: "", t: "" }],
  [{ c: "c", t: "$ " }, { c: "", t: "npm run hire" }],
  [{ c: "s", t: "✓ ready to build with your team" }],
];

const term = document.getElementById("termBody");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function render(upToLine, upToChar) {
  let html = "";
  for (let i = 0; i <= upToLine && i < lines.length; i++) {
    let remaining = i < upToLine ? Infinity : upToChar;
    for (const seg of lines[i]) {
      if (remaining <= 0) break;
      const txt = seg.t.slice(0, remaining);
      remaining -= seg.t.length;
      html += seg.c ? `<span class="${seg.c}">${esc(txt)}</span>` : esc(txt);
    }
    if (i < upToLine) html += "\n";
  }
  term.innerHTML = html + '<span class="cursor"></span>';
}

if (reduceMotion) {
  render(lines.length, 0);
} else {
  let li = 0, ci = 0;
  const lineLen = (i) => lines[i].reduce((n, s) => n + s.t.length, 0);
  (function type() {
    if (li >= lines.length) return;
    render(li, ci);
    if (ci < lineLen(li)) { ci++; setTimeout(type, 22 + Math.random() * 30); }
    else { li++; ci = 0; setTimeout(type, 180); }
  })();
}
