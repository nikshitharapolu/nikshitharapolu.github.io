const themeToggle = document.querySelector('.theme-toggle');

if (themeToggle) {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const toggleLabel = themeToggle.querySelector('.theme-toggle-label');

  function applyTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    themeToggle.setAttribute('aria-pressed', String(dark));
    toggleLabel.textContent = dark ? 'Light' : 'Dark';
    themeColor.content = dark ? '#1b1715' : '#ede7de';
  }

  applyTheme(root.dataset.theme === 'dark');
  themeToggle.hidden = false;
  themeToggle.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    applyTheme(dark);
    try {
      localStorage.setItem('portfolio-theme', root.dataset.theme);
    } catch {
      // The toggle still works when browser storage is unavailable.
    }
  });
}

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

/* Always begin at the top after refreshing */
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

window.addEventListener("pageshow", () => {
  const navigation =
    performance.getEntriesByType("navigation")[0];

  if (navigation?.type === "reload") {
    history.replaceState(
      null,
      "",
      `${location.pathname}${location.search}`
    );

    requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto"
      });
    });
  }
});

/* Project tabs retained for the existing project structure */
const tabs = [
  ...document.querySelectorAll('[role="tab"]')
];

const panels = [
  ...document.querySelectorAll('[role="tabpanel"]')
];

function activateTab(tab) {
  tabs.forEach((item) => {
    item.setAttribute(
      "aria-selected",
      String(item === tab)
    );
  });

  panels.forEach((panel) => {
    const active =
      panel.id === tab.getAttribute("aria-controls");

    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    activateTab(tab);
  });

  tab.addEventListener("keydown", (event) => {
    const navigationKeys = [
      "ArrowDown",
      "ArrowRight",
      "ArrowUp",
      "ArrowLeft"
    ];

    if (!navigationKeys.includes(event.key)) {
      return;
    }

    event.preventDefault();

    const step = [
      "ArrowDown",
      "ArrowRight"
    ].includes(event.key)
      ? 1
      : -1;

    const next =
      tabs[
        (index + step + tabs.length) %
          tabs.length
      ];

    next.focus();
    activateTab(next);
  });
});

/* Scroll reveal animations */
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const revealItems = [
  ...document.querySelectorAll(".reveal")
];

if (
  reducedMotion ||
  !("IntersectionObserver" in window)
) {
  revealItems.forEach((item) => {
    item.classList.add("visible");
  });
} else {
  document.body.classList.add("reveal-ready");

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.09
    }
  );

  revealItems.forEach((item, index) => {
    const delay =
      Math.min(index % 3, 2) * 70;

    if (!item.classList.contains("project-reveal")) {
      item.style.transitionDelay = `${delay}ms`;
    }
    revealObserver.observe(item);
  });
}

/* Compact navigation after scrolling */
const topbar =
  document.querySelector(".topbar");

function updateHeader() {
  topbar?.classList.toggle(
    "scrolled",
    window.scrollY > 20
  );
}

updateHeader();

window.addEventListener(
  "scroll",
  updateHeader,
  {
    passive: true
  }
);

/* Highlight only the section currently in view */
const navLinks = [
  ...document.querySelectorAll(
    '.topbar nav a[href^="#"]'
  )
];

const observedSections = navLinks
  .map((link) => {
    return document.querySelector(
      link.getAttribute("href")
    );
  })
  .filter(Boolean);

/* Nothing is selected while viewing the hero */
function clearActiveNavigation() {
  navLinks.forEach((link) => {
    link.classList.remove("active");
    link.removeAttribute("aria-current");
  });
}

function updateActiveNavigation(section) {
  navLinks.forEach((link) => {
    const matches =
      section &&
      link.getAttribute("href") ===
        `#${section.id}`;

    link.classList.toggle(
      "active",
      Boolean(matches)
    );

    if (matches) {
      link.setAttribute(
        "aria-current",
        "page"
      );
    } else {
      link.removeAttribute(
        "aria-current"
      );
    }
  });
}

clearActiveNavigation();

if ("IntersectionObserver" in window) {
  const visibleSections = new Map();

  const sectionObserver =
    new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.set(
              entry.target,
              entry.intersectionRatio
            );
          } else {
            visibleSections.delete(
              entry.target
            );
          }
        });

        const activeSection = [
          ...visibleSections.entries()
        ]
          .sort(
            (first, second) =>
              second[1] - first[1]
          )[0]?.[0];

        if (!activeSection) {
          clearActiveNavigation();
          return;
        }

        updateActiveNavigation(
          activeSection
        );
      },
      {
        rootMargin: "-30% 0px -58%",
        threshold: [0.05, 0.2, 0.5]
      }
    );

  observedSections.forEach((section) => {
    sectionObserver.observe(section);
  });
}

/* Interactive glow inside project cards */
if (
  window.matchMedia(
    "(pointer: fine)"
  ).matches
) {
  document
    .querySelectorAll(".project-card")
    .forEach((card) => {
      card.addEventListener(
        "pointermove",
        (event) => {
          const bounds =
            card.getBoundingClientRect();

          card.style.setProperty(
            "--mx",
            `${
              event.clientX -
              bounds.left
            }px`
          );

          card.style.setProperty(
            "--my",
            `${
              event.clientY -
              bounds.top
            }px`
          );
        }
      );
    });
}
/* Start the peek as soon as the Engineering Focus card finishes its entrance. */
const luffySticker = document.querySelector('.luffy-peek img');
const introDialog = document.getElementById('swishy-intro');
const focusCard = document.querySelector('.hero-signal');
const stickerReady = luffySticker?.decode().catch(() => {});

