(function () {
// === CONFIGURATION KEYS AND DATA ===
const API_KEY = '2e27e99d41e541d29044d17e1954f017';
const CITY = 'Kharkiv';
const CLOCK_12_KEY = "bento-clock-12h";
const PIXEL_KEY = "bento-pixel-board-v1";
const MATRIX_CONFIG_KEY = "cyberMatrixConfig";

const QUOTES = [
"Code is read more often than it is written — invest in clarity, not in cleverness.",
"First make it work. Then make it right. Then make it fast.",
"One good commit is better than ten 'temporary' hacks in your head.",
"Debugging is like being a detective — and you're almost always the culprit.",
"Programming is not about memorizing syntax, but about decomposing tasks.",
"Today's 'you' will thank yesterday's 'you' for clear variable names.",
"A production error teaches faster than any course.",
"Complexity grows exponentially. Simplify before it's too late."
];

const PRESETS = {
matrix: { text: "FOLLOW THE WHITE RABBIT //", color: "#00ff33", font: "'Courier New', monospace", speed: "8", size: "4" },
cyber: { text: "NIGHT CITY NIGHTS 🔥", color: "#fcee0a", font: "'Impact', sans-serif", speed: "16", size: "6" },
danger: { text: "CRITICAL ALERT ⚠️ SYSTEM OVERLOAD //", color: "#ff0055", font: "system-ui, sans-serif", speed: "20", size: "5" }
};

// === STATE VARIABLES ===
let use12Hour = localStorage.getItem(CLOCK_12_KEY) === "1";
let audioCtx = null;
let lastQuote = -1;
let cells = [];
const COLS = 12;
const ROWS = 9;

// DOM Elements: Main Screen
const clockEl = document.getElementById("clock");
const dateEl = document.getElementById("date");
const textInput = document.getElementById('text-input');
const colorPicker = document.getElementById('color-picker');
const colorPreviewNode = document.getElementById('color-preview-node');
const colorHexText = document.getElementById('color-hex-text');
const fontSelect = document.getElementById('font-select');
const speedSlider = document.getElementById('speed-slider');
const sizeSlider = document.getElementById('size-slider');
const ledText = document.getElementById('led-output');
const ledOverlay = document.getElementById('led-overlay');
const ledScreenNode = document.getElementById('led-screen-node');
const statusNode = document.getElementById('status-node');
const fsTarget = document.getElementById('fullscreen-target');
const manualFsBtn = document.getElementById('manual-fs-btn');

// DOM Elements: Modals
const paintModal = document.getElementById("paint-modal");
const quoteModal = document.getElementById("quote-modal");
const openPaintBtn = document.getElementById("open-paint-btn");
const closePaintBtn = document.getElementById("close-paint-btn");
const openQuoteBtn = document.getElementById("open-quote-btn");
const closeQuoteBtn = document.getElementById("close-quote-btn");
const focusQuote = document.getElementById("focusQuote");
const focusBtn = document.getElementById("focusQuoteBtn");
const gridEl = document.getElementById("pixelGrid");
const clearBtn = document.getElementById("pixelClear");

// === WEB AUDIO ===
function getAudioCtx() {
try {
const AC = window.AudioContext || window.webkitAudioContext;
if (!audioCtx) audioCtx = new AC();
if (audioCtx.state === "suspended") audioCtx.resume();
return audioCtx;
} catch (e) { return null; }
}

function playSound(type) {
const ctx = getAudioCtx();
if (!ctx) return;
const t = ctx.currentTime;
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.connect(gain);
gain.connect(ctx.destination);

if (type === 'click') {  
  osc.frequency.setValueAtTime(400, t);  
  osc.frequency.exponentialRampToValueAtTime(800, t + 0.05);  
  gain.gain.setValueAtTime(0.08, t);  
  gain.gain.linearRampToValueAtTime(0, t + 0.1);  
  osc.start(t); osc.stop(t + 0.1);  
} else if (type === 'chime') {  
  osc.type = 'sine';  
  osc.frequency.setValueAtTime(523, t);  
  gain.gain.setValueAtTime(0.08, t);  
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);  
  osc.start(t); osc.stop(t + 0.4);  
}

}

// === MODAL MANAGER ===
function openModal(modal) { modal.classList.add("is-open"); playSound('click'); }
function closeModal(modal) { modal.classList.remove("is-open"); playSound('click'); }

openPaintBtn.onclick = () => openModal(paintModal);
closePaintBtn.onclick = () => closeModal(paintModal);
openQuoteBtn.onclick = () => openModal(quoteModal);
closeQuoteBtn.onclick = () => closeModal(quoteModal);

window.onclick = (e) => {
if (e.target === paintModal) closeModal(paintModal);
if (e.target === quoteModal) closeModal(quoteModal);
};

// === WEATHER ===
async function updateWeather() {
try {
const res = await fetch(https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric&lang=en);
if(!res.ok) return;
const data = await res.json();

document.querySelector('.weather-temp').innerHTML = `${Math.round(data.main.temp)}<span>°C</span>`;  
  document.querySelector('.weather-desc').textContent = data.weather[0].description;  
  document.querySelector('.strip-weather__meta span:first-child').textContent = `Humidity — ${data.main.humidity}%`;  
  document.querySelector('.strip-weather__meta span:last-child').textContent = `Wind — ${Math.round(data.wind.speed)} m/s`;  
} catch (e) { console.error("Weather error:", e); }

}

// === CLOCK AND DATE ===
function tick() {
const now = new Date();
const h24 = now.getHours();
const m = String(now.getMinutes()).padStart(2, '0');
const s = String(now.getSeconds()).padStart(2, '0');

if (use12Hour) {  
  const ap = h24 < 12 ? "AM" : "PM";  
  let h12 = h24 % 12 || 12;  
  clockEl.innerHTML = `${String(h12).padStart(2, '0')}<span class="sep">:</span>${m}<span class="sep">:</span>${s}<span style="font-size:0.5em; margin-left:4px;">${ap}</span>`;  
} else {  
  clockEl.innerHTML = `${String(h24).padStart(2, '0')}<span class="sep">:</span>${m}<span class="sep">:</span>${s}`;  
}  

const opts = { weekday: "long", day: "numeric", month: "long", year: "numeric" };  
dateEl.textContent = now.toLocaleDateString("en-US", opts);

}

clockEl.onclick = () => {
use12Hour = !use12Hour;
localStorage.setItem(CLOCK_12_KEY, use12Hour ? "1" : "0");
tick();
playSound('click');
};

// === RANDOM QUOTES ===
focusBtn.onclick = () => {
let i;
do { i = Math.floor(Math.random() * QUOTES.length); } while (i === lastQuote);
lastQuote = i;
focusQuote.textContent = «${QUOTES[i]}»;
focusQuote.classList.remove("pop");
void focusQuote.offsetWidth;
focusQuote.classList.add("pop");
playSound('chime');
};

// === PIXEL ART DRAWING ===
function buildGrid() {
const saved = JSON.parse(localStorage.getItem(PIXEL_KEY) || "[]");
gridEl.innerHTML = ""; cells = [];
for (let i = 0; i < COLS * ROWS; i++) {
const cell = document.createElement("button");
cell.className = "pixel-cell" + (saved[i] ? " is-on" : "");
cell.onclick = () => {
cell.classList.toggle("is-on");
localStorage.setItem(PIXEL_KEY, JSON.stringify(cells.map(c => c.classList.contains("is-on") ? 1 : 0)));
playSound('click');
};
gridEl.appendChild(cell);
cells.push(cell);
}
}

clearBtn.onclick = () => {
cells.forEach(c => c.classList.remove("is-on"));
localStorage.removeItem(PIXEL_KEY);
playSound('click');
};

// === LED MATRIX CORE ===
function updateGlobalUI(color, isPreset = false) {
document.documentElement.style.setProperty('--accent-color', color);
ledText.style.color = color;
colorPreviewNode.style.background = color;
colorHexText.innerText = color.toUpperCase();
statusNode.style.color = color;
statusNode.style.background = ${color}15;

if (isPreset) {  
  ledScreenNode.classList.add('glitch-active');  
  statusNode.innerText = "UPDATED";  
  setTimeout(() => {  
    ledScreenNode.classList.remove('glitch-active');  
    statusNode.innerText = "READY";  
  }, 300);  
}  
saveMatrixSettings();

}

function saveMatrixSettings() {
const config = {
text: textInput.value, color: colorPicker.value,
font: fontSelect.value, speed: speedSlider.value, size: sizeSlider.value
};
localStorage.setItem(MATRIX_CONFIG_KEY, JSON.stringify(config));
}

function loadMatrixSettings() {
const saved = localStorage.getItem(MATRIX_CONFIG_KEY);
if (!saved) { updateGlobalUI(colorPicker.value); return; }
const config = JSON.parse(saved);

textInput.value = config.text;  
colorPicker.value = config.color;  
fontSelect.value = config.font;  
speedSlider.value = config.speed;  
sizeSlider.value = config.size;  

ledText.innerText = config.text ? config.text : " ";  
ledText.style.fontFamily = config.font;  
ledText.style.animationDuration = `${25 - config.speed}s`;  
ledOverlay.style.backgroundSize = `${config.size}px ${config.size}px`;  
  
updateGlobalUI(config.color);

}

textInput.addEventListener('input', (e) => {
ledText.innerText = e.target.value ? e.target.value : " ";
saveMatrixSettings();
});
colorPicker.addEventListener('input', (e) => updateGlobalUI(e.target.value));
fontSelect.addEventListener('change', (e) => { ledText.style.fontFamily = e.target.value; saveMatrixSettings(); });
speedSlider.addEventListener('input', (e) => { ledText.style.animationDuration = ${25 - e.target.value}s; saveMatrixSettings(); });
sizeSlider.addEventListener('input', (e) => { ledOverlay.style.backgroundSize = ${e.target.value}px ${e.target.value}px; saveMatrixSettings(); });

document.querySelectorAll('.preset-btn').forEach(btn => {
btn.addEventListener('click', () => {
const presetName = btn.getAttribute('data-preset');
const data = PRESETS[presetName];
if (!data) return;

textInput.value = data.text;   
  colorPicker.value = data.color;   
  fontSelect.value = data.font;   
  speedSlider.value = data.speed;   
  sizeSlider.value = data.size;  

  ledText.innerText = data.text;   
  ledText.style.fontFamily = data.font;   
  ledText.style.animationDuration = `${25 - data.speed}s`;   
  ledOverlay.style.backgroundSize = `${data.size}px ${data.size}px`;  

  updateGlobalUI(data.color, true);  
});

});

// === DOUBLE TAP FULLSCREEN (MOBILE) ===
function toggleFullscreen() {
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
if (isIOS) {
fsTarget.classList.toggle('ios-fullscreen-fallback');
updateBtnText();
return;
}
if (!document.fullscreenElement && !document.webkitFullscreenElement) {
if (fsTarget.requestFullscreen) fsTarget.requestFullscreen();
else if (fsTarget.webkitRequestFullscreen) fsTarget.webkitRequestFullscreen();
} else {
if (document.exitFullscreen) document.exitFullscreen();
else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
}
}

let lastTap = 0;
fsTarget.addEventListener('touchstart', (e) => {
const currentTime = new Date().getTime();
const tapLength = currentTime - lastTap;
if (tapLength < 300 && tapLength > 0) {
e.preventDefault();
toggleFullscreen();
}
lastTap = currentTime;
}, { passive: false });

fsTarget.addEventListener('dblclick', toggleFullscreen);
manualFsBtn.addEventListener('click', toggleFullscreen);

function updateBtnText() {
const hasHtmlFS = document.fullscreenElement || document.webkitFullscreenElement;
const hasIosFS = fsTarget.classList.contains('ios-fullscreen-fallback');
manualFsBtn.innerText = (hasHtmlFS || hasIosFS) ? "Exit Fullscreen" : "Go Fullscreen";
}

document.addEventListener('fullscreenchange', updateBtnText);
document.addEventListener('webkitfullscreenchange', updateBtnText);

// Initialization
tick();
buildGrid();
loadMatrixSettings();
updateWeather();
setInterval(tick, 1000);
setInterval(updateWeather, 1800000);
})();