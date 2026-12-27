const params = new URLSearchParams(location.search);
const shots = { start: 'arena', play: 'arena', end: 'replay', league: 'leaderboard', comparison: 'compare', dev: 'developer' };
const shot = params.get('shot');
const initialPage = Object.hasOwn(pages, shot) ? shot : Object.hasOwn(shots, shot) ? shots[shot] : 'arena';
const initialSeed = /^\d+$/.test(params.get('seed')) && Number(params.get('seed')) <= 4294967295 ? Number(params.get('seed')) : 1887;
const initialStep = initialPage === 'replay' ? 6 : 12;
const selectedBot = (key, fallback) => Object.hasOwn(bots, params.get(key)) ? params.get(key) : fallback;
const state = {
  log: playDuel(initialSeed, selectedBot('a', 'sprint'), selectedBot('b', 'taktik')),
  page: initialPage,
  step: /^\d+$/.test(params.get('step')) ? Math.min(60, Number(params.get('step'))) : initialStep,
  playing: false, speed: 1, sound: false, filter: 'all',
  leagueSeed: initialSeed, standings: null,
  report: null, changePage: 0, changeType: 'all', opponent: 'all'
};
if (shot) document.documentElement.classList.add('staged');

let audio;
function beep(frequency) {
  if (!state.sound) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const source = audio.createOscillator();
  const gain = audio.createGain();
  source.type = 'triangle';
  source.frequency.value = frequency;
  source.frequency.exponentialRampToValueAtTime(frequency * 1.4, audio.currentTime + 0.06);
  gain.gain.value = 0.075;
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.15);
  source.connect(gain).connect(audio.destination);
  source.start();
  source.stop(audio.currentTime + 0.16);
}

function isPlayer() {
  return state.page === 'arena' || state.page === 'replay';
}

function render() {
  renderHeader();
  if (state.page === 'compare' && !state.report) {
    state.report = compareVersions(['taktik', 'taktik2'], [0, 1, 2].map(offset => (state.log.seed + offset) >>> 0));
  }
  const screen = { arena: renderArena, replay: renderReplay, leaderboard: renderLeaderboard, compare: renderCompare, developer: renderDeveloper };
  screen[state.page]();
  paintPortraits(app);
  if (isPlayer()) syncTransport();
  document.title = `${pages[state.page]} · BotArena`;
}

function navigate(page) {
  pause();
  if (modal.open) modal.close();
  state.page = page;
  state.filter = 'all';
  render();
  window.scrollTo(0, 0);
}

function loadMatch(log, step, page) {
  state.log = log;
  state.step = step;
  navigate(page);
}

let timer;
function pause() {
  clearTimeout(timer);
  if (!state.playing) return;
  state.playing = false;
  syncTransport();
}

function seek(step, automatic = false) {
  if (!automatic) pause();
  const previous = state.step;
  state.step = Math.max(0, Math.min(60, step));
  if (state.step === 60) pause();
  updateFrame(state.step > previous);
  if (previous === 30 && step === 31) toast('Leg 2 · Seats swapped, capacity refilled');
  const turn = currentFrame().turn;
  if (turn) beep(turn.winner === null ? 180 : turn.winner === 0 ? 620 : 460);
}

function scheduleStep() {
  clearTimeout(timer);
  if (!state.playing) return;
  timer = setTimeout(() => {
    seek(state.step + 1, true);
    scheduleStep();
  }, 1250 / state.speed);
}

function play() {
  if (state.playing) return pause();
  if (state.step === 60) seek(0);
  state.playing = true;
  seek(state.step + 1, true);
  scheduleStep();
}

async function copyIdentity() {
  const { log } = state;
  const text = `${log.players.join(' vs ')} · Seed ${log.seed} · Log ${duelLogHash(log)}`;
  try {
    await navigator.clipboard.writeText(text);
    toast('Seed and hash copied');
  } catch {
    showModal('Copy duel ID', `<input value="${text}" readonly>`);
    modal.querySelector('input').select();
  }
}

function updateChanges() {
  const section = app.querySelector('.change-list');
  section.innerHTML = changeList();
  section.scrollIntoView({ block: 'nearest' });
}

