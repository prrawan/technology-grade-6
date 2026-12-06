const get = id => document.getElementById(id);
const picker = get('guide-picker');
const hello = get('guide-hello');

if (typeof picker?.showModal === 'function' && typeof hello?.showModal === 'function') {
  initGuide();
}

function initGuide() {
  const storageKey = 'technology-grade-6:guide:v1';
  const guides = {
    lin: { name: 'لين', gesture: 'لين تلوّح بيدها' },
    yazan: { name: 'يزن', gesture: 'يزن يلوّح بيده' }
  };
  const openButton = get('guide-open');
  const title = get('guide-hello-title');
  const portrait = get('guide-portrait');
  get('guide-hear')?.remove();
  get('guide-audio-status')?.remove();
  let selection;

  try { selection = localStorage.getItem(storageKey); } catch {}
  function remember(value) {
    selection = value;
    try { localStorage.setItem(storageKey, value); } catch {}
    openButton.textContent = Object.hasOwn(guides, value) ? 'غيّر رفيق الرحلة' : 'اختَر رفيق الرحلة';
  }
  function showGreeting(key) {
    const guide = guides[key];
    if (!guide) return;
    remember(key);
    picker.close();
    title.textContent = 'مرحبًا، أنا ' + guide.name + '!';
    portrait.className = 'guide-figure guide-' + key;
    portrait.setAttribute('aria-label', guide.gesture);
    hello.showModal();
  }
  function enter() {
    if (picker.open) picker.close();
    if (hello.open) hello.close();
    const heading = get('site-title');
    const workshop = heading.closest('.workshop');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
    workshop.classList.remove('guide-arrival');
    void workshop.offsetWidth;
    workshop.classList.add('guide-arrival');
    workshop.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  function skip() {
    if (!selection) remember('skip');
    enter();
  }
  for (const option of picker.querySelectorAll('[data-guide]')) {
    option.addEventListener('click', () => showGreeting(option.dataset.guide));
  }
  openButton.addEventListener('click', () => picker.showModal());
  get('guide-enter').addEventListener('click', enter);
  get('guide-skip').addEventListener('click', skip);
  get('guide-back').addEventListener('click', () => {
    hello.close();
    picker.showModal();
  });
  picker.addEventListener('cancel', event => { event.preventDefault(); skip(); });
  hello.addEventListener('cancel', event => { event.preventDefault(); enter(); });
  openButton.parentElement.hidden = false;
  if (Object.hasOwn(guides, selection)) openButton.textContent = 'غيّر رفيق الرحلة';
  else if (selection !== 'skip' && !location.hash) picker.showModal();
}
