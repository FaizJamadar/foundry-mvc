// ── Service Worker Registration ───────────────────────────────────
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// ── IndexedDB Offline Queue ───────────────────────────────────────
function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('foundry-offline', 1);
    req.onupgradeneeded = e => {
      e.target.result.createObjectStore('syncQueue', { autoIncrement: true });
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror = e => reject(e.target.error);
  });
}

async function queueStageCompletion(data) {
  const db = await openIDB();
  const tx = db.transaction('syncQueue', 'readwrite');
  tx.objectStore('syncQueue').add(data);
}

async function flushOfflineQueue() {
  const db = await openIDB();
  const queue = await new Promise((res, rej) => {
    const req = db.transaction('syncQueue').objectStore('syncQueue').getAll();
    req.onsuccess = e => res(e.target.result);
    req.onerror = e => rej(e.target.error);
  });
  if (!queue.length) return;

  try {
    const r = await fetch('/api/offline-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completions: queue })
    });
    if (r.ok) {
      const tx = db.transaction('syncQueue', 'readwrite');
      tx.objectStore('syncQueue').clear();
      showSyncBanner(queue.length);
    }
  } catch (_) {}
}

function showSyncBanner(count) {
  const b = document.createElement('div');
  b.className = 'sync-banner';
  b.textContent = `✅ ${count} offline stage(s) synced to server`;
  document.body.prepend(b);
  setTimeout(() => b.remove(), 4000);
}

// Flush queue when back online
window.addEventListener('online', () => {
  flushOfflineQueue();
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    navigator.serviceWorker.ready.then(sw => sw.sync.register('sync-stages'));
  }
});

// Try flush on load too (in case we're already online)
if (navigator.onLine) flushOfflineQueue();

// Offline indicator
function updateOnlineStatus() {
  const indicator = document.getElementById('offlineIndicator');
  if (!indicator) return;
  if (navigator.onLine) {
    indicator.style.display = 'none';
  } else {
    indicator.style.display = 'flex';
  }
}
window.addEventListener('online',  updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus();


// ── Heartbeat ─────────────────────────────────────────────────────
const sessionIdEl = document.getElementById('sessionId');
if (sessionIdEl) {
  const sessionId = sessionIdEl.value;
  function sendHeartbeat() {
    fetch('/api/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId })
    }).catch(() => {});
  }
  sendHeartbeat();
  setInterval(sendHeartbeat, 30000);
}


// ── Language Engine ───────────────────────────────────────────────
const LANG_KEY = 'foundry_lang';
let currentLang = localStorage.getItem(LANG_KEY) || 'en';

function applyLang(lang) {
  const t = translations[lang];
  if (!t) return;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) el.textContent = t[key];
  });
  document.querySelectorAll('[data-stage-name]').forEach(el => {
    const key = el.getAttribute('data-stage-name');
    el.textContent = t.stage_names[key] || key;
  });
  document.querySelectorAll('[data-stage-instruction]').forEach(el => {
    const key = el.getAttribute('data-stage-instruction');
    el.textContent = t.stage_instructions[key] || key;
  });
  const btn = document.getElementById('langToggle');
  if (btn) btn.textContent = lang === 'en' ? 'मराठी' : 'English';
  const root = document.getElementById('html-root');
  if (root) root.setAttribute('lang', lang === 'mr' ? 'mr' : 'en');
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
}

function toggleLang() {
  applyLang(currentLang === 'en' ? 'mr' : 'en');
  fireVoicesWhenReady(() => triggerVoiceAlert());
}

applyLang(currentLang);


