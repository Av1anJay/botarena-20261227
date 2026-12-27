function roundRobin(seed) {
  const standings = Object.keys(bots).map(id => ({ id, wins: 0, draws: 0, losses: 0, points: 0, score: 0, duels: {} }));
  for (const [index, first] of standings.entries()) {
    for (const second of standings.slice(index + 1)) {
      const match = playDuel(seed, first.id, second.id);
      for (const [slot, bot] of [first, second].entries()) {
        const outcome = match.winner === null ? 'draws' : match.winner === slot ? 'wins' : 'losses';
        bot[outcome]++;
        bot.points += { wins: 3, draws: 1, losses: 0 }[outcome];
        bot.score += match.totals[slot];
        bot.duels[match.players[1 - slot]] = { match, outcome, score: match.totals[slot], against: match.totals[1 - slot] };
      }
    }
  }
  for (const bot of standings) bot.average = bot.score / (standings.length - 1);
  return standings.sort((first, second) => second.points - first.points || second.score - first.score);
}

function compareVersions(versions, seeds) {
  const opponents = Object.keys(bots).filter(id => !versions.includes(id)).slice(0, 3);
  const changes = [];
  const totals = [0, 0];
  const results = opponents.map(opponent => {
    const scores = [0, 0];
    const wins = [0, 0];
    const draws = [0, 0];
    for (const seed of seeds) {
      const pair = versions.map((id, slot) => {
        const match = playDuel(seed, id, opponent);
        scores[slot] += match.totals[0];
        totals[slot] += match.totals[0];
        if (match.winner === 0) wins[slot]++;
        if (match.winner === null) draws[slot]++;
        return match;
      });
      for (const leg of [0, 1]) {
        for (let index = 0; index < rules.orders; index++) {
          const turns = pair.map(match => match.legs[leg].turns[index]);
          if (turns[0].winner === turns[1].winner && turns[0].gain === turns[1].gain) continue;
          const gains = turns.map(turn => turn.winner === 0 ? turn.gain : 0);
          changes.push({ seed, opponent, leg, order: index + 1, turns, diff: gains[1] - gains[0] });
        }
      }
    }
    return { opponent, scores, wins, draws, diff: scores[1] - scores[0] };
  });
  return { versions, seeds, totals, results, changes, diff: totals[1] - totals[0] };
}
