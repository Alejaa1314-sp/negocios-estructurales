// =====================================================================
// NESAS — Negocios Estructurales S.A.S.
// Interactividad: tema claro/oscuro, menú móvil, contadores animados,
// flip cards táctiles, tabs + modal de servicios y acordeón FAQ.
// =====================================================================

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const header = document.getElementById("siteHeader");

  // 1. Modo Claro / Oscuro (con memoria segura en localStorage)
  const themeToggle = document.getElementById("themeToggle");
  try {
    const savedTheme = localStorage.getItem("nesas-theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      root.setAttribute("data-theme", savedTheme);
    }
  } catch (_) {}

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("nesas-theme", next);
    } catch (_) {}
  });

  // Sombra sutil del header al hacer scroll
  window.addEventListener(
    "scroll",
    () => {
      header?.classList.toggle("scrolled", window.scrollY > 18);
    },
    { passive: true }
  );

  // 2. Menú móvil responsivo
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  const closeMenu = () => {
    mainNav?.classList.remove("open");
    menuToggle?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Resaltado activo en el menú al desplazarse
  const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));
  const sections = navLinks
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 3. Animaciones ligeras al hacer scroll
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 4. Contadores animados al entrar en vista
  const counters = document.querySelectorAll(".stat-value[data-target]");
  const animateCounter = (el) => {
    const target = Number(el.getAttribute("data-target") || 0);
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = `${prefix}${target}${suffix}`;
      }
    };
    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  } else {
    counters.forEach(animateCounter);
  }

  // 5. Tarjetas giratorias (soporte clic/táctil y teclado)
  document.querySelectorAll(".flip-card").forEach((card) => {
    const toggleFlip = () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
    };
    card.addEventListener("click", toggleFlip);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });
  });

  // 6. Servicios: Tabs + Modal de detalle bajo demanda
  const serviceDetails = {
    preventiva: {
      tag: "Cobranza",
      title: "Cobranza Preventiva",
      desc: "Recordatorios oportunos y respetuosos antes de cada vencimiento para cuidar tus cuentas sin estrés.",
      bullets: [
        "Avisos preventivos oportunos y respetuosos.",
        "Prevención de intereses por mora y reportes innecesarios.",
        "Atención amable y enfocada en el acompañamiento."
      ]
    },
    administrativa: {
      tag: "Cobranza",
      title: "Cobranza Administrativa",
      desc: "Gestión organizada de saldos, fechas de corte, abonos y soportes de pago.",
      bullets: [
        "Información clara sobre cada etapa de la gestión.",
        "Criterios de atención respetuosa y empática.",
        "Trazabilidad ordenada de los procesos."
      ]
    },
    acuerdos: {
      tag: "Cobranza",
      title: "Acuerdos de Pago",
      desc: "Construimos alternativas flexibles y realistas ajustadas a las posibilidades de cada persona.",
      bullets: [
        "Planes de normalización paso a paso.",
        "Explicación transparente de plazos y compromisos.",
        "Seguimiento cercano hasta el cierre del acuerdo."
      ]
    },
    soporte: {
      tag: "Atención",
      title: "Atención al Cliente",
      desc: "Acompañamiento humano y ágil en la gestión de consultas, actualización de datos y solicitudes.",
      bullets: [
        "Procesos de atención organizados.",
        "Información clara en lenguaje cotidiano.",
        "Gestión con enfoque en las personas."
      ]
    },
    portal: {
      tag: "Digital",
      title: "Canales Digitales",
      desc: "Experiencias digitales organizadas, adaptables y cómodas desde computador o celular.",
      bullets: [
        "Diseño adaptable a diferentes dispositivos.",
        "Navegación clara y sencilla.",
        "Modo claro y oscuro para mayor comodidad visual."
      ]
    }
  };

  const tabBtns = document.querySelectorAll(".tab-btn");
  const serviceCards = document.querySelectorAll(".service-card");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      const filter = btn.getAttribute("data-filter");
      serviceCards.forEach((card) => {
        const match = filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  const serviceModal = document.getElementById("serviceModal");
  const serviceModalTag = document.getElementById("serviceModalTag");
  const serviceModalTitle = document.getElementById("serviceModalTitle");
  const serviceModalDesc = document.getElementById("serviceModalDesc");
  const serviceModalBullets = document.getElementById("serviceModalBullets");
  const closeServiceModal = document.getElementById("closeServiceModal");
  const dismissServiceBtn = document.getElementById("dismissServiceBtn");

  const openModal = (modal) => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.hidden = true;
    if (serviceModal?.hidden) {
      document.body.style.overflow = "";
    }
  };

  serviceCards.forEach((card) => {
    card.addEventListener("click", () => {
      const key = card.getAttribute("data-service");
      const data = serviceDetails[key];
      if (!data) return;

      serviceModalTag.textContent = data.tag;
      serviceModalTitle.textContent = data.title;
      serviceModalDesc.textContent = data.desc;
      serviceModalBullets.innerHTML = "";
      data.bullets.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        serviceModalBullets.appendChild(li);
      });
      openModal(serviceModal);
    });
  });

  closeServiceModal?.addEventListener("click", () => closeModal(serviceModal));
  dismissServiceBtn?.addEventListener("click", () => closeModal(serviceModal));
  serviceModal?.addEventListener("click", (e) => {
    if (e.target === serviceModal) closeModal(serviceModal);
  });

  // 7. Acordeón de Preguntas Frecuentes
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    trigger?.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Cerrar modales con tecla Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!serviceModal?.hidden) closeModal(serviceModal);
    }
  });

});
