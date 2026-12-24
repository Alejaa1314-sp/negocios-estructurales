document.documentElement.classList.add("has-scroll-animations");

document.addEventListener("DOMContentLoaded", () => {
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  const footer = document.querySelector(".site-footer");
  const footerItems = revealItems.filter((item) => footer?.contains(item));
  const contentItems = revealItems.filter((item) => !footer?.contains(item));
  const progressBar = document.querySelector(".reading-progress");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let contentObserver = null;
  let footerObserver = null;
  let framePending = false;

  const toMilliseconds = (value) => {
    const time = value.trim();
    const amount = Number.parseFloat(time);
    if (!Number.isFinite(amount)) return 0;
    return time.endsWith("ms") ? amount : amount * 1000;
  };

  const settle = (item) => {
    if (item.classList.contains("is-settled")) return;
    const style = window.getComputedStyle(item);
    const duration = toMilliseconds(style.getPropertyValue("--reveal-duration")) || 900;
    const delay = toMilliseconds(style.getPropertyValue("--reveal-delay"));
    window.setTimeout(() => item.classList.add("is-settled"), duration + delay + 50);
  };

  const reveal = (item) => {
    if (item.classList.contains("is-visible")) return;
    item.classList.add("is-visible");
    settle(item);
  };

  const revealImmediately = () => {
    contentObserver?.disconnect();
    footerObserver?.disconnect();
    revealItems.forEach((item) => {
      item.classList.add("is-visible", "is-settled");
    });
  };

  const observeItems = (items, options) => {
    if (!items.length) return null;
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          activeObserver.unobserve(entry.target);
        }
      });
    }, options);
    items.forEach((item) => observer.observe(item));
    return observer;
  };

  const finishFooterAtPageEnd = () => {
    const documentHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    if (window.scrollY + window.innerHeight >= documentHeight - 2) {
      footerItems.forEach(reveal);
    }
  };

  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    revealImmediately();
  } else {
    contentObserver = observeItems(contentItems, {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px"
    });
    footerObserver = observeItems(footerItems, {
      threshold: 0.02,
      rootMargin: "0px"
    });
  }

  const progressBarUpdate = () => {
    if (progressBar) {
      const pageHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const scrollRange = pageHeight - window.innerHeight;
      const progress = scrollRange > 0
        ? Math.min(1, Math.max(0, window.scrollY / scrollRange))
        : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }
    finishFooterAtPageEnd();
  };

  const scheduleUpdate = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(() => {
      framePending = false;
      progressBarUpdate();
    });
  };

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("load", scheduleUpdate, { once: true });
  scheduleUpdate();

  const handleMotionPreferenceChange = (event) => {
    if (event.matches) revealImmediately();
  };
  if (motionPreference.addEventListener) {
    motionPreference.addEventListener("change", handleMotionPreferenceChange);
  } else {
    motionPreference.addListener(handleMotionPreferenceChange);
  }
});
