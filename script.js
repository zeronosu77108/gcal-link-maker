'use strict';

/* ── Timezone data ── */
const TIMEZONES = [
  ['Asia/Tokyo',          'Asia/Tokyo (JST, UTC+9)'],
  ['Asia/Seoul',          'Asia/Seoul (KST, UTC+9)'],
  ['Asia/Shanghai',       'Asia/Shanghai (CST, UTC+8)'],
  ['Asia/Hong_Kong',      'Asia/Hong_Kong (HKT, UTC+8)'],
  ['Asia/Singapore',      'Asia/Singapore (SGT, UTC+8)'],
  ['Asia/Bangkok',        'Asia/Bangkok (ICT, UTC+7)'],
  ['Asia/Kolkata',        'Asia/Kolkata (IST, UTC+5:30)'],
  ['Asia/Dubai',          'Asia/Dubai (GST, UTC+4)'],
  ['Europe/Moscow',       'Europe/Moscow (MSK, UTC+3)'],
  ['Africa/Cairo',        'Africa/Cairo (EET, UTC+2)'],
  ['Europe/Paris',        'Europe/Paris (CET/CEST)'],
  ['Europe/London',       'Europe/London (GMT/BST)'],
  ['UTC',                 'UTC'],
  ['America/Sao_Paulo',   'America/Sao_Paulo (BRT, UTC-3)'],
  ['America/New_York',    'America/New_York (EST/EDT)'],
  ['America/Chicago',     'America/Chicago (CST/CDT)'],
  ['America/Denver',      'America/Denver (MST/MDT)'],
  ['America/Los_Angeles', 'America/Los_Angeles (PST/PDT)'],
  ['America/Anchorage',   'America/Anchorage (AKST/AKDT)'],
  ['Pacific/Honolulu',    'Pacific/Honolulu (HST)'],
  ['Australia/Sydney',    'Australia/Sydney (AEST/AEDT)'],
  ['Pacific/Auckland',    'Pacific/Auckland (NZST/NZDT)'],
];

/* ── DOM refs ── */
const q = id => document.getElementById(id);
const fTitle     = q('f-title');
const fAllday    = q('f-allday');
const fStartDate = q('f-start-date');
const fStartTime = q('f-start-time');
const fEndDate   = q('f-end-date');
const fEndTime   = q('f-end-time');
const fLocation  = q('f-location');
const fDesc      = q('f-desc');
const fTz        = q('f-tz');
const attendeesList = q('attendees-list');
const urlOutput     = q('url-output');
const btnCopy       = q('btn-copy');
const btnOpen       = q('btn-open');
const validationBox = q('validation-container');
const copyFeedback  = q('copy-feedback');

/* ── Init: timezone select ── */
TIMEZONES.forEach(([val, label]) => {
  const opt = document.createElement('option');
  opt.value = val;
  opt.textContent = label;
  if (val === 'Asia/Tokyo') opt.selected = true;
  fTz.appendChild(opt);
});

/* ── Init: default dates ── */
// toLocaleDateString('en-CA') returns YYYY-MM-DD reliably across browsers
const todayStr   = new Date().toLocaleDateString('en-CA');
fStartDate.value = todayStr;
fEndDate.value   = todayStr;

/* ── Attendees ── */
function createAttendeeRow() {
  const row = document.createElement('div');
  row.className = 'attendee-row';

  const inp = document.createElement('input');
  inp.type = 'email';
  inp.className = 'input';
  inp.placeholder = 'example@email.com';
  inp.autocomplete = 'off';
  inp.addEventListener('input', updateURL);

  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'btn-remove';
  del.innerHTML = '&times;';
  del.title = 'この行を削除';
  del.addEventListener('click', () => { row.remove(); updateURL(); });

  row.appendChild(inp);
  row.appendChild(del);
  return { row, inp };
}

function addAttendeeRow() {
  const { row, inp } = createAttendeeRow();
  attendeesList.appendChild(row);
  return inp;
}

// Initial empty row
addAttendeeRow();

q('btn-add-attendee').addEventListener('click', () => {
  addAttendeeRow().focus();
});

/* ── All-day toggle ── */
fAllday.addEventListener('change', () => {
  const allDay = fAllday.checked;
  fStartTime.style.display = allDay ? 'none' : '';
  fEndTime.style.display   = allDay ? 'none' : '';
  // Collapse grid to single column when time is hidden
  q('start-dt-group').style.gridTemplateColumns = allDay ? '1fr' : '';
  q('end-dt-group').style.gridTemplateColumns   = allDay ? '1fr' : '';
  updateURL();
});