async function startLuffyPeek() {
  if (!reducedMotion) {
    const cardEntrance = (focusCard?.getAnimations?.() ?? [])
      .filter((animation) => ['opacity', 'transform'].includes(animation.transitionProperty))
      .map((animation) => animation.finished);

    await Promise.allSettled([stickerReady, ...cardEntrance]);

    // Give the fully rendered card a brief beat before starting the peek.
    await new Promise((resolve) => window.setTimeout(resolve, 90));
  }
  document.documentElement.classList.add('hero-settled');

  playLuffyYo(false);
}

// Luffy's wave: fade in, hold about 0.85s, fade out. Replayable from the status pill or the palette.
const luffyPeek = document.querySelector('.luffy-peek');
const luffyGif = luffyPeek?.querySelector('img');
const luffyGifBase = luffyGif ? luffyGif.getAttribute('src').split('?')[0] : '';
let luffyTimer;
function playLuffyYo(replay) {
  if (!luffyPeek || reducedMotion) return;
  window.clearTimeout(luffyTimer);
  luffyPeek.classList.remove('is-visible', 'is-gone');
  luffyPeek.classList.toggle('is-replay', replay);
  // A fresh query string makes the browser restart the GIF from frame 1
  if (luffyGif) luffyGif.src = `${luffyGifBase}?t=${Date.now()}`;
  void luffyPeek.offsetWidth;
  requestAnimationFrame(() => luffyPeek.classList.add('is-visible'));
  luffyTimer = window.setTimeout(() => {
    luffyPeek.classList.remove('is-visible');
    luffyPeek.classList.add('is-gone');
  }, 950);
}
document.addEventListener('luffy-yo', () => playLuffyYo(true));

// The Amherst status pill replays the wave on click, Enter or Space
const helloPill = document.querySelector('.hello-strip');
if (helloPill) {
  if (reducedMotion) {
    helloPill.setAttribute('role', 'group');
    helloPill.removeAttribute('tabindex');
    helloPill.removeAttribute('title');
  } else {
    helloPill.addEventListener('click', () => playLuffyYo(true));
    helloPill.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playLuffyYo(true); }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (introDialog?.open) {
    introDialog.addEventListener('close', startLuffyPeek, { once: true });
  } else {
    startLuffyPeek();
  }
}, { once: true });


/* Hollow Purple band: dark entrance, spheres close in, arc, blackout, blast */
(() => {
  const band = document.getElementById('hollow');
  if (!band) return;
  const stage = band.querySelector('.pb-stage');
  const bolts = band.querySelectorAll('.pb-bolt path');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, state = 'idle';
  const set = (k, v) => band.style.setProperty(k, typeof v === 'number' ? v.toFixed(3) : v);
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const reset = () => {
    cancelAnimationFrame(raf); state = 'idle'; const v0 = band.querySelector('.pb-video'); if (v0) { v0.pause(); v0.currentTime = 0; }
    set('--p', 0); set('--o', 0); set('--eb', 1); set('--er', 1);
    band.classList.remove('dark', 'blackout', 'boom', 'fired');
    bolts.forEach((b) => b.setAttribute('d', ''));
  };
  const bolt = (p) => {
    if (p < 0.2) { bolts.forEach((b) => b.setAttribute('d', '')); return; }
    const W = 900, xr = W * (0.14 + 0.36 * p), xb = W * (0.86 - 0.36 * p), y = 95, n = 9;
    bolts.forEach((b, j) => {
      let d = 'M' + xr.toFixed(0) + ' ' + y;
      for (let i = 1; i < n; i++) {
        const x = xr + (xb - xr) * i / n, amp = (10 + 30 * p) * (j ? 1.6 : 1);
        d += ' L' + x.toFixed(0) + ' ' + (y + (Math.random() - 0.5) * amp).toFixed(0);
      }
      b.setAttribute('d', d + ' L' + xb.toFixed(0) + ' ' + y);
    });
  };
  const video = band.querySelector('.pb-video');
  const finish = () => {
    if (state !== 'run') return;
    state = 'boom';
    band.classList.add('boom');
    setTimeout(() => {
      if (state !== 'boom') return;
      band.classList.remove('dark');
      band.classList.add('fired'); state = 'done';
    }, 1100);
  };
  const run = () => {
    state = 'run';
    band.classList.add('dark');
    if (!video) { setTimeout(finish, 800); return; }
    video.currentTime = 0;
    video.onended = finish;
    const watch = () => {
      if (state !== 'run') return;
      if (video.duration && video.currentTime >= video.duration - 0.06) { finish(); return; }
      raf = requestAnimationFrame(watch);
    };
    const pr = video.play();
    if (pr && pr.catch) pr.catch(() => setTimeout(finish, 600));
    raf = requestAnimationFrame(watch);
    setTimeout(finish, (video.duration || 4.3) * 1000 + 2500);
  };
  if (video) video.load();
  const check = () => {
    const r = band.getBoundingClientRect(), vh = window.innerHeight;
    const center = r.top + r.height / 2;
    const visible = r.bottom > 0 && r.top < vh;
    if (state === 'idle' && center < vh * 0.78 && center > vh * 0.1) {
      if (still) { set('--p', 1); band.classList.add('fired'); state = 'done'; } else run();
    } else if (!visible && state !== 'idle') reset();
  };
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  check();
})();


