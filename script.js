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

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      entry.target.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal, .project-visual").forEach((el) => io.observe(el));

// Terminal typing animation
const lines = [
  [{ c: "c", t: "// whoami" }],
  [{ c: "k", t: "const " }, { c: "", t: "jawahar = {" }],
  [{ c: "", t: "  role: " }, { c: "s", t: "'Full Stack Developer'" }, { c: "", t: "," }],
  [{ c: "", t: "  stack: [" }, { c: "s", t: "'React'" }, { c: "", t: ", " }, { c: "s", t: "'Node'" }, { c: "", t: ", " }, { c: "s", t: "'Postgres'" }, { c: "", t: "]," }],
  [{ c: "", t: "  shipping: " }, { c: "s", t: "'AI features w/ Claude API'" }, { c: "", t: "," }],
  [{ c: "", t: "  apisShipped: " }, { c: "p", t: "60" }, { c: "", t: "," }],
  [{ c: "", t: "  basedIn: " }, { c: "s", t: "'Chennai, IN'" }],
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