/* ── Helpers ── */
const strip = s => s.replace(/-/g, '');

function dateTimeStr(dateVal, timeVal) {
  // Returns YYYYMMDDTHHMMSS
  return strip(dateVal) + 'T' + timeVal.replace(':', '') + '00';
}

function nextDayStr(dateVal) {
  // Returns YYYYMMDD for the calendar day after dateVal
  const [y, m, d] = dateVal.split('-').map(Number);
  const dt = new Date(y, m - 1, d + 1);
  return String(dt.getFullYear())
       + String(dt.getMonth() + 1).padStart(2, '0')
       + String(dt.getDate()).padStart(2, '0');
}

/* ── Validation ── */
function validate() {
  const errors = [];
  const title  = fTitle.value.trim();
  const sd     = fStartDate.value;
  const ed     = fEndDate.value;
  const st     = fStartTime.value;
  const et     = fEndTime.value;
  const allDay = fAllday.checked;

  if (!title) errors.push('タイトルを入力してください');
  if (!sd)    errors.push('開始日を選択してください');
  if (!ed)    errors.push('終了日を選択してください');

  if (sd && ed) {
    if (allDay) {
      if (ed < sd) errors.push('終了日は開始日以降にしてください');
    } else {
      const start = sd + 'T' + (st || '00:00');
      const end   = ed + 'T' + (et || '00:00');
      if (end <= start) errors.push('終了日時は開始日時より後にしてください');
    }
  }

  return errors;
}

/* ── URL generation ── */
let currentURL = '';
let copyTimer  = null;

function updateURL() {
  const errors = validate();

  if (errors.length) {
    validationBox.innerHTML =
      '<div class="validation-errors"><ul>'
      + errors.map(e => `<li>${e}</li>`).join('')
      + '</ul></div>';
    urlOutput.value = '';
    urlOutput.classList.remove('has-url');
    currentURL = '';
    btnCopy.disabled = true;
    btnOpen.disabled = true;
    return;
  }

  validationBox.innerHTML = '';

  const allDay = fAllday.checked;
  const sd     = fStartDate.value;
  const ed     = fEndDate.value;
  const st     = fStartTime.value || '0000';
  const et     = fEndTime.value   || '0000';
  const title  = fTitle.value.trim();
  const loc    = fLocation.value.trim();
  const desc   = fDesc.value.trim();
  const tz     = fTz.value;

  // Build dates param — keep / and T unencoded as Google Calendar expects
  const datesParam = allDay
    ? strip(sd) + '/' + nextDayStr(ed)
    : dateTimeStr(sd, st) + '/' + dateTimeStr(ed, et);

  // Collect non-empty attendee emails
  const attendees = Array.from(
    attendeesList.querySelectorAll('input[type="email"]')
  ).map(i => i.value.trim()).filter(Boolean);

  // Build query string manually to preserve raw slashes and T in dates
  const params = ['action=TEMPLATE', 'text=' + encodeURIComponent(title)];
  params.push('dates=' + datesParam);
  if (!allDay)          params.push('ctz='      + encodeURIComponent(tz));
  if (loc)              params.push('location=' + encodeURIComponent(loc));
  if (desc)             params.push('details='  + encodeURIComponent(desc));
  if (attendees.length) params.push('add='      + encodeURIComponent(attendees.join(',')));

  currentURL = 'https://calendar.google.com/calendar/render?' + params.join('&');

  urlOutput.value = currentURL;
  urlOutput.classList.add('has-url');
  btnCopy.disabled = false;
  btnOpen.disabled = false;
}

/* ── Copy ── */
btnCopy.addEventListener('click', async () => {
  if (!currentURL) return;
  try {
    await navigator.clipboard.writeText(currentURL);
  } catch {
    // Fallback for older browsers / non-HTTPS contexts
    urlOutput.select();
    document.execCommand('copy');
  }
  copyFeedback.textContent = '✓ クリップボードにコピーしました';
  copyFeedback.classList.remove('hidden');
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => copyFeedback.classList.add('hidden'), 3000);
});

/* ── Open in calendar ── */
btnOpen.addEventListener('click', () => {
  if (currentURL) window.open(currentURL, '_blank', 'noopener,noreferrer');
});

/* ── Live update listeners ── */
[fTitle, fStartDate, fStartTime, fEndDate, fEndTime, fLocation, fDesc]
  .forEach(el => el.addEventListener('input', updateURL));
[fStartDate, fEndDate, fTz]
  .forEach(el => el.addEventListener('change', updateURL));

// Initial render
updateURL();
