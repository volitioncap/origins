import { STORAGE_KEY, addDetailRow, initShare } from './payment-ui.js';

(function () {
  initShare(document.getElementById('share'));

  var data = null;
  try { data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { data = null; }

  var details = document.getElementById('c-details');
  var missing = document.getElementById('c-missing');
  if (!data || !data.reference) {
    var lede = document.getElementById('c-lede');
    if (lede) lede.textContent = 'Thanks for registering for Origins.';
    if (missing) missing.hidden = false;
    return;
  }

  function line(container, left, right, cls) {
    var row = document.createElement('div');
    row.className = 'c-line' + (cls ? ' ' + cls : '');
    var a = document.createElement('span'); a.textContent = left;
    var b = document.createElement('span'); b.textContent = right;
    row.appendChild(a); row.appendChild(b);
    container.appendChild(row);
  }

  // Cost breakdown: one line per attendee, the group discount, then the total.
  var lines = document.getElementById('c-lines');
  (data.attendees || []).forEach(function (a) {
    line(lines, a.name + (a.isLead && data.attendees.length > 1 ? ' (you)' : '') + ' · ' + a.attendanceLabel, a.amountLabel);
  });
  if (data.discountLabel) {
    line(lines, 'Subtotal', data.subtotalLabel, 'c-sub');
    line(lines, data.discountLabel, data.discountAmountLabel, 'c-disc');
  }
  line(lines, 'Total to pay', data.totalLabel, 'c-total');

  var pay = document.getElementById('c-pay');
  addDetailRow(pay, 'Amount', data.totalLabel, typeof data.totalAmount === 'number' ? String(data.totalAmount) : '');
  addDetailRow(pay, 'Reference', data.reference, data.reference);

  var accounts = document.getElementById('c-accounts');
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
  if (details) details.hidden = false;
})();
