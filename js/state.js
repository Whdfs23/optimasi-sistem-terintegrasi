export const CONFIG = {
  BROKER_URL: 'wss://broker.hivemq.com:8884/mqtt',
  TOPICS: {
    STATUS: 'fitrep/acop/status',
    MODE: 'fitrep/acop/mode',
    CONTROL: 'fitrep/acop/control',
    PUSHUP: 'fitrep/acop/pushup',
  },
};

export const state = {
  chosenMode: 'regular',
  isIotConnected: false,
  sessionState: 'WAITING', // 'WAITING' | 'ACTIVE' | 'FINISHED'
  validReps: 0,
  invalidReps: 0,
  waitingForReset: false,
};

export function resetSessionCounters() {
  state.validReps = 0;
  state.invalidReps = 0;
  state.waitingForReset = true;
}

export function saveSessionHistory(mode, valid, invalid) {
  localStorage.setItem(`prev_sah_${mode}`, valid);
  localStorage.setItem(`prev_bad_${mode}`, invalid);
}

export function getSessionHistory() {
  return {
    regular: {
      sah: localStorage.getItem('prev_sah_regular') || 0,
      bad: localStorage.getItem('prev_bad_regular') || 0,
    },
    knee: {
      sah: localStorage.getItem('prev_sah_knee') || 0,
      bad: localStorage.getItem('prev_bad_knee') || 0,
    },
  };
}