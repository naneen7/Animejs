import { animate } from "animejs";

const SLIDERS = [
  { key: "blurAmount", min: 0, max: 8, step: 0.01, value: 0.2 },
  { key: "grainAmount", min: 0, max: 2.5, step: 0.001, value: 1.1 },
  { key: "time", min: 0, max: 4000, step: 1, value: 2275 },
  { key: "colorContrast", min: 0, max: 3, step: 0.001, value: 1 },
  { key: "colorSaturation", min: 0, max: 3, step: 0.001, value: 1 },
  { key: "colorHueShift", min: -1, max: 1, step: 0.0001, value: -0.241592 },
  { key: "displaceFrequencyX", min: 0.001, max: 0.03, step: 0.00001, value: 0.005831 },
  { key: "displaceFrequencyZ", min: 0.001, max: 0.05, step: 0.00001, value: 0.016001 },
  { key: "displaceAmount", min: -15, max: 15, step: 0.0001, value: -7.821 },
  { key: "positionX", min: -900, max: 900, step: 0.1, value: 662.7 },
  { key: "positionY", min: -900, max: 900, step: 0.1, value: -301.7 },
  { key: "positionZ", min: -40, max: 40, step: 0.0001, value: -10.109999 },
  { key: "scaleX", min: 1, max: 15, step: 0.01, value: 7.2 },
  { key: "scaleY", min: 1, max: 15, step: 0.01, value: 8 },
  { key: "scaleZ", min: 1, max: 15, step: 0.01, value: 5 },
  { key: "rotationX", min: -2, max: 2, step: 0.0001, value: -0.449592 },
  { key: "rotationY", min: -2, max: 2, step: 0.0001, value: -0.117592 },
  { key: "rotationZ", min: -3, max: 3, step: 0.0001, value: 1.874073 },
  { key: "twistFrequencyX", min: -1.2, max: 1.2, step: 0.0001, value: -0.649995 },
  { key: "twistFrequencyY", min: -1.2, max: 1.2, step: 0.0001, value: 0.41 },
  { key: "twistFrequencyZ", min: -1.2, max: 1.2, step: 0.0001, value: -0.58 },
  { key: "twistPowerX", min: -5, max: 5, step: 0.0001, value: 3.63 },
  { key: "twistPowerY", min: -5, max: 5, step: 0.0001, value: 0.7 },
  { key: "twistPowerZ", min: -5, max: 5, step: 0.0001, value: 3.95 },
  { key: "glowAmount", min: 0, max: 4, step: 0.001, value: 1.98 },
  { key: "glowPower", min: 0, max: 3, step: 0.001, value: 0.806 },
  { key: "glowRamp", min: 0.01, max: 2, step: 0.001, value: 0.834 }
];

const state = Object.fromEntries(SLIDERS.map((entry) => [entry.key, entry.value]));

const controlsRoot = document.querySelector("#controls");
const wavePath = document.querySelector("#wavePath");
const waveGroup = document.querySelector("#waveGroup");
const noise = document.querySelector("#noise");
const displace = document.querySelector("#displace");
const blur = document.querySelector("#blur");
const saturation = document.querySelector("#saturation");
const stopA = document.querySelector("#stopA");
const stopB = document.querySelector("#stopB");
const stopC = document.querySelector("#stopC");
const contrastR = document.querySelector("#contrastR");
const contrastG = document.querySelector("#contrastG");
const contrastB = document.querySelector("#contrastB");
const toggleAuto = document.querySelector("#toggleAuto");

let autoMotion = true;
let autoDriver;

function createControl(entry) {
  const wrap = document.createElement("div");
  wrap.className = "control";

  const top = document.createElement("div");
  top.className = "control-top";

  const label = document.createElement("label");
  label.textContent = entry.key;
  label.htmlFor = entry.key;

  const value = document.createElement("span");
  value.className = "value";
  value.textContent = formatNumber(entry.value);
  value.dataset.valueFor = entry.key;

  top.append(label, value);

  const slider = document.createElement("input");
  slider.type = "range";
  slider.id = entry.key;
  slider.min = String(entry.min);
  slider.max = String(entry.max);
  slider.step = String(entry.step);
  slider.value = String(entry.value);

  slider.addEventListener("input", (event) => {
    const next = Number(event.target.value);
    state[entry.key] = next;
    value.textContent = formatNumber(next);
    render();
  });

  wrap.append(top, slider);
  return wrap;
}

function formatNumber(value) {
  if (Math.abs(value) >= 100) return value.toFixed(1);
  if (Math.abs(value) >= 10) return value.toFixed(3);
  return value.toFixed(6);
}

