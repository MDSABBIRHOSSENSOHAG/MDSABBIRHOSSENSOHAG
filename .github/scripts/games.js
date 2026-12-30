// Game room for the profile README.
// Every move is an issue whose title is "<game>|<move>". The workflow
// .github/workflows/tictactoe.yml runs this script, updates .github/games/state.json,
// redraws the game room in README.md, answers the issue and closes it.

const REPO = 'MDSABBIRHOSSENSOHAG/MDSABBIRHOSSENSOHAG';
const TW = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/';
const CARD = 'https://deckofcardsapi.com/static/img/';
const BODY = 'Just press **Create** (or **Submit new issue**). No need to write anything.\n\nThe game room on the profile updates in about 30 seconds.';

const em = (code, w, alt) => `<img src="${TW}${code}.svg" width="${w}" alt="${alt}" />`;
const link = (title) => `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(BODY)}`;
const badge = (label, msg, title, alt) =>
  `<a href="${link(title)}"><img src="https://img.shields.io/badge/${encodeURIComponent(label)}-${encodeURIComponent(msg)}-FFF200?style=for-the-badge&labelColor=1C244A" alt="${alt}" /></a>`;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- fresh state ----------
function fresh() {
  return {
    ttt: { board: '.........', played: 0, you: 0, bot: 0, draws: 0, status: 'No one has played yet. Make the first move!' },
    c4: { board: '.'.repeat(42), played: 0, you: 0, bot: 0, draws: 0, status: 'Drop the first disc!' },
    rps: { you: 0, bot: 0, ties: 0, status: 'Pick rock, paper or scissors.' },
    hol: { card: 7, suit: 'H', streak: 0, best: 0, bestBy: '', status: 'Will the next card be higher or lower?' },
    slot: { reels: ['1f352', '1f48e', '1f514'], spins: 0, jackpots: 0, status: 'Pull the lever and try your luck!' },
    players: {},
    feed: [],
  };
}

// ---------- Tic Tac Toe ----------
const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function tttWinner(b) {
  for (const [a, c, d] of TTT_LINES) if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return b[a];
  return b.includes('.') ? null : 'draw';
}
function tttBot(b) {
  const empty = b.map((v, i) => (v === '.' ? i : -1)).filter((i) => i >= 0);
  for (const who of ['O', 'X']) for (const i of empty) { const t = [...b]; t[i] = who; if (tttWinner(t) === who) return i; }
  if (b[4] === '.') return 4;
  const corners = [0, 2, 6, 8].filter((i) => b[i] === '.');
  return pick(corners.length ? corners : empty);
}
function playTtt(S, move, user) {
  const g = S.ttt;
  let b = g.board.split('');
  if (move === 'new') {
    g.board = '.........';
    g.status = `@${user} started a new game. Click a square to play!`;
    return { reply: 'New Tic Tac Toe game started. Head back to the profile and pick a square.', feed: `❌ @${user} started a new Tic Tac Toe game` };
  }
  const i = Number(move) - 1;
  if (!(i >= 0 && i < 9)) return { reply: 'That square does not exist.' };
  if (tttWinner(b)) b = Array(9).fill('.');
  if (b[i] !== '.') return { reply: `Square ${i + 1} is already taken. Please pick an empty square.` };
  b[i] = 'X';
  let w = tttWinner(b), botSq = null;
  if (!w) { botSq = tttBot(b); b[botSq] = 'O'; w = tttWinner(b); }
  g.board = b.join('');
  if (w === 'X') { g.played++; g.you++; g.status = `🏆 @${user} beat my bot! Press start for a new game.`; return { reply: 'You won! 🏆 +3 points', points: 3, feed: `🏆 @${user} beat the bot at Tic Tac Toe` }; }
  if (w === 'O') { g.played++; g.bot++; g.status = `🤖 My bot won against @${user}. Press start for a rematch.`; return { reply: 'My bot won this one 🤖. Try a rematch!', feed: `🤖 The bot beat @${user} at Tic Tac Toe` }; }
  if (w === 'draw') { g.played++; g.draws++; g.status = `🤝 Draw with @${user}. Press start for a new game.`; return { reply: 'It is a draw 🤝 +1 point', points: 1, feed: `🤝 @${user} drew at Tic Tac Toe` }; }
  g.status = `@${user} played square ${i + 1}, my bot answered with square ${botSq + 1}. Your move!`;
  return { reply: `You played square ${i + 1}. My bot answered with square ${botSq + 1}. Your move!`, feed: `❌ @${user} played Tic Tac Toe square ${i + 1}` };
}
function renderTtt(g) {
  const b = g.board.split('');
  const active = !tttWinner(b);
  const img = { '.': ['1f7e8', 'empty'], X: ['274c', 'X'], O: ['2b55', 'O'] };
  const cell = (i) => {
    const im = em(img[b[i]][0], 52, b[i] === '.' ? `Play square ${i + 1}` : img[b[i]][1]);
    return b[i] === '.' && active ? `<a href="${link('ttt|' + (i + 1))}">${im}</a>` : im;
  };
  const rows = [0, 1, 2].map((r) => `  <tr>${[0, 1, 2].map((c) => `<td align="center">${cell(r * 3 + c)}</td>`).join('')}</tr>`).join('\n');
  return [
    '### ❌ Tic Tac Toe ⭕',
    '',
    `<p align="center">You are ❌, my bot is ⭕. Click a 🟨 square.<br/><b>${g.status}</b></p>`,
    '',
    `<table align="center">\n${rows}\n</table>`,
    '',
    `<p align="center"><sub>Games: <b>${g.played}</b> · 🙋 Visitors won: <b>${g.you}</b> · 🤖 Bot won: <b>${g.bot}</b> · 🤝 Draws: <b>${g.draws}</b></sub><br/>${badge('NEW_GAME', 'PRESS_START', 'ttt|new', 'New Tic Tac Toe game')}</p>`,
  ].join('\n');
}

