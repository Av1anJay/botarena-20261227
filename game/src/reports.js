function renderLeaderboard() {
  const rows = roundRobin(state.leagueSeed);
  state.standings = rows;
  const count = rows.length;
  app.className = 'wrap league';
  app.innerHTML = `<div class="page-head"><div class="heading"><h1>Leaderboard</h1></div>
    <form id="league-form" class="inline">${seedField(state.leagueSeed)}<button class="primary">${icon('play', 15)}Run league</button></form></div>
    <div class="league-grid"><section class="panel standings"><div class="card-head"><h2>${icon('leaderboard', 21)}Round robin</h2><span>${count * (count - 1) / 2} duels · both seats</span></div>
    <div class="table-shell"><table><thead><tr><th>#</th><th>Bot</th><th title="Wins">W</th><th title="Draws">D</th><th title="Losses">L</th><th title="Mean two-leg score">Avg score</th><th>Pts</th></tr></thead>
    <tbody>${rows.map((row, index) => `<tr><td>${index === 0 ? icon('leaderboard', 21) : index + 1}</td><td><div class="rank-bot">${botIcon(row.id)}<span><b>${bots[row.id].name}</b><small>${bots[row.id].style}</small></span></div></td>
      <td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td><td>${row.average.toFixed(1)}</td><td><strong>${row.points}</strong></td></tr>`).join('')}</tbody></table></div>
    <footer>Win <b>3</b> <i></i> Draw <b>1</b> <i></i> Loss <b>0</b><span>Points, then average score</span></footer></section>
    <section class="panel matrix-panel"><div class="card-head"><h2>${icon('arena', 20)}Head to head</h2></div><div class="matrix" style="--count:${count}"><span></span>
    ${rows.map(row => `<span title="${bots[row.id].name}">${botIcon(row.id)}</span>`).join('')}
    ${rows.map(row => `<b>${bots[row.id].name}</b>${rows.map(other => {
      const duel = row.duels[other.id];
      if (!duel) return '<span class="self">—</span>';
      const title = `${bots[row.id].name} ${duel.score} : ${duel.against} ${bots[other.id].name} · Replay`;
      return `<button class="${duel.outcome}" data-match="${row.id},${other.id}" ${tooltip(title)}>${duel.outcome[0].toUpperCase()}</button>`;
    }).join('')}`).join('')}</div><footer>${icon('replay', 17)}Select a result to replay both legs</footer></section></div>`;
}

function comparisonHead(report) {
  const { versions, totals, seeds, results, diff } = report;
  const maximum = Math.max(1, ...results.flatMap(row => row.scores));
  return `<section class="panel comparison"><div class="versus">${versions.map((id, slot) => `<div class="version side${slot}"><canvas width="76" height="76" aria-hidden="true"></canvas><div>
    <small>Version ${slot ? 'Y' : 'X'}</small><button data-action="compare-setup">${bots[id].name} ${icon('down', 17)}</button><strong>${totals[slot]} <span>pts</span></strong></div></div>`).join('')}
    <div class="difference"><span>Y − X</span>${delta(diff)}<span>Total points</span></div>
    <div class="comparison-meta">${seeds.length * results.length} duels each · both seats</div></div>
    <div class="breakdown"><div class="card-head"><h2>Shared opponents</h2><span>Seeds <b>${seeds.join(' · ')}</b></span></div>
    <table><thead><tr><th>Opponent</th><th>Score</th><th>X</th><th>Y</th><th>Diff</th></tr></thead>
    <tbody>${results.map(row => `<tr><td><span class="bot-label">${botIcon(row.opponent)}${bots[row.opponent].name}</span></td><td>
    <div class="bar-pair">${row.scores.map((score, slot) => `<i class="side${slot}" style="width:${100 * score / maximum}%" title="${row.wins[slot]} wins, ${row.draws[slot]} draws"></i>`).join('')}</div></td>
    <td class="side0">${row.scores[0]}</td><td class="side1">${row.scores[1]}</td><td>${delta(row.diff)}</td></tr>`).join('')}</tbody></table></div></section>`;
}

function changedOutcome(turn, slot) {
  if (turn.winner === null) return 'Unclaimed';
  return turn.winner === 0 ? `<b class="side${slot}">${slot ? 'Y' : 'X'} +${turn.gain}</b>` : `Rival +${turn.gain}`;
}

