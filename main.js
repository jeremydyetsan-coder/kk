const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const { phone, email, apiUrl } = window.SITE;

$$('[data-phone-link]').forEach(a => a.href = 'tel:' + phone.replace(/[^\d+]/g, ''));
$$('[data-phone-text]').forEach(a => a.textContent = phone);
if (email) { $('#emailRow').hidden = false; $('#emailLink').textContent = email; $('#emailLink').href = 'mailto:' + email; }
$('#year').textContent = new Date().getFullYear();

// Menu
const menu = $('#menu'), menuBtn = $('#menuBtn');
const setMenu = open => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn.onclick = () => setMenu(!menu.classList.contains('open'));
$$('#menu a').forEach(a => a.onclick = () => setMenu(false));

// Light / dark
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || 'dark'; } catch {}
$('#themeBtn').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

// Service tabs
$$('[data-tab]').forEach(tab => tab.onclick = () => $$('[data-tab]').forEach(t => {
  t.setAttribute('aria-selected', t === tab);
  document.getElementById(t.dataset.tab).hidden = t !== tab;
}));

// Quick help buttons fill in the form
const form = $('#form'), status = $('#status');
$$('[data-service]').forEach(b => b.onclick = () => {
  form.elements.service.value = b.dataset.service;
  form.elements.message.value = b.dataset.msg;
  $('#contact').scrollIntoView();
  form.elements.message.focus({ preventScroll: true });
});

// Contact form
form.onsubmit = async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const res = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok || !(await res.json()).ok) throw new Error();
    form.reset();
    status.textContent = 'Thank you. Your message has been received.';
  } catch {
    // No back end (e.g. GitHub Pages): never claim the message was sent.
    const text = encodeURIComponent(`${data.name} (${data.contact}) - ${data.service}: ${data.message}`);
    const link = document.createElement('a');
    link.href = email ? `mailto:${email}?subject=Website%20enquiry&body=${text}`
                      : `sms:${phone.replace(/[^\d+]/g, '')}?body=${text}`;
    link.textContent = email ? 'Send it by email instead' : 'Send it by SMS instead';
    status.replaceChildren('Your message was not sent. ', link);
  } finally { button.disabled = false; }
};

// Rotating headline word
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const words = ['website', 'network', 'computer'];
let w = 0;
if (!still) setInterval(() => $('#rotator').textContent = words[++w % words.length], 2200);

// Network animation
const canvas = $('#net'), ctx = canvas.getContext('2d');
let dots = [], mouse = null;
function size() {
  canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
  dots = Array.from({ length: Math.min(60, canvas.width / 14 | 0) }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    dx: Math.random() - .5, dy: Math.random() - .5 }));
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ctx.strokeStyle = '#2dd4bf';
  dots.forEach((d, i) => {
    d.x += d.dx; d.y += d.dy;
    if (d.x < 0 || d.x > canvas.width) d.dx *= -1;
    if (d.y < 0 || d.y > canvas.height) d.dy *= -1;
    ctx.fillRect(d.x - 2, d.y - 2, 4, 4);
    (mouse ? [...dots.slice(i + 1), mouse] : dots.slice(i + 1)).forEach(o => {
      if (Math.hypot(d.x - o.x, d.y - o.y) < 110) { ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke(); }
    });
  });
  if (!still) requestAnimationFrame(draw);
}
$('.hero').onpointermove = e => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; };
$('.hero').onpointerleave = () => mouse = null;
addEventListener('resize', () => { size(); if (still) draw(); });
size(); draw();