// ---------- Connect Four ----------
const R = 6, C = 7;
function c4Drop(b, col, p) { for (let r = R - 1; r >= 0; r--) if (b[r * C + col] === '.') { b[r * C + col] = p; return r; } return -1; }
function c4Winner(b) {
  const at = (r, c) => (r >= 0 && r < R && c >= 0 && c < C ? b[r * C + c] : '#');
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const p = at(r, c);
    if (p === '.') continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      if ([1, 2, 3].every((k) => at(r + dr * k, c + dc * k) === p)) return p;
    }
  }
  return b.includes('.') ? null : 'draw';
}
function c4Valid(b) { return [...Array(C).keys()].filter((c) => b[c] === '.'); }
function c4Bot(b) {
  const valid = c4Valid(b);
  for (const who of ['O', 'X']) for (const c of valid) { const t = [...b]; c4Drop(t, c, who); if (c4Winner(t) === who) return c; }
  const safe = valid.filter((c) => {
    const t = [...b]; c4Drop(t, c, 'O');
    return !c4Valid(t).some((x) => { const u = [...t]; c4Drop(u, x, 'X'); return c4Winner(u) === 'X'; });
  });
  const order = [3, 2, 4, 1, 5, 0, 6];
  const pool = safe.length ? safe : valid;
  const best = order.filter((c) => pool.includes(c));
  return Math.random() < 0.75 ? best[0] : pick(best.slice(0, 3));
}
function playC4(S, move, user) {
  const g = S.c4;
  let b = g.board.split('');
  if (move === 'new') {
    g.board = '.'.repeat(42);
    g.status = `@${user} started a new game. Drop a disc!`;
    return { reply: 'New Connect Four game started.', feed: `🔴 @${user} started a new Connect Four game` };
  }
  const col = Number(move) - 1;
  if (!(col >= 0 && col < C)) return { reply: 'That column does not exist.' };
  if (c4Winner(b)) b = Array(42).fill('.');
  if (b[col] !== '.') return { reply: `Column ${col + 1} is full. Please pick another column.` };
  c4Drop(b, col, 'X');
  let w = c4Winner(b), botCol = null;
  if (!w) { botCol = c4Bot(b); c4Drop(b, botCol, 'O'); w = c4Winner(b); }
  g.board = b.join('');
  if (w === 'X') { g.played++; g.you++; g.status = `🏆 @${user} connected four! Press start for a new game.`; return { reply: 'Four in a row! You won 🏆 +5 points', points: 5, feed: `🏆 @${user} beat the bot at Connect Four` }; }
  if (w === 'O') { g.played++; g.bot++; g.status = `🤖 My bot connected four against @${user}. Press start for a rematch.`; return { reply: 'My bot connected four 🤖. Try a rematch!', feed: `🤖 The bot beat @${user} at Connect Four` }; }
  if (w === 'draw') { g.played++; g.draws++; g.status = `🤝 The board is full, draw with @${user}.`; return { reply: 'Draw 🤝 +2 points', points: 2, feed: `🤝 @${user} drew at Connect Four` }; }
  g.status = `@${user} dropped in column ${col + 1}, my bot answered in column ${botCol + 1}. Your move!`;
  return { reply: `You dropped in column ${col + 1}. My bot answered in column ${botCol + 1}. Your move!`, feed: `🔴 @${user} dropped a disc in column ${col + 1}` };
}
function renderC4(g) {
  const b = g.board.split('');
  const active = !c4Winner(b);
  const img = { '.': '26aa', X: '1f534', O: '1f7e1' };
  const head = [...Array(C).keys()].map((c) => {
    const ok = active && b[c] === '.';
    const im = em(ok ? '2b07' : '2716', 30, ok ? `Drop in column ${c + 1}` : 'Column closed');
    return `<td align="center">${ok ? `<a href="${link('c4|' + (c + 1))}">${im}</a>` : im}</td>`;
  }).join('');
  const rows = [...Array(R).keys()].map((r) => `  <tr>${[...Array(C).keys()].map((c) => `<td align="center">${em(img[b[r * C + c]], 30, b[r * C + c] === '.' ? 'empty' : b[r * C + c] === 'X' ? 'red' : 'yellow')}</td>`).join('')}</tr>`).join('\n');
  return [
    '### 🔴 Connect Four 🟡',
    '',
    `<p align="center">You are 🔴, my bot is 🟡. Click a ⬇️ arrow to drop your disc.<br/><b>${g.status}</b></p>`,
    '',
    `<table align="center">\n  <tr>${head}</tr>\n${rows}\n</table>`,
    '',
    `<p align="center"><sub>Games: <b>${g.played}</b> · 🙋 Visitors won: <b>${g.you}</b> · 🤖 Bot won: <b>${g.bot}</b> · 🤝 Draws: <b>${g.draws}</b></sub><br/>${badge('NEW_GAME', 'PRESS_START', 'c4|new', 'New Connect Four game')}</p>`,
  ].join('\n');
}