// Hero status card: status line and Eastern time
(() => {
  const t = document.getElementById('amh-time');
  const s = document.getElementById('amh-status');
  if (!t || !s) return;
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
  function tick() {
    const p = Object.fromEntries(fmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
    const h = Number(p.hour) % 24, m = Number(p.minute), mins = h * 60 + m;
    t.textContent = `${h % 12 || 12}:${p.minute} ${h < 12 ? 'AM' : 'PM'} ET`;
    s.textContent =
      mins < 360 ? '😴 Asleep. Or maybe not, maybe one more episode.' :
      mins < 540 ? '☕ Coffee first, then code.' :
      mins < 960 ? '💻 At my desk, building things.' :
      mins < 1170 ? '⚡ Deep in code. Say hi anyway.' :
      mins < 1350 ? '🎧 Winding down, probably with music on.' :
      '🌙 Late night, one more commit.';
  }
  tick();
  setInterval(tick, 30000);
})();

// Jujutsu section: game-menu that steps through five techniques
(() => {
  const dx = document.getElementById('domain');
  if (!dx) return;
  const menu = document.getElementById('dx-menu');
  const hl = document.getElementById('dx-hl');
  const stg = document.getElementById('dx-stg');
  const sp = document.getElementById('dx-sp');
  const items = [...menu.querySelectorAll('.dx-it')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0, paused = false, locked = false, timer = null, visible = false;

  const cv = document.getElementById('dx-cv');
  let hpStop = null, hpTimer = null;
  function clearCv() { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); }
  function sizeCv() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W: r.width, H: r.height };
  }
  function stopHP() { clearTimeout(hpTimer); if (hpStop) hpStop(); hpStop = null; clearCv(); }
  function orb(ctx, x, y, r, core, mid, outer) {
    const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
    g.addColorStop(0, core); g.addColorStop(0.32, mid); g.addColorStop(0.68, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function bolt(ctx, x1, y1, x2, y2, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x1, y1);
    for (let i = 1; i < 6; i++) { const t = i / 6; ctx.lineTo(x1 + (x2 - x1) * t + (Math.random() - 0.5) * 14, y1 + (y2 - y1) * t + (Math.random() - 0.5) * 14); }
    ctx.lineTo(x2, y2); ctx.stroke();
  }
  const PURPLE = ['#ffffff', 'rgba(192,132,252,0.95)', 'rgba(107,33,168,0.65)'];
  function staticHP() { const { ctx, W, H } = sizeCv(); orb(ctx, W * 0.5, H - 100, 38, ...PURPLE); }
  function playHP() {
    const { ctx, W, H } = sizeCv(), cx = W * 0.5, cy = H - 100, mergeTime = 0.65, DISP = 0.9;
    const sparks = []; let start = null, raf, burst = false;
    function frame(ts) {
      if (!visible) { raf = requestAnimationFrame(frame); return; }
      if (!start) start = ts;
      const t = (ts - start) / 1000;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (t < mergeTime) {
        const p = t / mergeTime, ease = Math.pow(p, 1.7), offset = (1 - ease) * (W * 0.36);
        const waveY = Math.sin(p * Math.PI * 2) * (1 - p) * 10;
        const bx = cx - offset, by = cy - waveY, rx = cx + offset, ry = cy + waveY;
        sparks.push({ x: bx, y: by, vx: -1 - Math.random() * 1.5, vy: (Math.random() - 0.5) * 2, life: 1, rgb: '59,130,246' },
                    { x: rx, y: ry, vx: 1 + Math.random() * 1.5, vy: (Math.random() - 0.5) * 2, life: 1, rgb: '239,68,68' });
        if (p > 0.45) bolt(ctx, bx, by, rx, ry, 'rgba(192,132,252,0.85)');
        const size = 26 + p * 6;
        orb(ctx, bx, by, size, '#ffffff', 'rgba(56,189,248,0.95)', 'rgba(29,78,216,0.5)');
        orb(ctx, rx, ry, size, '#ffffff', 'rgba(248,113,113,0.95)', 'rgba(185,28,28,0.5)');
      } else {
        const post = t - mergeTime;
        if (post < 0.45) {
          const rp = post / 0.45;
          ctx.beginPath(); ctx.arc(cx, cy, 12 + rp * 110, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(216,180,254,${1 - rp})`; ctx.lineWidth = 3.5 * (1 - rp); ctx.stroke();
        }
        if (post < DISP && Math.random() < 0.75) {
          const a = Math.random() * Math.PI * 2, d = 12 + Math.random() * 16;
          sparks.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: Math.cos(a) * (0.6 + Math.random() * 1.4), vy: Math.sin(a) * (0.6 + Math.random() * 1.4), life: 1, rgb: '168,85,247' });
        }
        if (post < DISP && Math.random() < 0.45) {
          const a1 = Math.random() * Math.PI * 2, a2 = a1 + 1.8;
          bolt(ctx, cx + Math.cos(a1) * 18, cy + Math.sin(a1) * 18, cx + Math.cos(a2) * 24, cy + Math.sin(a2) * 24, 'rgba(233,213,255,0.8)');
        }
        const pop = post < 0.18 ? 1 + Math.sin((post / 0.18) * Math.PI) * 0.35 : 1;
        if (post >= DISP && !burst) {
          burst = true;
          for (let n = 0; n < 48; n++) {
            const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3.2;
            sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, life: 1, d: 0.02 + Math.random() * 0.012, rgb: n % 3 ? '168,85,247' : '216,180,254' });
          }
        }
        const k = post < DISP ? 1 : Math.max(0, 1 - (post - DISP) / 0.35);
        if (k > 0) { ctx.globalAlpha = k; orb(ctx, cx, cy, (38 + Math.sin(t * 28) * 3) * pop * (0.4 + 0.6 * k), ...PURPLE); ctx.globalAlpha = 1; }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.life -= s.d || 0.04;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(${s.rgb},${s.life})`; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2); ctx.fill();
      }
      if (t - mergeTime > DISP + 0.35 && sparks.length === 0) { clearCv(); return; }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  function burst() {
    if (reduce) return;
    const r = dx.getBoundingClientRect(), s = stg.getBoundingClientRect();
    const cx = s.left - r.left + s.width * 0.5, cy = s.top - r.top + s.height * 0.5;
    sp.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    sp.innerHTML = '';
    for (let a = 0; a < 36; a++) {
      const t = a / 36 * Math.PI * 2, l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const r2 = 360 + (a % 3) * 70;
      l.setAttribute('x1', cx + Math.cos(t) * 110); l.setAttribute('y1', cy + Math.sin(t) * 110);
      l.setAttribute('x2', cx + Math.cos(t) * r2); l.setAttribute('y2', cy + Math.sin(t) * r2);
      l.style.transformOrigin = `${cx}px ${cy}px`;
      sp.appendChild(l);
    }
    sp.classList.remove('b'); void sp.getBoundingClientRect(); sp.classList.add('b');
  }
  function select(k, withBurst) {
    idx = k;
    items.forEach((el, j) => { el.classList.toggle('on', j === k); el.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
    hl.style.top = items[k].offsetTop + 'px';
    hl.style.height = items[k].offsetHeight + 'px';
    const el = items[k];
    document.getElementById('dx-big').textContent = el.textContent;
    document.getElementById('dx-ln').textContent = el.dataset.line;
    document.getElementById('dx-tg').textContent = el.dataset.tag;
    const fx = el.dataset.fx !== undefined ? +el.dataset.fx : k;
    stg.dataset.k = fx;
    menu.dataset.k = fx;
    items.forEach((b, j) => { b.tabIndex = j === k ? 0 : -1; });
    stg.classList.remove('go'); void stg.offsetWidth; stg.classList.add('go');
    dx.classList.remove('hp'); void dx.offsetWidth; if (fx === 3 && !reduce) dx.classList.add('hp');
    stopHP();
    if (fx === 3) { if (reduce) staticHP(); else hpTimer = setTimeout(() => { hpStop = playHP(); }, 500); }
    if (withBurst) burst();
  }
  function tick() { if (!paused && !locked && visible) { const n = (idx + 1) % items.length; select(n, n === 0); } }
  items.forEach((el, k) => {
    el.addEventListener('mouseenter', () => { paused = true; select(k, false); });
    el.addEventListener('mouseleave', () => { paused = false; });
    el.addEventListener('focus', () => { paused = true; if (idx !== k) select(k, false); });
    el.addEventListener('blur', () => { paused = false; });
    el.addEventListener('click', () => { locked = true; select(k, false); });
    el.addEventListener('keydown', (e) => {
      const last = items.length - 1;
      let n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (k + 1) % items.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (k + last) % items.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = last;
      if (n === null) return;
      e.preventDefault();
      locked = true;
      items[n].focus();
    });
  });
  select(0, false);
  window.addEventListener('resize', () => { hl.style.top = items[idx].offsetTop + 'px'; hl.style.height = items[idx].offsetHeight + 'px'; });
  if (!('IntersectionObserver' in window)) return;
  let first = true;
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible && first) { first = false; select(0, true); }
    if (visible && !reduce && !timer) timer = setInterval(tick, 2500);
    if (!visible && timer) { clearInterval(timer); timer = null; }
  }, { threshold: 0.35 }).observe(dx);
})();

// Email links: shockwave ripple with a small damped shake
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const main = document.getElementById('main');
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    ['', 's2'].forEach((cls) => {
      const r = document.createElement('span');
      r.className = `shock ${cls}`.trim();
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      r.setAttribute('aria-hidden', 'true');
      document.body.appendChild(r);
      r.addEventListener('animationend', () => r.remove());
    });
    if (main && main.animate) {
      main.animate(
        [{ translate: '0 0' }, { translate: '2px -2px' }, { translate: '-2px 1px' }, { translate: '1px -1px' }, { translate: '-1px 0' }, { translate: '0 0' }],
        { duration: 320, easing: 'ease-out' }
      );
    }
  });
})();

