// Aryan's Guitar Tutoring — site behaviour

// ---- Mobile menu ----
const nav = document.querySelector('nav');
const toggle = document.querySelector('.menu-toggle');
if (toggle) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}

// ---- FAQ accordion (one open at a time) ----
document.querySelectorAll('.faq').forEach(item => {
  const btn = item.querySelector('.faqbtn');
  const answer = item.querySelector('.faq-a');
  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq').forEach(other => {
      other.classList.remove('open');
      other.querySelector('.faqbtn').setAttribute('aria-expanded', 'false');
      other.querySelector('.faq-a').hidden = true;
    });
    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      answer.hidden = false;
    }
  });
});

// ---- Forms ----
// Both forms send to your email through Web3Forms (web3forms.com). Your email
// address is never in the page: the access_key in index.html links the forms
// to it. Until the key is added, the forms just show the thank-you message.
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((e || '').trim());

function setupForm(formId, successId, nameField, nameMsg, onSuccess) {
  const form = document.getElementById(formId);
  const success = document.getElementById(successId);
  if (!form) return;
  const err = form.querySelector('[role="alert"]');
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('input', () => { err.hidden = true; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get(nameField) || '').trim();
    const email = (data.get('email') || '').trim();
    if (!name) { err.textContent = nameMsg; err.hidden = false; return; }
    if (!validEmail(email)) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; return; }

    // Booking form: check date and time, and send them in a readable format
    let when = '';
    const dateEl = form.querySelector('#pref-date');
    const timeEl = form.querySelector('#pref-time');
    if (dateEl && timeEl) {
      if (!dateEl.value) { err.textContent = 'Please pick a date on the calendar.'; err.hidden = false; return; }
      if (!timeEl.value) { err.textContent = 'Please pick a time.'; err.hidden = false; return; }
      const d = new Date(dateEl.value + 'T' + timeEl.value);
      const day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const time = d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').replace(':00', '');
      data.set('preferred_date', day);
      data.set('preferred_time', time);
      when = day + ' at ' + time;
    }
    data.delete('redirect'); // stay on this page and show the thank-you message here

    const key = data.get('access_key') || '';
    if (key && !key.startsWith('YOUR_')) {
      btn.disabled = true;
      try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) throw new Error('Request failed');
      } catch (_) {
        btn.disabled = false;
        err.textContent = "Sorry, that didn't send. Please try again in a moment.";
        err.hidden = false;
        return;
      }
    } else {
      console.warn(formId + ': form service not connected yet, so nothing was sent.');
    }

    success.querySelectorAll('[data-fill="name"]').forEach(el => el.textContent = name.split(' ')[0]);
    success.querySelectorAll('[data-fill="email"]').forEach(el => el.textContent = email);
    success.querySelectorAll('[data-fill="when"]').forEach(el => el.textContent = when || 'your lesson');
    form.hidden = true;
    success.hidden = false;
    if (onSuccess) onSuccess();
  });
}

function downloadGuide() {
  const a = document.createElement('a');
  a.href = 'first-7-days-electric-guitar.pdf';
  a.download = 'Your First 7 Days on Electric Guitar.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

setupForm('guide-form', 'guide-success', 'firstName', 'Please add your first name.', downloadGuide);
setupForm('book-form', 'book-success', 'name', 'Please add your name.');

// ---- Fade sections in as you scroll ----
// Sections are only hidden once this script is running, and a safety timer
// shows everything after a few seconds, so content can never stay blank.
document.documentElement.classList.add('js');
setTimeout(() => document.querySelectorAll('.reveal').forEach(el => el.classList.add('in')), 3000);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

// ---- Booking calendar + time slots ----
(function () {
  const grid = document.getElementById('cal-grid');
  if (!grid) return;
  const monthEl = document.getElementById('cal-month');
  const prev = document.getElementById('cal-prev');
  const next = document.getElementById('cal-next');
  const dateInput = document.getElementById('pref-date');
  const timeInput = document.getElementById('pref-time');
  const summary = document.getElementById('pick-summary');
  const err = document.querySelector('#book-form [role="alert"]');
  const MONTHS_AHEAD = 3;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastView = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD, 1);

  function updateSummary() {
    if (err) err.hidden = true;
    const parts = [];
    if (dateInput.value) {
      parts.push(new Date(dateInput.value + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    }
    const slot = document.querySelector('.slot[aria-pressed="true"]');
    if (slot) parts.push(slot.textContent);
    summary.innerHTML = parts.length ? 'Your choice: <b>' + parts.join(' at ') + '</b>' : 'Choose a date and time above.';
  }

  function render() {
    monthEl.textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    prev.disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    next.disabled = view >= lastView;
    grid.textContent = '';
    const offset = (view.getDay() + 6) % 7; // Monday first
    for (let i = 0; i < offset; i++) grid.appendChild(document.createElement('span'));
    const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const date = new Date(view.getFullYear(), view.getMonth(), d);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cal-day' + (date.getTime() === today.getTime() ? ' today' : '');
      b.textContent = d;
      b.setAttribute('aria-label', date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
      b.setAttribute('aria-pressed', dateInput.value === iso(date) ? 'true' : 'false');
      if (date < today) b.disabled = true;
      b.addEventListener('click', () => {
        dateInput.value = iso(date);
        grid.querySelectorAll('.cal-day').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        updateSummary();
      });
      grid.appendChild(b);
    }
  }

  prev.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); render(); });
  next.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); render(); });

  document.querySelectorAll('.slot').forEach(s => s.addEventListener('click', () => {
    document.querySelectorAll('.slot').forEach(x => x.setAttribute('aria-pressed', 'false'));
    s.setAttribute('aria-pressed', 'true');
    timeInput.value = s.dataset.time;
    updateSummary();
  }));

  render();
})();

// ---- Footer year ----
const yr = document.getElementById('year');
if (yr) yr.textContent = new Date().getFullYear();
