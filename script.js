const config = window.PORTFOLIO_CONFIG || {};
const featuredRepos = new Set(["Vendix", "SharkDrive", "Hoard", "AppSpawner", "SharkReader", "Sharky-Coin", "XsharklinX"]);
const preferredRepos = ["SharkPDF", "NewsLet", "XsharklinX.github.io"];
const fallbackRepos = [
  { name: "SharkPDF",   description: "Herramienta gratuita para unir y dividir documentos PDF.",        language: "HTML",       html_url: "https://github.com/XsharklinX/SharkPDF" },
  { name: "NewsLet",    description: "Plataforma experimental de publicación y contenido propio.",       language: "JavaScript", html_url: "https://github.com/XsharklinX/NewsLet" },
  { name: "FinanceFlow",description: "Gestor de finanzas personales alternativo open-source.",           language: "JavaScript", html_url: "https://github.com/XsharklinX/FinanceFlow" },
];

/* ── DOM refs ─────────────────────────────────────────── */
const repoList    = document.querySelector("#repo-list");
const menuToggle  = document.querySelector(".menu-toggle");
const siteNav     = document.querySelector(".site-nav");
const track       = document.querySelector("#projects-track");
const dots        = document.querySelectorAll(".dot");
const prevBtn     = document.querySelector("#track-prev");
const nextBtn     = document.querySelector("#track-next");

/* ── GitHub repos ─────────────────────────────────────── */
function renderRepos(repos) {
  repoList.innerHTML = repos.slice(0, 5).map((repo, index) => `
    <a class="repo-item" href="${repo.html_url}" target="_blank" rel="noreferrer">
      <span class="repo-index">${String(index + 7).padStart(2, "0")}</span>
      <span class="repo-copy">
        <strong>${repo.name}</strong>
        <small>${repo.description || "Proyecto en desarrollo activo."}</small>
      </span>
      <span class="repo-language">${repo.language || "Proyecto"}</span>
      <span class="repo-arrow">↗</span>
    </a>
  `).join("");
}

async function loadRepos() {
  try {
    const response = await fetch(`https://api.github.com/users/${config.githubUser || "XsharklinX"}/repos?per_page=100&sort=updated`);
    if (!response.ok) throw new Error("GitHub API unavailable");
    const repos = await response.json();
    const projectRepos = repos.filter((r) => !r.fork && !r.archived && !featuredRepos.has(r.name));
    const sorted = projectRepos.sort((a, b) => {
      const ia = preferredRepos.indexOf(a.name);
      const ib = preferredRepos.indexOf(b.name);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    renderRepos(sorted.length ? sorted : fallbackRepos);
  } catch {
    renderRepos(fallbackRepos);
  }
}

/* ── Contact links ────────────────────────────────────── */
function configureContact() {
  if (config.email) {
    const emailLink = document.querySelector("#email-link");
    if (emailLink) { emailLink.href = `mailto:${config.email}`; emailLink.classList.remove("hidden"); }
  }
  if (config.linkedin) {
    const linkedInLink = document.querySelector("#linkedin-link");
    if (linkedInLink) { linkedInLink.href = config.linkedin; linkedInLink.classList.remove("hidden"); }
  }
}

/* ── Scroll reveal ────────────────────────────────────── */
function initReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* ── Horizontal track navigation ─────────────────────── */
function initTrack() {
  if (!track || !dots.length) return;

  const cards = track.querySelectorAll(".project-card");

  function cardWidth() {
    const card = cards[0];
    if (!card) return 0;
    return card.getBoundingClientRect().width + 14; // card + gap
  }

  function currentIndex() {
    return Math.round(track.scrollLeft / (cardWidth() || 1));
  }

  function scrollToIndex(idx) {
    const clamped = Math.max(0, Math.min(cards.length - 1, idx));
    track.scrollTo({ left: clamped * cardWidth(), behavior: "smooth" });
  }

  function updateDots() {
    const idx = currentIndex();
    dots.forEach((dot, i) => dot.classList.toggle("active", i === idx));
  }

  prevBtn?.addEventListener("click", () => scrollToIndex(currentIndex() - 1));
  nextBtn?.addEventListener("click", () => scrollToIndex(currentIndex() + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => scrollToIndex(i)));
  track.addEventListener("scroll", updateDots, { passive: true });
}

/* ── Drag-to-scroll ───────────────────────────────────── */
function initDragScroll() {
  if (!track) return;
  let isDown = false;
  let startX, scrollLeft;

  track.addEventListener("mousedown", (e) => {
    isDown = true;
    track.classList.add("dragging");
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });

  document.addEventListener("mouseup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("dragging");
  });

  track.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    track.scrollLeft = scrollLeft - (x - startX) * 1.6;
  });
}

/* ── Hero parallax on code window ────────────────────── */
function initHeroParallax() {
  const codeWin = document.querySelector(".code-window");
  if (!codeWin) return;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    codeWin.style.transform = `rotate(-3deg) translateY(${y * 0.055}px)`;
  }, { passive: true });
}

/* ── Mobile nav ───────────────────────────────────────── */
menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  siteNav?.classList.toggle("open", !isOpen);
});

siteNav?.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    menuToggle?.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("open");
  }
});

/* ── Year ─────────────────────────────────────────────── */
const yearEl = document.querySelector("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Init ─────────────────────────────────────────────── */
loadRepos();
configureContact();
initReveals();
initTrack();
initDragScroll();
initHeroParallax();
