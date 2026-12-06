import { CONFIG, state } from './state.js';

let mqttClient = null;

export function initMqtt({ onStatusChange, onCountersUpdate }) {
  const clientId = 'FitrepWeb_acop_' + Math.random().toString(16).substring(2, 10);

  mqttClient = mqtt.connect(CONFIG.BROKER_URL, {
    clientId,
    clean: true,
    keepalive: 30,
    connectTimeout: 5000,
    reconnectPeriod: 2000,
  });

  mqttClient.on('connect', () => {
    mqttClient.subscribe([CONFIG.TOPICS.STATUS, CONFIG.TOPICS.PUSHUP], { qos: 1 });
  });

  mqttClient.on('message', (topic, payload) => {
    const msg = payload.toString();

    if (topic === CONFIG.TOPICS.STATUS) {
      state.isIotConnected = msg === 'online';
      onStatusChange(state.isIotConnected);
    } else if (topic === CONFIG.TOPICS.PUSHUP) {
      handlePushupPayload(msg, onCountersUpdate);
    }
  });
}

function handlePushupPayload(jsonStr, onCountersUpdate) {
  if (state.sessionState !== 'ACTIVE') return;

  try {
    const data = JSON.parse(jsonStr);
    const incomingSah = Number(data.sah ?? 0);
    const incomingBad = Number(data.bad ?? 0);

    // Tahan sisa paket angka tinggi dari sesi lama sebelum ESP32 selesai reset ke 0
    if (state.waitingForReset) {
      if (incomingSah <= 1 && incomingBad <= 1) {
        state.waitingForReset = false;
      } else {
        return;
      }
    }

    // Cerminkan angka persis seperti yang tampil di OLED ESP32
    state.validReps = incomingSah;
    state.invalidReps = incomingBad;

    onCountersUpdate();
  } catch (err) {
    console.error('JSON parse error:', err);
  }
}

export function publishMode(mode) {
  mqttClient?.publish(CONFIG.TOPICS.MODE, mode, { qos: 1 });
}

export function publishControl(command) {
  mqttClient?.publish(CONFIG.TOPICS.CONTROL, command, { qos: 1 });
}