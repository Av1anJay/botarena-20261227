const symbols = {
  arena: '<path d="M9.5 14.5 4 20m12-5 5 5M3 3l4 1 13 13-3 3L4 7Zm13 15 3-3m-5 5 7-7M14 7l3-3 4-1-1 4-3 3M3 13l8 8"/>',
  replay: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/><path d="M10 8.5 16 12l-6 3.5Z" fill="currentColor"/>',
  leaderboard: '<path d="M6 3h12v5c0 4-3 7-6 7s-6-3-6-7ZM6 5H2c0 5 2 7 6 7m10-7h4c0 5-2 7-6 7m-4 3v5m-5 1h10"/>',
  compare: '<path d="M3 7h17l-4-4m5 14H4l4 4M5 7v5m14 5v-5"/>',
  developer: '<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.8 2.4c-1.2.8-1.8 1.2-1.8 2.6m0 3h.01"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  next: '<path d="m5 5 10 7-10 7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="2.6"/>',
  prev: '<path d="m19 5-10 7 10 7Z" fill="currentColor"/><path d="M5 5v14" stroke-width="2.6"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  pause: '<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5m-9 5L3 7m9 5v10M7.5 4.5l9 5"/>',
  flag: '<path d="M5 21V4q3-2 7 0t8 0v10q-4 2-8 0t-7 0"/>',
  log: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  out: '<path d="M6 18 18 6H7m11 0v11"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10h.01"/>',
  download: '<path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  upload: '<path d="M12 15V2m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  chart: '<path d="M3 3v18h18M6 15l5-7 4 4 6-8"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  filter: '<path d="M3 5h18M6 12h12M9 19h6"/>',
  hash: '<path d="M10 3 6 21M18 3l-4 18M4 8h17M3 16h17"/>',
  key: '<rect x="1.5" y="5" width="21" height="14" rx="2"/><path d="M5 9h.1M9 9h.1M13 9h.1M17 9h.1M5 12h.1M9 12h.1M13 12h.1M17 12h.1M8 15h8"/>'
};

function icon(name, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
}

const pages = { arena: 'Arena', replay: 'Replay', leaderboard: 'Leaderboard', compare: 'Compare', developer: 'Developer' };
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const pad = number => String(number).padStart(2, '0');
const signed = number => number > 0 ? `+${number}` : String(number);
const delta = value => `<b class="delta ${value < 0 ? 'negative' : value > 0 ? 'positive' : ''}">${signed(value)}</b>`;
const tooltip = text => `title="${text}" aria-label="${text}"`;
const smallButton = (action, symbol, label) => `<button class="icon-button" data-action="${action}" ${tooltip(label)}>${icon(symbol)}</button>`;
function botName(log, slot) {
  const name = bots[log.players[slot]].name;
  return log.players[0] === log.players[1] ? `${name} ${slot ? 'B' : 'A'}` : name;
}
const botIcon = (id, side = '') => `<canvas width="48" height="37" class="portrait" data-model="${bots[id].model}" data-side="${side}" aria-hidden="true"></canvas>`;
const botLabel = (log, slot) => `<span class="bot-label side${slot}">${botIcon(log.players[slot], slot)}${botName(log, slot)}</span>`;

function paintPortraits(root = document) {
  root.querySelectorAll('canvas[data-model]').forEach(canvas => {
    const { model, side } = canvas.dataset;
    drawBot(canvas, Number(model), side === '' ? undefined : Number(side), true);
  });
}

function renderHeader() {
  document.querySelector('#masthead').innerHTML = `<div class="wrap header-bar">
    <button data-page="arena" class="brand" aria-label="BotArena home"><svg viewBox="0 0 38 32" width="39" height="34" aria-hidden="true" fill="currentColor"><path d="M16 0h6v4h-1v3h8v3h4v4h4v11h-4v4H5v-4H1V14h4v-4h4V7h8V4h-1z"/><path fill="#101120" d="M10 13h18v2h2v8h-2v2H10v-2H8v-8h2z"/><path fill="currentColor" d="M13 16h4v6h-4zm9 0h4v6h-4zM7 29h6v3H7zm18 0h6v3h-6z"/></svg><span>Bot<span>Arena</span></span></button>
    <nav aria-label="Main">${Object.entries(pages).map(([id, name]) => `<button data-page="${id}" ${state.page === id ? 'aria-current="page"' : ''}>${icon(id, 18)}${name}</button>`).join('')}</nav>
    <div class="tools">${smallButton('sound', state.sound ? 'sound' : 'mute', state.sound ? 'Mute sound' : 'Enable sound')}<button class="help" data-action="help">${icon('help')}<span>Rules</span></button></div>
  </div>`;
}

