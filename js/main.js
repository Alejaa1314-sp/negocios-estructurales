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

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Resaltado activo en el menú al desplazarse
  const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));
  const sections = navLinks.flatMap((link) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return [];
    const section = document.querySelector(href);
    return section ? [section] : [];
  });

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

  // 3. Contadores animados al entrar en vista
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

  // 4. Carrusel institucional
  const aboutCarousel = document.getElementById("aboutCarousel");
  if (aboutCarousel) {
    const slides = Array.from(aboutCarousel.querySelectorAll(".about-slide"));
    const indicatorContainer = aboutCarousel.querySelector(".about-carousel-indicators");
    let indicators = Array.from(
      aboutCarousel.querySelectorAll(".about-carousel-indicator")
    );
    const previousButton = aboutCarousel.querySelector(".about-carousel-previous");
    const nextButton = aboutCarousel.querySelector(".about-carousel-next");

    if (
      slides.length &&
      indicatorContainer &&
      previousButton &&
      nextButton
    ) {
      while (indicators.length > slides.length) {
        indicators.pop().remove();
      }
      while (indicators.length < slides.length) {
        const indicator = document.createElement("button");
        indicator.type = "button";
        indicator.className = "about-carousel-indicator";
        const progress = document.createElement("span");
        progress.className = "about-carousel-progress";
        progress.setAttribute("aria-hidden", "true");
        indicator.append(progress);
        indicatorContainer.append(indicator);
        indicators.push(indicator);
      }

      const interval = 5000;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const pauseReasons = new Set();
      let activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
      let remainingTime = interval;
      let timerId = null;
      let timerStartedAt = 0;
      let touchStartX = null;

      if (activeIndex < 0) activeIndex = 0;
      if (reducedMotion.matches) pauseReasons.add("reduced-motion");
      if (document.hidden) pauseReasons.add("visibility");

      const isPaused = () => pauseReasons.size > 0;

      const syncSlides = () => {
        slides.forEach((slide, index) => {
          const active = index === activeIndex;
          const title = slide.querySelector(".about-slide-copy h3")?.textContent.trim()
            || "Información";
          slide.classList.toggle("is-active", active);
          slide.setAttribute("aria-label", `${index + 1} de ${slides.length}`);
          slide.setAttribute("aria-hidden", String(!active));
          indicators[index].setAttribute(
            "aria-label",
            `Mostrar diapositiva ${index + 1}: ${title}`
          );
          indicators[index].classList.toggle("is-active", active);
          indicators[index].setAttribute("aria-pressed", String(active));
        });
      };

      const startTimer = () => {
        if (isPaused() || timerId !== null) return;
        aboutCarousel.classList.remove("is-paused");
        timerStartedAt = performance.now();
        timerId = window.setTimeout(() => {
          timerId = null;
          showSlide(activeIndex + 1);
        }, remainingTime);
      };

      const restartProgress = () => {
        indicators.forEach((indicator) => {
          indicator.classList.remove("is-animating");
          const progress = indicator.querySelector(".about-carousel-progress");
          if (progress) progress.style.animationDuration = "";
        });

        const activeProgress = indicators[activeIndex].querySelector(
          ".about-carousel-progress"
        );
        if (activeProgress) {
          activeProgress.style.animationDuration = `${interval}ms`;
          void activeProgress.offsetWidth;
          indicators[activeIndex].classList.add("is-animating");
        }
        aboutCarousel.classList.toggle("is-paused", isPaused());
      };

      const resetTimer = () => {
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
        remainingTime = interval;
        restartProgress();
        startTimer();
      };

      const showSlide = (index) => {
        activeIndex = (index + slides.length) % slides.length;
        syncSlides();
        resetTimer();
      };

      const pauseFor = (reason) => {
        if (pauseReasons.has(reason)) return;
        const wasPaused = isPaused();
        pauseReasons.add(reason);
        if (wasPaused) return;

        aboutCarousel.classList.add("is-paused");
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
          remainingTime = Math.max(
            0,
            remainingTime - (performance.now() - timerStartedAt)
          );
        }
      };

      const resumeFrom = (reason) => {
        pauseReasons.delete(reason);
        if (!isPaused()) {
          aboutCarousel.classList.remove("is-paused");
          startTimer();
        }
      };

      previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
      nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
      indicators.forEach((indicator, index) => {
        indicator.addEventListener("click", () => showSlide(index));
      });

      aboutCarousel.addEventListener("mouseenter", () => pauseFor("pointer"));
      aboutCarousel.addEventListener("mouseleave", () => resumeFrom("pointer"));
      aboutCarousel.addEventListener("focusin", () => pauseFor("focus"));
      aboutCarousel.addEventListener("focusout", (event) => {
        if (!aboutCarousel.contains(event.relatedTarget)) resumeFrom("focus");
      });
      aboutCarousel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          showSlide(activeIndex - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          showSlide(activeIndex + 1);
        }
      });

      aboutCarousel.addEventListener(
        "touchstart",
        (event) => {
          touchStartX = event.changedTouches[0]?.clientX ?? null;
          pauseFor("touch");
        },
        { passive: true }
      );
      aboutCarousel.addEventListener(
        "touchend",
        (event) => {
          const touchEndX = event.changedTouches[0]?.clientX;
          if (touchStartX !== null && touchEndX !== undefined) {
            const swipeDistance = touchEndX - touchStartX;
            if (Math.abs(swipeDistance) > 45) {
              showSlide(activeIndex + (swipeDistance < 0 ? 1 : -1));
            }
          }
          touchStartX = null;
          resumeFrom("touch");
        },
        { passive: true }
      );
      aboutCarousel.addEventListener("touchcancel", () => {
        touchStartX = null;
        resumeFrom("touch");
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) pauseFor("visibility");
        else resumeFrom("visibility");
      });

      const handleReducedMotionChange = (event) => {
        if (event.matches) pauseFor("reduced-motion");
        else resumeFrom("reduced-motion");
      };
      if (reducedMotion.addEventListener) {
        reducedMotion.addEventListener("change", handleReducedMotionChange);
      } else {
        reducedMotion.addListener(handleReducedMotionChange);
      }

      syncSlides();
      resetTimer();
    }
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

  // 6. Servicios: carrusel, filtros y modal de detalle bajo demanda
  const serviceDetails = {
    preventiva: {
      tag: "Cartera",
      title: "Cobranza Preventiva",
      desc: "Recordatorios oportunos y respetuosos antes de cada vencimiento para cuidar tus cuentas sin estrés.",
      bullets: [
        "Avisos preventivos oportunos y respetuosos.",
        "Prevención de intereses por mora y reportes innecesarios.",
        "Atención amable y enfocada en el acompañamiento."
      ]
    },
    administrativa: {
      tag: "Cartera",
      title: "Cobranza Administrativa",
      desc: "Gestión organizada de saldos, fechas de corte, abonos y soportes de pago.",
      bullets: [
        "Información clara sobre cada etapa de la gestión.",
        "Criterios de atención respetuosa y empática.",
        "Trazabilidad ordenada de los procesos."
      ]
    },
    acuerdos: {
      tag: "Cartera",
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

  const serviceSection = document.getElementById("servicios");
  const servicesTrack = document.getElementById("servicesTrack");
  const servicesGrid = document.getElementById("servicesGrid");
  const servicesViewport = document.getElementById("servicesViewport");
  const serviceCards = Array.from(servicesGrid?.querySelectorAll(".service-card") || []);
  const serviceFilters = serviceSection?.querySelector(".service-filters");
  const filterButtons = Array.from(serviceFilters?.querySelectorAll(".service-filter") || []);
  const servicesViewToggle = document.getElementById("servicesViewToggle");
  const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  const syncServiceClones = () => {
    if (!servicesGrid || !servicesTrack) return;
    servicesTrack.querySelector(".services-group.is-clone")?.remove();
    servicesTrack.classList.remove("is-looping");
    servicesViewport?.classList.remove("is-looping");
    if (reducedMotionPreference.matches) return;

    const cloneGroup = servicesGrid.cloneNode(true);
    cloneGroup.removeAttribute("id");
    cloneGroup.classList.add("is-clone");
    cloneGroup.setAttribute("aria-hidden", "true");
    cloneGroup.querySelectorAll(".service-card").forEach((card) => {
      card.classList.add("is-clone");
      card.classList.remove("is-hidden");
      card.setAttribute("aria-hidden", "true");
      card.setAttribute("tabindex", "-1");
    });
    servicesTrack.appendChild(cloneGroup);
    servicesTrack.classList.add("is-looping");
    servicesViewport?.classList.add("is-looping");
  };

  syncServiceClones();
  if (reducedMotionPreference.addEventListener) {
    reducedMotionPreference.addEventListener("change", syncServiceClones);
  } else {
    reducedMotionPreference.addListener(syncServiceClones);
  }

  servicesViewport?.addEventListener("touchstart", () => {
    servicesViewport.classList.add("is-touching");
  }, { passive: true });
  ["touchend", "touchcancel"].forEach((eventName) => {
    servicesViewport?.addEventListener(eventName, () => {
      servicesViewport.classList.remove("is-touching");
    }, { passive: true });
  });

  const filterServiceCards = (filter) => {
    filterButtons.forEach((button) => {
      const isActive = button.getAttribute("data-filter") === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    serviceCards.forEach((card) => {
      card.classList.toggle(
        "is-hidden",
        filter !== "all" && card.getAttribute("data-category") !== filter
      );
    });
  };

  serviceFilters?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest(".service-filter");
    if (!button || !serviceFilters.contains(button)) return;
    filterServiceCards(button.getAttribute("data-filter") || "all");
  });

  servicesViewToggle?.addEventListener("click", () => {
    if (!serviceSection || !servicesViewToggle) return;
    const isExpanded = serviceSection.classList.toggle("is-expanded");
    servicesViewToggle.setAttribute("aria-expanded", String(isExpanded));
    servicesViewToggle.textContent = isExpanded
      ? "‹ Volver al carrusel"
      : "Ver todas las soluciones ›";
    if (!isExpanded) {
      filterServiceCards("all");
      if (servicesViewport) servicesViewport.scrollLeft = 0;
    }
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

  servicesTrack?.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest(".service-card");
    if (!card || card.classList.contains("is-clone") || !servicesGrid?.contains(card)) return;

    const key = card.getAttribute("data-service");
    const data = key ? serviceDetails[key] : null;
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