const actions = {
  play, reset: () => seek(0), prev: () => seek(state.step - 1), next: () => seek(state.step + 1),
  new: () => openDuelForm(false), open: () => openDuelForm(true, 'seed'),
  bot0: () => openDuelForm(false, 'bot0'), bot1: () => openDuelForm(false, 'bot1'),
  sound: () => { state.sound = !state.sound; renderHeader(); beep(620); },
  close: () => modal.close(), help: openRules, copy: copyIdentity,
  shuffle: button => { button.form.elements.seed.value = Math.floor(Math.random() * 100000); },
  'compare-setup': comparisonSetup,
  older: () => { state.changePage--; updateChanges(); },
  newer: () => { state.changePage++; updateChanges(); },
  export: downloadLog,
  import: () => document.querySelector('#import-file').click(),
  validate: () => verifyLog(app.querySelector('textarea').value)
};

document.addEventListener('click', event => {
  const chart = event.target.closest('.chart');
  if (chart) {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(chart.getScreenCTM().inverse());
    seek(Math.round((point.x - 35) / 8));
    return;
  }
  const target = event.target.closest('button, tr[data-inspect], tr[data-change]');
  if (!target) return;
  const data = target.dataset;
  if (data.page) navigate(data.page);
  if (data.action) actions[data.action](target);
  if (data.step) seek(Number(data.step));
  if (data.inspect) inspectOrder(Number(data.inspect));
  if (data.review) loadMatch(state.log, Number(data.review), 'replay');
  if (data.match) {
    const [row, column] = data.match.split(',');
    const match = state.standings.find(bot => bot.id === row).duels[column].match;
    loadMatch(match, 1, 'replay');
  }
  if (data.change) inspectChange(Number(data.change));
  if (data.changeReplay) {
    const [index, slot] = data.changeReplay.split(',');
    const { seed, leg, order, opponent } = state.report.changes[index];
    loadMatch(playDuel(seed, state.report.versions[slot], opponent), leg * 30 + order, 'replay');
  }
});

document.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'duel-setup') {
    const log = playDuel(Number(data.get('seed')), data.get('bot0'), data.get('bot1'));
    loadMatch(log, form.dataset.mode === 'replay' ? 1 : 0, form.dataset.mode);
  }
  if (form.id === 'league-form') {
    state.leagueSeed = Number(data.get('seed'));
    render();
    toast(`League complete · Seed ${state.leagueSeed}`);
  }
  if (form.id === 'comparison-form') submitComparison(data);
});

document.addEventListener('change', async event => {
  const field = event.target;
  if (field.name === 'speed') {
    state.speed = Number(field.value);
    scheduleStep();
  }
  if (field.name === 'filter') {
    state.filter = field.value;
    app.querySelector('.orders tbody').innerHTML = orderRows();
    followOrder();
  }
  if (field.name === 'bot0' || field.name === 'bot1') refreshPreviews();
  if (field.name === 'opponent' || field.name === 'changeType') {
    state[field.name] = field.value;
    state.changePage = 0;
    updateChanges();
  }
  if (field.id === 'import-file' && field.files[0]) {
    try {
      const file = field.files[0];
      if (file.size > 1024 * 1024) throw new Error('File exceeds 1 MB.');
      const text = await file.text();
      if (!field.isConnected) return;
      app.querySelector('textarea').value = text;
      verifyLog(text);
    } catch (error) {
      if (field.isConnected) app.querySelector('.error').textContent = error.message;
    }
    field.value = '';
  }
});

document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || modal.open || event.target.matches('input,select,textarea')) return;
  if (event.key === ' ' && event.target.matches('button:focus-visible') && !event.target.closest('.transport')) return;
  if (event.key === '?') openRules();
  else if (event.key.toLowerCase() === 'n') openDuelForm(false);
  else if (/^[1-5]$/.test(event.key)) navigate(Object.keys(pages)[Number(event.key) - 1]);
  else if (isPlayer()) {
    const keys = { ' ': play, ArrowLeft: actions.prev, ArrowRight: actions.next, Home: actions.reset, End: () => seek(60) };
    if (!Object.hasOwn(keys, event.key)) return;
    if (!event.repeat || event.key !== ' ') keys[event.key]();
  } else return;
  event.preventDefault();
});

modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
});
render();
