import { COUNTRIES, BY_ISO, PINNED_ISO, flag } from '../data/countries';
import { STORAGE_KEY } from './payment-ui.js';

(function () {
  // ---- Config -------------------------------------------------------------
  var form = document.getElementById('reg-form');
  var workerMeta = document.querySelector('meta[name="worker-url"]');
  var WORKER_URL = (form && form.getAttribute('action')) || (workerMeta && workerMeta.content) || '/submit';
  var COHORT_ID = 'mar-2027';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Hero video: hide the still poster once the video plays; respect reduced motion.
  var v = document.getElementById('hero-video'), poster = document.querySelector('.hero .poster');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (v && poster) {
    if (v.tagName === 'VIDEO') {
      v.addEventListener('playing', function () { poster.hidden = true; });
      if (reduce) { v.pause(); v.removeAttribute('autoplay'); }
    } else if (reduce) {
      v.hidden = true;
      v.removeAttribute('src');
    }
  }

  // Mobile buy bar: show only after scrolling past the hero section, and hide it
  // while the tickets or registration form are on screen (it would be redundant
  // there and cover the lowest form field).
  var heroEl = document.querySelector('header.hero');
  var buybar = document.getElementById('mobile-buybar');
  var navEl = document.querySelector('nav.nav');
  if (heroEl && buybar && 'IntersectionObserver' in window) {
    var navH = navEl ? navEl.offsetHeight : 0;
    var pastHero = false;
    var purchaseInView = {};
    function updateBuybar() {
      var inPurchase = Object.keys(purchaseInView).some(function (k) { return purchaseInView[k]; });
      var show = pastHero && !inPurchase;
      buybar.dataset.visible = show ? 'true' : 'false';
      buybar.setAttribute('aria-hidden', show ? 'false' : 'true');
    }
    var heroObs = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        pastHero = !entry.isIntersecting && entry.boundingClientRect.top < navH;
        updateBuybar();
      },
      { rootMargin: '-' + navH + 'px 0px 0px 0px', threshold: 0 }
    );
    heroObs.observe(heroEl);
    var purchaseObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { purchaseInView[entry.target.id] = entry.isIntersecting; });
      updateBuybar();
    }, { threshold: 0 });
    ['tickets', 'register'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) purchaseObs.observe(el);
    });
  } else if (buybar) {
    buybar.dataset.visible = 'true';
    buybar.setAttribute('aria-hidden', 'false');
  }

  // Mobile menu: hamburger toggles the section links below 921px.
  var navToggle = document.getElementById('nav-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  function setMenuOpen(open) {
    if (!navToggle || !mobileMenu || !navEl) return;
    mobileMenu.hidden = !open;
    navEl.dataset.menuOpen = open ? 'true' : 'false';
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    var iconOpen = navToggle.querySelector('.icon-open');
    var iconClose = navToggle.querySelector('.icon-close');
    // SVG elements have no .hidden property, so toggle the attribute directly.
    if (iconOpen) iconOpen.toggleAttribute('hidden', open);
    if (iconClose) iconClose.toggleAttribute('hidden', !open);
    if (open) navEl.dataset.hidden = 'false';
  }
  if (navToggle && mobileMenu && navEl) {
    navToggle.addEventListener('click', function () {
      setMenuOpen(mobileMenu.hidden);
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!mobileMenu.hidden && !navEl.contains(e.target)) setMenuOpen(false);
    });
    window.matchMedia('(min-width: 921px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenuOpen(false);
    });
  }

  // Mobile navbar: hide when scrolling down, show when scrolling up.
  if (navEl) {
    var mobileQuery = window.matchMedia('(max-width: 920px)');
    var lastY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    var ticking = false;

    function updateNavVisibility() {
      ticking = false;
      if (!mobileQuery.matches || navEl.dataset.menuOpen === 'true') {
        navEl.dataset.hidden = 'false';
        lastY = Math.max(0, window.scrollY || window.pageYOffset || 0);
        return;
      }
      var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var rawY = window.scrollY || window.pageYOffset || 0;
      var y = Math.min(maxY, Math.max(0, rawY));
      var navHeight = navEl.offsetHeight || 73;

      if (y <= navHeight) {
        navEl.dataset.hidden = 'false';
        lastY = y;
        return;
      }

      var delta = y - lastY;
      if (Math.abs(delta) < 6) return;

      navEl.dataset.hidden = delta > 0 ? 'true' : 'false';
      lastY = y;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateNavVisibility);
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', updateNavVisibility, { passive: true });
    updateNavVisibility();
  }

  // Countdown to 09:00 WAT, March 20, 2027
  var target = Date.UTC(2027, 2, 20, 8, 0, 0);
  var dEl = document.getElementById('cd-d');
  var hEl = document.getElementById('cd-h');
  var mEl = document.getElementById('cd-m');
  var sEl = document.getElementById('cd-s');
  function tick() {
    var total = Math.floor(Math.max(0, target - Date.now()) / 1000);
    if (dEl) dEl.textContent = Math.floor(total / 86400);
    if (hEl) hEl.textContent = String(Math.floor((total % 86400) / 3600)).padStart(2, '0');
    if (mEl) mEl.textContent = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    if (sEl) sEl.textContent = String(total % 60).padStart(2, '0');
  }
  if (dEl || hEl || mEl || sEl) {
    tick();
    setInterval(tick, 1000);
  }

  // ---- Registration state -------------------------------------------------
  // No prices on this page: the Worker computes the cost and the
  // "Complete your registration" page shows it.
  var MAX_ATTENDEES = 5;
  var LABELS = { inperson: 'In-person', online: 'Online' };
  var currencyTouched = false;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

  // ---- Country Picker ----------------------------------------------------
  function setCC(el, iso) {
    var c = BY_ISO[iso]; if (!c) return;
    var inp = el.querySelector('input[name=cc]');
    if (inp) inp.value = iso;
    var b = el.querySelector('.cc-btn');
    if (b) {
      var fl = b.querySelector('.fl');
      var code = b.querySelector('.code');
      if (fl) fl.textContent = flag(iso);
      if (code) code.textContent = c.dial;
      b.setAttribute('aria-label', 'Country code, ' + c.name + ' ' + c.dial);
    }
  }

  function initCC(el) {
    var btn = el.querySelector('.cc-btn'), pop = el.querySelector('.cc-pop');
    if (!btn || !pop) return;
    var q = pop.querySelector('input'), ul = pop.querySelector('ul');

    function list(term) {
      term = (term || '').trim().toLowerCase().replace(/^\+/, '');
      var curInp = el.querySelector('input[name=cc]');
      var cur = curInp ? curInp.value : 'NG';
      var rows = term
        ? COUNTRIES.filter(function (c) { return c.name.toLowerCase().indexOf(term) > -1 || c.dial.slice(1).indexOf(term) === 0 || c.iso.toLowerCase() === term; })
            .sort(function (a, b) { return (PINNED_ISO.indexOf(a.iso) < 0 ? 99 : PINNED_ISO.indexOf(a.iso)) - (PINNED_ISO.indexOf(b.iso) < 0 ? 99 : PINNED_ISO.indexOf(b.iso)); })
        : PINNED_ISO.map(function (i) { return BY_ISO[i]; }).concat(COUNTRIES.filter(function (c) { return PINNED_ISO.indexOf(c.iso) < 0; }));

      ul.innerHTML = rows.length
        ? rows.map(function (c) {
            return '<li><button type="button" role="option" data-iso="' + c.iso + '" aria-selected="' + (c.iso === cur) + '"><span class="fl">' + flag(c.iso) + '</span><span>' + esc(c.name) + '</span><span class="dc">' + c.dial + '</span></button></li>';
          }).join('')
        : '<li class="none">No matching country</li>';
    }

    function open() { list(''); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); q.value = ''; q.focus(); }
    function close(f) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (f) btn.focus(); }

    btn.addEventListener('click', function () { pop.hidden ? open() : close(); });
    q.addEventListener('input', function () { list(q.value); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var f = ul.querySelector('button'); if (f) f.click(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); var f2 = ul.querySelector('button'); if (f2) f2.focus(); }
    });
    ul.addEventListener('keydown', function (e) {
      var b = document.activeElement;
      if (!b || b.tagName !== 'BUTTON') return;
      var li = b.parentElement;
      if (e.key === 'ArrowDown' && li.nextElementSibling) { e.preventDefault(); li.nextElementSibling.querySelector('button').focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); li.previousElementSibling ? li.previousElementSibling.querySelector('button').focus() : q.focus(); }
    });
    ul.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-iso]');
      if (!b) return;
      setCC(el, b.dataset.iso);
      el.dataset.touched = '1';
      close(true);
      validate(false);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); close(true); }
    });
    document.addEventListener('click', function (e) {
      if (!el.contains(e.target) && !pop.hidden) close();
    });
  }

  // Initialize country pickers
  document.querySelectorAll('[data-cc]').forEach(initCC);


  // ---- Form Management (Astro Form DOM) -----------------------------------
  var guestsEl = document.getElementById('guests');
  var guestTpl = document.getElementById('guest-template');
  var addGuestBtn = document.getElementById('add-guest');
  var guestNote = document.getElementById('guest-note');
  var guestSeq = 0;

  function guestFieldsets() {
    return guestsEl ? Array.prototype.slice.call(guestsEl.querySelectorAll('[data-guest]')) : [];
  }

  function renumberGuests() {
    var list = guestFieldsets();
    list.forEach(function (fs, i) {
      var num = fs.querySelector('[data-guest-num]');
      if (num) num.textContent = String(i + 2);
    });
    var full = list.length >= MAX_ATTENDEES - 1;
    if (addGuestBtn) addGuestBtn.hidden = full;
    if (guestNote) {
      guestNote.textContent = full
        ? 'That’s the maximum of ' + MAX_ATTENDEES + ' people per registration. For larger groups, email info@sonderplace.com.'
        : list.length
          ? 'You can add ' + (MAX_ATTENDEES - 1 - list.length) + ' more. Your group gets 10% off, and all updates go to you.'
          : 'Registering others? Add up to ' + (MAX_ATTENDEES - 1) + ' more people. Groups of 2 or more get 10% off, and all updates go to you.';
    }
    var leg = document.querySelector('#attendee-fieldset-0 legend');
    if (leg) leg.textContent = list.length ? 'Your details (main contact)' : 'Your details';
  }

  function addGuest(focus) {
    if (!guestsEl || !guestTpl || guestFieldsets().length >= MAX_ATTENDEES - 1) return null;
    var frag = guestTpl.content.cloneNode(true);
    var fs = frag.querySelector('[data-guest]');
    var id = 'g' + (++guestSeq);
    fs.id = 'guest-' + id;
    fs.querySelectorAll('input[data-attend]').forEach(function (r) {
      r.name = id + '-attend';
      r.id = id + '-' + r.value;
    });
    fs.querySelectorAll('input[name]:not([data-attend])').forEach(function (inp) { inp.id = id + '-' + inp.name; });
    var removeBtn = fs.querySelector('[data-remove-guest]');
    if (removeBtn) {
      removeBtn.addEventListener('click', function () {
        fs.remove();
        renumberGuests();
        renderSummary();
        validate(false);
        if (addGuestBtn && !addGuestBtn.hidden) addGuestBtn.focus();
      });
    }
    guestsEl.appendChild(frag);
    renumberGuests();
    renderSummary();
    validate(false);
    if (focus) {
      var first = fs.querySelector('input[name="first"]');
      if (first) first.focus();
    }
    return fs;
  }

  if (addGuestBtn) addGuestBtn.addEventListener('click', function () { addGuest(true); });

  // Country select auto-updates country code, and suggests the payment currency
  // until the person picks one themselves.
  document.querySelectorAll('[data-country]').forEach(function (s) {
    s.addEventListener('change', function () {
      var cc = s.closest('fieldset').querySelector('[data-cc]');
      if (cc && !cc.dataset.touched) setCC(cc, s.value);
      if (!currencyTouched) {
        var target = document.getElementById(s.value === 'NG' ? 'cur-ngn' : 'cur-usd');
        if (target) target.checked = true;
      }
    });
  });
  document.querySelectorAll('input[name="currency"]').forEach(function (r) {
    r.addEventListener('change', function () { currencyTouched = true; });
  });

  // Occupation dropdown toggles Employment Level
  document.querySelectorAll('[data-occ]').forEach(function (s) {
    s.addEventListener('change', function () {
      var levelField = s.closest('.fields').querySelector('[data-level]');
      var isEmp = s.value === 'Employed';
      if (levelField) {
        levelField.hidden = !isEmp;
        var levelSelect = levelField.querySelector('select');
        if (!isEmp && levelSelect) {
          clearFieldError(levelSelect);
          levelSelect.value = '';
        }
      }
    });
  });

  function attendanceOf(fs) {
    var r = fs && fs.querySelector('input[type=radio]:checked');
    return r && r.value === 'online' ? 'online' : 'inperson';
  }

  function nameOf(fs) {
    var f = fs.querySelector('[name="first"]'), l = fs.querySelector('[name="last"]');
    return [(f && f.value.trim()) || '', (l && l.value.trim()) || ''].join(' ').trim();
  }

  function renderSummary() {
    var mainFs = document.getElementById('attendee-fieldset-0');
    var all = [mainFs].concat(guestFieldsets()).filter(Boolean);
    var sLines = document.getElementById('s-lines');
    if (sLines) {
      sLines.textContent = '';
      all.forEach(function (fs, i) {
        var row = document.createElement('div');
        row.className = 'row flex justify-between gap-3';
        var who = document.createElement('span');
        who.textContent = nameOf(fs) || (i === 0 ? 'You' : 'Attendee ' + (i + 1));
        var how = document.createElement('span');
        how.className = 'text-(--dark-muted)';
        how.textContent = LABELS[attendanceOf(fs)];
        row.appendChild(who); row.appendChild(how);
        sLines.appendChild(row);
      });
    }
    var discRow = document.getElementById('s-disc-row');
    if (discRow) discRow.hidden = all.length < 2;
  }

  /** Ticket "Select" buttons set the main attendee's format, or add a guest. */
  function select(t) {
    if (t === 'group') {
      if (!guestFieldsets().length) addGuest(false);
    } else {
      var radio = document.getElementById(t === 'online' ? 'a1-on' : 'a1-ip');
      if (radio) radio.checked = true;
    }
    document.querySelectorAll('.tk[data-card]').forEach(function (c) { c.classList.toggle('selected', c.dataset.card === t); });
    renderSummary();
    validate(false);
  }

  // ---- Live Validation Engine ---------------------------------------------
  function getOrCreateErrorEl(inputEl) {
    var field = inputEl.closest('.field');
    if (!field) return null;
    var errEl = field.querySelector('.field-err');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'field-err';
      errEl.setAttribute('role', 'alert');
      errEl.hidden = true;
      field.appendChild(errEl);
    }
    return errEl;
  }

  function setFieldError(inputEl, msg) {
    inputEl.classList.add('invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    var err = getOrCreateErrorEl(inputEl);
    if (err) {
      err.textContent = msg;
      err.hidden = false;
    }
  }

  function clearFieldError(inputEl) {
    inputEl.classList.remove('invalid');
    inputEl.removeAttribute('aria-invalid');
    var field = inputEl.closest('.field');
    if (field) {
      var err = field.querySelector('.field-err');
      if (err) {
        err.textContent = '';
        err.hidden = true;
      }
    }
  }

  function validateField(inputEl, forceShow) {
    if (!inputEl || !inputEl.name) return true;
    var name = inputEl.name;
    var val = (inputEl.value || '').trim();
    var fs = inputEl.closest('fieldset');
    var isTouched = forceShow || inputEl.dataset.touched === '1';
    var err = '';

    if (name === 'first') {
      if (!val) err = 'First name is required.';
    } else if (name === 'last') {
      if (!val) err = 'Last name is required.';
    } else if (name === 'email') {
      if (!val) {
        err = 'Email address is required.';
      } else if (!EMAIL_RE.test(val)) {
        err = 'Please enter a valid email address (e.g. name@example.com).';
      }
    } else if (name === 'phone') {
      var digits = val.replace(/\D/g, '');
      if (!val) {
        err = 'Phone number is required.';
      } else if (digits.length < 6) {
        err = 'Please enter a valid phone number (at least 6 digits).';
      }
    } else if (name === 'gender') {
      if (!val) err = 'Please select your gender.';
    } else if (name === 'occupation') {
      if (!val) err = 'Please select your current status.';
    } else if (name === 'level') {
      var occEl = fs ? fs.querySelector('[name="occupation"]') : null;
      if (occEl && occEl.value === 'Employed' && !val) {
        err = 'Please select your employment level.';
      }
    } else if (name === 'city') {
      if (!val) err = 'City is required.';
    } else if (name === 'country') {
      if (!val) err = 'Please select your country.';
    } else if (name === 'source') {
      if (!val) err = 'Please select how you heard about us.';
    }

    if (err) {
      if (isTouched) setFieldError(inputEl, err);
      return false;
    } else {
      clearFieldError(inputEl);
      return true;
    }
  }

  var emailDebounceTimers = {};
  function handleEmailInput(inputEl) {
    var id = inputEl.id || inputEl.name;
    if (emailDebounceTimers[id]) clearTimeout(emailDebounceTimers[id]);
    var val = (inputEl.value || '').trim();
    if (inputEl.dataset.touched === '1') {
      validateField(inputEl, true);
    } else if (val.indexOf('@') > -1 && val.length > 5) {
      emailDebounceTimers[id] = setTimeout(function () {
        inputEl.dataset.touched = '1';
        validateField(inputEl, true);
      }, 500);
    }
  }

  function validate(forceShow) {
    var ok = true;
    // Only validate visible fieldsets
    var visibleFieldsets = document.querySelectorAll('#attendees fieldset:not([hidden])');
    if (!visibleFieldsets.length) ok = false;

    visibleFieldsets.forEach(function (fs) {
      var occEl = fs.querySelector('[name="occupation"]');
      var isEmp = occEl && occEl.value === 'Employed';

      var fieldsToValidate = ['first', 'last', 'email', 'phone', 'gender', 'occupation', 'city', 'country'];
      if (isEmp) fieldsToValidate.push('level');

      fieldsToValidate.forEach(function (n) {
        var el = fs.querySelector('[name="' + n + '"]');
        if (el) {
          var valid = validateField(el, forceShow);
          if (!valid) ok = false;
        }
      });
    });

    var sourceEl = document.getElementById('f-source');
    if (sourceEl) {
      var sourceValid = validateField(sourceEl, forceShow);
      if (!sourceValid) ok = false;
    }

    var hint = document.getElementById('hint');
    if (hint) {
      hint.textContent = ok
        ? 'Ready. We’ll show your cost breakdown and payment details next.'
        : 'Complete all required fields to continue.';
    }
    return ok;
  }


  // ---- Payload & Submission -----------------------------------------------
  function collect() {
    var fs = document.getElementById('attendee-fieldset-0');
    function v(n) { var el = fs.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; }
    var occ = v('occupation');
    var countrySel = fs.querySelector('[name="country"]');
    var sourceEl = document.getElementById('f-source');
    var curEl = document.querySelector('input[name="currency"]:checked');
    return {
      firstName: v('first'),
      lastName: v('last'),
      email: v('email'),
      phone: v('phone'),
      phoneCountryCode: (BY_ISO[v('cc')] || {}).dial || '',
      gender: v('gender'),
      occupation: occ,
      employmentLevel: occ === 'Employed' ? v('level') : '',
      company: v('company'),
      role: v('role'),
      city: v('city'),
      country: (BY_ISO[countrySel ? countrySel.value : ''] || {}).name || (countrySel ? countrySel.value : ''),
      attendanceType: attendanceOf(fs) === 'online' ? 'virtual' : 'in-person',
      source: sourceEl ? sourceEl.value : '',
      currency: curEl ? curEl.value : 'NGN',
      cohortId: COHORT_ID,
      guests: guestFieldsets().map(function (g) {
        function gv(n) { var el = g.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; }
        return {
          firstName: gv('first'),
          lastName: gv('last'),
          email: gv('email'),
          attendanceType: attendanceOf(g) === 'online' ? 'virtual' : 'in-person',
        };
      }),
    };
  }

  async function submitRegistration() {
    var btn = document.getElementById('pay-btn'), err = document.getElementById('err');
    if (err) err.hidden = true;
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting…'; }
    var submitUrl = (form && form.getAttribute('action')) || WORKER_URL;

    try {
      var res = await fetch(submitUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(collect())
      });
      var body = await res.json().catch(function () { return {}; });
      if (!res.ok || !body.success) throw new Error(body.message || 'Something went wrong. Please try again.');
      // Hand the breakdown to the next page. Nothing personal goes in the URL;
      // if storage is unavailable the page falls back to "check your email".
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(body)); } catch (e) {}
      window.location.href = 'complete/';
    } catch (e) {
      if (err) { err.textContent = e.message || 'Something went wrong. Please try again.'; err.hidden = false; }
      if (btn) { btn.disabled = false; btn.textContent = 'Register'; }
      validate(false);
    }
  }

  // ---- Wiring -------------------------------------------------------------
  document.querySelectorAll('[data-select]').forEach(function (b) {
    b.addEventListener('click', function () {
      select(b.dataset.select);
      var regSec = document.getElementById('register');
      if (regSec) regSec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  if (form) {
    // Blur on any input/select marks it touched and triggers live validation
    form.addEventListener('blur', function (e) {
      var el = e.target;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT') && el.name) {
        el.dataset.touched = '1';
        validateField(el, true);
        validate(false);
      }
    }, true);

    // Live input validation; names feed the summary
    form.addEventListener('input', function (e) {
      var el = e.target;
      if (el && el.name === 'email') {
        handleEmailInput(el);
      } else if (el && el.dataset.touched === '1') {
        validateField(el, true);
      }
      if (el && (el.name === 'first' || el.name === 'last')) renderSummary();
      validate(false);
    });

    // Change events (selects and radios)
    form.addEventListener('change', function (e) {
      var el = e.target;
      if (el && (el.tagName === 'SELECT' || el.type === 'radio')) {
        el.dataset.touched = '1';
        validateField(el, true);
      }
      if (el && el.type === 'radio') renderSummary();
      validate(false);
    });

    // Form submit
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = validate(true);
      if (!ok) {
        var firstInvalid = form.querySelector('.invalid, [aria-invalid="true"]');
        if (firstInvalid) {
          firstInvalid.focus();
          firstInvalid.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        }
        return;
      }
      submitRegistration();
    });

    renumberGuests();
    renderSummary();
    validate(false);
  }
})();