function changeList() {
  const { report, opponent, changePage, changeType } = state;
  const selected = report.changes.map((row, index) => ({ ...row, index })).filter(row => {
    if (opponent !== 'all' && row.opponent !== opponent) return false;
    if (changeType === 'winner') return row.turns[0].winner !== row.turns[1].winner;
    if (changeType === 'gain') return row.diff > 0;
    if (changeType === 'loss') return row.diff < 0;
    return true;
  });
  const perPage = 12;
  const pageCount = Math.max(1, Math.ceil(selected.length / perPage));
  const page = selected.slice(changePage * perPage, (changePage + 1) * perPage);
  const options = [['all', 'All opponents'], ...report.results.map(row => [row.opponent, bots[row.opponent].name])];
  return `<div class="section-head"><h2>${icon('compare', 20)}Changed orders <small>${selected.length}</small></h2>
    ${selectField('opponent', options, opponent, 'Opponent')}
    ${selectField('changeType', [['all', 'All changes'], ['winner', 'Winner changed'], ['gain', 'Y gained'], ['loss', 'Y lost']], changeType, 'Change type')}</div>
    <div class="table-shell panel"><table class="changes"><thead><tr><th>Seed</th><th>Leg</th><th>Order</th><th>Opponent</th><th>X bid</th><th>Y bid</th><th>X result</th><th>Y result</th><th>Diff</th><th></th></tr></thead>
    <tbody>${page.map(row => `<tr data-change="${row.index}"><td><button class="row-link" data-change="${row.index}">${row.seed}</button></td><td>${row.leg + 1}</td><td>${pad(row.order)}</td><td>${bots[row.opponent].name}</td>
    ${row.turns.map(turn => `<td>${bidText(turn.bids[0])}</td>`).join('')}${row.turns.map((turn, slot) => `<td>${changedOutcome(turn, slot)}</td>`).join('')}<td>${delta(row.diff)}</td><td>${icon('right', 15)}</td></tr>`).join('') || '<tr><td colspan="10" class="empty">No changes for this selection.</td></tr>'}</tbody></table>
    <footer class="pagination">Winner or profit changed<span>Page ${changePage + 1} of ${pageCount}</span><button data-action="older" ${!changePage ? 'disabled' : ''}>Previous</button><button data-action="newer" ${changePage + 1 === pageCount ? 'disabled' : ''}>Next</button></footer></div>`;
}

function renderCompare() {
  app.className = 'wrap compare';
  app.innerHTML = `<div class="page-head"><div class="heading"><h1>Version comparison</h1></div><button class="primary" data-action="compare-setup">${icon('compare')}Set up comparison</button></div>
    ${comparisonHead(state.report)}<section class="change-list">${changeList()}</section>`;
  app.querySelectorAll('.version canvas').forEach((canvas, slot) => drawBot(canvas, bots[state.report.versions[slot]].model, slot));
}

function comparisonSetup() {
  const { versions, seeds } = state.report;
  showModal('Compare versions', `<form id="comparison-form"><div class="pair">${versions.map((id, slot) => `<label class="side${slot}">Version ${slot ? 'Y' : 'X'}${botSelect(`version${slot}`, id, `Version ${slot ? 'Y' : 'X'}`)}</label>`).join('')}</div>
    <label>Shared seeds <input name="seeds" required value="${seeds.join(', ')}" placeholder="1887, 1888, 1889"></label>
    <p>Enter 1–12 distinct seeds separated by commas. Each version faces the first three other bots in the roster on every seed, in both seats.</p>
    <div class="error" role="alert"></div><button class="primary">${icon('compare')}Run comparison</button></form>`);
}

function submitComparison(data) {
  const versions = [data.get('version0'), data.get('version1')];
  const raw = data.get('seeds').split(',').map(value => value.trim());
  const seeds = raw.map(Number);
  const error = modal.querySelector('.error');
  if (versions[0] === versions[1]) {
    error.textContent = 'Choose two different versions.';
    return;
  }
  if (seeds.length > 12 || new Set(seeds).size !== seeds.length || raw.some(value => !/^\d+$/.test(value) || Number(value) > 4294967295)) {
    error.textContent = 'Use up to 12 different whole numbers from 0 to 4294967295.';
    return;
  }
  state.report = compareVersions(versions, seeds);
  state.changePage = 0;
  state.opponent = state.changeType = 'all';
  modal.close();
  render();
  toast(`Compared ${seeds.length * 3} duels per version`);
}

