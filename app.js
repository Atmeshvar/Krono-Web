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
    resume: 'Продовжити',
    reset: 'Скинути',
    lap: 'Коло',
    laps: 'Кола',
    timerHours: 'Години',
    timerMinutes: 'Хвилини',
    timerSeconds: 'Секунди',
    timerStart: 'Старт',
    timerPause: 'Пауза',
    timerReset: 'Скинути',
    stopwatchStart: 'Старт',
    stopwatchPause: 'Пауза',
    stopwatchLap: 'Коло',
    stopwatchReset: 'Скинути',
    currentLapLabel: 'Поточне коло',
    avgLapLabel: 'Середнє коло',
    lapFromStart: 'Від старту',
    lapSplit: 'Коло',
    avgLapEmpty: '—',
    sessionsHistory: 'Останні сесії',
    noSessions: 'Поки що немає збережених сесій',
    sessionTemplate: '{date} - Всього: {total}, Кіл: {laps}, Середнє: {avg}',
    buildInfoTemplate: 'Версія {version} · Оновлено {date}',
    timerReady: 'Готово до старту',
    timerNeedMoreTime: 'Вкажи час більше 0',
    timerDone: 'Час вийшов'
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
    resume: 'Resume',
    reset: 'Reset',
    lap: 'Lap',
    laps: 'Laps',
    timerHours: 'Hours',
    timerMinutes: 'Minutes',
    timerSeconds: 'Seconds',
    timerStart: 'Start',
    timerPause: 'Pause',
    timerReset: 'Reset',
    stopwatchStart: 'Start',
    stopwatchPause: 'Pause',
    stopwatchLap: 'Lap',
    stopwatchReset: 'Reset',
    currentLapLabel: 'Current lap',
    avgLapLabel: 'Average lap',
    lapFromStart: 'From start',
    lapSplit: 'Lap',
    avgLapEmpty: '—',
    sessionsHistory: 'Recent sessions',
    noSessions: 'No saved sessions yet',
    sessionTemplate: '{date} - Total: {total}, Laps: {laps}, Avg: {avg}',
    buildInfoTemplate: 'Version {version} · Updated {date}',
    timerReady: 'Ready to start',
    timerNeedMoreTime: 'Set time greater than 0',
    timerDone: 'Time is up'
  }
};

const STORAGE_LANG_KEY = 'kronoLanguage';
let currentLanguage = localStorage.getItem(STORAGE_LANG_KEY) || 'uk';
if (!translations[currentLanguage]) currentLanguage = 'uk';

function t(key) {
  return translations[currentLanguage][key] || key;
}

const tabTimer = document.getElementById('tabTimer');
const tabStopwatch = document.getElementById('tabStopwatch');
const tabButtons = [tabTimer, tabStopwatch].filter(Boolean);
const timerPanel = document.getElementById('timerView');
const stopwatchPanel = document.getElementById('stopwatchView');
const langBtn = document.getElementById('langBtn');

const timerHours = document.getElementById('timerHours');
const timerMinutes = document.getElementById('timerMinutes');
const timerSeconds = document.getElementById('timerSeconds');
const timerDisplay = document.getElementById('timerDisplay');
const timerStatus = document.getElementById('timerStatus');
const timerStart = document.getElementById('timerStart');
const timerPause = document.getElementById('timerPause');
const timerReset = document.getElementById('timerReset');

const swDisplay = document.getElementById('stopwatchDisplay');
const currentLapLine = document.getElementById('currentLapLine');
const swStart = document.getElementById('swStart');
const swPause = document.getElementById('swPause');
const swLap = document.getElementById('swLap');
const swReset = document.getElementById('swReset');
const laps = document.getElementById('laps');
const avgLapText = document.getElementById('avgLapText');
const sessionHistory = document.getElementById('sessionHistory');
const buildInfo = document.getElementById('buildInfo');
const appRoot = document.querySelector('.app');

const SESSION_HISTORY_KEY = 'kronoStopwatchSessionHistory';
const SESSION_HISTORY_LIMIT = 8;
const APP_VERSION = '1.0.0';

function syncAnchorWidth() {
  const activeDisplay = stopwatchPanel.classList.contains('active') ? swDisplay : timerDisplay;
  if (!activeDisplay) return;
  const width = activeDisplay.getBoundingClientRect().width;
  if (width > 0) {
    appRoot.style.setProperty('--anchor-width', `${Math.ceil(width)}px`);
  }
}

