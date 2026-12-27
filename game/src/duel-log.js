function exportDuelLogJSON(log) {
  return JSON.stringify({ hash: duelLogHash(log), log }, null, 2);
}

function importDuelLogJSON(text) {
  const { hash, log } = JSON.parse(text) ?? {};
  if (log?.format !== 'botarena/1' || !Array.isArray(log.players) || log.players.length !== 2) {
    throw new Error('Expected a full BotArena v1 export.');
  }
  const replay = playDuel(log.seed, ...log.players);
  if (hash !== duelLogHash(replay) || !sameData(replay, log)) throw new Error('Log mismatch. Check the file and installed bot versions.');
  return replay;
}

function sameData(expected, actual) {
  if (expected === actual) return true;
  if (!expected || !actual || typeof expected !== 'object' || typeof actual !== 'object') return false;
  if (Array.isArray(expected) !== Array.isArray(actual)) return false;
  const keys = Object.keys(expected);
  return keys.length === Object.keys(actual).length && keys.every(key => Object.hasOwn(actual, key) && sameData(expected[key], actual[key]));
}

function duelLogHash(log) {
  let hash = 2166136261;
  for (const character of JSON.stringify(log)) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').toUpperCase();
}
