import { state, resetSessionCounters, saveSessionHistory, getSessionHistory } from './state.js';
import { initMqtt, publishMode, publishControl } from './mqttService.js';
import { requestAiAnalysis } from './aiService.js';

// ==================== NAVIGASI LAYAR ====================
function goToScreen(screenId) {
  ['screen-mode', 'screen-dashboard', 'screen-ai'].forEach((id) => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(screenId).classList.remove('hidden');

  if (screenId === 'screen-mode') renderHistory();
}

// ==================== UPDATE STATUS IOT ====================
function updateIotStatusUI(online) {
  const badge = document.getElementById('iot-badge');
  const dot = document.getElementById('iot-dot');
  const text = document.getElementById('iot-text');
  const btnConfirm = document.getElementById('btn-confirm-mode');
  const dashDot = document.getElementById('dash-status-dot');

  if (online) {
    badge.className = 'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700';
    dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
    text.textContent = 'IoT Online';
    dashDot.className = 'w-3 h-3 rounded-full bg-emerald-500';

    btnConfirm.disabled = false;
    btnConfirm.textContent = 'LANJUT KE DASHBOARD';
    btnConfirm.className = 'w-full py-4 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 transition';
  } else {
    badge.className = 'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500';
    dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-400';
    text.textContent = 'IoT Offline';
    dashDot.className = 'w-3 h-3 rounded-full bg-slate-400';

    btnConfirm.disabled = true;
    btnConfirm.textContent = 'MENUNGGU PERANGKAT IOT...';
    btnConfirm.className = 'w-full py-4 rounded-xl font-bold text-sm text-white bg-slate-300 cursor-not-allowed transition';
  }
}

// ==================== LOGIKA PEMILIHAN MODE & SESI ====================
function selectModeCard(mode) {
  state.chosenMode = mode;
  const isReg = mode === 'regular';

  document.getElementById('card-regular').className = isReg
    ? 'cursor-pointer border-2 border-indigo-600 bg-indigo-50/40 rounded-2xl p-4 mb-3 transition'
    : 'cursor-pointer border-2 border-slate-200 bg-white rounded-2xl p-4 mb-3 transition';
  document.getElementById('radio-regular').className = isReg
    ? 'w-5 h-5 rounded-full border-4 border-indigo-600 bg-white'
    : 'w-5 h-5 rounded-full border-2 border-slate-300 bg-white';

  document.getElementById('card-knee').className = !isReg
    ? 'cursor-pointer border-2 border-indigo-600 bg-indigo-50/40 rounded-2xl p-4 mb-6 transition'
    : 'cursor-pointer border-2 border-slate-200 bg-white rounded-2xl p-4 mb-6 transition';
  document.getElementById('radio-knee').className = !isReg
    ? 'w-5 h-5 rounded-full border-4 border-indigo-600 bg-white'
    : 'w-5 h-5 rounded-full border-2 border-slate-300 bg-white';
}

function confirmMode() {
  if (!state.isIotConnected) return;

  publishMode(state.chosenMode);
  state.sessionState = 'WAITING';
  resetSessionCounters();
  renderCounters();

  document.getElementById('dash-mode-badge').textContent = `${state.chosenMode.toUpperCase()} MODE`;
  document.getElementById('session-banner').innerHTML = 'Ambil posisi siap di atas sensor, lalu tekan <b>START SESSION</b>.';

  const btnToggle = document.getElementById('btn-session-toggle');
  btnToggle.textContent = 'START SESSION';
  btnToggle.className = 'w-full py-4 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 transition';
  document.getElementById('btn-analyze-ai').classList.add('hidden');

  goToScreen('screen-dashboard');
}

function toggleSession() {
  const btnToggle = document.getElementById('btn-session-toggle');
  const btnAi = document.getElementById('btn-analyze-ai');
  const banner = document.getElementById('session-banner');

  if (state.sessionState === 'WAITING' || state.sessionState === 'FINISHED') {
    state.sessionState = 'ACTIVE';
    resetSessionCounters();
    state.lastRepTimestamp = Date.now();
    renderCounters();

    publishControl('start');

    btnToggle.textContent = 'END SESSION';
    btnToggle.className = 'w-full py-4 rounded-xl font-bold text-sm text-white bg-red-600 hover:bg-red-700 transition';
    btnAi.classList.add('hidden');
    banner.innerHTML = 'Sesi aktif! Tahan posisi atas sebelum menekan <b>END SESSION</b>.';
  } else if (state.sessionState === 'ACTIVE') {
    state.sessionState = 'FINISHED';
    publishControl('stop');

    saveSessionHistory(state.chosenMode, state.validReps, state.invalidReps);

    btnToggle.textContent = 'START NEW SESSION';
    btnToggle.className = 'w-full py-4 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 transition';
    btnAi.classList.remove('hidden');
    banner.innerHTML = 'Sesi selesai. Klik <b>ANALYZE WITH AI COACH</b> untuk evaluasi teknik.';
  }
}

function renderCounters() {
  document.getElementById('txt-valid-reps').textContent = state.validReps;
  document.getElementById('txt-invalid-reps').textContent = state.invalidReps;
}

function renderHistory() {
  const history = getSessionHistory();
  document.getElementById('prev-regular').textContent = `${history.regular.sah} Sah · ${history.regular.bad} Bad`;
  document.getElementById('prev-knee').textContent = `${history.knee.sah} Sah · ${history.knee.bad} Bad`;
}

// ==================== ANALISIS AI COACH ====================
async function runAiAnalysis() {
  goToScreen('screen-ai');

  document.getElementById('ai-stat-mode').textContent = state.chosenMode;
  document.getElementById('ai-stat-valid').textContent = state.validReps;
  document.getElementById('ai-stat-invalid').textContent = state.invalidReps;

  document.getElementById('ai-loading').classList.remove('hidden');
  document.getElementById('ai-error').classList.add('hidden');
  document.getElementById('ai-result').classList.add('hidden');

  try {
    const data = await requestAiAnalysis({
      mode: state.chosenMode,
      validReps: state.validReps,
      invalidReps: state.invalidReps,
    });

    document.getElementById('ai-grade').textContent = data.grade || 'B';
    document.getElementById('ai-summary').textContent = data.summary || '-';
    document.getElementById('ai-posture').textContent = data.posture_correction || '-';
    document.getElementById('ai-target').textContent = data.next_target || '-';

    document.getElementById('ai-loading').classList.add('hidden');
    document.getElementById('ai-result').classList.remove('hidden');
  } catch (err) {
    document.getElementById('ai-loading').classList.add('hidden');
    document.getElementById('ai-error-msg').textContent = `Gagal terhubung ke AI Coach (${err.message})`;
    document.getElementById('ai-error').classList.remove('hidden');
  }
}

// ==================== INISIALISASI EVENT & MQTT ====================
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('card-regular').addEventListener('click', () => selectModeCard('regular'));
  document.getElementById('card-knee').addEventListener('click', () => selectModeCard('knee'));
  document.getElementById('btn-confirm-mode').addEventListener('click', confirmMode);

  document.getElementById('btn-back-dash').addEventListener('click', () => goToScreen('screen-mode'));
  document.getElementById('btn-session-toggle').addEventListener('click', toggleSession);
  document.getElementById('btn-analyze-ai').addEventListener('click', runAiAnalysis);

  document.getElementById('btn-back-ai').addEventListener('click', () => goToScreen('screen-mode'));
  document.getElementById('btn-retry-ai').addEventListener('click', runAiAnalysis);
  document.getElementById('btn-go-back').addEventListener('click', () => goToScreen('screen-mode'));

  renderHistory();
  initMqtt({
    onStatusChange: updateIotStatusUI,
    onCountersUpdate: renderCounters,
  });
});