// ── Countdown Timer ───────────────────────────────────────────────
const timerCard = document.getElementById('timerCard');
if (timerCard) {
  const totalSecs = parseInt(timerCard.dataset.duration, 10);
  const display   = document.getElementById('timerDisplay');
  const bar       = document.getElementById('timerBar');
  const doneBtn   = document.getElementById('doneBtn');
  const hint      = document.getElementById('timerHint');

  const storageKey = 'timer_end_' + window.location.pathname;
  let endTime = parseInt(localStorage.getItem(storageKey), 10);
  if (!endTime || endTime < Date.now()) {
    endTime = Date.now() + totalSecs * 1000;
    localStorage.setItem(storageKey, endTime);
  }

  function tick() {
    const remaining = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
    const secs = String(remaining % 60).padStart(2, '0');
    display.textContent = `${mins}:${secs}`;
    bar.style.width = `${((totalSecs - remaining) / totalSecs) * 100}%`;

    if (remaining <= 0) {
      display.textContent = '00:00';
      display.classList.add('timer-done');
      bar.style.width = '100%';
      bar.style.background = 'var(--green)';
      doneBtn.disabled = false;
      if (hint) hint.style.display = 'none';
      localStorage.removeItem(storageKey);
    } else {
      setTimeout(tick, 1000);
    }
  }
  tick();
}


// ── Voice Alerts ──────────────────────────────────────────────────
function getBestVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  if (lang === 'mr') {
    return voices.find(v => v.lang === 'mr-IN')
        || voices.find(v => v.lang.startsWith('hi'))
        || voices.find(v => v.lang.startsWith('mr'))
        || null;
  }
  return voices.find(v => v.lang.startsWith('en')) || null;
}

function speak(text, lang) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = lang === 'mr' ? 'mr-IN' : 'en-US';
  const voice = getBestVoice(lang);
  if (voice) msg.voice = voice;
  msg.rate = 0.88;
  msg.volume = 1;
  window.speechSynthesis.speak(msg);
}

function triggerVoiceAlert() {
  if (!document.getElementById('tempAlert')) return;
  const stageEl = document.querySelector('.stage-hero-title');
  if (!stageEl) return;
  const t = translations[currentLang];
  const stageName = t.stage_names[stageEl.getAttribute('data-stage-name')] || stageEl.textContent.trim();
  setTimeout(() => speak(t.voice_temp_alert(stageName), currentLang), 800);
}

function triggerCompleteVoice() {
  const screen = document.querySelector('.complete-card');
  if (!screen) return;
  const partName = screen.querySelector('p')?.textContent?.trim() || '';
  const t = translations[currentLang];
  setTimeout(() => speak(t.voice_complete(partName), currentLang), 600);
}

function fireVoicesWhenReady(fn) {
  if (window.speechSynthesis.getVoices().length > 0) { fn(); }
  else { window.speechSynthesis.addEventListener('voiceschanged', fn, { once: true }); }
}

fireVoicesWhenReady(() => {
  triggerVoiceAlert();
  triggerCompleteVoice();
});


// ── Stage Confirm + Offline Queue ─────────────────────────────────
document.querySelectorAll('.confirm-form').forEach(form => {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const stageKey = document.querySelector('.stage-hero-title')?.getAttribute('data-stage-name') || '';
    const t = translations[currentLang];
    const stageName = t.stage_names[stageKey] || stageKey;
    if (!confirm(`"${stageName}" — ${t.confirm_stage}`)) return;

    const session_id = form.querySelector('[name=session_id]').value;
    const stage_id   = form.querySelector('[name=stage_id]').value;
    const reported_temp = form.querySelector('[name=reported_temp]')?.value || null;

    if (navigator.onLine) {
      form.submit();
    } else {
      // Queue for background sync
      await queueStageCompletion({ session_id, stage_id, reported_temp });
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        const sw = await navigator.serviceWorker.ready;
        await sw.sync.register('sync-stages');
      }
      // Optimistically advance UI
      const hint = document.getElementById('timerHint');
      const doneBtn = document.getElementById('doneBtn');
      if (doneBtn) doneBtn.textContent = '✅ Saved offline — will sync when online';
      if (doneBtn) doneBtn.disabled = true;
      showSyncBanner(0);
    }
  });
});


// ── Auto-hide alerts ──────────────────────────────────────────────
document.querySelectorAll('.alert').forEach(el => {
  setTimeout(() => el.style.opacity = '0', 5000);
});