// Command palette (Cmd+K / Ctrl+K)
(() => {
  const dlg = document.getElementById('cmdk');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const inp = document.getElementById('cmdk-in');
  const list = document.getElementById('cmdk-ls');
  const toast = document.getElementById('cmdk-toast');
  const openBtn = document.getElementById('cmdk-open');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const keyLabel = document.getElementById('cmdk-key');
  if (keyLabel && !isMac) keyLabel.textContent = 'Ctrl K';
  const go = (id) => () => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(say.t);
    say.t = setTimeout(() => toast.classList.remove('show'), 2000);
  };
  const mailLink = () => document.querySelector('a[href^="mailto:"]');
  const cmds = [
    ['/experience', 'Jump to experience', go('experience')],
    ['/projects', 'Jump to projects', go('projects')],
    ['/offtheclock', '⛩️ Off the Clock (Easter egg)', go('domain')],
    ['/yo', "Replay Luffy's Yo!", () => {
      document.getElementById('top')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      window.setTimeout(() => document.dispatchEvent(new Event('luffy-yo')), reducedMotion ? 0 : 450);
    }],
    ['/theme', 'Switch light or dark', () => { const t = document.querySelector('.theme-toggle'); if (t) t.click(); }],
    ['/email', 'Copy my email', () => {
      const a = mailLink();
      const addr = a ? a.getAttribute('href').replace(/^mailto:/, '') : '';
      if (!addr) return;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(() => say('Email copied'), () => say(addr));
      else say(addr);
      if (!reduce) ['', 's2'].forEach((cls) => {
        const r = document.createElement('span');
        r.className = `shock ${cls}`.trim();
        r.style.left = `${innerWidth / 2}px`;
        r.style.top = `${innerHeight / 2}px`;
        r.setAttribute('aria-hidden', 'true');
        document.body.appendChild(r);
        r.addEventListener('animationend', () => r.remove());
      });
    }],
  ];
  let shown = cmds, sel = 0;
  const run = (i) => {
    const c = shown[i];
    if (!c) return;
    dlg.close();
    setTimeout(c[2], 60);
  };
  const draw = () => {
    list.innerHTML = '';
    if (!shown.length) {
      const li = document.createElement('li');
      li.className = 'cmdk-none';
      li.textContent = 'No matching command';
      list.appendChild(li);
      return;
    }
    shown.forEach((c, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === sel));
      const code = document.createElement('code');
      code.textContent = c[0];
      const span = document.createElement('span');
      span.textContent = c[1];
      li.append(code, span);
      li.addEventListener('click', () => run(i));
      li.addEventListener('mousemove', () => { if (sel !== i) { sel = i; draw(); } });
      list.appendChild(li);
    });
  };
  const open = () => {
    inp.value = '';
    shown = cmds;
    sel = 0;
    draw();
    if (!dlg.open) dlg.showModal();
    inp.focus();
  };
  if (openBtn) openBtn.addEventListener('click', open);
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dlg.open) dlg.close(); else open();
    }
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  inp.addEventListener('input', () => {
    const t = inp.value.toLowerCase().replace(/^\//, '').trim();
    shown = cmds.filter((c) => `${c[0]} ${c[1]}`.toLowerCase().includes(t));
    sel = 0;
    draw();
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });
})();


