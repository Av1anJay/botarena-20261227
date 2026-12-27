const digitPaths = [
  'M1 0H6L7 1V8L6 9H1L0 8V1ZM2 2V7H5V2Z',
  'M1 1H3V0H5V7H7V9H1V7H3V3H1Z',
  'M0 1L1 0H6L7 1V5L6 6H2V7H7V9H0V5L1 4H5V2H0Z',
  'M0 0H6L7 1V4L6 4.5 7 5V8L6 9H0V7H5V5.5H2V3.5H5V2H0Z',
  'M0 0H2V4H4V0H6V4H7V6H6V9H4V6H0Z',
  'M0 0H7V2H2V3H6L7 4V8L6 9H0V7H5V5H0Z',
  'M1 0H7V2H2V3H6L7 4V8L6 9H1L0 8V1ZM2 5V7H5V5Z',
  'M0 0H7V3L4 7V9H2V6L5 2H0Z',
  'M1 0H6L7 1V4L6 4.5 7 5V8L6 9H1L0 8V5L1 4.5 0 4V1ZM2 2V3.5H5V2ZM2 5.5V7H5V5.5Z',
  'M1 0H6L7 1V8L6 9H0V7H5V6H1L0 5V1ZM2 2V4H5V2Z'
];

function displayScore(value) {
  const digits = String(value).split('');
  return `<span class="digits" aria-label="${value}"><span class="sr">${value}</span><svg aria-hidden="true" viewBox="0 0 ${digits.length * 8 - 1} 9" fill="currentColor" fill-rule="evenodd">${digits.map((digit, index) => `<path transform="translate(${index * 8} 0)" d="${digitPaths[digit]}"/>`).join('')}</svg></span>`;
}

function currentFrame() {
  const { log, step } = state;
  const leg = step > rules.orders ? 1 : 0;
  const order = step - leg * rules.orders;
  const turn = order ? log.legs[leg].turns[order - 1] : null;
  return { log, leg, turn, order, scores: turn?.scores ?? [0, 0], capacity: turn?.capacity ?? [24, 24] };
}

function bidText(entry) {
  if (!entry) return '—';
  if (entry.status === 'Bot error' || entry.status === 'Not an integer') return 'Invalid';
  if (entry.bid === null) return 'Pass';
  return entry.status === 'Valid' ? entry.bid : `<s>${entry.bid}</s>`;
}

function playerPanel(slot, frame) {
  const { log, scores, capacity, turn } = frame;
  const win = turn?.winner === slot;
  const bid = turn?.bids[slot];
  return `<div class="player side${slot}">
    <button class="bot-name" data-action="bot${slot}" ${tooltip(`Choose bot ${slot ? 'B' : 'A'}`)}><span>${slot ? 'B' : 'A'}</span><strong>${bots[log.players[slot]].name}</strong>${icon('down', 17)}</button>
    <div class="score">${displayScore(scores[slot])}<span>PTS</span></div>
    <div class="tank"><div class="capacity">Capacity <span><b>${capacity[slot]}</b> / 24</span></div>
    <div class="meter">${Array.from({ length: rules.capacity }, (_, index) => `<i ${index < capacity[slot] ? 'class="filled"' : ''}></i>`).join('')}</div></div>
    <div class="bid ${win ? 'won' : ''}" title="${bid?.status || 'No bid yet'}"><span>Bid <strong>${bidText(bid)}</strong></span>${win ? `<b>${icon('leaderboard', 17)} Won +${turn.gain}</b>` : ''}</div>
  </div>`;
}

function duelStatus() {
  if (state.step === 60) return `${icon('flag', 14)} Finished`;
  if (!state.playing && state.step === 0) return '<i></i> Ready';
  return state.playing ? '<i></i> Live' : `${icon('pause', 12)} Paused`;
}

function duelHeading(replay) {
  return `<div class="page-head"><div class="heading"><h1>${replay ? 'Replay' : 'Duel arena'}</h1>${replay ? '' : `<span class="status ${state.playing ? 'live' : ''}">${duelStatus()}</span>`}</div>
    ${logIdentity(state.log)}<button class="primary" data-action="${replay ? 'open' : 'new'}">${icon(replay ? 'replay' : 'plus')}${replay ? 'Open replay' : 'New duel'}</button></div>`;
}

function sceneLabels(frame) {
  const { turn, order, log, leg } = frame;
  const delivery = turn ?? log.legs[leg].turns[0];
  return `${playerPanel(0, frame)}${playerPanel(1, frame)}
    <div class="order-tag">${order ? `Order <b>${pad(order)}</b><span>/ 30</span>` : 'First order'}</div>
    <div class="shipment"><div>${icon('cube', 18)}<b>${delivery.size}</b> ${delivery.size === 1 ? 'unit' : 'units'}</div><i></i><div>Ceiling <b>${delivery.ceiling}</b></div><i></i><div>Cost <b>${delivery.cost}</b></div></div>
    ${turn && turn.winner === null ? '<div class="unclaimed">No valid bid</div>' : ''}`;
}

