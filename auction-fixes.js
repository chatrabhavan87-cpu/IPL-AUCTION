/* 1. Ignore leftover timers after Stop, Restart or Setup */
const appHidden = () => $('mainApp').classList.contains('hidden');
const _advance = advanceAndStart, _start = startPlayer, _finish = finishAuction;
advanceAndStart = () => { if (state.phase === 'result' && !appHidden()) _advance(); };
startPlayer = () => { if (state.phase !== 'done' && !appHidden()) _start(); };
finishAuction = () => { if (!appHidden()) _finish(); };

/* 2. Make player names match, so nobody is auctioned twice */
RETAINED.GT.find(p => p.name === 'Mohammad Siraj').name = 'Mohammed Siraj';
ALL_PLAYERS.find(p => p.name === 'Varun Chakravarthy').name = 'Varun Chakaravarthy';

/* 3. Give retained players their real rating in scoring */
Object.values(RETAINED).flat().forEach(p => {
  const match = ALL_PLAYERS.find(a => a.name === p.name);
  if (match) p.rating = match.rating;
});

/* 4. Friends mode: rebuild bid buttons only when something changes */
const _multi = renderMultiBid;
let multiKey = '';
renderMultiBid = () => {
  const key = JSON.stringify([state.phase, state.paused, state.bid, state.bidder, state.player?.name,
    state.humanTeams.map(id => [id, getTeam(id).purse, getTeam(id).squad.length])]);
  if (key !== multiKey) { multiKey = key; _multi(); }
};

/* 5. Mini mode: setup shows the same purse the game uses */
const _mini = renderMiniRetention;
renderMiniRetention = (content, squad, team) => {
  _mini(content, squad, team);
  const kept = getRetainedSet(setupTeam);
  const released = squad.filter(p => !kept.has(p.name)).reduce((s, p) => s + p.price, 0);
  const purse = Math.min(PURSE_START, TEAM_AUCTION_META[team.id].purse + released);
  const pills = content.querySelectorAll('.retention-summary .pill');
  pills[1].className = 'pill ok';
  pills[1].innerHTML = `Remaining: <b>${money(purse)}</b>`;
  pills[3].innerHTML = `Released value: <b>${money(released)}</b>`;
};

/* 6. Restart keeps your chosen player order */
const _build = buildSets;
buildSets = (mode, names) => _build(mode, names, $('setupOrder').value);

/* 7. No error when Space is pressed on the setup screen */
if (!state.teams) state.humanTeams = [];

renderRetention();