// Inline contact form. Set WEB3FORMS_KEY (free key from web3forms.com) to deliver straight to your inbox;
// until then the form falls back to opening the visitor's mail app with the message filled in.
(() => {
  const WEB3FORMS_KEY = '';
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-status');
  if (!form) return;
  const say = (t) => { if (status) status.textContent = t; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    const btn = form.querySelector('button[type="submit"]');
    const mail = document.querySelector('a[href^="mailto:"]')?.getAttribute('href').replace('mailto:', '').split('?')[0];
    if (!WEB3FORMS_KEY) {
      const body = `${data.get('message')}\n\n${data.get('name')} (${data.get('email')})`;
      window.location.href = `mailto:${mail}?subject=${encodeURIComponent('Message from ' + data.get('name'))}&body=${encodeURIComponent(body)}`;
      say('Opening your mail app...');
      return;
    }
    btn.disabled = true;
    say('Sending...');
    data.append('access_key', WEB3FORMS_KEY);
    data.append('subject', `Portfolio message from ${data.get('name')}`);
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      const out = await res.json();
      if (out.success) { say("Sent! I'll reply soon."); form.reset(); }
      else say('Something went wrong. Please use the Email me button.');
    } catch {
      say('Network error. Please use the Email me button.');
    } finally {
      btn.disabled = false;
    }
  });
})();


