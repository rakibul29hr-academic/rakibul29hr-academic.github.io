/* =========================================================================
   ACADEMIC PORTFOLIO — SCRIPT.JS
   Plain vanilla JavaScript. No frameworks, no build step.
   Organized by feature so each piece can be read and modified on its own.
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initThemeToggle();
  initActiveNavLink();
  initScrollReveal();
  initBackToTop();
  initFooterYear();
});

/* -------------------------------------------------------------------------
   1. MOBILE NAVIGATION (hamburger menu)
   ------------------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close the menu whenever a nav link is clicked (mobile UX)
  menu.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  // Close the menu if the user clicks outside of it
  document.addEventListener("click", (event) => {
    const clickedInsideNav = toggle.contains(event.target) || menu.contains(event.target);
    if (!clickedInsideNav && menu.classList.contains("open")) {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* -------------------------------------------------------------------------
   2. DARK / LIGHT MODE
   Preference is remembered in localStorage; falls back to the visitor's
   system preference on first visit.
   ------------------------------------------------------------------------- */
function initThemeToggle() {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  if (!toggle) return;

  const stored = localStorage.getItem("portfolio-theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const startTheme = stored || (systemPrefersDark ? "dark" : "light");

  applyTheme(startTheme);

  toggle.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("portfolio-theme", next);
  });

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      toggle.setAttribute("aria-pressed", "true");
    } else {
      root.removeAttribute("data-theme");
      toggle.setAttribute("aria-pressed", "false");
    }
  }
}

/* -------------------------------------------------------------------------
   3. ACTIVE NAVIGATION LINK ON SCROLL
   Highlights the nav item for whichever section is currently in view.
   ------------------------------------------------------------------------- */
function initActiveNavLink() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  if (!sections.length || !navLinks.length) return;

  const linkFor = (id) => document.querySelector(`.nav-link[href="#${id}"]`);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => link.classList.remove("active"));
          const activeLink = linkFor(entry.target.id);
          if (activeLink) activeLink.classList.add("active");
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* -------------------------------------------------------------------------
   4. SCROLL REVEAL ANIMATIONS
   Elements with the .reveal class fade/slide in once they enter the
   viewport. Kept subtle on purpose, and skipped entirely for visitors
   who prefer reduced motion (handled in CSS media query too).
   ------------------------------------------------------------------------- */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

/* -------------------------------------------------------------------------
   5. BACK TO TOP BUTTON
   ------------------------------------------------------------------------- */
function initBackToTop() {
  const button = document.getElementById("backToTop");
  if (!button) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 480) {
      button.classList.add("visible");
    } else {
      button.classList.remove("visible");
    }
  });

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* -------------------------------------------------------------------------
   6. CURRENT YEAR IN FOOTER
   ------------------------------------------------------------------------- */
function initFooterYear() {
  const yearSpan = document.getElementById("currentYear");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}
