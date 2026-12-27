const rules = Object.freeze({ orders: 30, capacity: 24, unitCost: 3, tieSeat: 1 });

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function generateOrders(seed) {
  const random = seededRandom(seed);
  return Array.from({ length: rules.orders }, (_, index) => {
    const size = 1 + Math.floor(random() * 5);
    const ceiling = 8 + Math.floor(random() * 21);
    return { order: index + 1, size, ceiling, cost: size * rules.unitCost };
  });
}

function collectHiddenBid(bot, visibleState) {
  let bid;
  try {
    bid = bot.bid(Object.freeze(visibleState));
  } catch {
    return { bid: null, status: 'Bot error' };
  }
  if (bid === null) {
    const status = visibleState.capacity < visibleState.size ? 'Not enough capacity'
      : visibleState.ceiling <= visibleState.cost ? 'No profitable bid' : 'Passed';
    return { bid, status };
  }
  if (!Number.isInteger(bid)) return { bid: null, status: 'Not an integer' };
  if (visibleState.capacity < visibleState.size) return { bid, status: 'Not enough capacity' };
  if (bid <= visibleState.cost) return { bid, status: 'At or below cost' };
  if (bid > visibleState.ceiling) return { bid, status: 'Above ceiling' };
  return { bid, status: 'Valid' };
}

function lowestValidBid(bids, seatOne) {
  const valid = bids.map(entry => entry.status === 'Valid');
  if (!valid[0] || !valid[1]) return valid[0] ? 0 : valid[1] ? 1 : null;
  if (bids[0].bid === bids[1].bid) return seatOne;
  return bids[0].bid < bids[1].bid ? 0 : 1;
}

function playLeg(orders, seed, players, seatOne, runningTotals) {
  const capacity = [rules.capacity, rules.capacity];
  const scores = [0, 0];
  const turns = orders.map(order => {
    const before = [...capacity];
    const bids = players.map((id, slot) => collectHiddenBid(bots[id], {
      ...order, seed, capacity: before[slot], ordersLeft: rules.orders - order.order
    }));
    const winner = lowestValidBid(bids, seatOne);
    const gain = winner === null ? 0 : bids[winner].bid - order.cost;
    if (winner !== null) {
      capacity[winner] -= order.size;
      scores[winner] += gain;
      runningTotals[winner] += gain;
    }
    return { ...order, before, bids, winner, gain, capacity: [...capacity], scores: [...runningTotals] };
  });
  return { seats: [seatOne, 1 - seatOne], turns, scores };
}

function playDuel(seed, botA, botB) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw new Error('Seed must be a whole number from 0 to 4294967295.');
  const players = [botA, botB];
  if (!players.every(id => typeof id === 'string' && Object.hasOwn(bots, id))) throw new Error('Unknown bot.');
  const orders = generateOrders(seed);
  const totals = [0, 0];
  const legs = [0, 1].map(seatOne => playLeg(orders, seed, players, seatOne, totals));
  const winner = totals[0] === totals[1] ? null : totals[0] > totals[1] ? 0 : 1;
  return { format: 'botarena/1', rules, seed, players, legs, totals, winner };
}