// Skills deck: gentle 3D tilt and foil shine that follows the pointer
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tcg-card[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.transform = `rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 10}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
})();


// Hero topology simulator: tabs swap the trace and pulse down the steps
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const traces = {
    sec: [
      ['Fetch & verify SEC filings', 'Python computes the changes from EDGAR data'],
      ['MCP default-deny gateway', 'Checks requests · human approval for sensitive actions'],
      ['Grounded report + redacted audit', 'Gemini or Groq drafts from verified figures']
    ],
    rag: [
      ['OpenAlex hybrid retrieval', 'BM25 + MiniLM (0.4 weight · 83.7% Recall@10)'],
      ['LangGraph relevance gate', 'Rewrites the query at most once'],
      ['Cited synthesis or abstention', 'Cited excerpts, or abstains when evidence is weak']
    ]
  };
  const tabs = document.querySelectorAll('.sim-tab');
  const steps = document.querySelectorAll('#topology-body .flow-step');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((t) => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-pressed', String(t === tab)); });
    (traces[tab.dataset.trace] || traces.sec).forEach(([title, sub], i) => {
      const t = document.getElementById(`step-${i + 1}-title`);
      const s = document.getElementById(`step-${i + 1}-sub`);
      if (t) t.textContent = title;
      if (s) s.textContent = sub;
    });
    steps.forEach((st) => st.classList.remove('is-pulsed'));
    steps.forEach((st, i) => window.setTimeout(() => st.classList.add('is-pulsed'), reduce ? 0 : i * 160));
  }));
})();

// Hero background: constellation of drifting nodes with a cursor field (repels close nodes, links nearby ones)
(() => {
  const canvas = document.getElementById('hero-signal-canvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const mouse = { x: -999, y: -999 };
  let W = 0, H = 0, running = true, color = '138, 95, 54', frame = 0;
  const nodes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.0008, vy: (Math.random() - 0.5) * 0.0008, ox: 0, oy: 0 }));
  const resize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
  const readColor = () => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim();
    if (/^#[0-9a-f]{6}$/i.test(hex)) color = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');
  };
  resize(); readColor();
  window.addEventListener('resize', resize);
  hero.addEventListener('mousemove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([en]) => { running = en.isIntersecting; if (running) requestAnimationFrame(draw); }).observe(hero);
  function draw(t) {
    if (!running) return;
    if (frame++ % 120 === 0) readColor();
    ctx.clearRect(0, 0, W, H);
    const pos = nodes.map((n) => {
      n.x = (n.x + n.vx + 1) % 1; n.y = (n.y + n.vy + 1) % 1;
      let px = n.x * W + n.ox, py = n.y * H + n.oy;
      const dx = px - mouse.x, dy = py - mouse.y, dm = Math.hypot(dx, dy);
      if (dm < 110 && dm > 0.1) { const f = (1 - dm / 110) * 2.2; n.ox += (dx / dm) * f; n.oy += (dy / dm) * f; }
      n.ox *= 0.94; n.oy *= 0.94;
      return [px, py, dm];
    });
    for (let i = 0; i < pos.length; i++) {
      const [ax, ay, dm] = pos[i];
      ctx.fillStyle = `rgba(${color}, 0.55)`;
      ctx.beginPath(); ctx.arc(ax, ay, 3, 0, Math.PI * 2); ctx.fill();
      for (let j = i + 1; j < pos.length; j++) {
        const d = Math.hypot(ax - pos[j][0], ay - pos[j][1]);
        if (d < 120) { ctx.strokeStyle = `rgba(${color}, ${(1 - d / 120) * 0.28})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(pos[j][0], pos[j][1]); ctx.stroke(); }
      }
      if (dm < 170) { ctx.strokeStyle = `rgba(${color}, ${(1 - dm / 170) * 0.6})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
    if (mouse.x > -900) {
      const pulse = 16 + 6 * Math.sin((t || 0) / 380);
      ctx.strokeStyle = `rgba(${color}, 0.5)`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, pulse, 0, Math.PI * 2); ctx.stroke();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

// Skill matrix: hover, focus or tap a tool to light the projects that used it
(() => {
  const nodes = document.querySelectorAll('.proj-node');
  const how = document.getElementById('shipped-how');
  const tools = document.querySelectorAll('.m-tool');
  let pinned = null;
  const show = (btn) => {
    const t = (btn.dataset.used || '').split(',');
    nodes.forEach((n) => n.classList.toggle('is-lit', t.includes(n.dataset.proj)));
    if (how) how.textContent = btn.dataset.how ? `${btn.textContent.trim()}: ${btn.dataset.how}` : '';
  };
  const clear = () => {
    if (pinned) return show(pinned);
    nodes.forEach((n) => n.classList.remove('is-lit'));
    if (how) how.textContent = '';
  };
  tools.forEach((btn) => {
    btn.addEventListener('mouseenter', () => show(btn));
    btn.addEventListener('focus', () => show(btn));
    btn.addEventListener('mouseleave', clear);
    btn.addEventListener('blur', clear);
    btn.addEventListener('click', () => {
      tools.forEach((b) => b.classList.remove('is-pinned'));
      if (pinned === btn) { pinned = null; } else { pinned = btn; btn.classList.add('is-pinned'); }
      clear();
      if (pinned) show(pinned);
    });
  });
})();

// Project rail: scroll-spy highlight and smooth-scroll on click
(() => {
  const links = [...document.querySelectorAll('.rail-link')];
  const cards = [...document.querySelectorAll('.projects-stack .case-row')];
  if (!links.length || !cards.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mark = (id) => links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
  links.forEach((l) => l.addEventListener('click', (e) => {
    const t = document.getElementById(l.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    mark(t.id);
  }));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) mark(en.target.id); }), { rootMargin: '-35% 0px -55% 0px' });
    cards.forEach((c) => io.observe(c));
  }
  mark(cards[0].id);
})();

// Stack diagram: hovering a layer lights its row, and the other way round
(() => {
  const nodes = [...document.querySelectorAll('.viz-node')];
  const rows = [...document.querySelectorAll('.tier-row')];
  if (!nodes.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('.viz-packet')?.remove();
  const light = (l) => {
    nodes.forEach((n) => n.classList.toggle('is-lit', n.dataset.layer === l));
    rows.forEach((r) => r.classList.toggle('is-lit', r.dataset.layer === l));
  };
  light('4');
  [...nodes, ...rows].forEach((el) => {
    el.addEventListener('mouseenter', () => light(el.dataset.layer));
    el.addEventListener('focusin', () => light(el.dataset.layer));
  });
})();

// Diagram pulses: drop the moving dots for reduced motion
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.arch-svg .pulse').forEach((p) => p.remove());

/* Benchmark bars fill to their data-width when scrolled into view */
(() => {
  const fills = document.querySelectorAll('.bench-fill[data-width]');
  if (!fills.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    fills.forEach((b) => (b.style.width = b.dataset.width));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.bench-fill[data-width]').forEach((b) => (b.style.width = b.dataset.width));
      io.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.benchmark-card').forEach((c) => io.observe(c));
})();

/* Hero focus card: pillar tabs, auto-cycling until the visitor interacts */
(() => {
  const tabs = Array.from(document.querySelectorAll('.focus-tab'));
  if (!tabs.length) return;
  const show = (tab) => {
    tabs.forEach((x) => { const on = x === tab; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
    document.querySelectorAll('.focus-panel').forEach((p) => { const on = p.id === tab.dataset.target; p.hidden = !on; p.classList.toggle('is-active', on); });
  };
  let timer = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  tabs.forEach((tab) => tab.addEventListener('click', () => { stop(); show(tab); }));
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let i = 0;
    timer = setInterval(() => { i = (i + 1) % tabs.length; show(tabs[i]); }, 7000);
    const card = document.querySelector('.hero-signal');
    if (card) { card.addEventListener('mouseenter', stop); card.addEventListener('focusin', stop); }
  }
})();

/* Hero: gentle card tilt */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const card = document.querySelector('.hero-signal');
  if (card && !reduce) {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)';
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  }
})();

/* Hero command line and 2026 wrapped story (delegated, so it works wherever the markup sits) */
(() => {
  let wIdx = 0;
  const modalEl = () => document.getElementById('wrapped-modal');
  const setSlide = (idx) => {
    const modal = modalEl();
    const card = document.getElementById('wrapped-card');
    if (!modal || !card) return;
    const slides = Array.from(modal.querySelectorAll('.wrapped-slide'));
    const bars = Array.from(modal.querySelectorAll('.w-bar'));
    const prev = document.getElementById('w-prev');
    const next = document.getElementById('w-next');
    if (!slides.length) return;
    wIdx = Math.max(0, Math.min(idx, slides.length - 1));
    modal.hidden = false;
    modal.style.display = 'grid';
    card.dataset.themeSlide = String(wIdx);
    slides.forEach((s, i) => { s.hidden = i !== wIdx; s.classList.toggle('is-active', i === wIdx); });
    bars.forEach((b, i) => b.classList.toggle('is-active', i <= wIdx));
    if (prev) prev.style.visibility = wIdx === 0 ? 'hidden' : 'visible';
    if (next) {
      const last = wIdx === slides.length - 1;
      next.textContent = last ? '\u21bb Replay' : 'Next \u2192';
      next.dataset.action = last ? 'replay' : 'next';
    }
  };
  const closeWrapped = () => { const m = modalEl(); if (m) { m.hidden = true; m.style.display = 'none'; } };
  const advance = () => { const n = document.getElementById('w-next'); setSlide(n && n.dataset.action === 'replay' ? 0 : wIdx + 1); };
  const runCmd = (raw) => {
    const cmd = (raw || '').trim().toLowerCase();
    const out = document.getElementById('cli-output');
    if (!cmd) return;
    if (cmd.includes('wrap') || cmd === '2026') { if (out) out.hidden = true; setSlide(0); return; }
    if (out) { out.hidden = false; out.textContent = 'Unknown command "' + cmd + '". Try typing: wrapped'; }
  };
  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'hero-cli-form') {
      e.preventDefault();
      const input = document.getElementById('hero-cli-input');
      runCmd(input ? input.value : '');
      if (input) input.value = '';
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('[data-open-wrapped]')) { setSlide(0); return; }
    const chip = e.target.closest && e.target.closest('.cli-chip');
    if (chip) { runCmd(chip.dataset.cmd); return; }
    if (e.target.closest('#w-next')) { advance(); return; }
    if (e.target.closest('#w-prev')) { setSlide(wIdx - 1); return; }
    if (e.target.closest('#wrapped-close') || e.target.id === 'wrapped-modal') closeWrapped();
  });
  document.addEventListener('keydown', (e) => {
    const m = modalEl();
    if (!m || m.hidden) return;
    if (e.key === 'Escape') closeWrapped();
    if (e.key === 'ArrowRight') advance();
    if (e.key === 'ArrowLeft' && wIdx > 0) setSlide(wIdx - 1);
  });
})();

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-copy-email]');if(!b)return;var a=document.querySelector('a[href^="mailto:"]');if(!a)return;var m=a.getAttribute('href').replace('mailto:','').split('?')[0];var done=function(){var t=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=t},1600)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(m).then(done,function(){})}else{var x=document.createElement('textarea');x.value=m;document.body.appendChild(x);x.select();try{document.execCommand('copy');done()}catch(_){}document.body.removeChild(x)}});

(function(){var n={4:'L4 // Hybrid BM25 + dense retrieval, LangGraph verification, and MCP tool policies',3:'L3 // PyTorch training, Qwen3 LoRA fine-tuning, and YOLOv5 object detection',2:'L2 // FastAPI services, PySpark indexing, Airflow and Temporal workflows, and Databricks SQL',1:'L1 // Python, TypeScript, Java, PostgreSQL/Oracle, Docker, AWS, and pytest/Selenium CI/CD'};var el=document.getElementById('stack-live-note');if(!el)return;document.querySelectorAll('.tier-row').forEach(function(r){var set=function(){el.textContent=n[r.dataset.layer]||''};r.addEventListener('mouseenter',set);r.addEventListener('click',set);r.addEventListener('focusin',set)})})();

/* Click or any key skips the greeting */
(() => {
  const d = document.getElementById('swishy-intro');
  if (!d) return;
  const skip = () => { if (d.open) d.close(); };
  d.addEventListener('click', skip);
  document.addEventListener('keydown', () => { if (d.open) skip(); });
})();


// Experience rows: cursor-following spotlight
document.querySelectorAll('.career-item').forEach((row) => {
  row.addEventListener('mousemove', (e) => {
    const r = row.getBoundingClientRect();
    row.style.setProperty('--mx', `${e.clientX - r.left}px`);
    row.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Experience: scroll-driven beam, plus subtle card tilt
(() => {
  const rail = document.querySelector('.career-rail');
  const beam = rail && rail.querySelector('.exp-scroll-beam');
  if (beam) {
    const upd = () => {
      const r = rail.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (window.innerHeight * 0.65 - r.top) / r.height));
      beam.style.height = `calc((100% - 3.6rem) * ${pct.toFixed(3)})`;
    };
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.career-item, .education .degree').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 860) return;
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -3;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 3;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
})();

// Stat roll-ups when numbers scroll into view
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const ok = /^[^\d.-]*\d+(\.\d+)?(%| F1| \/ \d+|% .*)?$/;
  const els = [...document.querySelectorAll('.etm-metric-pill, .browser-mockup .ui-val, .degree strong')].filter((el) => ok.test(el.textContent.trim()));
  const run = (el) => {
    const raw = el.textContent.trim();
    const m = raw.match(/^([^\d.-]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!m) return;
    const target = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 850), e = 1 - Math.pow(1 - t, 3);
      el.textContent = t < 1 ? `${m[1]}${(target * e).toFixed(dec)}${m[3]}` : raw;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
})();

// Project screenshots: click to enlarge
(() => {
  const els = () => ({ lb: document.getElementById('shot-lightbox'), img: document.getElementById('lb-img') });
  const close = () => { const { lb } = els(); if (lb) lb.classList.remove('is-open'); };
  document.addEventListener('click', (e) => {
    const { lb, img: lbImg } = els();
    if (!lb || !lbImg) return;
    if (e.target.closest('#lb-close') || e.target.closest('#shot-lightbox')) { close(); return; }
    const img = e.target.closest && e.target.closest('.browser-mockup img.feat-shot');
    if (!img) return;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || 'Project screenshot';
    lb.classList.add('is-open');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

/* Skill chips: "Used in" proof tooltips (only facts from my own projects and S&P role) */
(() => {
  const proof = {
    'BM25 & Hybrid Search': 'Hybrid Search & Secure RAG',
    'Dense Retrieval': 'Hybrid Search & Secure RAG',
    'Sentence Transformers': 'Hybrid Search · FocusFeed · MedToolTox',
    'RAG': 'Hybrid Search & Secure RAG',
    'LangGraph': 'Hybrid Search & Secure RAG',
    'MCP': 'CreditDelta MCP Guardian',
    'Ollama': 'FocusFeed · Hybrid Search',
    'PyTorch': 'F1 Race Vision',
    'scikit-learn': 'MedToolTox',
    'LLMs & LoRA': 'FocusFeed (Qwen3-0.6B LoRA)',
    'Computer Vision (YOLOv8)': 'F1 Race Vision · Road Failures (YOLOv5)',
    'FastAPI': 'FocusFeed · Hybrid Search',
    'React': 'Hybrid Search · S&P Global Ratings',
    'TS': 'Hybrid Search · S&P Global Ratings',
    'PySpark': 'Hybrid Search & Secure RAG',
    'Airflow': 'Hybrid Search & Secure RAG',
    'Temporal': 'FocusFeed',
    'Databricks': 'S&P Global Ratings',
    'Oracle': 'S&P Global Ratings',
    'Java': 'S&P Global Ratings',
    'Selenium': 'S&P Global Ratings',
    'PostgreSQL': 'FocusFeed',
    'Docker': 'CreditDelta · FocusFeed · Hybrid Search',
    'AWS': 'Hybrid Search & Secure RAG',
    'Terraform': 'Hybrid Search & Secure RAG',
    'Python': 'All projects · S&P Global Ratings'
  };
  document.querySelectorAll('#about .tier-chips span').forEach((el) => {
    const label = el.textContent.trim();
    if (proof[label]) el.setAttribute('data-used-in', proof[label]);
  });
})();

/* Logo: default is the rounded nr (assets/logo-1.png). To use the cube permanently, change the src of #nr-logo-img and #site-icon in index.html to logo-3.png / favicon-3.png. Preview: add ?logo=3 to the URL. */
(() => {
  const n = new URLSearchParams(location.search).get('logo');
  if (!['1', '3'].includes(n)) return;
  const img = document.getElementById('nr-logo-img');
  const ico = document.getElementById('site-icon');
  if (img) img.src = 'assets/logo-' + n + '.png?v=2';
  if (ico) ico.href = 'assets/favicon-' + n + '.png?v=2';
})();
