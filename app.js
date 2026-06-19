const tabTimer = document.getElementById('tabTimer');
const tabStopwatch = document.getElementById('tabStopwatch');
const timerView = document.getElementById('timerView');
const stopwatchView = document.getElementById('stopwatchView');
const langBtn = document.getElementById('langBtn');

const translations = {
  uk: {
    subtitle: 'Браузерна версія: таймер і секундомір',
    tabTimer: 'Таймер',
    tabStopwatch: 'Секундомір',
    hours: 'Години',
    minutes: 'Хвилини',
    seconds: 'Секунди',
    start: 'Старт',
    pause: 'Пауза',
    reset: 'Скинути',
    lap: 'Коло',
    laps: 'Кола',
    timerReady: 'Готово до старту',
    timerNeedMoreTime: 'Вкажи час більше 0',
    timerRunning: 'Працює...',
    timerDone: 'Час вийшов',
    timerPaused: 'Пауза',
    timerReset: 'Скинуто'
  },
  en: {
    subtitle: 'Browser version: timer and stopwatch',
    tabTimer: 'Timer',
    tabStopwatch: 'Stopwatch',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    lap: 'Lap',
    laps: 'Laps',
    timerReady: 'Ready to start',
    timerNeedMoreTime: 'Set time greater than 0',
    timerRunning: 'Running...',
    timerDone: 'Time is up',
    timerPaused: 'Paused',
    timerReset: 'Reset'
  }
};

let currentLanguage = localStorage.getItem('kronoLang') || 'uk';

function t(key) {
  return translations[currentLanguage][key] || translations.uk[key] || key;
}

function updateLanguageUi() {
  document.documentElement.lang = currentLanguage;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  if (timerStatus.dataset.statusKey) {
    timerStatus.textContent = t(timerStatus.dataset.statusKey);
  }

  langBtn.textContent = currentLanguage === 'uk' ? 'EN' : 'UK';
}

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('kronoLang', lang);
  updateLanguageUi();
}

const timerHours = document.getElementById('timerHours');
const timerMinutes = document.getElementById('timerMinutes');
const timerSeconds = document.getElementById('timerSeconds');
const timerDisplay = document.getElementById('timerDisplay');
const timerStatus = document.getElementById('timerStatus');
const timerStart = document.getElementById('timerStart');
const timerPause = document.getElementById('timerPause');
const timerReset = document.getElementById('timerReset');

const swDisplay = document.getElementById('stopwatchDisplay');
const swStart = document.getElementById('swStart');
const swPause = document.getElementById('swPause');
const swLap = document.getElementById('swLap');
const swReset = document.getElementById('swReset');
const laps = document.getElementById('laps');

function setTimerStatus(statusKey) {
  timerStatus.dataset.statusKey = statusKey;
  timerStatus.textContent = t(statusKey);
}

function setTab(timerActive) {
  tabTimer.classList.toggle('active', timerActive);
  tabStopwatch.classList.toggle('active', !timerActive);
  timerView.classList.toggle('active', timerActive);
  stopwatchView.classList.toggle('active', !timerActive);
}

tabTimer.addEventListener('click', () => setTab(true));
tabStopwatch.addEventListener('click', () => setTab(false));
langBtn.addEventListener('click', () => setLanguage(currentLanguage === 'uk' ? 'en' : 'uk'));

function formatTimer(totalSec) {
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function readTimerInput() {
  const h = Math.max(0, Math.min(23, Number(timerHours.value) || 0));
  const m = Math.max(0, Math.min(59, Number(timerMinutes.value) || 0));
  const s = Math.max(0, Math.min(59, Number(timerSeconds.value) || 0));
  timerHours.value = h;
  timerMinutes.value = m;
  timerSeconds.value = s;
  return h * 3600 + m * 60 + s;
}

let timerRemaining = readTimerInput();
let timerInterval = null;

function renderTimer() {
  timerDisplay.textContent = formatTimer(timerRemaining);
}

[timerHours, timerMinutes, timerSeconds].forEach(input => {
  input.addEventListener('input', () => {
    if (timerInterval) return;
    timerRemaining = readTimerInput();
    renderTimer();
  });
});

renderTimer();

timerStart.addEventListener('click', () => {
  if (timerInterval) return;
  if (timerRemaining <= 0) {
    timerRemaining = readTimerInput();
    renderTimer();
  }
  if (timerRemaining <= 0) {
    setTimerStatus('timerNeedMoreTime');
    return;
  }
  setTimerStatus('timerRunning');
  timerInterval = setInterval(() => {
    timerRemaining -= 1;
    renderTimer();
    if (timerRemaining <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerRemaining = 0;
      renderTimer();
      setTimerStatus('timerDone');
      if ('vibrate' in navigator) navigator.vibrate([120, 80, 120]);
    }
  }, 1000);
});

timerPause.addEventListener('click', () => {
  if (!timerInterval) return;
  clearInterval(timerInterval);
  timerInterval = null;
  setTimerStatus('timerPaused');
});

timerReset.addEventListener('click', () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRemaining = readTimerInput();
  renderTimer();
  setTimerStatus('timerReset');
});

function formatStopwatch(ms) {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = ms % 1000;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

let swStartAt = 0;
let swElapsed = 0;
let swInterval = null;

function getCurrentStopwatchMs() {
  if (!swInterval) return swElapsed;
  return swElapsed + (performance.now() - swStartAt);
}

function renderStopwatch() {
  swDisplay.textContent = formatStopwatch(Math.floor(getCurrentStopwatchMs()));
}

swStart.addEventListener('click', () => {
  if (swInterval) return;
  swStartAt = performance.now();
  renderStopwatch();
  swInterval = setInterval(renderStopwatch, 33);
});

swPause.addEventListener('click', () => {
  if (!swInterval) return;
  clearInterval(swInterval);
  swInterval = null;
  swElapsed += performance.now() - swStartAt;
  renderStopwatch();
});

swLap.addEventListener('click', () => {
  const current = getCurrentStopwatchMs();
  const li = document.createElement('li');
  li.textContent = formatStopwatch(Math.floor(current));
  laps.prepend(li);
});

swReset.addEventListener('click', () => {
  if (swInterval) {
    clearInterval(swInterval);
    swInterval = null;
  }
  swElapsed = 0;
  swDisplay.textContent = '00:00:00.000';
  laps.innerHTML = '';
});

updateLanguageUi();
setTimerStatus(timerStatus.dataset.statusKey || 'timerReady');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
