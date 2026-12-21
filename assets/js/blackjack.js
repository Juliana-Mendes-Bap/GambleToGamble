// ── State ──────────────────────────────────────────────────────────────────
const SUITS  = ['♠','♥','♦','♣'];
const VALUES = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const RED_S  = new Set(['♥','♦']);

let deck = [], playerHand = [], dealerHand = [];
let balance = 1000, bet = 0, gameOn = false;
let history = [];   // [{result:'w'|'l'|'p', amount}]

// ── Deck helpers ───────────────────────────────────────────────────────────
function buildDeck(decks = 6) {
  deck = [];
  for (let d = 0; d < decks; d++)
    for (let s of SUITS)
      for (let v of VALUES)
        deck.push({ s, v });
  shuffle(deck);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function pop() {
  if (deck.length < 20) buildDeck();
  return deck.pop();
}

// ── Score ──────────────────────────────────────────────────────────────────
function cardVal(v) {
  if (['J','Q','K'].includes(v)) return 10;
  if (v === 'A') return 11;
  return parseInt(v);
}

function score(hand) {
  let s = 0, aces = 0;
  for (const c of hand) { s += cardVal(c.v); if (c.v === 'A') aces++; }
  while (s > 21 && aces > 0) { s -= 10; aces--; }
  return s;
}

// ── Rendering ─────────────────────────────────────────────────────────────
function cardHTML(c, hidden = false) {
  if (hidden) return `<div class="card card-back"></div>`;
  const r = RED_S.has(c.s) ? 'red-card' : '';
  return `
    <div class="card ${r}">
      <div class="card-tl">${c.v}<span>${c.s}</span></div>
      <div class="card-center">${c.s}</div>
      <div class="card-br">${c.v}<span>${c.s}</span></div>
    </div>`;
}

function render(revealDealer = false) {
  document.getElementById('player-cards').innerHTML =
    playerHand.map(c => cardHTML(c)).join('');
  document.getElementById('dealer-cards').innerHTML =
    dealerHand.map((c, i) => cardHTML(c, !revealDealer && i === 1)).join('');

  const ps = score(playerHand);
  const pPill = document.getElementById('player-score');
  pPill.textContent = ps;
  pPill.className = 'score-pill' + (ps > 21 ? ' bust' : ps === 21 ? ' blackjack' : '');

  const ds = revealDealer ? score(dealerHand) : score([dealerHand[0]]);
  const dPill = document.getElementById('dealer-score');
  dPill.textContent = revealDealer
    ? (score(dealerHand) > 21 ? score(dealerHand) + ' 💥' : score(dealerHand))
    : ds + '+?';
  dPill.className = 'score-pill' + (revealDealer && score(dealerHand) > 21 ? ' bust' : '');
}

function setMsg(txt, type = '') {
  const el = document.getElementById('msg');
  el.textContent = txt;
  el.className = 'msg-box' + (type ? ' ' + type : '');
}

function fmt(n) { return n.toLocaleString('fr-FR') + ' €'; }

function updateInfo() {
  document.getElementById('balance-display').textContent = fmt(balance);
  document.getElementById('bet-display').textContent = fmt(bet);
}

function setChipsEnabled(on) {
  ['c5','c10','c25','c50','c100','btn-clear'].forEach(id => {
    document.getElementById(id).disabled = !on;
  });
}

function setGameButtons(on) {
  document.getElementById('btn-hit').disabled    = !on;
  document.getElementById('btn-stand').disabled  = !on;
  document.getElementById('btn-double').disabled = !on;
  document.getElementById('btn-deal').disabled   = on;
}

function addHistoryEntry(result, amount) {
  history.unshift({ result, amount });
  if (history.length > 8) history = history.slice(0, 8);
  const row = document.getElementById('history-row');
  row.innerHTML = history.map(h => {
    const label = h.result === 'w' ? '+' + fmt(h.amount)
                : h.result === 'l' ? '-' + fmt(h.amount)
                : '=' + fmt(h.amount);
    return `<span class="hist-badge ${h.result}">${label}</span>`;
  }).join('');
}

// ── Betting ────────────────────────────────────────────────────────────────
function addBet(v) {
  if (gameOn) return;
  if (bet + v > balance) { setMsg('Mise supérieure à votre solde !'); return; }
  bet += v;
  updateInfo();
  document.getElementById('btn-deal').disabled = bet <= 0;
  setMsg(`Mise : ${fmt(bet)}. Appuyez sur Distribuer.`);
}

function clearBet() {
  if (gameOn) return;
  bet = 0;
  updateInfo();
  document.getElementById('btn-deal').disabled = true;
  setMsg('Mise effacée.');
}

// ── Deal ───────────────────────────────────────────────────────────────────
function deal() {
  if (bet <= 0 || gameOn) return;
  if (deck.length < 20) buildDeck();

  playerHand = [pop(), pop()];
  dealerHand = [pop(), pop()];
  balance -= bet;
  gameOn = true;

  updateInfo();
  setChipsEnabled(false);
  setGameButtons(true);
  document.getElementById('btn-double').disabled = balance < bet;
  render(false);

  const ps = score(playerHand);
  if (ps === 21) {
    // Natural blackjack — check dealer too
    setTimeout(() => {
      render(true);
      const ds = score(dealerHand);
      if (ds === 21) {
        endRound('push');
      } else {
        endRound('blackjack');
      }
    }, 500);
    return;
  }
  setMsg('Votre tour : Tirer, Rester, ou Doubler.');
}

// ── Player actions ─────────────────────────────────────────────────────────
function hit() {
  if (!gameOn) return;
  playerHand.push(pop());
  document.getElementById('btn-double').disabled = true;
  render(false);
  const ps = score(playerHand);
  if (ps > 21)  { endRound('bust'); return; }
  if (ps === 21) { setTimeout(stand, 300); return; }
}

function stand() {
  if (!gameOn) return;
  setGameButtons(false);
  render(true);
  setTimeout(dealerTurn, 500);
}

function doubleDown() {
  if (!gameOn || balance < bet) return;
  balance -= bet;
  bet *= 2;
  updateInfo();
  playerHand.push(pop());
  render(false);
  if (score(playerHand) > 21) { endRound('bust'); return; }
  setGameButtons(false);
  render(true);
  setTimeout(dealerTurn, 500);
}

// ── Dealer AI ──────────────────────────────────────────────────────────────
function dealerTurn() {
  const ps = score(playerHand);

  function step() {
    const ds = score(dealerHand);
    // Dealer hits on soft 17 (Vegas rules)
    const soft17 = ds === 17 && dealerHand.some(c => c.v === 'A') && countAcesAs11(dealerHand);
    if (ds < 17 || soft17) {
      dealerHand.push(pop());
      render(true);
      setTimeout(step, 650);
    } else {
      setTimeout(() => endRound('compare'), 400);
    }
  }

  step();
}

function countAcesAs11(hand) {
  let s = 0;
  for (const c of hand) s += cardVal(c.v);
  return s <= 21;
}

// ── End of round ──────────────────────────────────────────────────────────
function endRound(reason) {
  gameOn = false;
  render(true);

  const ps = score(playerHand);
  const ds = score(dealerHand);
  let msg = '', type = '', gain = 0, histType = '';

  if (reason === 'blackjack') {
    gain = Math.floor(bet * 2.5);
    balance += gain;
    msg = `🃏 Blackjack ! Vous gagnez ${fmt(gain)} !`;
    type = 'win'; histType = 'w';
    document.getElementById('last-gain').textContent = '+' + fmt(gain - bet);
    document.getElementById('last-gain').className = 'val green';
    addHistoryEntry('w', gain - bet);
  } else if (reason === 'bust') {
    msg = `💥 Vous avez dépassé 21. Perdu ${fmt(bet)}.`;
    type = 'lose'; histType = 'l';
    document.getElementById('last-gain').textContent = '-' + fmt(bet);
    document.getElementById('last-gain').className = 'val red-v';
    addHistoryEntry('l', bet);
  } else if (reason === 'push') {
    gain = bet;
    balance += gain;
    msg = `🤝 Égalité ! Mise remboursée.`;
    type = 'push'; histType = 'p';
    document.getElementById('last-gain').textContent = '=' + fmt(bet);
    document.getElementById('last-gain').className = 'val';
    addHistoryEntry('p', bet);
  } else {
    if (ds > 21) {
      gain = bet * 2; balance += gain;
      msg = `🎉 Croupier bust (${ds}) ! Vous gagnez ${fmt(bet)} !`;
      type = 'win'; histType = 'w';
      document.getElementById('last-gain').textContent = '+' + fmt(bet);
      document.getElementById('last-gain').className = 'val green';
      addHistoryEntry('w', bet);
    } else if (ps > ds) {
      gain = bet * 2; balance += gain;
      msg = `✅ ${ps} > ${ds}. Vous gagnez ${fmt(bet)} !`;
      type = 'win'; histType = 'w';
      document.getElementById('last-gain').textContent = '+' + fmt(bet);
      document.getElementById('last-gain').className = 'val green';
      addHistoryEntry('w', bet);
    } else if (ps === ds) {
      gain = bet; balance += gain;
      msg = `🤝 Égalité à ${ps}.`;
      type = 'push'; histType = 'p';
      document.getElementById('last-gain').textContent = '=' + fmt(bet);
      document.getElementById('last-gain').className = 'val';
      addHistoryEntry('p', bet);
    } else {
      msg = `❌ ${ps} < ${ds}. Perdu ${fmt(bet)}.`;
      type = 'lose'; histType = 'l';
      document.getElementById('last-gain').textContent = '-' + fmt(bet);
      document.getElementById('last-gain').className = 'val red-v';
      addHistoryEntry('l', bet);
    }
  }

  setMsg(msg, type);
  bet = 0;
  updateInfo();
  setChipsEnabled(true);
  document.getElementById('btn-deal').disabled = true;

  if (balance <= 0) {
    setMsg('💸 Plus de fonds ! Rechargez la page pour recommencer.', 'lose');
    setChipsEnabled(false);
    document.getElementById('btn-deal').disabled = true;
  }
}

// ── Init ───────────────────────────────────────────────────────────────────
buildDeck();
updateInfo();
document.getElementById('btn-deal').disabled = true;