function endCard(log) {
  const { totals, winner, legs } = log;
  return `<section class="end-card"><div>${icon('leaderboard', 23)}<h2>${winner === null ? 'Duel drawn' : `${botName(log, winner)} wins the duel`}</h2></div>
    <p>Leg 1: ${legs[0].scores.join(' – ')} <span>·</span> Leg 2: ${legs[1].scores.join(' – ')} <span>·</span> <b>Total: ${totals.join(' – ')}</b></p>
    <button class="secondary" data-review="1">${icon('replay')}Review duel</button></section>`;
}

function renderArena() {
  const frame = currentFrame();
  app.className = 'wrap arena';
  app.innerHTML = `${duelHeading(false)}<section class="stage panel" aria-label="Duel board">
    <div class="scene">
      <canvas id="city" aria-hidden="true"></canvas><div class="shade"></div>
      <div class="machine left"><canvas aria-hidden="true"></canvas></div>
      <div class="machine right"><canvas aria-hidden="true"></canvas></div>
      <canvas id="parcel" aria-hidden="true"></canvas>
      <div class="heads-up">${sceneLabels(frame)}</div>
    </div>
    ${transport()}</section><div id="result">${state.step === 60 ? endCard(state.log) : ''}</div>${orderLog()}`;
  drawCity(app.querySelector('#city'));
  drawParcel(app.querySelector('#parcel'));
  app.querySelectorAll('.machine canvas').forEach((canvas, slot) => drawBot(canvas, bots[state.log.players[slot]].model, slot));
}

function transport() {
  return `<div class="transport">
    <div class="buttons">${smallButton('reset', 'reset', 'Restart (Home)')}${smallButton('prev', 'prev', 'Previous order (←)')}
    <button class="play primary" data-action="play" title="Play / pause (Space)">${playLabel()}</button>${smallButton('next', 'next', 'Next order (→)')}
    ${selectField('speed', [0.5, 1, 2, 4].map(value => [value, `${value}×`]), state.speed, 'Playback speed', 'speed')}</div>
    <div class="timeline">${state.log.legs.map(({ turns }, leg) => `<div class="track"><button class="leg" data-step="${leg * 30 + 1}" title="Start leg ${leg + 1} · ${botName(state.log, leg)} has tie priority">Leg ${leg + 1}</button>
      <div class="segments">${turns.map((turn, index) => `<button tabindex="-1" class="segment side${turn.winner}" data-step="${30 * leg + index + 1}" ${tooltip(`Leg ${leg + 1} · Order ${index + 1}`)}></button>`).join('')}</div></div>`).join('')}</div>
    </div>`;
}

function playLabel() {
  if (state.playing) return `${icon('pause', 16)} Pause`;
  return state.step === 60 ? `${icon('replay', 16)} Replay` : `${icon('play', 16)} Play`;
}

function syncTransport() {
  const { leg, order } = currentFrame();
  const status = app.querySelector('.status');
  if (status) {
    status.innerHTML = duelStatus();
    status.classList.toggle('live', state.playing);
  }
  app.querySelector('[data-action="play"]').innerHTML = playLabel();
  app.querySelector('[data-action="prev"]').disabled = state.step === 0;
  app.querySelector('[data-action="next"]').disabled = state.step === 60;
  app.querySelectorAll('.track').forEach((track, index) => track.classList.toggle('active', index === leg));
  app.querySelectorAll('.segment').forEach((button, index) => {
    const step = index + 1;
    button.classList.toggle('played', step <= state.step);
    button.classList.toggle('current', step === state.step);
    const turn = state.log.legs[Math.floor(index / 30)].turns[index % 30];
    const outcome = turn.winner === null ? 'Unclaimed' : `${botName(state.log, turn.winner)} +${turn.gain}`;
    const text = button.getAttribute('aria-label');
    button.title = state.page === 'replay' || step <= state.step ? `${text} · ${outcome}` : text;
  });
  document.querySelector('#announcement').textContent = `Leg ${leg + 1}, order ${order}. ${currentFrame().scores.join(' to ')}.`;
}

