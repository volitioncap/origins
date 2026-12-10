// Shared helpers for showing payment details and sharing the workshop.

export var STORAGE_KEY = 'origins-registration';
export var SITE_URL = 'https://origins.sonderplace.com/';
export var SHARE_TEXT =
  "I just registered for Origins, Leke Alder's one-day business creativity workshop on March 20, 2027 (Lagos and online). Join me:";

// Adds a label/value row to a <dl>. When copyValue is given, a Copy button
// puts exactly that text on the clipboard (e.g. the amount without ₦ or commas).
export function addDetailRow(dl, label, value, copyValue) {
  if (!value) return;
  var dt = document.createElement('dt'); dt.textContent = label;
  var dd = document.createElement('dd');
  var val = document.createElement('span'); val.textContent = value;
  dd.appendChild(val);
  if (copyValue) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy ' + label.toLowerCase());
    btn.addEventListener('click', function () {
      copyText(copyValue).then(function (ok) { flash(btn, ok ? 'Copied' : 'Copy failed', ok, 'Copy'); });
    });
    dd.appendChild(btn);
  }
  dl.appendChild(dt); dl.appendChild(dd);
}

export function flash(btn, text, ok, resetText) {
  btn.textContent = text;
  btn.classList.toggle('is-copied', ok);
  clearTimeout(btn._reset);
  btn._reset = setTimeout(function () {
    btn.textContent = resetText;
    btn.classList.remove('is-copied');
  }, 2000);
}

export function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
  }
  return Promise.resolve(legacyCopy(text));
}

function legacyCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  var ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

/** The landing page URL tagged with where the share came from. Never /complete/. */
export function shareLink(source) {
  return SITE_URL + '?utm_source=' + source + '&utm_medium=referral&utm_campaign=attendee_share';
}

/** Wires every [data-share] link/button inside root. */
export function initShare(root) {
  if (!root) return;
  var hrefs = {
    whatsapp: function () { return 'https://wa.me/?text=' + encodeURIComponent(SHARE_TEXT + ' ' + shareLink('whatsapp')); },
    linkedin: function () { return 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(shareLink('linkedin')); },
    x: function () { return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(SHARE_TEXT) + '&url=' + encodeURIComponent(shareLink('x')); },
    facebook: function () { return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareLink('facebook')); },
    email: function () {
      return 'mailto:?subject=' + encodeURIComponent('Join me at Origins with Leke Alder') +
        '&body=' + encodeURIComponent(SHARE_TEXT + '\n\n' + shareLink('email'));
    },
  };
  root.querySelectorAll('a[data-share]').forEach(function (a) {
    var make = hrefs[a.dataset.share];
    if (make) a.href = make();
  });

  var native = root.querySelector('[data-share-native]');
  if (native) {
    if (navigator.share) {
      native.hidden = false;
      native.addEventListener('click', function () {
        navigator.share({ title: 'Origins with Leke Alder', text: SHARE_TEXT, url: shareLink('native') }).catch(function () {});
      });
    } else {
      native.hidden = true;
    }
  }

  var copy = root.querySelector('[data-share-copy]');
  if (copy) {
    copy.addEventListener('click', function () {
      copyText(shareLink('copy')).then(function (ok) { flash(copy, ok ? 'Link copied' : 'Copy failed', ok, 'Copy link'); });
    });
  }
}