function updateLanguageUi() {
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const key = node.dataset.i18n;
    node.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(node => {
    const key = node.dataset.i18nPlaceholder;
    node.placeholder = t(key);
  });

  langBtn.textContent = currentLanguage === 'uk' ? 'EN' : 'UK';
  localStorage.setItem(STORAGE_LANG_KEY, currentLanguage);
  setTimerStatus(timerStatus.dataset.statusKey || 'timerReady');
  renderAverageLap();
  renderSessionHistory();
  updatePauseButtonLabel();
  renderBuildInfo();
}

function renderBuildInfo() {
  if (!buildInfo) return;
  const modifiedAt = new Date(document.lastModified || Date.now());
  const locale = currentLanguage === 'uk' ? 'uk-UA' : 'en-US';
  const date = modifiedAt.toLocaleDateString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  buildInfo.textContent = t('buildInfoTemplate')
    .replace('{version}', APP_VERSION)
    .replace('{date}', date);
}

function updatePauseButtonLabel() {
  const canResume = !swInterval && swElapsed > 0;
  swPause.textContent = canResume ? t('resume') : t('pause');
}

if (langBtn) {
  langBtn.addEventListener('click', () => {
    currentLanguage = currentLanguage === 'uk' ? 'en' : 'uk';
    updateLanguageUi();
  });
}

tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.id === 'tabStopwatch' ? 'stopwatch' : 'timer';
    const isStopwatch = target === 'stopwatch';
    tabButtons.forEach(other => other.classList.toggle('active', other === btn));
    timerPanel.classList.toggle('active', !isStopwatch);
    stopwatchPanel.classList.toggle('active', isStopwatch);
    appRoot.classList.toggle('stopwatch-active', isStopwatch);

    if (isStopwatch) renderStopwatch();
    syncAnchorWidth();
  });
});

function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  const timePart = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
  return days > 0 ? `${days}d ${timePart}` : timePart;
}

let timerTotalMs = 0;
let timerLeftMs = 0;
let timerEndAt = 0;
let timerInterval = null;

function setTimerStatus(key) {
  timerStatus.dataset.statusKey = key;
  timerStatus.textContent = t(key);
}

function renderTimer() {
  timerDisplay.textContent = formatDuration(Math.max(0, timerLeftMs));
  syncAnchorWidth();
}

timerStart.addEventListener('click', () => {
  if (timerInterval) return;

  if (!timerLeftMs) {
    const h = Number(timerHours.value || 0);
    const m = Number(timerMinutes.value || 0);
    const s = Number(timerSeconds.value || 0);
    timerTotalMs = ((h * 3600) + (m * 60) + s) * 1000;
    timerLeftMs = timerTotalMs;
  }

  if (timerLeftMs <= 0) {
    setTimerStatus('timerNeedMoreTime');
    return;
  }

  setTimerStatus('timerReady');
  timerEndAt = performance.now() + timerLeftMs;
  timerInterval = setInterval(() => {
    timerLeftMs = Math.max(0, Math.floor(timerEndAt - performance.now()));
    renderTimer();

    if (timerLeftMs <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      setTimerStatus('timerDone');
    }
  }, 100);
});

timerPause.addEventListener('click', () => {
  if (!timerInterval) return;
  clearInterval(timerInterval);
  timerInterval = null;
  timerLeftMs = Math.max(0, Math.floor(timerEndAt - performance.now()));
  renderTimer();
});

timerReset.addEventListener('click', () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerTotalMs = 0;
  timerLeftMs = 0;
  timerHours.value = '';
  timerMinutes.value = '';
  timerSeconds.value = '';
  renderTimer();
  setTimerStatus('timerReady');
});

let swStartAt = 0;
let swElapsed = 0;
let swInterval = null;
let lapTimes = [];
let lastLapMark = 0;
let lapCounter = 0;

function getCurrentStopwatchMs() {
  if (!swInterval) return swElapsed;
  return swElapsed + (performance.now() - swStartAt);
}