function selectField(name, options, current, label, style = '') {
  return `<span class="select ${style}"><select name="${name}" aria-label="${label}">${options.map(([value, text]) => `<option value="${value}" ${String(value) === String(current) ? 'selected' : ''}>${text}</option>`).join('')}</select>${icon('down', 15)}</span>`;
}

function botSelect(name, id, label) {
  return selectField(name, Object.entries(bots).map(([key, bot]) => [key, bot.name]), id, label);
}

function seedField(seed) {
  return `<label class="seed-field">Seed <input name="seed" type="number" min="0" max="4294967295" step="1" required value="${seed}"><button type="button" data-action="shuffle" ${tooltip('Random seed')}>${icon('dice')}</button></label>`;
}

function logIdentity(log) {
  return `<div class="identity"><span>Seed <strong>${log.seed}</strong></span><i></i><button data-action="copy" ${tooltip('Copy seed and log hash')}>Log hash <strong>${duelLogHash(log)}</strong>${icon('copy', 15)}</button></div>`;
}

function showModal(title, content, wide = false) {
  pause();
  modal.className = wide ? 'wide' : '';
  modal.innerHTML = `<div class="modal-head"><h2 id="dialog-title">${title}</h2>${smallButton('close', 'close', 'Close')}</div>${content}`;
  paintPortraits(modal);
  if (!modal.open) modal.showModal();
}

let noticeTimeout;
function toast(message) {
  const notice = document.querySelector('#notice');
  notice.textContent = message;
  notice.classList.add('visible');
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => notice.classList.remove('visible'), 2700);
}

function openDuelForm(replay, focus) {
  const { log } = state;
  showModal(replay ? 'Open replay' : 'New duel', `<form id="duel-setup" data-mode="${replay ? 'replay' : 'arena'}">
    <div class="pair">${log.players.map((id, slot) => `<label class="slot side${slot}"><b>Bot ${slot ? 'B' : 'A'}</b><span class="preview"><canvas width="76" height="76" aria-hidden="true"></canvas></span>${botSelect(`bot${slot}`, id, `Bot ${slot ? 'B' : 'A'}`)}<small></small></label>`).join('')}</div>
    ${seedField(log.seed)}
    <p class="hint">${replay ? 'Rebuild both legs from the seed and the original bot order.' : '30 orders per leg. Seats swap and capacity resets for leg 2. Seat 1 wins tied bids.'}</p>
    <button type="submit" class="primary">${icon(replay ? 'replay' : 'arena')}${replay ? 'Open replay' : 'Create duel'}</button>
  </form>`);
  refreshPreviews();
  modal.querySelector(`[name="${focus || 'bot0'}"]`).focus();
}

function refreshPreviews() {
  modal.querySelectorAll('.slot').forEach((label, slot) => {
    const bot = bots[label.querySelector('select').value];
    label.querySelector('small').textContent = bot.style;
    drawBot(label.querySelector('canvas'), bot.model, slot);
  });
}

function openRules() {
  showModal('Duel rules', `<div class="rules">
    <h3>${icon('cube')} 30 orders, two legs</h3><p>Each delivery needs <b>1–5 units</b> and has an <b>8–28 point</b> ceiling. Both bots start with 24 units. They play the same 30 orders twice, swapping seats and refilling capacity for leg 2.</p>
    <h3>${icon('arena')} Lowest valid bid wins</h3><p>Each bot secretly bids a whole number or passes. A bid must be <b>above cost</b> (3 points per unit), at or below the ceiling and fit the bot’s capacity. <b>Seat 1 wins ties</b>: A in leg 1, B in leg 2. No valid bid means no delivery.</p>
    <h3>${icon('leaderboard')} Profit wins the duel</h3><p>Only the winner spends units and earns <b>bid − cost</b>. The higher total across both legs wins; equal scores draw. Replay any match with the same bots and seed.</p>
    <h3>${icon('key')} Shortcuts</h3><div class="shortcuts">${[['Space','Play / pause'],['← →','Step'],['Home / End','Start / finish'],['N','New duel'],['1 – 5','Switch tabs'],['?','Rules']].map(([key, label]) => `<span><kbd>${key}</kbd>${label}</span>`).join('')}</div>
  </div>`, true);
}