function wavePathData() {
  const width = 1400;
  const height = 900;
  const segments = 40;
  const baseY = height * 0.48 + state.positionY * 0.08;
  const amplitude = 130 + state.displaceAmount * 6 + state.glowAmount * 14;
  const freq = 0.8 + Math.abs(state.displaceFrequencyX * 180);
  const twist = state.twistPowerX * 0.35 + state.twistPowerY * 0.2;
  const pulse = state.time * 0.0016;

  let d = `M 0 ${height} L 0 ${baseY.toFixed(2)} `;

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = t * width;
    const noiseA = Math.sin(t * Math.PI * 2 * freq + pulse + state.rotationZ);
    const noiseB = Math.cos(t * Math.PI * (3.6 + state.twistFrequencyZ) + pulse * 0.8);
    const y =
      baseY +
      noiseA * amplitude * 0.48 +
      noiseB * amplitude * 0.24 +
      Math.sin(t * Math.PI * 8 + pulse * 0.6 + twist) * amplitude * 0.08;

    d += `L ${x.toFixed(2)} ${y.toFixed(2)} `;
  }

  d += `L ${width} ${height} Z`;
  return d;
}

function hue(offset) {
  const normalized = ((offset % 360) + 360) % 360;
  return normalized;
}

function render() {
  const timeFactor = state.time * 0.001;
  const hueShift = state.colorHueShift * 300;

  wavePath.setAttribute("d", wavePathData());

  const sx = state.scaleX * 0.22;
  const sy = state.scaleY * 0.2;
  const rz = state.rotationZ * 22;
  const tx = state.positionX * 0.18;
  const ty = state.positionY * 0.06;

  waveGroup.setAttribute("transform", `translate(${tx} ${ty}) rotate(${rz} 700 450) scale(${sx} ${sy})`);

  const freqX = Math.max(0.0005, state.displaceFrequencyX + Math.sin(timeFactor * 0.8) * 0.0012);
  const freqY = Math.max(0.0005, state.displaceFrequencyZ + Math.cos(timeFactor * 0.7) * 0.0014);
  noise.setAttribute("baseFrequency", `${freqX.toFixed(5)} ${freqY.toFixed(5)}`);

  const seed = Math.floor(Math.abs(state.positionZ * 3 + timeFactor * 14));
  noise.setAttribute("seed", String(seed));

  displace.setAttribute("scale", String(Math.max(0, Math.abs(state.displaceAmount * 12) + state.twistPowerZ * 8)));
  blur.setAttribute("stdDeviation", String(Math.max(0, state.blurAmount + state.glowAmount * 0.25)));

  saturation.setAttribute("values", String(Math.max(0, state.colorSaturation + state.glowPower * 0.16)));

  const contrastValue = Math.max(0, state.colorContrast + state.glowRamp * 0.2);
  const intercept = (1 - contrastValue) * 0.5;
  contrastR.setAttribute("slope", contrastValue.toFixed(4));
  contrastG.setAttribute("slope", contrastValue.toFixed(4));
  contrastB.setAttribute("slope", contrastValue.toFixed(4));
  contrastR.setAttribute("intercept", intercept.toFixed(4));
  contrastG.setAttribute("intercept", intercept.toFixed(4));
  contrastB.setAttribute("intercept", intercept.toFixed(4));

  const hA = hue(48 + hueShift + Math.sin(timeFactor) * state.twistFrequencyX * 80);
  const hB = hue(22 + hueShift * 0.8 + Math.cos(timeFactor * 1.2) * state.twistFrequencyY * 120);
  const hC = hue(248 + hueShift * 1.2 + Math.sin(timeFactor * 1.4) * state.twistFrequencyZ * 100);

  const satA = 90 + state.colorSaturation * 5;
  const satB = 92 + state.colorSaturation * 6;
  const satC = 84 + state.colorSaturation * 7;
  const lightBoost = state.glowPower * 8;

  stopA.setAttribute("stop-color", `hsl(${hA.toFixed(2)} ${satA.toFixed(2)}% ${(68 + lightBoost).toFixed(2)}%)`);
  stopB.setAttribute("stop-color", `hsl(${hB.toFixed(2)} ${satB.toFixed(2)}% ${(58 + lightBoost).toFixed(2)}%)`);
  stopC.setAttribute("stop-color", `hsl(${hC.toFixed(2)} ${satC.toFixed(2)}% ${(61 + lightBoost).toFixed(2)}%)`);

  const grain = Math.max(0, state.grainAmount);
  noise.setAttribute("numOctaves", String(Math.round(1 + grain * 2)));
}

function initControls() {
  const nodes = SLIDERS.map((entry) => createControl(entry));
  controlsRoot.append(...nodes);
}

function startAutoMotion() {
  if (autoDriver) autoDriver.pause();

  autoDriver = animate(state, {
    time: 4000,
    duration: 9000,
    loop: true,
    alternate: true,
    ease: "inOutSine",
    onUpdate: () => {
      const timeValue = document.querySelector('[data-value-for="time"]');
      const timeSlider = document.querySelector("#time");
      const formatted = formatNumber(state.time);
      timeValue.textContent = formatted;
      timeSlider.value = String(state.time);
      render();
    }
  });
}

function setupAutoButton() {
  toggleAuto.addEventListener("click", () => {
    autoMotion = !autoMotion;

    if (autoMotion) {
      toggleAuto.textContent = "Pause Auto";
      startAutoMotion();
      return;
    }

    if (autoDriver) {
      autoDriver.pause();
    }

    toggleAuto.textContent = "Play Auto";
  });
}

initControls();
render();
setupAutoButton();
startAutoMotion();
