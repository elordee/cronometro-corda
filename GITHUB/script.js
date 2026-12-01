// Cronômetro de intervalos para pular corda
const $ = (id) => document.getElementById(id);
const els = { phase: $("phase"), time: $("time"), round: $("round"),
  start: $("start"), reset: $("reset"),
  work: $("work"), rest: $("rest"), rounds: $("rounds") };

let state = "idle";       // idle | work | rest | done
let running = false;
let round = 0;
let remaining = 0;
let timerId = null;
let audioCtx = null;

const read = (el, min) => Math.max(min, parseInt(el.value, 10) || min);

function format(s) {
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function beep(freq = 880, ms = 150) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch (e) { /* sem áudio, segue o jogo */ }
}

function render() {
  const total = read(els.rounds, 1);
  document.body.dataset.phase = state;
  els.phase.textContent = { idle: "Pronto", work: "Pule!", rest: "Descanse", done: "Treino concluído" }[state];
  els.time.textContent = format(state === "done" ? 0 : remaining);
  els.round.textContent = `Rodada ${round} de ${total}`;
  els.start.textContent = running ? "Pausar" : state === "idle" || state === "done" ? "Começar" : "Continuar";
  const locked = state !== "idle" && state !== "done";
  [els.work, els.rest, els.rounds].forEach((i) => (i.disabled = locked));
}

function startWork() {
  state = "work";
  round += 1;
  remaining = read(els.work, 5);
  beep(1040, 300);
}

function nextPhase() {
  if (state === "work") {
    if (round >= read(els.rounds, 1)) return finish();
    const rest = parseInt(els.rest.value, 10) || 0;
    if (rest === 0) return startWork();
    state = "rest";
    remaining = rest;
    beep(660, 300);
  } else {
    startWork();
  }
}

function finish() {
  state = "done";
  running = false;
  clearInterval(timerId);
  beep(1040, 200);
  setTimeout(() => beep(1320, 400), 250);
}

function tick() {
  remaining -= 1;
  if (remaining > 0 && remaining <= 3) beep(800, 80);
  if (remaining <= 0) nextPhase();
  render();
}

function toggle() {
  if (state === "idle" || state === "done") {
    round = 0;
    startWork();
  }
  running = !running;
  clearInterval(timerId);
  if (running) timerId = setInterval(tick, 1000);
  render();
}

function reset() {
  clearInterval(timerId);
  running = false;
  state = "idle";
  round = 0;
  remaining = read(els.work, 5);
  render();
}

els.start.addEventListener("click", toggle);
els.reset.addEventListener("click", reset);
els.work.addEventListener("input", () => state === "idle" && reset());
reset();
