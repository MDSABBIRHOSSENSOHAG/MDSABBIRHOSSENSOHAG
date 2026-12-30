// Tic tac toe on the profile README. Visitors play X, the bot plays O.
// Called from .github/workflows/tictactoe.yml through actions/github-script.

const REPO = 'MDSABBIRHOSSENSOHAG/MDSABBIRHOSSENSOHAG';
const TW = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/';
const IMG = { '.': TW + '1f7e8.svg', X: TW + '274c.svg', O: TW + '2b55.svg' };
const BODY = 'Just press **Create** (or **Submit new issue**). No need to write anything.\n\nThe board on the profile updates in about 30 seconds.';
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

function winner(b) {
  for (const [a, c, d] of LINES) {
    if (b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.includes('.') ? null : 'draw';
}

function botMove(b) {
  const empty = b.map((v, i) => (v === '.' ? i : -1)).filter((i) => i >= 0);
  for (const who of ['O', 'X']) {
    for (const i of empty) {
      const t = [...b];
      t[i] = who;
      if (winner(t) === who) return i;
    }
  }
  if (b[4] === '.') return 4;
  const corners = [0, 2, 6, 8].filter((i) => b[i] === '.');
  const pool = corners.length ? corners : empty;
  return pool[Math.floor(Math.random() * pool.length)];
}

function link(move) {
  return `https://github.com/${REPO}/issues/new?title=${encodeURIComponent('ttt|' + move)}&body=${encodeURIComponent(BODY)}`;
}

function render(b, s) {
  const active = !winner(b);
  const cell = (i) => {
    const img = `<img src="${IMG[b[i]]}" width="56" alt="${b[i] === '.' ? 'Play square ' + (i + 1) : b[i]}" />`;
    return b[i] === '.' && active ? `<a href="${link(i + 1)}">${img}</a>` : img;
  };
  const row = (r) => `  <tr>\n${[0, 1, 2].map((c) => `    <td align="center">${cell(r * 3 + c)}</td>`).join('\n')}\n  </tr>`;
  return [
    `<p align="center"><b>${s.status}</b></p>`,
    '',
    '<table align="center">',
    row(0),
    row(1),
    row(2),
    '</table>',
    '',
    `<p align="center"><sub>🎮 Games played: <b>${s.played}</b> · 🙋 Visitors won: <b>${s.you}</b> · 🤖 My bot won: <b>${s.bot}</b> · 🤝 Draws: <b>${s.draws}</b></sub></p>`,
    `<p align="center"><a href="${link('new')}"><img src="https://img.shields.io/badge/NEW_GAME-PRESS_START-FFF200?style=for-the-badge&labelColor=1C244A" alt="Start a new game" /></a></p>`,
  ].join('\n');
}

function apply(readme, title, user) {
  const sm = /<!-- TTT_STATE:([.XO]{9}):(\d+):(\d+):(\d+):(\d+) -->/.exec(readme);
  if (!sm) return { reply: 'The game board was not found on the profile.' };
  let b = sm[1].split('');
  const s = { played: +sm[2], you: +sm[3], bot: +sm[4], draws: +sm[5] };
  const m = /^ttt\|(new|[1-9])$/.exec(String(title).trim());
  if (!m) return { reply: 'That move was not understood. Please use the squares on the profile.' };

  let reply;
  if (m[1] === 'new') {
    b = Array(9).fill('.');
    s.status = `@${user} started a new game. You are ❌, click a square to play!`;
    reply = 'New game started. Head back to the profile and pick a square.';
  } else {
    const i = Number(m[1]) - 1;
    if (winner(b)) b = Array(9).fill('.');
    if (b[i] !== '.') return { reply: `Square ${i + 1} is already taken. Please pick an empty square on the profile.` };
    b[i] = 'X';
    let w = winner(b);
    let botSq = null;
    if (!w) {
      botSq = botMove(b);
      b[botSq] = 'O';
      w = winner(b);
    }
    if (w === 'X') {
      s.played++; s.you++;
      s.status = `🏆 @${user} beat my bot! Press start for a new game.`;
      reply = 'You won! 🏆 Nice game.';
    } else if (w === 'O') {
      s.played++; s.bot++;
      s.status = `🤖 My bot won against @${user}. Press start for a rematch.`;
      reply = 'My bot won this one 🤖. Try a rematch!';
    } else if (w === 'draw') {
      s.played++; s.draws++;
      s.status = `🤝 Draw with @${user}. Press start for a new game.`;
      reply = 'It is a draw 🤝.';
    } else {
      s.status = `@${user} played square ${i + 1}, my bot answered with square ${botSq + 1}. Your move!`;
      reply = `You played square ${i + 1}. My bot answered with square ${botSq + 1}. Your move!`;
    }
  }
  const state = `<!-- TTT_STATE:${b.join('')}:${s.played}:${s.you}:${s.bot}:${s.draws} -->`;
  const board = `<!-- TTT_BOARD_START -->\n${render(b, s)}\n<!-- TTT_BOARD_END -->`;
  const out = readme
    .replace(sm[0], state)
    .replace(/<!-- TTT_BOARD_START -->[\s\S]*?<!-- TTT_BOARD_END -->/, board);
  return { readme: out, reply };
}

module.exports = { apply, render, winner, botMove };

module.exports.run = async ({ github, context }) => {
  const fs = require('fs');
  const issue = context.payload.issue;
  const readme = fs.readFileSync('README.md', 'utf8');
  const res = apply(readme, issue.title, issue.user.login);
  if (res.readme) fs.writeFileSync('README.md', res.readme);
  const body = `${res.reply}\n\nSee the board: https://github.com/MDSABBIRHOSSENSOHAG`;
  const base = { owner: context.repo.owner, repo: context.repo.repo, issue_number: issue.number };
  await github.rest.issues.createComment({ ...base, body });
  await github.rest.issues.update({ ...base, state: 'closed', state_reason: 'completed' });
};
