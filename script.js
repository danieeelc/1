(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let language = "es";
  let previewIndex = 0;
  let userMovedSlider = false;

  const previews = [
    {
      name: ["Tostao", "Tostao"], nav: ["Menú", "Menu"],
      title: ["Café de altura,<br>tostado aquí.", "High-altitude coffee,<br>roasted here."],
      body: ["Granos de productores locales, preparados con calma.", "Beans from local growers, thoughtfully prepared."],
      button: ["Ver el menú", "See the menu"],
      bg: "#F1E7D3", ink: "#2A2118", accent: "#1F5C3F", shape: "6px",
      kicker: ["CAFÉ DE ORIGEN", "ORIGIN COFFEE"]
    },
    {
      name: ["Clínica Alba", "Alba Clinic"], nav: ["Especialistas", "Specialists"],
      title: ["Cuidarte<br>es lo primero.", "Your care<br>comes first."],
      body: ["Atención cercana y citas sencillas, sin complicaciones.", "Personal care and simple appointments, without the hassle."],
      button: ["Agendar cita", "Book an appointment"],
      bg: "#E6F3F6", ink: "#0B2E3A", accent: "#0B7488", shape: "18px",
      kicker: ["SALUD Y BIENESTAR", "HEALTH & WELLNESS"]
    },
    {
      name: ["Taller Ruda", "Ruda Workshop"], nav: ["Servicios", "Services"],
      title: ["Reparar bien.<br>Seguir adelante.", "Repair it right.<br>Move forward."],
      body: ["Precios claros y soluciones hechas para durar.", "Clear pricing and solutions made to last."],
      button: ["Cotizar servicio", "Get a quote"],
      bg: "#20211F", ink: "#F2F1EC", accent: "#C2A36B", shape: "3px",
      kicker: ["SERVICIO TÉCNICO", "REPAIR & SERVICE"]
    }
  ];

  function updateWhatsApp() {
    const message = language === "en"
      ? "Hi Daniel, I’d like to talk about a web or brand project."
      : "Hola Daniel, quiero conversar sobre un proyecto web o de marca.";
    document.querySelectorAll("[data-wa]").forEach((link) => {
      link.href = "https://wa.me/50370502502?text=" + encodeURIComponent(message);
    });
  }

  function showPreview(index) {
    previewIndex = index;
    const p = previews[index];
    const i = language === "en" ? 1 : 0;
    const stage = $("st");
    if (!stage) return;
    $("dn").textContent = p.name[i];
    $("dv").textContent = p.nav[i];
    $("dh").innerHTML = p.title[i];
    $("dp").textContent = p.body[i];
    $("db").innerHTML = `${p.button[i]} <span>↗</span>`;
    stage.style.setProperty("--preview-bg", p.bg);
    stage.style.setProperty("--preview-ink", p.ink);
    stage.style.setProperty("--preview-accent", p.accent);
    stage.style.setProperty("--preview-shape", p.shape);
    const page = $("pg");
    page.style.background = p.bg;
    page.style.color = p.ink;
    $("db").style.background = p.ink;
    $("db").style.color = p.bg;
    const kicker = page.querySelector(".preview-kicker");
    if (kicker) kicker.textContent = p.kicker[i];
    if (!prefersReducedMotion && typeof page.animate === "function") {
      page.animate(
        [
          { opacity: 0.68, transform: "translate3d(0, 9px, 0) scale(.992)" },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
        ],
        { duration: 680, easing: "cubic-bezier(.16, 1, .3, 1)" }
      );
    }
    const wire = $("wr");
    wire.style.background = p.bg === "#20211F" ? "#0e1010" : "#171b20";
    document.querySelectorAll(".preview-choice").forEach((button, j) => {
      button.setAttribute("aria-pressed", String(j === index));
    });
  }

  function setLanguage(next) {
    language = next;
    root.lang = next;
    document.querySelectorAll("[data-en]").forEach((element) => {
      if (!element.dataset.es) {
        element.dataset.es = [...element.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.nodeValue).join("").trim();
      }
      const translated = next === "en" ? element.dataset.en : element.dataset.es;
      const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.nodeValue.trim());
      if (textNode) {
        textNode.nodeValue = translated;
      } else {
        element.insertBefore(document.createTextNode(translated), element.firstChild);
      }
    });
    document.querySelectorAll("[data-en-html]").forEach((element) => {
      if (!element.dataset.esHtml) element.dataset.esHtml = element.innerHTML;
      element.innerHTML = next === "en" ? element.dataset.enHtml : element.dataset.esHtml;
    });
    $("lg").textContent = next === "es" ? "EN" : "ES";
    $("lg").setAttribute("aria-label", next === "es" ? "Switch language to English" : "Cambiar idioma a español");
    updateWhatsApp();
    showPreview(previewIndex);
    try { localStorage.setItem("dc-lang", next); } catch (_) {}
  }

  // Theme: use the existing saved preference when available.
  $("tg").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("dc-theme", root.dataset.theme); } catch (_) {}
  });

  $("lg").addEventListener("click", () => setLanguage(language === "es" ? "en" : "es"));

  // Small-screen navigation.
  const menuButton = $("mb");
  const menu = $("mn");
  function closeMenu() {
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", language === "es" ? "Abrir menú" : "Open menu");
  }
  menuButton.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? (language === "es" ? "Cerrar menú" : "Close menu") : (language === "es" ? "Abrir menú" : "Open menu"));
  });
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) closeMenu();
  });

  // Preview interaction (choose a sample or drag the comparison).
  const choices = document.querySelectorAll(".preview-choice");
  choices.forEach((button, index) => button.addEventListener("click", () => showPreview(index)));
  const range = $("rg");
  function setSlider(value) {
    $("st").style.setProperty("--x", `${value}%`);
    range.value = value;
  }
  range.addEventListener("input", () => {
    userMovedSlider = true;
    setSlider(range.value);
  });
  setSlider(42);
  const stage = $("st");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (stage && finePointer && !prefersReducedMotion) {
    stage.addEventListener("pointermove", (event) => {
      const bounds = stage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      stage.style.setProperty("--tilt-x", `${-x * 5}deg`);
      stage.style.setProperty("--tilt-y", `${y * 4}deg`);
    });
    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--tilt-x", "-4deg");
      stage.style.setProperty("--tilt-y", "1deg");
    });
  }
  if (!prefersReducedMotion) {
    let start = null;
    const startAt = performance.now();
    function introSweep(now) {
      if (userMovedSlider) return;
      if (start === null) start = now;
      const elapsed = now - startAt;
      const t = Math.min(1, Math.max(0, (elapsed - 350) / 1500));
      const eased = 1 - Math.pow(1 - t, 3);
      setSlider(42 - 25 * eased);
      if (t < 1) requestAnimationFrame(introSweep);
    }
    requestAnimationFrame(introSweep);
  }

  // Scroll reveal, header treatment and top progress indicator.
  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  const revealGroups = new Map();
  revealItems.forEach((item) => {
    const parent = item.parentElement;
    if (!revealGroups.has(parent)) revealGroups.set(parent, []);
    revealGroups.get(parent).push(item);
  });
  revealGroups.forEach((items) => {
    items.forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${Math.min(index * 95, 380)}ms`);
    });
  });
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries, io) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const header = $("topbar");
  const progress = $("progress");
  let ticking = false;
  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = `scaleX(${Math.min(100, Math.max(0, ratio * 100)) / 100})`;
    header.classList.toggle("scrolled", window.scrollY > 20);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  // Initialize language, preview and footer year.
  let savedLanguage = null;
  try { savedLanguage = localStorage.getItem("dc-lang"); } catch (_) {}
  const browserLanguage = (navigator.language || "es").slice(0, 2);
  setLanguage(savedLanguage || (browserLanguage === "en" ? "en" : "es"));
  $("year").textContent = new Date().getFullYear();
})();
