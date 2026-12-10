import { STORAGE_KEY, addDetailRow, initShare } from './payment-ui.js';

// Step 2 of registration. sessionStorage holds the saved registration from
// step 1 (with its signed token) and, once a currency is chosen, the payment
// details, so a reload keeps the person where they were.
(function () {
  var PAYMENT_KEY = STORAGE_KEY + '-payment';
  var meta = document.querySelector('meta[name="worker-url"]');
  var PAYMENT_URL = ((meta && meta.content) || '/submit').replace(/\/submit\/?$/, '/payment');

  initShare(document.getElementById('share'));

  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function write(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  var reg = read(STORAGE_KEY);
  var payment = read(PAYMENT_KEY);
  // A payment from an earlier registration in this tab doesn't belong here.
  if (payment && reg && payment.reference !== reg.reference) payment = null;

  var lede = document.getElementById('c-lede');
  var choose = document.getElementById('c-choose');
  var details = document.getElementById('c-details');
  var missing = document.getElementById('c-missing');

  if (!reg || !reg.reference) {
    if (lede) lede.textContent = 'Thanks for registering for Origins.';
    if (missing) missing.hidden = false;
    return;
  }

  // ---- 2a: choose a currency ------------------------------------------------
  var who = document.getElementById('c-who');
  (reg.attendees || []).forEach(function (a) {
    line(who, a.name + (a.isLead && reg.attendees.length > 1 ? ' (you)' : ''), a.attendanceLabel);
  });
  line(who, 'Reference', reg.reference, 'c-sub');

  // Suggest naira for Nigeria and dollars elsewhere; the person can change it.
  var suggested = document.getElementById(
    payment ? (payment.currency === 'USD' ? 'cur-usd' : 'cur-ngn') : reg.countryIso && reg.countryIso !== 'NG' ? 'cur-usd' : 'cur-ngn'
  );
  if (suggested) suggested.checked = true;

  var btn = document.getElementById('c-continue');
  var err = document.getElementById('c-err');

  choose.addEventListener('submit', function (e) {
    e.preventDefault();
    var cur = choose.querySelector('input[name="currency"]:checked');
    if (!cur) return;
    if (err) err.hidden = true;
    btn.disabled = true;
    btn.textContent = 'Getting your payment details…';
    fetch(PAYMENT_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token: reg.token, currency: cur.value }),
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok || !body.success) throw new Error(body.message || 'Something went wrong. Please try again.');
          return body;
        });
      })
      .then(function (body) {
        write(PAYMENT_KEY, body);
        showPayment(body);
        var top = document.getElementById('main-content');
        if (top) top.scrollIntoView({ block: 'start' });
      })
      .catch(function (e2) {
        var msg = e2 instanceof TypeError ? 'We couldn’t reach our registration server. Check your connection and try again, or email info@sonderplace.com.' : e2.message;
        if (err) { err.textContent = msg; err.hidden = false; }
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Show payment details';
      });
  });

  document.getElementById('c-change').addEventListener('click', function () {
    details.hidden = true;
    choose.hidden = false;
    if (lede) lede.textContent = 'Choose how you’d like to pay. We’ll email you the updated details.';
    var checked = choose.querySelector('input[name="currency"]:checked');
    if (checked) checked.focus();
  });

  if (payment) showPayment(payment);
  else choose.hidden = false;

  // ---- 2b: payment details ---------------------------------------------------
  function line(container, left, right, cls) {
    var row = document.createElement('div');
    row.className = 'c-line' + (cls ? ' ' + cls : '');
    var a = document.createElement('span'); a.textContent = left;
    var b = document.createElement('span'); b.textContent = right;
    row.appendChild(a); row.appendChild(b);
    container.appendChild(row);
  }

  function showPayment(data) {
    var lines = document.getElementById('c-lines');
    var pay = document.getElementById('c-pay');
    var accounts = document.getElementById('c-accounts');
    lines.textContent = ''; pay.textContent = ''; accounts.textContent = '';

    // One line per attendee, the group discount, then the total.
    (data.attendees || []).forEach(function (a) {
      line(lines, a.name + (a.isLead && data.attendees.length > 1 ? ' (you)' : '') + ' · ' + a.attendanceLabel, a.amountLabel);
    });
    if (data.discountLabel) {
      line(lines, 'Subtotal', data.subtotalLabel, 'c-sub');
      line(lines, data.discountLabel, data.discountAmountLabel, 'c-disc');
    }
    line(lines, 'Total to pay', data.totalLabel, 'c-total');

    addDetailRow(pay, 'Amount', data.totalLabel, typeof data.totalAmount === 'number' ? String(data.totalAmount) : '');
    addDetailRow(pay, 'Reference', data.reference, data.reference);

    ((data.bankDetails && data.bankDetails.accounts) || []).forEach(function (a) {
      var wrap = document.createElement('div'); wrap.className = 'acct';
      var title = document.createElement('b'); title.textContent = a.label;
      var dl = document.createElement('dl');
      addDetailRow(dl, 'Account name', a.accountName);
      addDetailRow(dl, 'Account number', a.accountNumber, a.accountNumber && String(a.accountNumber).replace(/\s/g, ''));
      addDetailRow(dl, 'Bank', a.bankName && a.bankName.trim());
      addDetailRow(dl, 'Routing number', a.routingNumber, a.routingNumber);
      addDetailRow(dl, 'Email', a.email, a.email);
      wrap.appendChild(title); wrap.appendChild(dl);
      accounts.appendChild(wrap);
    });

    var usd = document.getElementById('c-usd-note');
    if (usd) usd.hidden = data.currency !== 'USD';
    var emailTo = document.getElementById('c-email-to');
    if (emailTo && data.leadEmail) emailTo.textContent = data.leadEmail;
    if (lede) lede.textContent = 'Make a bank transfer for the amount below, quoting your reference, to secure your place.';
    choose.hidden = true;
    details.hidden = false;
  }
})();
