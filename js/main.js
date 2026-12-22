// =====================================================================
// NESAS — Negocios Estructurales S.A.S.
// Interactividad: tema claro/oscuro, menú móvil, contadores animados,
// flip cards táctiles, tabs + modal de servicios, acordeón FAQ,
// copiar correo, modal de mapa y formulario de 3 campos con validación real.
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
        "Avisos multicanal claros por llamada, correo o mensajería.",
        "Prevención de intereses por mora y reportes innecesarios.",
        "Atención amable y enfocada en el acompañamiento."
      ]
    },
    administrativa: {
      tag: "Cobranza",
      title: "Cobranza Administrativa",
      desc: "Orientación precisa sobre saldos, fechas de corte, abonos y soportes de pago.",
      bullets: [
        "Información clara y sin letras pequeñas.",
        "Asesores capacitados en comunicación empática.",
        "Trazabilidad ordenada en cada contacto."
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
      desc: "Acompañamiento humano y ágil para resolver consultas, actualizar datos y radicar solicitudes.",
      bullets: [
        "Menor tiempo de espera en tus gestiones.",
        "Respuestas claras en lenguaje cotidiano.",
        "Canales oficiales verificables en Bogotá, D.C."
      ]
    },
    portal: {
      tag: "Digital",
      title: "Canales Digitales",
      desc: "Una experiencia web más ordenada, rápida y cómoda desde computador o celular.",
      bullets: [
        "Acceso directo a correo, WhatsApp y mapa en un toque.",
        "Navegación simple sin bloques extensos de texto.",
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
  const requestServiceBtn = document.getElementById("requestServiceBtn");

  let activeServiceTitle = "";

  const openModal = (modal) => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.hidden = true;
    if (serviceModal?.hidden && mapModal?.hidden) {
      document.body.style.overflow = "";
    }
  };

  serviceCards.forEach((card) => {
    card.addEventListener("click", () => {
      const key = card.getAttribute("data-service");
      const data = serviceDetails[key];
      if (!data) return;

      activeServiceTitle = data.title;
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

  requestServiceBtn?.addEventListener("click", () => {
    closeModal(serviceModal);
    const msgInput = document.getElementById("mensaje");
    if (msgInput && activeServiceTitle) {
      msgInput.value = `Hola, me gustaría recibir información sobre ${activeServiceTitle}.`;
      msgInput.dispatchEvent(new Event("input"));
    }
    document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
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

  // 8. Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (text) => {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  };

  // 9. Apertura del correo de Recursos Humanos con fallback a Gmail web
  const rrhhEmailBtn = document.getElementById("rrhhEmailBtn");
  rrhhEmailBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    const mailtoUrl = "mailto:fernanda.rrhnesas@gmail.com,marisolrubianorrhnesas@gmail.com,marianabustosrrhnesas@gmail.com,paulaaguilar.rrhnesas@gmail.com?subject=Consulta%20Recursos%20Humanos%20-%20NESAS";
    const gmailWebUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=fernanda.rrhnesas@gmail.com,marisolrubianorrhnesas@gmail.com,marianabustosrrhnesas@gmail.com,paulaaguilar.rrhnesas@gmail.com&su=Consulta%20Recursos%20Humanos%20-%20NESAS";
    let appOpened = false;
    let fallbackTimer;

    const cleanup = () => {
      window.removeEventListener("blur", markAppOpened);
      window.removeEventListener("pagehide", markAppOpened);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearTimeout(fallbackTimer);
    };
    const markAppOpened = () => {
      appOpened = true;
      cleanup();
    };
    const handleVisibilityChange = () => {
      if (document.hidden) markAppOpened();
    };

    window.addEventListener("blur", markAppOpened);
    window.addEventListener("pagehide", markAppOpened);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.location.href = mailtoUrl;

    fallbackTimer = setTimeout(() => {
      cleanup();
      if (!appOpened && !document.hidden && document.hasFocus()) {
        const gmailWindow = window.open(gmailWebUrl, "_blank", "noopener,noreferrer");
        if (gmailWindow === null) window.location.href = gmailWebUrl;
      }
    }, 1500);
  });

  // 10. Modal de Mapa Interactivo
  const openMapBtn = document.getElementById("openMapBtn");
  const mapModal = document.getElementById("mapModal");
  const closeMapModal = document.getElementById("closeMapModal");
  const dismissMapBtn = document.getElementById("dismissMapBtn");

  openMapBtn?.addEventListener("click", () => {
    openModal(mapModal);
    openMapBtn.setAttribute("aria-expanded", "true");
  });
  const handleMapClose = () => {
    closeModal(mapModal);
    openMapBtn?.setAttribute("aria-expanded", "false");
  };
  closeMapModal?.addEventListener("click", handleMapClose);
  dismissMapBtn?.addEventListener("click", handleMapClose);
  mapModal?.addEventListener("click", (e) => {
    if (e.target === mapModal) handleMapClose();
  });

  // Cerrar modales con tecla Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!serviceModal?.hidden) closeModal(serviceModal);
      if (!mapModal?.hidden) handleMapClose();
    }
  });

  // 11. Formulario súper corto (3 campos) con validación visual en tiempo real
  const contactForm = document.getElementById("contactForm");
  const formSuccessCard = document.getElementById("formSuccessCard");
  const successText = document.getElementById("successText");
  const newMessageBtn = document.getElementById("newMessageBtn");

  const nombreInput = document.getElementById("nombre");
  const contactoInput = document.getElementById("contactoInput");
  const mensajeInput = document.getElementById("mensaje");

  const hasUnsafe = (val) => /[<>]/.test(val);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^[+]?[\d\s()-]{7,18}$/;

  const setFieldState = (input, msgEl, ok, msg) => {
    const group = input.closest(".field-group");
    group.classList.toggle("is-valid", ok);
    group.classList.toggle("is-invalid", !ok);
    if (msgEl) msgEl.textContent = msg;
    return ok;
  };

  const validateNombre = () => {
    const val = nombreInput.value.trim();
    const msgEl = document.getElementById("nombreMsg");
    if (!val) return setFieldState(nombreInput, msgEl, false, "Escribe tu nombre.");
    if (hasUnsafe(val)) return setFieldState(nombreInput, msgEl, false, "No se permiten caracteres < o >.");
    if (val.length < 2) return setFieldState(nombreInput, msgEl, false, "Ingresa al menos 2 caracteres.");
    return setFieldState(nombreInput, msgEl, true, "Se ve bien.");
  };

  const validateContacto = () => {
    const val = contactoInput.value.trim();
    const msgEl = document.getElementById("contactoMsg");
    if (!val) return setFieldState(contactoInput, msgEl, false, "Ingresa un correo o teléfono.");
    if (hasUnsafe(val)) return setFieldState(contactoInput, msgEl, false, "Caracteres no válidos.");
    if (!emailRegex.test(val) && !phoneRegex.test(val)) {
      return setFieldState(contactoInput, msgEl, false, "Escribe un correo válido o un número telefónico.");
    }
    return setFieldState(contactoInput, msgEl, true, "Dato válido.");
  };

  const validateMensaje = () => {
    const val = mensajeInput.value.trim();
    const msgEl = document.getElementById("mensajeMsg");
    if (!val) return setFieldState(mensajeInput, msgEl, false, "Cuéntanos brevemente tu consulta.");
    if (hasUnsafe(val)) return setFieldState(mensajeInput, msgEl, false, "No se permiten caracteres < o >.");
    if (val.length < 6) return setFieldState(mensajeInput, msgEl, false, "Escribe un mensaje un poco más claro.");
    return setFieldState(mensajeInput, msgEl, true, "Listo para enviar.");
  };

  nombreInput?.addEventListener("input", validateNombre);
  contactoInput?.addEventListener("input", validateContacto);
  mensajeInput?.addEventListener("input", validateMensaje);

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok1 = validateNombre();
    const ok2 = validateContacto();
    const ok3 = validateMensaje();

    if (!ok1 || !ok2 || !ok3) {
      showToast("Revisa los campos marcados antes de enviar.");
      return;
    }

    const userName = nombreInput.value.trim();
    if (successText) {
      successText.textContent = `Gracias, ${userName}. Nuestro equipo de NESAS te responderá muy pronto.`;
    }
    contactForm.hidden = true;
    formSuccessCard.hidden = false;
  });

  newMessageBtn?.addEventListener("click", () => {
    contactForm.reset();
    contactForm.querySelectorAll(".field-group").forEach((g) => {
      g.classList.remove("is-valid", "is-invalid");
      const m = g.querySelector(".field-msg");
      if (m) m.textContent = "";
    });
    formSuccessCard.hidden = true;
    contactForm.hidden = false;
    nombreInput?.focus();
  });
});