function orderReason(log, leg, turn) {
  const { bids, winner } = turn;
  if (winner === null) {
    if (turn.cost >= turn.ceiling) return `No bid can beat cost ${turn.cost} without exceeding the ceiling of ${turn.ceiling}.`;
    if (turn.before.every(left => left < turn.size)) return `Neither bot has ${turn.size} units left. No delivery or points.`;
    return 'Neither bot submitted a valid bid. Scores and capacity stay unchanged.';
  }
  const rival = 1 - winner;
  const name = botName(log, winner);
  if (bids[rival].status !== 'Valid') return `${name} made the only valid bid. ${botName(log, rival)}: ${bids[rival].status.toLowerCase()}.`;
  if (bids[0].bid === bids[1].bid) return `Tied at ${bids[0].bid}. Seat 1 wins ties, so ${name} takes the order in leg ${leg + 1}.`;
  return `${name} bid ${bids[winner].bid}, below ${botName(log, rival)}’s ${bids[rival].bid}. Both bids were valid.`;
}

function verdict(log, leg, turn) {
  const { winner, gain, bids, cost } = turn;
  return `<div class="verdict side${winner}"><strong>${winner === null ? 'No winner' : `${icon('leaderboard')} ${botName(log, winner)} wins`}</strong>
    ${winner !== null ? `<b>${bids[winner].bid} − ${cost} = +${gain} pts</b>` : ''}</div>
    <p>${orderReason(log, leg, turn)}</p>`;
}

function orderLog() {
  const { log, filter } = state;
  const options = [['all', 'All orders'], ['0', `${botName(log, 0)} wins`], ['1', `${botName(log, 1)} wins`], ['null', 'Unclaimed'], ['ties', 'Tied bids']];
  return `<section class="journal"><div class="section-head"><h2>${icon('log', 21)}Order log</h2><span class="priority">${priorityLabel()}</span>
    ${selectField('filter', options, filter, 'Filter orders')}</div>
    <div class="panel table-shell"><table class="orders"><thead><tr><th>Order</th><th>Size</th><th>Ceiling</th><th>Cost</th>
    ${log.players.map((_, slot) => `<th>${botLabel(log, slot)} bid</th>`).join('')}<th>Winner</th><th>Profit</th><th>Score</th><th></th></tr></thead>
    <tbody>${orderRows()}</tbody></table></div></section>`;
}

function priorityLabel() {
  const { log, leg } = currentFrame();
  return `${icon('info', 15)}Seat 1 wins ties: <b class="side${leg}">${botName(log, leg)}</b>`;
}

function orderRows() {
  const { page, log, step, filter } = state;
  const replay = page === 'replay';
  const rows = log.legs.flatMap((data, leg) => data.turns.map(turn => {
    const position = leg * 30 + turn.order;
    if (!replay && position > step) return '';
    const { bids, winner } = turn;
    const tied = bids.every(bid => bid.status === 'Valid') && bids[0].bid === bids[1].bid;
    if (filter !== 'all' && (filter === 'ties' ? !tied : String(winner) !== filter)) return '';
    return `<tr class="${position === step ? 'selected' : ''}" data-inspect="${position}"><td><button class="row-link" data-inspect="${position}" title="Inspect this order"><span>L${leg + 1}</span> ${pad(turn.order)}</button></td>
      <td>${turn.size}</td><td>${turn.ceiling}</td><td>${turn.cost}</td>${bids.map((bid, slot) => `<td class="${winner === slot ? `side${slot}` : ''}" title="${bid.status}">${bidText(bid)}</td>`).join('')}
      <td class="side${winner}">${winner === null ? 'Unclaimed' : `<b>${botName(log, winner)}</b>`}${tied ? '<small class="tie">Tie</small>' : ''}</td>
      <td class="side${winner}">${signed(turn.gain)}</td><td class="row-score">${turn.scores.join(' : ')}</td><td>${icon('right', 15)}</td></tr>`;
  }));
  const content = (replay ? rows : rows.reverse()).join('');
  return content || `<tr><td class="empty" colspan="10">${!step && !replay ? 'Press Play or step forward to reveal the first bids.' : 'No matching orders.'}</td></tr>`;
}

function orderDetails(log, leg, turn) {
  return `<div class="detail-line"><b>${icon('cube', 17)} ${turn.size} ${turn.size === 1 ? 'unit' : 'units'}</b> Ceiling ${turn.ceiling} <span>Cost ${turn.cost} (${turn.size} × 3)</span></div>
    <div class="detail-bids">${turn.bids.map((bid, slot) => `<div class="side${slot}">${botLabel(log, slot)}<span>Bid <b>${bidText(bid)}</b></span><small>${bid.status}</small>
    <span>Capacity <b>${turn.before[slot]} → ${turn.capacity[slot]}</b></span><span>Total <b>${turn.scores[slot]} pts</b></span></div>`).join('')}</div>
    ${verdict(log, leg, turn)}`;
}

