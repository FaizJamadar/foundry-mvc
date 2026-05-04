// ── Language Engine ──────────────────────────────────────────────
const LANG_KEY = 'foundry_lang';
let currentLang = localStorage.getItem(LANG_KEY) || 'en';

function applyLang(lang) {
  const t = translations[lang];
  if (!t) return;

  // Swap all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) el.textContent = t[key];
  });

  // Swap stage names (data-stage-name)
  document.querySelectorAll('[data-stage-name]').forEach(el => {
    const key = el.getAttribute('data-stage-name');
    el.textContent = t.stage_names[key] || key;
  });

  // Swap stage instructions (data-stage-instruction)
  document.querySelectorAll('[data-stage-instruction]').forEach(el => {
    const key = el.getAttribute('data-stage-instruction');
    el.textContent = t.stage_instructions[key] || key;
  });

  // Update toggle button label
  const btn = document.getElementById('langToggle');
  if (btn) btn.textContent = lang === 'en' ? 'मराठी' : 'English';

  // Update html lang attribute
  document.getElementById('html-root').setAttribute('lang', lang === 'mr' ? 'mr' : 'en');

  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
}

function toggleLang() {
  applyLang(currentLang === 'en' ? 'mr' : 'en');
  // Re-fire voice in the newly selected language
  fireVoicesWhenReady(() => triggerVoiceAlert());
}

// Apply saved language on every page load
applyLang(currentLang);


// ── Voice Alerts ─────────────────────────────────────────────────
function getBestVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  if (lang === 'mr') {
    // Try Marathi first, fall back to Hindi (widely available, same script)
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
  // Set lang tag so browser picks the right engine
  msg.lang = lang === 'mr' ? 'mr-IN' : 'en-US';
  const voice = getBestVoice(lang);
  if (voice) msg.voice = voice;
  msg.rate = 0.88;
  msg.volume = 1;
  window.speechSynthesis.speak(msg);
}

function triggerVoiceAlert() {
  const tempAlert = document.getElementById('tempAlert');
  if (!tempAlert) return;
  const stageEl = document.querySelector('.stage-title');
  if (!stageEl) return;
  const t = translations[currentLang];
  const stageName = t.stage_names[stageEl.getAttribute('data-stage-name')] || stageEl.textContent.trim();
  setTimeout(() => speak(t.voice_temp_alert(stageName), currentLang), 800);
}

function triggerCompleteVoice() {
  const completedScreen = document.querySelector('.completed-screen');
  if (!completedScreen) return;
  const partName = completedScreen.querySelector('p')?.textContent?.split('—')[0]?.trim() || '';
  const t = translations[currentLang];
  setTimeout(() => speak(t.voice_complete(partName), currentLang), 600);
}

// Voices load async in some browsers — wait for them before firing
function fireVoicesWhenReady(fn) {
  if (window.speechSynthesis.getVoices().length > 0) {
    fn();
  } else {
    window.speechSynthesis.addEventListener('voiceschanged', fn, { once: true });
  }
}

fireVoicesWhenReady(() => {
  triggerVoiceAlert();
  triggerCompleteVoice();
});


// ── Stage Confirm ─────────────────────────────────────────────────
document.querySelectorAll('.confirm-form').forEach(form => {
  form.addEventListener('submit', (e) => {
    const stageKey = document.querySelector('.stage-title')?.getAttribute('data-stage-name') || '';
    const t = translations[currentLang];
    const stageName = t.stage_names[stageKey] || stageKey;
    if (!confirm(`"${stageName}" ${t.confirm_stage}`)) {
      e.preventDefault();
    }
  });
});


// ── Auto-hide alerts ──────────────────────────────────────────────
document.querySelectorAll('.alert').forEach(el => {
  setTimeout(() => el.style.opacity = '0', 5000);
});
