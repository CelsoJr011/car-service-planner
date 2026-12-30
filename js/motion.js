// Small motion helpers. Everything here only moves transform and opacity,
// and everything is skipped when the visitor asked the system for less motion.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// The CSS only hides things for the entrance when this class exists, so the
// page is never blank if the script fails to load.
document.documentElement.classList.add('js');

// --- the car in the background ------------------------------------------------
// --reveal goes from 0 at the top of the page to 1 at the bottom. The CSS turns
// it into opacity and a slide from the right, so the car "drives in" as you scroll.

const watermark = document.querySelector('.watermark');
let ticking = false;

function updateWatermark() {
  ticking = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
  watermark.style.setProperty('--reveal', progress.toFixed(3));
}

if (watermark && !reduceMotion.matches) {
  // requestAnimationFrame so the scroll handler runs at most once per frame
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateWatermark);
    }
  }, { passive: true });
  window.addEventListener('resize', updateWatermark);
  updateWatermark();
}

// --- sections fade in once as they reach the screen ---------------------------

const sections = document.querySelectorAll('main > section, .split > section, .footer');

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  sections.forEach((section) => {
    section.classList.add('reveal');
    observer.observe(section);
  });
}

// --- bars that grow into place --------------------------------------------------
// Puts the bars at zero for one frame and then lets the CSS transition take
// them to their real size. Two frames, because one isn't always enough for
// the browser to paint the zero state first.

export function drawIn(container) {
  if (!container || reduceMotion.matches) return;
  container.classList.add('is-drawing');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => container.classList.remove('is-drawing'));
  });
}

// A quick dip in opacity while the language changes, so the swap of texts
// doesn't look like a flicker.
export function fadeSwap(element, update) {
  if (!element || reduceMotion.matches) {
    update();
    return;
  }
  element.classList.add('is-switching');
  setTimeout(() => {
    update();
    element.classList.remove('is-switching');
  }, 120);
}