// ---------- Rock Paper Scissors ----------
const RPS = { rock: ['270a', '✊'], paper: ['270b', '✋'], scissors: ['270c', '✌️'] };
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
function playRps(S, move, user) {
  if (!RPS[move]) return { reply: 'Please pick rock, paper or scissors on the profile.' };
  const g = S.rps;
  const bot = pick(Object.keys(RPS));
  const vs = `${RPS[move][1]} vs ${RPS[bot][1]}`;
  if (move === bot) { g.ties++; g.status = `@${user} ${vs}: tie!`; return { reply: `${vs}: it is a tie!`, feed: `✊ @${user} tied at Rock Paper Scissors` }; }
  if (BEATS[move] === bot) { g.you++; g.status = `@${user} ${vs}: @${user} wins!`; return { reply: `${vs}: you win! +1 point`, points: 1, feed: `✌️ @${user} won at Rock Paper Scissors` }; }
  g.bot++; g.status = `@${user} ${vs}: bot wins!`;
  return { reply: `${vs}: my bot wins this round 🤖`, feed: `✋ The bot beat @${user} at Rock Paper Scissors` };
}
function renderRps(g) {
  const btn = (k) => `<a href="${link('rps|' + k)}">${em(RPS[k][0], 44, k)}</a>`;
  return [
    '<h3>✊ Rock Paper Scissors</h3>',
    `${btn('rock')} ${btn('paper')} ${btn('scissors')}`,
    `<p><b>${g.status}</b></p>`,
    `<sub>🙋 ${g.you} · 🤖 ${g.bot} · 🤝 ${g.ties}</sub>`,
  ].join('\n');
}