function inspectChange(index) {
  const { changes, versions } = state.report;
  const { seed, opponent, order, leg, turns, diff } = changes[index];
  showModal(`Leg ${leg + 1} · Order ${pad(order)} · ${signed(diff)} pts`, `<p>Seed ${seed} vs ${bots[opponent].name} · Size ${turns[0].size} · Ceiling ${turns[0].ceiling} · Cost ${turns[0].cost}</p>
    ${versions.map((id, slot) => `<section class="change-verdict"><h3 class="side${slot}">${slot ? 'Y' : 'X'} · ${bots[id].name} · ${changedOutcome(turns[slot], slot)}</h3>
      <p>${orderReason({ players: [id, opponent] }, leg, turns[slot])} Remaining capacity: ${turns[slot].capacity.join(' / ')}.</p>
      <button class="secondary" data-change-replay="${index},${slot}">${icon('replay')}Replay ${slot ? 'Y' : 'X'} here</button></section>`).join('')}`, true);
}

function renderDeveloper() {
  const { log } = state;
  app.className = 'wrap developer';
  app.innerHTML = `<div class="page-head"><div class="heading"><h1>Developer</h1></div>${logIdentity(log)}</div>
    <div class="developer-grid"><section class="panel"><h2>${icon('developer', 22)}Bot interface</h2>
      <p>In <code>src/bots.js</code>, write a synchronous JavaScript function. It receives a frozen snapshot, never the opponent’s bid. Return an integer or <code>null</code> to pass.</p>
      <pre><span>function</span> courier({ size, ceiling, cost, capacity }) {
  <span>if</span> (capacity &lt; size || ceiling &lt;= cost) <span>return null</span>;
  <span>return</span> Math.min(ceiling, cost + 4);
}</pre>
      <h3>Visible state</h3><dl><dt>size, ceiling</dt><dd>Units (1–5), highest bid (8–28)</dd><dt>cost</dt><dd>3 × size. Bid strictly above this.</dd><dt>capacity</dt><dd>Your units left before bidding (0–24)</dd><dt>order, ordersLeft</dt><dd>Order 1–30, then how many follow</dd><dt>seed</dt><dd>Unsigned 32-bit duel seed</dd></dl>
      <h3>Register a bot</h3><p>Add the entry to the <code>bots</code> object and reload. Pick a unique ID and a model from 0–5.</p>
      <pre>courier: { name: 'Courier', bid: courier,
  style: 'Fixed margin', model: 2 }</pre>
      <p>Use pure functions. For repeatable randomness, use <code>seededRandom(seed ^ order)()</code>. Keep old versions under distinct IDs for replays.</p></section>
    <section class="panel files"><h2>${icon('log', 21)}Duel log</h2><p>The complete match, including both seat orders, bid checks, capacity and scoring. No bot code is loaded from JSON.</p>
      <div class="file-summary">${botLabel(log, 0)}<b>${log.totals.join(' : ')}</b>${botLabel(log, 1)}</div>
      <div class="file-actions"><button class="primary" data-action="export">${icon('download')}Export JSON</button><button class="secondary" data-action="import">${icon('upload')}Import JSON</button><input type="file" accept=".json,application/json" hidden id="import-file"></div>
      <label for="log-text">Full JSON</label><textarea spellcheck="false" id="log-text" aria-label="Full log JSON"></textarea>
      <div class="error" role="alert"></div><button class="secondary" data-action="validate">${icon('check')}Verify &amp; open replay</button>
      <p>Paste an export or choose a file. Import checks every field against a fresh run and verifies the eight-digit log fingerprint.</p></section></div>`;
  app.querySelector('textarea').value = exportDuelLogJSON(log);
}

function downloadLog() {
  const blob = new Blob([exportDuelLogJSON(state.log)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `botarena-${state.log.seed}-${duelLogHash(state.log)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function verifyLog(text) {
  try {
    const log = importDuelLogJSON(text);
    loadMatch(log, 1, 'replay');
    toast('Verified all 60 decisions · ' + duelLogHash(log));
  } catch (error) {
    app.querySelector('.error').textContent = error instanceof SyntaxError ? 'Invalid JSON. Paste the entire export.' : error.message;
  }
}
