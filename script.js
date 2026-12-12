/* ============================================================
   TryIt Hub — Link in Bio
   Vanilla JS · no dependencies
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     0. HELPERS
     ---------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ----------------------------------------------------------
     1. THEME TOGGLE (dark default, persisted in localStorage)
     ---------------------------------------------------------- */
  const THEME_KEY = 'tryithub-theme';
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);

    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'dark'
      ? 'fa-solid fa-moon'
      : 'fa-solid fa-sun';

    themeToggle.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );

    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        'content',
        theme === 'dark' ? '#0b1120' : '#eef2f9'
      );
    }
  }

  // Read saved preference (guarded — localStorage can throw in private mode)
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (e) {
    /* ignore */
  }

  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  themeToggle.addEventListener('click', function () {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      /* ignore */
    }
  });

  /* ----------------------------------------------------------
     2. TOAST (used by the share fallback)
     ---------------------------------------------------------- */
  const toastEl = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  /* ----------------------------------------------------------
     3. SHARE BUTTON (navigator.share → clipboard fallback)
     ---------------------------------------------------------- */
  const shareBtn = $('#shareBtn');

  const shareData = {
    title: 'TryIt Hub — Myanmar Tech Blog',
    text: 'Apps, Games, AI Tools နဲ့ Tech Tips တွေကို နေ့စဉ် Update လုပ်ပေးနေတယ်။',
    url: window.location.href
  };

  // Legacy clipboard fallback for older browsers / non-secure contexts
  function legacyCopy(text) {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.top = '-9999px';
    document.body.appendChild(tmp);
    tmp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(tmp);
    return ok;
  }

  shareBtn.addEventListener('click', async function () {
    // Native share sheet (mobile)
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        // User cancelled — silently bail out
        if (err && err.name === 'AbortError') return;
      }
    }

    // Clipboard API
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareData.url);
        showToast('Link copied to clipboard ✅');
        return;
      }
    } catch (e) {
      /* fall through */
    }

    // Last resort
    if (legacyCopy(shareData.url)) {
      showToast('Link copied to clipboard ✅');
    } else {
      showToast('Copy failed — please copy the URL manually');
    }
  });

  /* ----------------------------------------------------------
     4. FAKE LIVE MEMBER COUNTER
     Starts at 12,500 and ticks up every 4 seconds.
     ---------------------------------------------------------- */
  const memberEl = $('#memberCount');
  let memberCount = 12500;

  function formatCount(n) {
    if (n >= 1000) {
      return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K+';
    }
    return String(n);
  }

  if (memberEl) {
    memberEl.textContent = formatCount(memberCount);

    setInterval(function () {
      memberCount += Math.floor(Math.random() * 4) + 1; // +1 to +4
      memberEl.textContent = formatCount(memberCount);
    }, 4000);
  }

  /* ----------------------------------------------------------
     5. TELEGRAM CTA CLICK TRACKING
     Placeholder — swap console.log for GA4 / Plausible / etc.
     ---------------------------------------------------------- */
  const telegramCta = $('#telegramCta');

  if (telegramCta) {
    telegramCta.addEventListener('click', function () {
      console.log('[TryIt Hub] Telegram CTA clicked', {
        event: 'telegram_cta_click',
        destination: telegramCta.href,
        timestamp: new Date().toISOString()
      });

      // ---- REPLACE: real analytics call goes here, e.g. ----
      // gtag('event', 'telegram_click', { event_category: 'cta' });
      // plausible('Telegram CTA Click');
    });
  }

  // Also track the highlighted Telegram social button
  const socialTelegram = document.querySelector('.social-btn.is-main');
  if (socialTelegram) {
    socialTelegram.addEventListener('click', function () {
      console.log('[TryIt Hub] Telegram social icon clicked', {
        event: 'telegram_social_click',
        destination: socialTelegram.href
      });
    });
  }

  /* ----------------------------------------------------------
     6. STAGGERED FADE-IN ON LOAD
     ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion) {
    revealEls.forEach(function (el) {
      el.classList.add('visible');
    });
  } else {
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i * 90) + 'ms';
      // Double rAF ensures the initial styles are committed before the
      // transition starts, so the animation always plays.
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.classList.add('visible');
        });
      });
    });
  }

  /* ----------------------------------------------------------
     7. FOOTER YEAR
     ---------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

})();