// ---------- Higher or Lower ----------
const SUITS = ['S', 'H', 'D', 'C'];
const cardCode = (v, s) => `${({ 10: '0', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[v] || v}${s}`;
const cardName = (v) => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[v] || String(v);
function playHol(S, move, user) {
  if (move !== 'higher' && move !== 'lower') return { reply: 'Please pick higher or lower on the profile.' };
  const g = S.hol;
  const nv = 2 + Math.floor(Math.random() * 13), ns = pick(SUITS);
  const from = cardName(g.card), to = cardName(nv);
  const was = g.card;
  g.card = nv; g.suit = ns;
  if (nv === was) { g.status = `${from} then ${to}: same card, @${user} keeps the streak alive!`; return { reply: `Same card (${to}). The streak lives on!`, feed: `🃏 @${user} drew the same card` }; }
  const right = (move === 'higher') === (nv > was);
  if (right) {
    g.streak++;
    let extra = '';
    if (g.streak > g.best) { g.best = g.streak; g.bestBy = user; extra = ' New record!'; }
    g.status = `${from} then ${to}: @${user} guessed right! Streak ${g.streak}.${extra}`;
    return { reply: `Correct! ${from} then ${to}. Streak is now ${g.streak}.${extra} +1 point`, points: 1, feed: `🃏 @${user} guessed right, streak ${g.streak}` };
  }
  g.status = `${from} then ${to}: @${user} guessed wrong, the streak of ${g.streak} is over.`;
  g.streak = 0;
  return { reply: `Wrong guess: ${from} then ${to}. The streak resets to 0.`, feed: `🃏 @${user} broke the Higher or Lower streak` };
}
function renderHol(g) {
  return [
    '<h3>🃏 Higher or Lower</h3>',
    `<img src="${CARD}${cardCode(g.card, g.suit)}.png" width="70" alt="Current card ${cardName(g.card)}" />`,
    `<p>${badge('⬆', 'HIGHER', 'hol|higher', 'Higher')}<br/>${badge('⬇', 'LOWER', 'hol|lower', 'Lower')}</p>`,
    `<p><b>${g.status}</b></p>`,
    `<sub>🔥 Streak: ${g.streak} · Record: ${g.best}${g.bestBy ? ` by @${g.bestBy}` : ''}</sub>`,
  ].join('\n');
}

// ---------- Lucky Slots ----------
const SYMBOLS = ['1f352', '1f34b', '1f514', '2b50', '1f48e', '1f340'];
function playSlot(S, move, user) {
  if (move !== 'spin') return { reply: 'Please use the spin button on the profile.' };
  const g = S.slot;
  g.reels = [pick(SYMBOLS), pick(SYMBOLS), pick(SYMBOLS)];
  g.spins++;
  const [a, b, c] = g.reels;
  if (a === b && b === c) { g.jackpots++; g.status = `💰 JACKPOT for @${user}!`; return { reply: 'JACKPOT! 💰 +10 points', points: 10, feed: `💰 @${user} hit the JACKPOT` }; }
  if (a === b || b === c || a === c) { g.status = `✨ @${user} got a pair!`; return { reply: 'A pair! ✨ +1 point', points: 1, feed: `🎰 @${user} spun a pair` }; }
  g.status = `@${user} spun, no luck this time.`;
  return { reply: 'No luck this time. Spin again!', feed: `🎰 @${user} spun the slots` };
}
function renderSlot(g) {
  return [
    '<h3>🎰 Lucky Slots</h3>',
    g.reels.map((r) => em(r, 40, 'reel')).join(' '),
    `<p>${badge('🎰', 'SPIN', 'slot|spin', 'Spin the slots')}</p>`,
    `<p><b>${g.status}</b></p>`,
    `<sub>Spins: ${g.spins} · Jackpots: ${g.jackpots}</sub>`,
  ].join('\n');
}

