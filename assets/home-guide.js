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
  const audioStatus = get('guide-audio-status');
  const synth = window.speechSynthesis;
  let utterance;
  let selection;

  try { selection = localStorage.getItem(storageKey); } catch {}
  function remember(value) {
    selection = value;
    try { localStorage.setItem(storageKey, value); } catch {}
    openButton.textContent = Object.hasOwn(guides, value) ? 'غيّر رفيق الرحلة' : 'اختَر رفيق الرحلة';
  }
  function stopSpeech() {
    if (utterance) {
      utterance = undefined;
      synth.cancel();
    }
  }
  function speak() {
    stopSpeech();
    audioStatus.textContent = '';
    if (!synth || !window.SpeechSynthesisUtterance) {
      audioStatus.textContent = 'التحية مكتوبة هنا. الصوت غير متاح في هذا المتصفّح.';
      return;
    }
    const speech = new SpeechSynthesisUtterance(title.textContent + ' ' + get('guide-hello-line').textContent);
    speech.lang = 'ar';
    speech.rate = .94;
    const voice = synth.getVoices().find(item => /^ar(?:-|_|$)/i.test(item.lang));
    if (voice) speech.voice = voice;
    speech.onerror = () => {
      if (utterance === speech) audioStatus.textContent = 'التحية مكتوبة هنا. تعذّر تشغيل الصوت العربي.';
    };
    speech.onend = () => { if (utterance === speech) utterance = undefined; };
    utterance = speech;
    synth.speak(speech);
  }
  function showGreeting(key) {
    const guide = guides[key];
    if (!guide) return;
    remember(key);
    picker.close();
    title.textContent = 'مرحبًا، أنا ' + guide.name + '!';
    portrait.className = 'guide-figure guide-' + key;
    portrait.setAttribute('aria-label', guide.gesture);
    audioStatus.textContent = '';
    hello.showModal();
    speak();
  }
  function enter() {
    stopSpeech();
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
  get('guide-hear').addEventListener('click', speak);
  get('guide-enter').addEventListener('click', enter);
  get('guide-skip').addEventListener('click', skip);
  get('guide-back').addEventListener('click', () => {
    stopSpeech();
    hello.close();
    picker.showModal();
  });
  picker.addEventListener('cancel', event => { event.preventDefault(); skip(); });
  hello.addEventListener('cancel', event => { event.preventDefault(); enter(); });
  openButton.parentElement.hidden = false;
  if (Object.hasOwn(guides, selection)) openButton.textContent = 'غيّر رفيق الرحلة';
  else if (selection !== 'skip' && !location.hash) picker.showModal();
}