function inspectOrder(position) {
  const leg = Math.floor((position - 1) / 30);
  const turn = state.log.legs[leg].turns[(position - 1) % 30];
  showModal(`Leg ${leg + 1} · Order ${pad(turn.order)}`, `${orderDetails(state.log, leg, turn)}
    <button class="primary full" data-review="${position}">${icon('replay')}View in replay</button>`);
}

function scoreChart(log, step) {
  const points = [[0, 0], ...log.legs.flatMap(leg => leg.turns.map(turn => turn.scores))];
  const maximum = Math.max(10, Math.ceil(Math.max(...log.totals) / 10) * 10);
  const heightAt = value => 137 - 120 * value / maximum;
  const offset = step * 8 + 35;
  return `<svg viewBox="0 0 527 166" class="chart" aria-label="Cumulative scores across both legs" role="img">
    <title>Click to jump to an order</title>
    ${[0, maximum / 2, maximum].map(value => `<text x="25" y="${heightAt(value) + 4}" text-anchor="end">${value}</text><path d="M35 ${heightAt(value)}h480" stroke="#34384b"/>`).join('')}
    <path stroke="#737b94" stroke-dasharray="4 4" d="M275 6V137"/><text x="35" y="160">Leg 1</text><text x="282" y="160">Leg 2</text>
    ${[1, 0].map(slot => `<path class="side${slot}" d="M35 137 ${points.map((scores, index) => `H${index * 8 + 35}V${heightAt(scores[slot])}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    <path stroke="#ffcf50" stroke-width="2" d="M${offset} 4V141"/>
    ${[0, 1].map(slot => `<circle class="side${slot}" cx="${offset}" cy="${heightAt(points[step][slot])}" r="5" fill="currentColor" stroke="#121725" stroke-width="2"/>`).join('')}
  </svg>`;
}

function replayContent() {
  const { log, leg, turn, order } = currentFrame();
  return `<div class="plot"><div class="final-scores">${log.totals.map((score, slot) => `<div class="side${slot}">${botLabel(log, slot)}<strong>${score}</strong>${log.winner === slot ? icon('leaderboard', 21) : ''}</div>`).join('')}</div>
    <div class="plot-caption">Final score · ${log.winner === null ? 'Draw' : `${botName(log, log.winner)} wins`}<span>Click chart to seek</span></div>
    ${scoreChart(log, state.step)}</div>
    <div class="analysis"><div class="analysis-title"><h2>Order ${pad(order)} <span>/ 30</span></h2><b>Leg ${leg + 1}</b></div>
    ${turn ? orderDetails(log, leg, turn) : '<p>At the start, each bot has 24 units and 0 points. Step forward to inspect the first bid.</p>'}</div>`;
}

function renderReplay() {
  app.className = 'wrap replay';
  app.innerHTML = `${duelHeading(true)}<section class="stage panel"><div class="replay-content">${replayContent()}</div>${transport()}</section>${orderLog()}`;
  followOrder();
}

function followOrder() {
  if (state.page !== 'replay') return;
  const order = app.querySelector('.orders tr.selected');
  const panel = app.querySelector('.table-shell');
  panel.scrollTop = order ? order.offsetTop - app.querySelector('.orders thead').offsetHeight : 0;
}

function updateFrame(animate = false) {
  const frame = currentFrame();
  if (state.page === 'arena') {
    app.querySelector('.heads-up').innerHTML = sceneLabels(frame);
    app.querySelector('#result').innerHTML = state.step === 60 ? endCard(state.log) : '';
    app.querySelectorAll('.reward').forEach(reward => reward.remove());
    if (animate && frame.turn?.winner != null && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const winner = frame.turn.winner;
      const machine = app.querySelectorAll('.machine')[winner];
      const gain = document.createElement('span');
      gain.className = `reward side${winner}`;
      gain.textContent = `+${frame.turn.gain}`;
      gain.setAttribute('aria-hidden', 'true');
      machine.append(gain);
      gain.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, offset: 0.17 }, { opacity: 1, offset: 0.7 }, { opacity: 0, translate: '0 -22px' }], { duration: 690 / Math.max(1, state.speed / 2) }).finished.then(() => gain.remove());
      machine.animate([{ translate: '0 0' }, { translate: `${winner ? -8 : 8}px -7px` }, { translate: '0 0' }], { duration: 260 });
      app.querySelector('#parcel').animate([{ scale: '1' }, { scale: '1.2', filter: 'brightness(1.6)' }, { scale: '1' }], { duration: 330 });
    }
  } else {
    app.querySelector('.replay-content').innerHTML = replayContent();
    paintPortraits(app.querySelector('.replay-content'));
  }
  app.querySelector('.priority').innerHTML = priorityLabel();
  app.querySelector('.orders tbody').innerHTML = orderRows();
  followOrder();
  syncTransport();
}
