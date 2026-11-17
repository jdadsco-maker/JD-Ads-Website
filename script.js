const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];


// Mobile menu
const burger = $('.burger'), menu = $('#menu');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));
menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

// Nav underline follows the section you are on
const links = $$('#menu a:not(.mob-only)');
const spy = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => spy.observe(s));

// Services: click a card to pop the video out in a large viewer (set in data-video)
const svcs = $$('.svc'), vbox = $('#vbox'), vid = vbox.querySelector('video'), vTitle = vbox.querySelector('h3');
let vCard = null;
function openVideo(card) {
  vCard = card;
  svcs.forEach(c => c.classList.toggle('selected', c === card));
  vTitle.textContent = card.querySelector('h3').textContent;
  vid.src = card.dataset.video;
  vbox.hidden = false; document.body.classList.add('lb-open');
  vid.play().catch(() => {});
  vbox.querySelector('.lb-close').focus();
}
function closeVideo() {
  if (vbox.hidden) return;
  vid.pause(); vid.removeAttribute('src'); vid.load();
  vbox.hidden = true; document.body.classList.remove('lb-open');
  if (vCard) { vCard.classList.remove('selected'); vCard.focus({ preventScroll: true }); }
}
svcs.forEach(card => {
  card.addEventListener('click', () => openVideo(card));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideo(card); } });
});
vbox.addEventListener('click', e => { if (e.target === vbox || e.target.closest('.lb-close')) closeVideo(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideo(); });

// Recent work: click highlights the card and opens a large viewer
const works = $$('.work'), box = $('#lightbox'), boxImg = box.querySelector('.lb-fig img');
const boxTitle = box.querySelector('.lb-text b'), boxCat = box.querySelector('.lb-text span'), boxCount = $('.lb-count');
let cur = 0;
function showWork(i) {
  cur = (i + works.length) % works.length;
  const w = works[cur], img = w.querySelector('img');
  works.forEach(x => x.classList.toggle('selected', x === w));
  boxImg.src = img.currentSrc || img.src; boxImg.alt = img.alt;
  boxTitle.textContent = w.querySelector('figcaption b').textContent;
  boxCat.textContent = w.querySelector('figcaption span').textContent;
  boxCount.textContent = `${cur + 1} / ${works.length}`;
}
function openBox(i) { showWork(i); box.hidden = false; document.body.classList.add('lb-open'); box.querySelector('.lb-close').focus(); }
function closeBox() { if (box.hidden) return; box.hidden = true; document.body.classList.remove('lb-open'); works[cur].focus({ preventScroll: true }); }
works.forEach((w, i) => {
  w.addEventListener('click', () => openBox(i));
  w.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBox(i); } });
});
box.addEventListener('click', e => {
  if (e.target === box || e.target.closest('.lb-close')) closeBox();
  else if (e.target.closest('.prev')) showWork(cur - 1);
  else if (e.target.closest('.next')) showWork(cur + 1);
});
document.addEventListener('keydown', e => {
  if (box.hidden) return;
  if (e.key === 'Escape') closeBox();
  if (e.key === 'ArrowLeft') showWork(cur - 1);
  if (e.key === 'ArrowRight') showWork(cur + 1);
});

// Contact form -> Web3Forms, with validation and a thank-you card
const form = $('#lead-form'), msg = form.querySelector('.form-msg'), btn = form.querySelector('button[type=submit]'), thanks = $('#thanks');
const phoneField = form.elements.phone;
// Phone: allow only digits, plus a leading +
phoneField.addEventListener('input', () => { phoneField.value = phoneField.value.replace(/(?!^\+)[^\d]/g, ''); });
const cleanPhone = v => v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
const checks = {
  name: v => v.trim().length >= 2 || 'Please enter your name.',
  phone: v => /^[6-9]\d{9}$/.test(cleanPhone(v)) || 'Enter a valid 10-digit mobile number.',
  email: v => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v.trim()) || 'Enter a valid email address.',
  area: v => v.trim().length >= 2 || 'Please enter your area.',
  service: v => v !== '' || 'Please select a signage type.'
};
function check(name) {
  const f = form.elements[name], res = checks[name](f.value), out = form.querySelector(`.err[data-for="${name}"]`);
  out.textContent = res === true ? '' : res; f.classList.toggle('invalid', res !== true);
  return res === true;
}
Object.keys(checks).forEach(n => {
  form.elements[n].addEventListener('blur', () => check(n));
  form.elements[n].addEventListener('input', () => { if (form.elements[n].classList.contains('invalid')) check(n); });
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  msg.className = 'form-msg'; msg.textContent = '';
  const ok = Object.keys(checks).map(check).every(Boolean);
  if (!ok) { form.querySelector('.invalid').focus(); return; }
  console.log('form.access_key.value', form.access_key.value)
  if (!form.access_key.value) {
    msg.textContent = 'Add your Web3Forms access key in index.html first.';
    msg.classList.add('bad');
    return;
  }
  phoneField.value = cleanPhone(phoneField.value);
  btn.disabled = true; btn.textContent = 'Sending...';
  try {
    const res = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    form.reset(); form.hidden = true; thanks.hidden = false;
    thanks.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } catch {
    msg.textContent = 'Could not send. Please call or WhatsApp us.'; msg.classList.add('bad');
  } finally { btn.disabled = false; btn.textContent = 'Send Inquiry →'; }
});
$('#back-home').addEventListener('click', () => { thanks.hidden = true; form.hidden = false; });