function renderStopwatch() {
  const current = Math.floor(getCurrentStopwatchMs());
  swDisplay.textContent = formatDuration(current);
  currentLapLine.textContent = formatDuration(Math.max(0, current - lastLapMark));
  syncAnchorWidth();
}

function renderAverageLap() {
  if (!lapTimes.length) {
    avgLapText.textContent = t('avgLapEmpty');
    return;
  }
  const total = lapTimes.reduce((sum, lap) => sum + lap, 0);
  avgLapText.textContent = formatDuration(Math.floor(total / lapTimes.length));
}

function loadSessionHistory() {
  try {
    const raw = localStorage.getItem(SESSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveSessionHistory(list) {
  localStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(list.slice(0, SESSION_HISTORY_LIMIT)));
}

function renderSessionHistory() {
  sessionHistory.innerHTML = '';
  const sessions = loadSessionHistory();

  if (!sessions.length) {
    const li = document.createElement('li');
    li.className = 'session-empty';
    li.textContent = t('noSessions');
    sessionHistory.append(li);
    return;
  }

  sessions.slice(0, SESSION_HISTORY_LIMIT).forEach(session => {
    const li = document.createElement('li');
    const date = new Date(session.endedAt).toLocaleString(currentLanguage === 'uk' ? 'uk-UA' : 'en-US');
    li.textContent = t('sessionTemplate')
      .replace('{date}', date)
      .replace('{total}', formatDuration(session.totalMs))
      .replace('{laps}', String(session.lapCount))
      .replace('{avg}', formatDuration(session.avgLapMs));
    sessionHistory.append(li);
  });
}

function persistCurrentSession() {
  const totalMs = Math.floor(getCurrentStopwatchMs());
  if (totalMs <= 0) return;

  const avgLapMs = lapTimes.length
    ? Math.floor(lapTimes.reduce((sum, lap) => sum + lap, 0) / lapTimes.length)
    : totalMs;

  const next = [
    {
      endedAt: Date.now(),
      totalMs,
      lapCount: lapTimes.length,
      avgLapMs
    },
    ...loadSessionHistory()
  ];

  saveSessionHistory(next);
  renderSessionHistory();
}

swStart.addEventListener('click', () => {
  if (swInterval) return;
  swStartAt = performance.now();
  renderStopwatch();
  swInterval = setInterval(renderStopwatch, 100);
  updatePauseButtonLabel();
});

swPause.addEventListener('click', () => {
  if (swInterval) {
    clearInterval(swInterval);
    swInterval = null;
    swElapsed += performance.now() - swStartAt;
    renderStopwatch();
    updatePauseButtonLabel();
    return;
  }

  if (swElapsed > 0) {
    swStartAt = performance.now();
    swInterval = setInterval(renderStopwatch, 100);
    renderStopwatch();
    updatePauseButtonLabel();
  }
});

swLap.addEventListener('click', () => {
  const current = getCurrentStopwatchMs();
  const lapDuration = Math.max(0, current - lastLapMark);
  lastLapMark = current;
  lapCounter += 1;
  lapTimes.unshift(lapDuration);

  const li = document.createElement('li');
  li.className = 'lap-row';

  const fromStart = document.createElement('span');
  fromStart.className = 'lap-time lap-time-start';
  fromStart.textContent = `${lapCounter}. ${formatDuration(Math.floor(current))}`;

  const split = document.createElement('span');
  split.className = 'lap-time lap-time-split';
  split.textContent = formatDuration(Math.floor(lapDuration));

  li.append(fromStart, split);
  laps.prepend(li);
  renderAverageLap();
});

swReset.addEventListener('click', () => {
  persistCurrentSession();

  if (swInterval) {
    clearInterval(swInterval);
    swInterval = null;
  }

  swElapsed = 0;
  swDisplay.textContent = '00:00:00.0';
  currentLapLine.textContent = '00:00:00.0';
  laps.innerHTML = '';
  lapTimes = [];
  lastLapMark = 0;
  lapCounter = 0;
  renderAverageLap();
  syncAnchorWidth();
  updatePauseButtonLabel();
});

updateLanguageUi();
setTimerStatus(timerStatus.dataset.statusKey || 'timerReady');
renderAverageLap();
renderStopwatch();
renderSessionHistory();
updatePauseButtonLabel();
syncAnchorWidth();
window.addEventListener('resize', syncAnchorWidth);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
