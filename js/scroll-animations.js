const root = document.documentElement;

const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
const footer = document.querySelector(".site-footer");
const footerItems = revealItems.filter((item) => footer?.contains(item));
const progressBar = document.querySelector(".scroll-progress");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const settleTimers = new WeakMap();
let revealObserver = null;
let lastScrollY = window.scrollY;
let scrollDirection = "down";
let framePending = false;

const toMilliseconds = (value) => {
  const time = value.trim();
  const amount = Number.parseFloat(time);
  if (!Number.isFinite(amount)) return 0;
  return time.endsWith("ms") ? amount : amount * 1000;
};

const clearSettleTimer = (item) => {
  const timer = settleTimers.get(item);
  if (timer !== undefined) {
    window.clearTimeout(timer);
    settleTimers.delete(item);
  }
};

const setVisible = (item) => {
  if (item.classList.contains("is-visible")) return;

  clearSettleTimer(item);
  item.classList.add("is-visible");

  const style = window.getComputedStyle(item);
  const duration = toMilliseconds(style.getPropertyValue("--reveal-duration")) || 900;
  const delay = toMilliseconds(style.getPropertyValue("--reveal-delay"));
  const timer = window.setTimeout(() => {
    item.classList.add("is-settled");
    settleTimers.delete(item);
  }, duration + delay + 50);
  settleTimers.set(item, timer);
};

const resetReveal = (item) => {
  if (!item.classList.contains("is-visible")) return;

  clearSettleTimer(item);
  item.classList.toggle("is-from-top", scrollDirection === "up");
  item.classList.remove("is-visible", "is-settled");
};

const showAll = () => {
  revealObserver?.disconnect();
  revealObserver = null;
  revealItems.forEach((item) => {
    clearSettleTimer(item);
    item.classList.remove("is-from-top");
    item.classList.add("is-visible", "is-settled");
  });
};

const observeReveals = () => {
  if (!("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.toggle("is-from-top", scrollDirection === "up");
        setVisible(entry.target);
      } else {
        resetReveal(entry.target);
      }
    });
  }, {
    threshold: 0.06,
    rootMargin: "0px 0px -35px 0px"
  });

  revealItems.forEach((item) => revealObserver.observe(item));
};

const startObserverAfterPaint = () => {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(observeReveals);
  });
};

const updateProgress = () => {
  if (progressBar) {
    const pageHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body?.scrollHeight || 0
    );
    const scrollRange = pageHeight - window.innerHeight;
    const progress = scrollRange > 0
      ? Math.min(1, Math.max(0, window.scrollY / scrollRange))
      : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }

  const pageHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body?.scrollHeight || 0
  );
  if (window.scrollY + window.innerHeight >= pageHeight - 2) {
    footerItems.forEach((item) => {
      item.classList.toggle("is-from-top", scrollDirection === "up");
      setVisible(item);
    });
  }
};

const scheduleProgressUpdate = () => {
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(() => {
    framePending = false;
    updateProgress();
  });
};

const handleScroll = () => {
  const currentScrollY = window.scrollY;
  if (currentScrollY < lastScrollY) scrollDirection = "up";
  else if (currentScrollY > lastScrollY) scrollDirection = "down";
  lastScrollY = currentScrollY;
  scheduleProgressUpdate();
};

const initialize = () => {
  root.classList.add("js-anim");
  if (motionPreference.matches) {
    showAll();
  } else {
    startObserverAfterPaint();
  }
  scheduleProgressUpdate();
};

window.addEventListener("scroll", handleScroll, { passive: true });
window.addEventListener("resize", scheduleProgressUpdate, { passive: true });
window.addEventListener("load", scheduleProgressUpdate, { once: true });

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize, { once: true });
} else {
  initialize();
}

const handleMotionPreferenceChange = (event) => {
  if (event.matches) {
    showAll();
  } else {
    revealItems.forEach((item) => {
      clearSettleTimer(item);
      item.classList.remove("is-visible", "is-settled", "is-from-top");
    });
    startObserverAfterPaint();
  }
};

if (motionPreference.addEventListener) {
  motionPreference.addEventListener("change", handleMotionPreferenceChange);
} else {
  motionPreference.addListener(handleMotionPreferenceChange);
}
