function sprint({ size, cost, ceiling, capacity }) {
  if (size > capacity || ceiling <= cost || (size >= 4 && ceiling - cost < 10)) return null;
  return Math.min(ceiling, cost + Math.ceil(1.5 * size));
}

function taktik({ size, cost, ceiling, capacity, ordersLeft }) {
  if (size > capacity || ceiling <= cost) return null;
  const reserve = capacity < ordersLeft * 0.75 ? 2 : 0;
  const target = size + Math.ceil((ceiling - cost) / 5) + reserve;
  if (reserve && ceiling - cost < size) return null;
  return Math.min(ceiling, cost + target);
}

function taktikII(state) {
  const { capacity, size, cost, ceiling, ordersLeft } = state;
  if (size > capacity || ceiling <= cost) return null;
  const scarcity = Math.min(3, ordersLeft / capacity);
  if (ceiling - cost < scarcity * size) return null;
  if (size <= 2 && ordersLeft > 12) return Math.min(ceiling, cost + size + 1);
  return Math.min(ceiling, cost + Math.ceil(size * (0.9 + scarcity / 2) + (ceiling - cost) / 3));
}

function marge({ size, cost, ceiling, capacity }) {
  if (size > capacity || ceiling - cost < size * 2) return null;
  return ceiling - Math.floor((ceiling - cost) / 6);
}

function dice({ seed, order, size, cost, ceiling, capacity }) {
  if (size > capacity || ceiling <= cost) return null;
  const random = seededRandom(seed ^ Math.imul(order, 0x9e3779b1));
  return cost + 1 + Math.floor(random() * (ceiling - cost));
}

function atlas({ size, cost, ceiling, capacity, ordersLeft }) {
  if (size > capacity || ceiling <= cost || (size > 2 && ordersLeft > 8)) return null;
  return Math.min(ceiling, cost + (size === 1 ? 3 : 5));
}

const bots = {
  sprint: { name: 'Sprint', bid: sprint, style: 'Low bids · high volume', model: 0 },
  taktik: { name: 'Taktik', bid: taktik, style: 'Adaptive reserves', model: 1 },
  marge: { name: 'Marge', bid: marge, style: 'High margin', model: 2 },
  dice: { name: 'Dice', bid: dice, style: 'Seeded random', model: 3 },
  atlas: { name: 'Atlas', bid: atlas, style: 'Small parcels first', model: 4 },
  taktik2: { name: 'Taktik II', bid: taktikII, style: 'Adaptive efficiency', model: 5 }
};
