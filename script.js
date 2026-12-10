const MOISTURE_THRESHOLD = 600;

const connectSerialBtn = document.getElementById("connectSerialBtn");
const simToggleBtn = document.getElementById("simToggleBtn");
const connectionStatus = document.getElementById("connectionStatus");
const thresholdDisplay = document.getElementById("thresholdDisplay");
const lastUpdated = document.getElementById("lastUpdated");

const moistureValueEl = document.getElementById("moistureValue");
const moistureBarEl = document.getElementById("moistureBar");
const moistureLabelEl = document.getElementById("moistureLabel");
const pumpStateEl = document.getElementById("pumpState");
const pumpDetailEl = document.getElementById("pumpDetail");
const ledStateEl = document.getElementById("ledState");
const buzzerDetailEl = document.getElementById("buzzerDetail");
const readingLogEl = document.getElementById("readingLog");

thresholdDisplay.textContent = MOISTURE_THRESHOLD;

let serialPort = null;
let serialReader = null;
let keepReading = false;
let simIntervalId = null;
let simulatedMoisture = 680;

function getTimeString() {
  return new Date().toLocaleTimeString([], { hour12: false });
}

function addLogEntry(moisture, pumpOn, ledColor) {
  const emptyMsg = readingLogEl.querySelector(".log-empty");
  if (emptyMsg) {
    emptyMsg.remove();
  }

  const item = document.createElement("li");
  item.innerHTML = `
    <span>Moisture: <strong>${moisture}</strong> | Pump: <strong>${pumpOn ? "ON" : "OFF"}</strong> | LED: <strong>${ledColor}</strong></span>
    <span>${getTimeString()}</span>
  `;

  readingLogEl.prepend(item);

  while (readingLogEl.children.length > 15) {
    readingLogEl.removeChild(readingLogEl.lastElementChild);
  }
}

function updateDashboard(moisture, pumpOn, ledColor) {
  const clamped = Math.max(0, Math.min(1023, Number(moisture)));
  const percent = (clamped / 1023) * 100;
  const isDry = clamped < MOISTURE_THRESHOLD;

  moistureValueEl.textContent = clamped;
  moistureBarEl.style.width = `${percent}%`;
  moistureBarEl.style.backgroundColor = isDry ? "#e05a47" : "#40916c";

  if (isDry) {
    moistureLabelEl.textContent = `Below threshold (${MOISTURE_THRESHOLD}) — soil needs water.`;
  } else {
    moistureLabelEl.textContent = `At or above threshold (${MOISTURE_THRESHOLD}) — soil has enough water.`;
  }

  if (pumpOn) {
    pumpStateEl.textContent = "ON";
    pumpStateEl.className = "badge on";
    pumpDetailEl.textContent = "Watering plant until moisture reaches threshold.";
  } else {
    pumpStateEl.textContent = "OFF";
    pumpStateEl.className = "badge off";
    pumpDetailEl.textContent = "Pump idle — no watering needed right now.";
  }

  const normalizedLed = (ledColor || (isDry ? "RED" : "GREEN")).toUpperCase();
  if (normalizedLed === "RED" || isDry) {
    ledStateEl.textContent = "RED LED";
    ledStateEl.className = "badge dry";
    buzzerDetailEl.textContent = "Dry alert state (Red LED active).";
  } else {
    ledStateEl.textContent = "GREEN LED";
    ledStateEl.className = "badge wet";
    buzzerDetailEl.textContent = "Soil wet — Green LED on & 2s chime triggered.";
  }

  lastUpdated.textContent = getTimeString();
  addLogEntry(clamped, pumpOn, normalizedLed);
}

function parseSerialLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  const moistureMatch = trimmed.match(/MOISTURE:(\d+)/i);
  const pumpMatch = trimmed.match(/PUMP:(0|1|ON|OFF)/i);
  const ledMatch = trimmed.match(/LED:(RED|GREEN)/i);

  if (moistureMatch) {
    const moisture = parseInt(moistureMatch[1], 10);
    const pumpOn = pumpMatch
      ? pumpMatch[1] === "1" || pumpMatch[1].toUpperCase() === "ON"
      : moisture < MOISTURE_THRESHOLD;
    const ledColor = ledMatch ? ledMatch[1].toUpperCase() : moisture < MOISTURE_THRESHOLD ? "RED" : "GREEN";

    updateDashboard(moisture, pumpOn, ledColor);
  }
}

async function connectArduinoSerial() {
  if (!("serial" in navigator)) {
    alert("Web Serial isn't supported in this browser. Try Google Chrome or Microsoft Edge, or use Simulated Live mode.");
    return;
  }

  stopSimulation();

  try {
    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: 9600 });

    connectionStatus.textContent = "Connected (USB Serial)";
    keepReading = true;

    const decoder = new TextDecoderStream();
    const inputDone = serialPort.readable.pipeTo(decoder.writable);
    const inputStream = decoder.readable;
    serialReader = inputStream.getReader();

    let buffer = "";

    while (keepReading) {
      const { value, done } = await serialReader.read();
      if (done) break;
      if (value) {
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop(); 
        for (const line of lines) {
          parseSerialLine(line);
        }
      }
    }

    serialReader.releaseLock();
    await inputDone;
  } catch (err) {
    console.error("Serial connection error:", err);
    connectionStatus.textContent = "Connection Cancelled / Error";
  }
}

function startSimulation() {
  if (simIntervalId) return;

  connectionStatus.textContent = "Simulated Live Mode";
  simToggleBtn.textContent = "Stop Simulated Live";

  simIntervalId = setInterval(() => {
    const step = Math.floor(Math.random() * 90) - 42;
    simulatedMoisture = Math.max(120, Math.min(920, simulatedMoisture + step));

    const pumpOn = simulatedMoisture < MOISTURE_THRESHOLD;
    const ledColor = pumpOn ? "RED" : "GREEN";

    updateDashboard(simulatedMoisture, pumpOn, ledColor);
  }, 1500);
}

function stopSimulation() {
  if (simIntervalId) {
    clearInterval(simIntervalId);
    simIntervalId = null;
    simToggleBtn.textContent = "Start Simulated Live";
  }
}

connectSerialBtn.addEventListener("click", connectArduinoSerial);

simToggleBtn.addEventListener("click", () => {
  if (simIntervalId) {
    stopSimulation();
    connectionStatus.textContent = "Disconnected";
  } else {
    startSimulation();
  }
});