// ---------- Hall of Fame and feed ----------
function renderFame(S) {
  const top = Object.entries(S.players).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const medal = ['🥇', '🥈', '🥉', '🏅', '🏅'];
  const fame = top.length
    ? top.map(([u, p], i) => `${medal[i]} <a href="https://github.com/${u}">@${u}</a> · <b>${p}</b> pts`).join('<br/>')
    : 'No champions yet. Be the first!';
  const feed = S.feed.length ? S.feed.join('<br/>') : 'No moves yet.';
  return [
    '<table align="center">',
    '  <tr>',
    `    <td valign="top" width="50%"><h3>🏆 Hall of Fame</h3>${fame}</td>`,
    `    <td valign="top" width="50%"><h3>📜 Latest moves</h3><sub>${feed}</sub></td>`,
    '  </tr>',
    '</table>',
    '',
    '<p align="center"><sub>Points: Connect Four win 5 · Tic Tac Toe win 3 · Jackpot 10 · Pair, right guess or RPS win 1</sub></p>',
  ].join('\n');
}

function renderRoom(S) {
  return [
    renderFame(S),
    '',
    renderTtt(S.ttt),
    '',
    renderC4(S.c4),
    '',
    '### 🕹️ Mini games',
    '',
    '<table align="center">',
    '  <tr>',
    `    <td align="center" valign="top" width="33%">\n${renderRps(S.rps)}\n    </td>`,
    `    <td align="center" valign="top" width="33%">\n${renderHol(S.hol)}\n    </td>`,
    `    <td align="center" valign="top" width="33%">\n${renderSlot(S.slot)}\n    </td>`,
    '  </tr>',
    '</table>',
  ].join('\n');
}

const GAMES = { ttt: playTtt, c4: playC4, rps: playRps, hol: playHol, slot: playSlot };

function apply(S, title, user) {
  const m = /^(ttt|c4|rps|hol|slot)\|([a-z0-9]+)$/.exec(String(title).trim().toLowerCase());
  if (!m) return { reply: 'That move was not understood. Please use the buttons on the profile.' };
  const res = GAMES[m[1]](S, m[2], user);
  if (res.points) S.players[user] = (S.players[user] || 0) + res.points;
  if (res.feed) S.feed = [res.feed, ...S.feed].slice(0, 6);
  return res;
}

function writeRoom(readme, S) {
  return readme.replace(/<!-- GAMES_START -->[\s\S]*?<!-- GAMES_END -->/, `<!-- GAMES_START -->\n${renderRoom(S)}\n<!-- GAMES_END -->`);
}

module.exports = { fresh, apply, renderRoom, writeRoom, tttWinner, c4Winner, c4Bot };

module.exports.run = async ({ github, context }) => {
  const fs = require('fs');
  const path = '.github/games/state.json';
  const S = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, 'utf8')) : fresh();
  const issue = context.payload.issue;
  const res = apply(S, issue.title, issue.user.login);
  fs.writeFileSync(path, JSON.stringify(S, null, 2) + '\n');
  fs.writeFileSync('README.md', writeRoom(fs.readFileSync('README.md', 'utf8'), S));
  const base = { owner: context.repo.owner, repo: context.repo.repo, issue_number: issue.number };
  await github.rest.issues.createComment({ ...base, body: `${res.reply}\n\nBack to the game room: https://github.com/MDSABBIRHOSSENSOHAG` });
  await github.rest.issues.update({ ...base, state: 'closed', state_reason: 'completed' });
};
