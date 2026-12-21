/**
 * game.js
 * Main game engine, states, bots, and UI bindings for Texas Hold'em.
 */

// Global Constants
const SMALL_BLIND = 10;
const BIG_BLIND = 20;
const BOT_NAMES = ["Bluffing Bob", "Tight Tina", "Sharky Sam", "Dapper Jack", "Slick Sarah"];

// SVG Avatars Generator
const AVATARS = [
    // Seat 0: Player
    `<svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#1e3c72" stroke="#d4af37" stroke-width="3"/>
        <circle cx="50" cy="38" r="16" fill="#ffd1a9"/>
        <path d="M28 78 Q50 56 72 78" fill="none" stroke="#f3e5ab" stroke-width="5"/>
        <path d="M35 30 C35 15 65 15 65 30" fill="#111" stroke-width="1"/>
        <circle cx="44" cy="38" r="2" fill="#333"/>
        <circle cx="56" cy="38" r="2" fill="#333"/>
        <path d="M46 47 Q50 51 54 47" fill="none" stroke="#e74c3c" stroke-width="2"/>
    </svg>`,
    // Bot 1: Bob (Red Cap, beard)
    `<svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#4a2222" stroke="#fff" stroke-width="2"/>
        <circle cx="50" cy="40" r="18" fill="#e0a96d"/>
        <path d="M25 82 C35 70 65 70 75 82" fill="#c0392b"/>
        <path d="M35 44 Q50 36 65 44" stroke="#2c3e50" stroke-width="5" fill="none"/>
        <path d="M40 50 Q50 62 60 50" fill="#5c4033"/>
        <circle cx="44" cy="40" r="2" fill="#111"/>
        <circle cx="56" cy="40" r="2" fill="#111"/>
        <path d="M30 32 L70 26 L65 18 L35 22 Z" fill="#e74c3c"/> <!-- cap -->
    </svg>`,
    // Bot 2: Tina (Green Hair, glasses)
    `<svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#16a085" stroke="#fff" stroke-width="2"/>
        <circle cx="50" cy="42" r="17" fill="#ffdbac"/>
        <path d="M28 80 Q50 62 72 80" fill="none" stroke="#1abc9c" stroke-width="5"/>
        <path d="M32 36 Q50 20 68 36" fill="#2ecc71"/>
        <rect x="36" y="38" width="11" height="8" rx="2" fill="none" stroke="#2c3e50" stroke-width="2"/>
        <rect x="53" y="38" width="11" height="8" rx="2" fill="none" stroke="#2c3e50" stroke-width="2"/>
        <line x1="47" y1="42" x2="53" y2="42" stroke="#2c3e50" stroke-width="2"/>
        <path d="M47 52 Q50 55 53 52" fill="none" stroke="#e74c3c" stroke-width="2"/>
    </svg>`,
    // Bot 3: Sam (Fedora, Mustache)
    `<svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#2c3e50" stroke="#d4af37" stroke-width="2"/>
        <circle cx="50" cy="42" r="17" fill="#f1c27d"/>
        <path d="M26 80 C36 68 64 68 74 80" fill="none" stroke="#7f8c8d" stroke-width="5"/>
        <path d="M38 48 Q50 52 62 48" fill="none" stroke="#111" stroke-width="4"/> <!-- mustache -->
        <circle cx="43" cy="38" r="2" fill="#111"/>
        <circle cx="57" cy="38" r="2" fill="#111"/>
        <path d="M30 30 L70 30 L65 20 L35 20 Z" fill="#34495e"/> <!-- Hat -->
        <rect x="25" y="28" width="50" height="3" fill="#d4af37"/> <!-- brim -->
    </svg>`,
    // Bot 4: Jack (Headphones, blonde)
    `<svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#7f8c8d" stroke="#fff" stroke-width="2"/>
        <circle cx="50" cy="42" r="17" fill="#ffd1a9"/>
        <path d="M28 80 Q50 64 72 80" fill="none" stroke="#34495e" stroke-width="5"/>
        <path d="M33 34 Q50 15 67 34" fill="#f1c40f"/> <!-- blonde hair -->
        <circle cx="43" cy="40" r="2" fill="#111"/>
        <circle cx="57" cy="40" r="2" fill="#111"/>
        <!-- headphones -->
        <rect x="26" y="34" width="8" height="16" rx="4" fill="#e74c3c"/>
        <rect x="66" y="34" width="8" height="16" rx="4" fill="#e74c3c"/>
        <path d="M30 34 Q50 20 70 34" fill="none" stroke="#111" stroke-width="4"/>
        <path d="M47 50 Q50 53 53 50" fill="none" stroke="#111" stroke-width="2"/>
    </svg>`,
    // Bot 5: Sarah (Purple hair, stylish)
    `<svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#8e44ad" stroke="#d4af37" stroke-width="2"/>
        <circle cx="50" cy="43" r="16" fill="#ffdbac"/>
        <path d="M28 80 Q50 60 72 80" fill="none" stroke="#34495e" stroke-width="4"/>
        <path d="M30 38 Q50 12 70 38" fill="#9b59b6"/> <!-- purple hair -->
        <circle cx="44" cy="40" r="2" fill="#333"/>
        <circle cx="56" cy="40" r="2" fill="#333"/>
        <path d="M45 50 Q50 54 55 50" fill="none" stroke="#c0392b" stroke-width="2"/>
        <circle cx="50" cy="80" r="4" fill="#d4af37"/> <!-- necklace -->
    </svg>`
];

// Cards representation helper
const SUIT_ICONS = { 's': '♠', 'h': '♥', 'd': '♦', 'c': '♣' };
const SUIT_CLASSES = { 's': 'suit-black', 'h': 'suit-red', 'd': 'suit-red', 'c': 'suit-black' };
const RANK_CHARS = {
    2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A'
};

class Card {
    constructor(rank, suit) {
        this.rank = rank;
        this.suit = suit;
    }
    toString() {
        return RANK_CHARS[this.rank] + this.suit;
    }
}

class Deck {
    constructor() {
        this.cards = [];
        this.reset();
    }
    reset() {
        this.cards = [];
        const suits = ['s', 'h', 'd', 'c'];
        for (let rank = 2; rank <= 14; rank++) {
            for (const suit of suits) {
                this.cards.push(new Card(rank, suit));
            }
        }
    }
    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    deal() {
        return this.cards.pop();
    }
}

class Player {
    constructor(id, name, chips, isBot = true) {
        this.id = id;
        this.name = name;
        this.chips = chips;
        this.isBot = isBot;
        this.cards = [];
        this.roundBet = 0;
        this.totalInvested = 0;
        this.isFolded = false;
        this.isAllIn = false;
        this.isBankrupt = false;
        this.lastAction = ""; // Check, Call, Fold, Raise, SB, BB
    }

    resetForHand() {
        this.cards = [];
        this.roundBet = 0;
        this.totalInvested = 0;
        this.isFolded = false;
        this.isAllIn = false;
        this.lastAction = "";
        if (this.chips <= 0) {
            this.isBankrupt = true;
        }
    }
}

class GameEngine {
    constructor() {
        this.deck = new Deck();
        this.players = [];
        this.communityCards = [];
        this.pot = 0;
        
        // Game configuration (from setup menu)
        this.botCount = 5;
        this.difficulty = 'medium';
        this.startingChips = 2000;

        // Betting round state variables
        this.dealerButtonIdx = 0;
        this.currentBet = 0;
        this.lastRaiseSize = BIG_BLIND;
        this.actionIndex = 0;
        this.lastPlayerToActIdx = 0;
        this.handCount = 0;
        
        // State phases
        this.phase = "SETUP"; // SETUP, PRE_FLOP, FLOP, TURN, RIVER, SHOWDOWN, CLEANUP
        this.roundStarterIdx = 0; // who acts first post-flop
        this.actorCount = 0; // count of players who have acted in the current sub-round
    }

    init() {
        // UI Bindings
        this.bindEvents();
        this.setupMenuAvatars();
    }

    setupMenuAvatars() {
        const list = document.getElementById("player-avatar-list");
        list.innerHTML = "";
        AVATARS.forEach((svg, idx) => {
            const opt = document.createElement("div");
            opt.className = "avatar-option" + (idx === 0 ? " selected" : "");
            opt.dataset.index = idx;
            opt.innerHTML = svg;
            opt.onclick = () => {
                document.querySelectorAll(".avatar-option").forEach(el => el.classList.remove("selected"));
                opt.classList.add("selected");
            };
            list.appendChild(opt);
        });

        // Set starting chips slider update
        const slider = document.getElementById("starting-chips");
        const valSpan = document.getElementById("starting-chips-val");
        slider.oninput = () => {
            valSpan.innerText = `$${Number(slider.value).toLocaleString()}`;
        };
    }

    bindEvents() {
        document.getElementById("start-game-btn").onclick = () => this.startGame();
        document.getElementById("menu-btn").onclick = () => this.exitToMenu();
        document.getElementById("sound-btn").onclick = () => this.toggleSound();
        
        // Console Player Actions
        document.getElementById("fold-btn").onclick = () => this.handlePlayerAction("fold");
        document.getElementById("check-call-btn").onclick = () => this.handlePlayerAction("call");
        document.getElementById("raise-btn").onclick = () => this.handlePlayerAction("raise");

        // Sizing Slider & Presets
        const raiseSlider = document.getElementById("raise-slider");
        const raiseNum = document.getElementById("raise-number");

        raiseSlider.oninput = () => {
            raiseNum.value = raiseSlider.value;
            this.updateRaiseBtnText(Number(raiseSlider.value));
        };
        raiseNum.oninput = () => {
            let val = Number(raiseNum.value);
            const max = Number(raiseSlider.max);
            const min = Number(raiseSlider.min);
            if (val > max) val = max;
            if (val < min) val = min;
            raiseSlider.value = val;
            this.updateRaiseBtnText(val);
        };

        document.getElementById("preset-min").onclick = () => this.setRaisePreset("min");
        document.getElementById("preset-2x").onclick = () => this.setRaisePreset("2x");
        document.getElementById("preset-3x").onclick = () => this.setRaisePreset("3x");
        document.getElementById("preset-pot").onclick = () => this.setRaisePreset("pot");
        document.getElementById("preset-allin").onclick = () => this.setRaisePreset("allin");

        // Keyboard Shortcuts
        window.addEventListener("keydown", (e) => {
            if (this.phase === "SETUP" || this.players.length === 0) return;
            const activePlayer = this.players[this.actionIndex];
            if (activePlayer && !activePlayer.isBot) {
                if (e.key.toLowerCase() === 'f') {
                    document.getElementById("fold-btn").click();
                } else if (e.key.toLowerCase() === 'c') {
                    document.getElementById("check-call-btn").click();
                } else if (e.key.toLowerCase() === 'r') {
                    document.getElementById("raise-btn").click();
                }
            }
        });
    }

    startGame() {
        this.botCount = parseInt(document.getElementById("bot-count").value);
        this.difficulty = document.getElementById("difficulty").value;
        this.startingChips = parseInt(document.getElementById("starting-chips").value);

        // Reset players array
        this.players = [];
        // Human player (ID 0)
        const selectedAvatarIdx = document.querySelector(".avatar-option.selected").dataset.index;
        this.playerAvatarSvg = AVATARS[selectedAvatarIdx];
        
        this.players.push(new Player(0, "You", this.startingChips, false));

        // Shuffle bot list to get random names
        const names = [...BOT_NAMES];
        for (let i = names.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [names[i], names[j]] = [names[j], names[i]];
        }

        // Add Bots
        for (let i = 1; i <= this.botCount; i++) {
            const botAvatarSvg = AVATARS[i % AVATARS.length];
            this.players.push(new Player(i, names[i - 1], this.startingChips, true));
            this.players[i].avatarSvg = botAvatarSvg;
        }

        this.dealerButtonIdx = 0; // human gets dealer button first
        this.handCount = 0;

        document.getElementById("main-menu").classList.add("hidden");
        document.getElementById("game-container").classList.remove("hidden");
        
        this.logMessage(`Game started with ${this.botCount} opponents at ${this.difficulty.toUpperCase()} difficulty.`, "system");
        
        // Start first hand
        this.startNewHand();
    }

    exitToMenu() {
        document.getElementById("game-container").classList.add("hidden");
        document.getElementById("main-menu").classList.remove("hidden");
        this.players = [];
    }

    toggleSound() {
        const btn = document.getElementById("sound-btn");
        const enabled = PokerAudio.enabled;
        PokerAudio.toggle(!enabled);
        if (PokerAudio.enabled) {
            btn.innerText = "🔊 Sound On";
            btn.classList.remove("secondary-btn");
            btn.classList.add("primary-btn");
        } else {
            btn.innerText = "🔇 Sound Off";
            btn.classList.remove("primary-btn");
            btn.classList.add("secondary-btn");
        }
    }

    logMessage(text, className = "") {
        const logList = document.getElementById("log-list");
        const p = document.createElement("p");
        p.className = `log-msg ${className}`;
        p.innerText = text;
        logList.appendChild(p);
        logList.scrollTop = logList.scrollHeight;
    }

    showSpeechBubble(text) {
        const bubble = document.getElementById("dealer-speech");
        bubble.innerText = text;
        bubble.classList.remove("hidden");
        // Clear speech after 3 seconds
        if (this.speechTimeout) clearTimeout(this.speechTimeout);
        this.speechTimeout = setTimeout(() => {
            bubble.classList.add("hidden");
        }, 3000);
    }

    // Main layout renderer
    renderTable() {
        const wrapper = document.getElementById("seats-wrapper");
        wrapper.innerHTML = "";

        const numPlayers = this.players.length;

        // Position coordinates dynamically using trigonometry to fit screen sizes
        // We layout seats in a perfect ellipse matching the green felt table
        const rx = 44; // horizontal radius in percent
        const ry = 36; // vertical radius in percent

        this.players.forEach((p, idx) => {
            // Radial layout: Player (idx 0) sits at the bottom center (90 deg).
            // Bots distribute clockwise (90 + i * (360/N))
            const angleDeg = 90 + idx * (360 / numPlayers);
            const angleRad = (angleDeg * Math.PI) / 180;
            const x = 50 + rx * Math.cos(angleRad);
            const y = 50 + ry * Math.sin(angleRad);

            const seat = document.createElement("div");
            seat.className = `seat seat-${idx}`;
            if (p.isFolded) seat.classList.add("folded");
            if (p.isBankrupt) seat.classList.add("bankrupt");
            if (this.actionIndex === idx && this.phase !== "SHOWDOWN" && this.phase !== "CLEANUP" && !p.isFolded && !p.isBankrupt && !p.isAllIn) {
                seat.classList.add("active-turn");
            }

            seat.style.left = `${x}%`;
            seat.style.top = `${y}%`;
            seat.style.transform = `translate(-50%, -50%)`;

            // Avatar SVG selection
            const svgMarkup = idx === 0 ? this.playerAvatarSvg : p.avatarSvg;

            // Dealer button visual
            const dealerBtn = (this.dealerButtonIdx === idx) ? `<div class="dealer-button-marker">D</div>` : '';

            // Seat active bet display
            let betDisplay = "";
            if (p.roundBet > 0) {
                const betX = 50 + (rx - 10) * Math.cos(angleRad);
                const betY = 50 + (ry - 10) * Math.sin(angleRad);
                
                // Create a standalone bet tag floating inwards
                const betTag = document.createElement("div");
                betTag.className = "seat-bet";
                betTag.style.left = `${betX}%`;
                betTag.style.top = `${betY}%`;
                betTag.style.transform = `translate(-50%, -50%)`;
                betTag.innerHTML = `🪙 $${p.roundBet.toLocaleString()}`;
                wrapper.appendChild(betTag);
            }

            // Cards visualization
            let cardsHTML = "";
            p.cards.forEach((card, cardIdx) => {
                const isRevealed = !p.isBot || this.phase === "SHOWDOWN" || p.isFolded;
                const suitIcon = SUIT_ICONS[card.suit];
                const suitClass = SUIT_CLASSES[card.suit];
                const rankChar = RANK_CHARS[card.rank];

                cardsHTML += `
                    <div class="poker-card ${isRevealed ? 'face-up' : 'face-down'}" id="card-p${idx}-${cardIdx}">
                        <div class="card-face front">
                            <div class="card-suit-top ${suitClass}">${rankChar}<span>${suitIcon}</span></div>
                            <div class="card-suit-center ${suitClass}">${suitIcon}</div>
                            <div class="card-suit-bottom ${suitClass}">${rankChar}<span>${suitIcon}</span></div>
                        </div>
                        <div class="card-face back"></div>
                    </div>
                `;
            });

            // Action status bubble class
            let bubbleClass = "seat-status-bubble";
            if (p.lastAction) {
                bubbleClass += " show";
                if (p.lastAction === "Fold") bubbleClass += " fold";
                if (p.lastAction.startsWith("Raise") || p.lastAction.startsWith("Bet")) bubbleClass += " raise";
            }

            seat.innerHTML = `
                ${dealerBtn}
                <div class="seat-avatar-container">
                    ${svgMarkup}
                </div>
                <div class="${bubbleClass}">${p.lastAction}</div>
                <div class="seat-info">
                    <div class="seat-name">${p.name}</div>
                    <div class="seat-chips">${p.isBankrupt ? 'OUT' : `$${p.chips.toLocaleString()}`}</div>
                </div>
                <div class="seat-cards">
                    ${cardsHTML}
                </div>
            `;

            wrapper.appendChild(seat);
        });

        // Update central community cards
        for (let i = 0; i < 5; i++) {
            const slot = document.getElementById(`cc-${i}`);
            slot.innerHTML = "";
            if (this.communityCards[i]) {
                const card = this.communityCards[i];
                const suitIcon = SUIT_ICONS[card.suit];
                const suitClass = SUIT_CLASSES[card.suit];
                const rankChar = RANK_CHARS[card.rank];

                slot.innerHTML = `
                    <div class="poker-card face-up">
                        <div class="card-face front">
                            <div class="card-suit-top ${suitClass}">${rankChar}<span>${suitIcon}</span></div>
                            <div class="card-suit-center ${suitClass}">${suitIcon}</div>
                            <div class="card-suit-bottom ${suitClass}">${rankChar}<span>${suitIcon}</span></div>
                        </div>
                        <div class="card-face back"></div>
                    </div>
                `;
            }
        }

        // Update Pots
        const totalPotVal = document.getElementById("total-pot-val");
        const potAmountVal = document.getElementById("pot-amount-val");
        totalPotVal.innerText = `$${this.pot.toLocaleString()}`;
        potAmountVal.innerText = `$${this.pot.toLocaleString()}`;

        // Populate pot chip stacks visuals
        const potChipsContainer = document.getElementById("pot-chips");
        potChipsContainer.innerHTML = "";
        
        let numVisualChips = Math.min(10, Math.floor(this.pot / 50));
        if (this.pot > 0 && numVisualChips === 0) numVisualChips = 1;
        
        const colors = ["#e74c3c", "#3498db", "#2ecc71", "#9b59b6", "#f1c40f"];
        for (let i = 0; i < numVisualChips; i++) {
            const chip = document.createElement("div");
            chip.className = "visual-chip";
            chip.style.backgroundColor = colors[i % colors.length];
            chip.style.transform = `translateY(${-i * 3}px)`;
            potChipsContainer.appendChild(chip);
        }
    }

    startNewHand() {
        this.handCount++;
        this.phase = "PRE_FLOP";
        this.deck.reset();
        this.deck.shuffle();
        this.communityCards = [];
        this.pot = 0;
        this.currentBet = 0;
        this.lastRaiseSize = BIG_BLIND;
        this.actorCount = 0;

        // Reset player parameters
        this.players.forEach(p => p.resetForHand());
        
        // Remove bankrupt players or check if game over
        const activeCount = this.players.filter(p => !p.isBankrupt).length;
        if (this.players[0].isBankrupt) {
            this.showSpeechBubble("Game Over! You lost all your chips.");
            this.logMessage("Game Over. You are bankrupt!", "raise");
            this.promptRestart("Game Over", "Rebuy for $2,000");
            return;
        } else if (activeCount === 1) {
            this.showSpeechBubble("Congratulations! You won the tournament!");
            this.logMessage("Victory! You are the last remaining player.", "win");
            this.promptRestart("Champion!", "Play Again");
            return;
        }

        this.logMessage(`--- Hand #${this.handCount} ---`, "system");
        
        // Rotate dealer button
        do {
            this.dealerButtonIdx = (this.dealerButtonIdx + 1) % this.players.length;
        } while (this.players[this.dealerButtonIdx].isBankrupt);

        // Blinds Posting
        let sbIdx = (this.dealerButtonIdx + 1) % this.players.length;
        while (this.players[sbIdx].isBankrupt) sbIdx = (sbIdx + 1) % this.players.length;

        let bbIdx = (sbIdx + 1) % this.players.length;
        while (this.players[bbIdx].isBankrupt) bbIdx = (bbIdx + 1) % this.players.length;

        // SB Post
        const sbPlayer = this.players[sbIdx];
        const sbPosted = Math.min(sbPlayer.chips, SMALL_BLIND);
        sbPlayer.chips -= sbPosted;
        sbPlayer.roundBet = sbPosted;
        sbPlayer.totalInvested = sbPosted;
        sbPlayer.lastAction = "SB";
        if (sbPlayer.chips === 0) sbPlayer.isAllIn = true;
        this.logMessage(`${sbPlayer.name} posts Small Blind $${sbPosted}`);

        // BB Post
        const bbPlayer = this.players[bbIdx];
        const bbPosted = Math.min(bbPlayer.chips, BIG_BLIND);
        bbPlayer.chips -= bbPosted;
        bbPlayer.roundBet = bbPosted;
        bbPlayer.totalInvested = bbPosted;
        bbPlayer.lastAction = "BB";
        if (bbPlayer.chips === 0) bbPlayer.isAllIn = true;
        this.logMessage(`${bbPlayer.name} posts Big Blind $${bbPosted}`);

        this.currentBet = BIG_BLIND;
        this.lastRaiseSize = BIG_BLIND;

        // Deal Cards with animations
        this.renderTable();
        this.dealHoleCards();
    }

    promptRestart(title, btnText) {
        // Render a restart modal
        const felt = document.querySelector(".table-felt");
        const banner = document.createElement("div");
        banner.className = "game-announcement";
        banner.id = "restart-banner";
        banner.innerHTML = `
            <h2>${title}</h2>
            <button id="rebuy-btn" class="btn primary-btn gold-glow" style="margin-top: 15px;">${btnText}</button>
        `;
        felt.appendChild(banner);

        document.getElementById("rebuy-btn").onclick = () => {
            banner.remove();
            if (this.players[0].isBankrupt) {
                this.players[0].chips = 2000;
                this.players[0].isBankrupt = false;
            }
            // Reset other bots
            this.players.forEach((p, idx) => {
                if (idx > 0) {
                    p.chips = 2000;
                    p.isBankrupt = false;
                }
            });
            this.startNewHand();
        };
    }

    dealHoleCards() {
        let dealQueue = [];
        // Deal 2 cards sequentially to each active player
        for (let round = 0; round < 2; round++) {
            this.players.forEach((p, idx) => {
                if (!p.isBankrupt) {
                    dealQueue.push({ playerIdx: idx, round });
                }
            });
        }

        const dealerEl = document.getElementById("dealer-female");

        const processQueue = () => {
            if (dealQueue.length === 0) {
                // Done dealing hole cards
                this.actionIndex = (this.dealerButtonIdx + 3) % this.players.length; // UTG
                while (this.players[this.actionIndex].isBankrupt || this.players[this.actionIndex].isFolded) {
                    this.actionIndex = (this.actionIndex + 1) % this.players.length;
                }
                
                this.lastPlayerToActIdx = (this.dealerButtonIdx + 2) % this.players.length; // Big Blind acts last preflop
                while (this.players[this.lastPlayerToActIdx].isBankrupt) {
                    this.lastPlayerToActIdx = (this.lastPlayerToActIdx - 1 + this.players.length) % this.players.length;
                }

                this.renderTable();
                this.showSpeechBubble("Cards dealt. Pre-flop action begins!");
                this.nextTurn();
                return;
            }

            const item = dealQueue.shift();
            const player = this.players[item.playerIdx];
            const card = this.deck.deal();
            player.cards.push(card);

            // Synthesize deal sound
            PokerAudio.playCardDeal();

            // Animate card deal fly
            this.renderTable();
            
            // Trigger arm animations
            if (item.playerIdx < this.players.length / 2) {
                dealerEl.classList.add("dealer-dealing-left");
                setTimeout(() => dealerEl.classList.remove("dealer-dealing-left"), 200);
            } else {
                dealerEl.classList.add("dealer-dealing-right");
                setTimeout(() => dealerEl.classList.remove("dealer-dealing-right"), 200);
            }

            // Apply card dealing vector
            const cardId = `card-p${item.playerIdx}-${item.round}`;
            const cardDom = document.getElementById(cardId);
            if (cardDom) {
                const dRect = dealerEl.getBoundingClientRect();
                const cRect = cardDom.getBoundingClientRect();
                const dx = dRect.left - cRect.left + 15;
                const dy = dRect.top - cRect.top + 15;

                cardDom.style.setProperty("--deal-start-x", `${dx}px`);
                cardDom.style.setProperty("--deal-start-y", `${dy}px`);
                cardDom.classList.add("dealing-fly");
            }

            setTimeout(processQueue, 180);
        };

        processQueue();
    }

    nextTurn() {
        // Collect bets into pot if turn complete
        if (this.isBettingRoundComplete()) {
            this.advanceGamePhase();
            return;
        }

        const activePlayer = this.players[this.actionIndex];
        
        // Skip players who are folded, bankrupt, or all-in
        if (activePlayer.isFolded || activePlayer.isBankrupt || activePlayer.isAllIn) {
            this.actionIndex = (this.actionIndex + 1) % this.players.length;
            this.nextTurn();
            return;
        }

        this.renderTable();

        if (activePlayer.isBot) {
            // Disable player action bar during bot turns
            this.disableControls();
            
            // Set Thinking bubble status
            activePlayer.lastAction = "Thinking...";
            this.renderTable();

            // Bot decision delay (1 to 2 seconds)
            setTimeout(() => {
                if (this.phase === "SHOWDOWN" || this.phase === "CLEANUP") return;
                this.executeBotDecision(activePlayer);
            }, 800 + Math.random() * 800);
        } else {
            // Enable console inputs
            this.enableControls();
        }
    }

    isBettingRoundComplete() {
        const activeCount = this.players.filter(p => !p.isFolded && !p.isBankrupt).length;
        if (activeCount <= 1) return true; // only 1 active player, round is over

        // Check if everyone active has matched currentBet
        const nonAllInActive = this.players.filter(p => !p.isFolded && !p.isBankrupt && !p.isAllIn);
        
        // If everyone active (except all-ins) has matched currentBet and everyone had a chance to act
        const allMatched = nonAllInActive.every(p => p.roundBet === this.currentBet);
        
        // In Pre-Flop, Big Blind acts last, so we must make sure BB had their option if it's checked to them
        if (this.actorCount >= this.players.filter(p => !p.isBankrupt && !p.isFolded).length && allMatched) {
            return true;
        }
        return false;
    }

    advanceGamePhase() {
        // Sweep all player round bets into the main pot
        this.players.forEach(p => {
            this.pot += p.roundBet;
            p.roundBet = 0;
            p.lastAction = ""; // Clear bubble tags
        });
        
        this.currentBet = 0;
        this.lastRaiseSize = BIG_BLIND;
        this.actorCount = 0;

        // Check if only 1 player remains (winner by folding)
        const activePlayers = this.players.filter(p => !p.isFolded && !p.isBankrupt);
        if (activePlayers.length === 1) {
            this.awardPotByFolding(activePlayers[0]);
            return;
        }

        // Check if all players (or all except 1) are all-in. If so, deal remaining community cards and go straight to showdown
        const nonAllInActive = activePlayers.filter(p => !p.isAllIn);
        if (nonAllInActive.length <= 1) {
            this.dealRemainingCardsAndShowdown();
            return;
        }

        if (this.phase === "PRE_FLOP") {
            this.phase = "FLOP";
            this.dealCommunityCards(3);
        } else if (this.phase === "FLOP") {
            this.phase = "TURN";
            this.dealCommunityCards(1);
        } else if (this.phase === "FLOP_DEALING") {
            this.phase = "TURN";
            this.dealCommunityCards(1);
        } else if (this.phase === "TURN") {
            this.phase = "RIVER";
            this.dealCommunityCards(1);
        } else if (this.phase === "RIVER") {
            this.phase = "SHOWDOWN";
            this.handleShowdown();
        }
    }

    dealCommunityCards(count) {
        this.logMessage(`Dealing ${this.phase}...`, "system");
        this.showSpeechBubble(`Dealing the ${this.phase}!`);
        
        // Visual banner popup
        const banner = document.getElementById("announcement-banner");
        document.getElementById("announcement-title").innerText = this.phase;
        document.getElementById("announcement-subtitle").innerText = count === 3 ? "The Flop - 3 cards" : "Dealing the turn/river";
        banner.classList.remove("hidden");
        setTimeout(() => banner.classList.add("hidden"), 1800);

        let cardsToDeal = [];
        for (let i = 0; i < count; i++) {
            cardsToDeal.push(this.deck.deal());
        }

        let index = this.communityCards.length;
        const dealNextCard = () => {
            if (cardsToDeal.length === 0) {
                // Done dealing cards. Determine first actor
                // Small Blind or next active clockwise
                this.actionIndex = (this.dealerButtonIdx + 1) % this.players.length;
                while (this.players[this.actionIndex].isBankrupt || this.players[this.actionIndex].isFolded || this.players[this.actionIndex].isAllIn) {
                    this.actionIndex = (this.actionIndex + 1) % this.players.length;
                }
                this.renderTable();
                this.nextTurn();
                return;
            }

            this.communityCards.push(cardsToDeal.shift());
            PokerAudio.playCardDeal();
            this.renderTable();
            setTimeout(dealNextCard, 220);
        };

        setTimeout(dealNextCard, 500);
    }

    dealRemainingCardsAndShowdown() {
        this.logMessage("All-in showdown triggered. Dealing remaining community cards...", "system");
        this.showSpeechBubble("Let's see the remaining cards!");
        
        const dealCycle = () => {
            if (this.communityCards.length < 5) {
                this.communityCards.push(this.deck.deal());
                PokerAudio.playCardDeal();
                this.renderTable();
                setTimeout(dealCycle, 400);
            } else {
                this.phase = "SHOWDOWN";
                this.handleShowdown();
            }
        };
        setTimeout(dealCycle, 500);
    }

    // Controls display management
    enableControls() {
        const active = this.players[this.actionIndex];
        const amountToCall = this.currentBet - active.roundBet;

        // Hand evaluation text
        const evalBox = document.getElementById("player-hand-eval-text");
        const cardsCombined = [...active.cards, ...this.communityCards];
        if (cardsCombined.length >= 5) {
            const ev = PokerEvaluator.evaluate7CardHand(cardsCombined);
            evalBox.innerText = `Your Hand: ${ev.description}`;
            evalBox.classList.remove("hidden");
        } else {
            evalBox.classList.add("hidden");
        }

        // Call button
        const callBtn = document.getElementById("check-call-btn");
        const callText = document.getElementById("call-btn-text");
        callBtn.disabled = false;
        if (amountToCall === 0) {
            callText.innerText = "Check";
        } else {
            const callAmt = Math.min(active.chips, amountToCall);
            callText.innerText = `Call $${callAmt.toLocaleString()}`;
        }

        // Fold button
        document.getElementById("fold-btn").disabled = false;

        // Raise button & panel
        const raiseBtn = document.getElementById("raise-btn");
        const raiseText = document.getElementById("raise-btn-text");
        const raisePanel = document.getElementById("raise-panel");

        const minRaise = this.currentBet + this.lastRaiseSize;
        const playerMaxBet = active.chips + active.roundBet;

        if (active.chips <= amountToCall || minRaise > playerMaxBet) {
            // Player can only check/call (all-in) or fold. Cannot raise
            raiseBtn.disabled = true;
            raiseText.innerText = "Raise";
            raisePanel.classList.add("hidden");
        } else {
            raiseBtn.disabled = false;
            raisePanel.classList.remove("hidden");

            // Setup raise slider
            const slider = document.getElementById("raise-slider");
            const number = document.getElementById("raise-number");

            slider.min = minRaise;
            slider.max = playerMaxBet;
            slider.value = minRaise;

            number.min = minRaise;
            number.max = playerMaxBet;
            number.value = minRaise;

            this.updateRaiseBtnText(minRaise);
        }
    }

    disableControls() {
        document.getElementById("fold-btn").disabled = true;
        document.getElementById("check-call-btn").disabled = true;
        document.getElementById("raise-btn").disabled = true;
        document.getElementById("raise-panel").classList.add("hidden");
        document.getElementById("player-hand-eval-text").classList.add("hidden");
    }

    updateRaiseBtnText(betVal) {
        const text = document.getElementById("raise-btn-text");
        const active = this.players[this.actionIndex];
        const addedAmount = betVal - active.roundBet;

        if (betVal >= active.chips + active.roundBet) {
            text.innerText = "All-In!";
        } else if (this.currentBet === 0) {
            text.innerText = `Bet $${addedAmount.toLocaleString()}`;
        } else {
            text.innerText = `Raise to $${betVal.toLocaleString()}`;
        }
    }

    setRaisePreset(type) {
        const active = this.players[this.actionIndex];
        const amountToCall = this.currentBet - active.roundBet;
        const minRaise = this.currentBet + this.lastRaiseSize;
        const maxAllIn = active.chips + active.roundBet;

        const slider = document.getElementById("raise-slider");
        const num = document.getElementById("raise-number");

        let targetBet = minRaise;

        if (type === "min") {
            targetBet = minRaise;
        } else if (type === "2x") {
            targetBet = Math.max(minRaise, this.currentBet * 2);
        } else if (type === "3x") {
            targetBet = Math.max(minRaise, this.currentBet * 3);
        } else if (type === "pot") {
            // Pot raise rule: Raise by size of pot + current bets
            // totalPotSize = pot + currentBetsSum
            let currentBetsSum = 0;
            this.players.forEach(p => currentBetsSum += p.roundBet);
            const sizeOfPot = this.pot + currentBetsSum;
            targetBet = Math.max(minRaise, this.currentBet + sizeOfPot);
        } else if (type === "allin") {
            targetBet = maxAllIn;
        }

        // Clamp
        if (targetBet > maxAllIn) targetBet = maxAllIn;
        if (targetBet < minRaise) targetBet = minRaise;

        slider.value = targetBet;
        num.value = targetBet;
        this.updateRaiseBtnText(targetBet);
    }

    handlePlayerAction(type) {
        const active = this.players[this.actionIndex];
        const amountToCall = this.currentBet - active.roundBet;

        if (type === "fold") {
            active.isFolded = true;
            active.lastAction = "Fold";
            PokerAudio.playFold();
            this.logMessage(`You fold`, "fold");
        } 
        else if (type === "call") {
            const callAmt = Math.min(active.chips, amountToCall);
            active.chips -= callAmt;
            active.roundBet += callAmt;
            active.totalInvested += callAmt;
            
            if (active.chips === 0) active.isAllIn = true;

            if (callAmt === 0) {
                active.lastAction = "Check";
                PokerAudio.playCheckKnock();
                this.logMessage(`You check`, "check");
            } else {
                active.lastAction = "Call";
                PokerAudio.playChipClink();
                this.logMessage(`You call $${callAmt.toLocaleString()}`, "call");
            }
        } 
        else if (type === "raise") {
            const betVal = parseInt(document.getElementById("raise-slider").value);
            const addedAmount = betVal - active.roundBet;

            this.lastRaiseSize = betVal - this.currentBet;
            this.currentBet = betVal;

            active.chips -= addedAmount;
            active.roundBet = betVal;
            active.totalInvested += addedAmount;

            if (active.chips === 0) active.isAllIn = true;

            const isAllIn = active.isAllIn;
            if (isAllIn) {
                active.lastAction = "All-In!";
                PokerAudio.playChipClink();
                this.logMessage(`You go All-in $${betVal.toLocaleString()}`, "raise");
            } else {
                active.lastAction = `Raise $${betVal.toLocaleString()}`;
                PokerAudio.playChipClink();
                this.logMessage(`You raise to $${betVal.toLocaleString()}`, "raise");
            }
        }

        this.actorCount++;
        // Advance to next seat
        this.actionIndex = (this.actionIndex + 1) % this.players.length;
        this.nextTurn();
    }

    // ==========================================================================
    // BOT DECISION LOGIC (Easy, Medium, Hard AI Engines)
    // ==========================================================================
    executeBotDecision(bot) {
        const amountToCall = this.currentBet - bot.roundBet;
        const minRaise = this.currentBet + this.lastRaiseSize;
        const maxAllIn = bot.chips + bot.roundBet;
        const activeCount = this.players.filter(p => !p.isFolded && !p.isBankrupt).length;
        
        let choice = "check/call"; // check/call, fold, raise
        let raiseAmt = minRaise;

        // Combine hand
        const cardsCombined = [...bot.cards, ...this.communityCards];
        
        // Evaluate card strength
        let category = 0;
        let handVal = null;
        if (cardsCombined.length >= 5) {
            handVal = PokerEvaluator.evaluate7CardHand(cardsCombined);
            category = handVal.category;
        }

        // 1. PRE-FLOP LOGIC
        if (this.phase === "PRE_FLOP") {
            const r1 = bot.cards[0].rank;
            const r2 = bot.cards[1].rank;
            const isPair = r1 === r2;
            const highRank = Math.max(r1, r2);
            const isSuited = bot.cards[0].suit === bot.cards[1].suit;
            const gap = Math.abs(r1 - r2);
            const isConnector = gap === 1 || gap === 2;

            if (this.difficulty === "easy") {
                // Easy bots fold large bets easily, otherwise call
                if (amountToCall > BIG_BLIND * 2) {
                    choice = isPair && r1 >= 9 ? "check/call" : "fold";
                } else {
                    choice = "check/call";
                }
                // 3% chance of min-raise if they have A or pair
                if (Math.random() < 0.05 && (highRank === 14 || isPair)) {
                    choice = "raise";
                    raiseAmt = minRaise;
                }
            } 
            else if (this.difficulty === "medium") {
                // Medium Bot pre-flop
                if (isPair) {
                    if (r1 >= 10) { // premium pocket pair
                        choice = Math.random() < 0.5 ? "raise" : "check/call";
                        raiseAmt = this.currentBet + BIG_BLIND * 2;
                    } else {
                        choice = "check/call";
                    }
                } else if (highRank === 14 || (highRank === 13 && r2 >= 10)) { // Ace-high or King-broadway
                    choice = "check/call";
                    if (Math.random() < 0.15 && amountToCall === 0) {
                        choice = "raise";
                        raiseAmt = BIG_BLIND * 1.5;
                    }
                } else if (isSuited && isConnector && highRank >= 8) { // Suited connectors
                    choice = amountToCall <= BIG_BLIND * 2 ? "check/call" : "fold";
                } else {
                    // garbage starting hand
                    choice = amountToCall <= BIG_BLIND ? "check/call" : "fold";
                }
            } 
            else {
                // Hard Bot preflop
                let preflopScore = highRank;
                if (isPair) preflopScore += 12;
                if (isSuited) preflopScore += 2;
                if (isConnector) preflopScore += 2;

                if (preflopScore >= 24) { // monster AA, KK, QQ, AK suited
                    choice = "raise";
                    raiseAmt = this.currentBet + BIG_BLIND * (3 + Math.floor(Math.random() * 2));
                } else if (preflopScore >= 16) { // medium pairs, suited facecards
                    choice = "check/call";
                    if (amountToCall === 0 && Math.random() < 0.3) {
                        choice = "raise";
                        raiseAmt = this.currentBet + BIG_BLIND * 2;
                    }
                } else if (preflopScore >= 10) { // speculative
                    choice = amountToCall <= BIG_BLIND * 2 ? "check/call" : "fold";
                } else {
                    choice = amountToCall === 0 ? "check/call" : "fold";
                }
            }
        }
        // 2. POST-FLOP LOGIC (Flop, Turn, River)
        else {
            const isRiver = this.communityCards.length === 5;
            const potSize = this.pot;

            if (this.difficulty === "easy") {
                if (category >= PokerEvaluator.HAND_RANKS.PAIR) {
                    choice = "check/call";
                } else {
                    choice = amountToCall === 0 ? "check/call" : "fold";
                }
                // Bet rare monster
                if (category >= PokerEvaluator.HAND_RANKS.THREE_OF_A_KIND && Math.random() < 0.25) {
                    choice = "raise";
                    raiseAmt = minRaise;
                }
            } 
            else if (this.difficulty === "medium") {
                // Medium Bot postflop
                if (category >= PokerEvaluator.HAND_RANKS.FULL_HOUSE) {
                    // Monster
                    choice = "raise";
                    raiseAmt = this.currentBet + Math.max(BIG_BLIND * 2, Math.floor(potSize * 0.5));
                } else if (category >= PokerEvaluator.HAND_RANKS.THREE_OF_A_KIND) {
                    choice = "check/call";
                    if (amountToCall === 0 || Math.random() < 0.4) {
                        choice = "raise";
                        raiseAmt = this.currentBet + Math.max(BIG_BLIND * 2, Math.floor(potSize * 0.4));
                    }
                } else if (category >= PokerEvaluator.HAND_RANKS.TWO_PAIR || category === PokerEvaluator.HAND_RANKS.PAIR) {
                    // If pair, check kicker or if top-pair
                    choice = amountToCall <= potSize * 0.5 ? "check/call" : "fold";
                    if (amountToCall === 0 && Math.random() < 0.2) {
                        choice = "raise";
                        raiseAmt = this.currentBet + BIG_BLIND;
                    }
                } else {
                    // Check if flush draw (4 cards of same suit)
                    const suits = cardsCombined.map(c => c.suit);
                    const counts = {};
                    suits.forEach(s => counts[s] = (counts[s] || 0) + 1);
                    const maxSuitCount = Math.max(...Object.values(counts));
                    
                    if (maxSuitCount === 4 && !isRiver) {
                        // Flush draw: call small bet
                        choice = amountToCall <= potSize * 0.35 ? "check/call" : "fold";
                    } else {
                        choice = amountToCall === 0 ? "check/call" : "fold";
                    }
                }
            } 
            else {
                // Hard Bot postflop
                const potOdds = amountToCall / (potSize + amountToCall);

                if (category >= PokerEvaluator.HAND_RANKS.STRAIGHT) {
                    // Very strong
                    if (amountToCall === 0) {
                        choice = "raise";
                        raiseAmt = this.currentBet + Math.floor(potSize * (0.4 + Math.random() * 0.3));
                    } else {
                        choice = Math.random() < 0.3 ? "check/call" : "raise";
                        raiseAmt = this.currentBet + Math.max(minRaise, amountToCall * 2);
                    }
                } else if (category === PokerEvaluator.HAND_RANKS.THREE_OF_A_KIND || category === PokerEvaluator.HAND_RANKS.TWO_PAIR) {
                    choice = "check/call";
                    if (potOdds < 0.4) choice = "check/call";
                    if (amountToCall === 0 && Math.random() < 0.5) {
                        choice = "raise";
                        raiseAmt = this.currentBet + Math.floor(potSize * 0.5);
                    }
                } else if (category === PokerEvaluator.HAND_RANKS.PAIR) {
                    // Check if top pair
                    const boardRanks = this.communityCards.map(c => c.rank);
                    const maxBoardRank = Math.max(...boardRanks);
                    const hasTopPair = bot.cards.some(c => c.rank === maxBoardRank);

                    if (hasTopPair) {
                        choice = potOdds < 0.3 ? "check/call" : "fold";
                    } else {
                        choice = amountToCall <= BIG_BLIND ? "check/call" : "fold";
                    }
                } else {
                    // Draws & Bluffing
                    const suits = cardsCombined.map(c => c.suit);
                    const counts = {};
                    suits.forEach(s => counts[s] = (counts[s] || 0) + 1);
                    const maxSuitCount = Math.max(...Object.values(counts));

                    if (maxSuitCount === 4 && !isRiver && potOdds < 0.35) {
                        choice = "check/call";
                    } else if (amountToCall === 0 && isRiver && Math.random() < 0.12) {
                        // River Bluff!
                        choice = "raise";
                        raiseAmt = this.currentBet + Math.floor(potSize * 0.6);
                        this.logMessage(`${bot.name} looks confident and bets...`);
                    } else {
                        choice = amountToCall === 0 ? "check/call" : "fold";
                    }
                }
            }
        }

        // Clamp bet amounts and safety checks
        if (choice === "raise") {
            if (raiseAmt < minRaise) raiseAmt = minRaise;
            if (raiseAmt > maxAllIn) raiseAmt = maxAllIn;
            
            // If they can't afford to raise, force check/call
            if (raiseAmt <= amountToCall + bot.roundBet) {
                choice = "check/call";
            }
        }

        // Resolve decision choice
        if (choice === "fold") {
            bot.isFolded = true;
            bot.lastAction = "Fold";
            PokerAudio.playFold();
            this.logMessage(`${bot.name} folds.`, "fold");
        } 
        else if (choice === "check/call" || bot.chips <= amountToCall) {
            const callAmt = Math.min(bot.chips, amountToCall);
            bot.chips -= callAmt;
            bot.roundBet += callAmt;
            bot.totalInvested += callAmt;

            if (bot.chips === 0) bot.isAllIn = true;

            if (callAmt === 0) {
                bot.lastAction = "Check";
                PokerAudio.playCheckKnock();
                this.logMessage(`${bot.name} checks.`, "check");
            } else {
                bot.lastAction = "Call";
                PokerAudio.playChipClink();
                this.logMessage(`${bot.name} calls $${callAmt.toLocaleString()}.`, "call");
            }
        } 
        else if (choice === "raise") {
            const addedAmount = raiseAmt - bot.roundBet;
            
            this.lastRaiseSize = raiseAmt - this.currentBet;
            this.currentBet = raiseAmt;

            bot.chips -= addedAmount;
            bot.roundBet = raiseAmt;
            bot.totalInvested += addedAmount;

            if (bot.chips === 0) bot.isAllIn = true;

            if (bot.isAllIn) {
                bot.lastAction = "All-In!";
                PokerAudio.playChipClink();
                this.logMessage(`${bot.name} goes All-in $${raiseAmt.toLocaleString()}!`, "raise");
            } else {
                bot.lastAction = `Raise $${raiseAmt.toLocaleString()}`;
                PokerAudio.playChipClink();
                this.logMessage(`${bot.name} raises to $${raiseAmt.toLocaleString()}.`, "raise");
            }
        }

        this.actorCount++;
        this.actionIndex = (this.actionIndex + 1) % this.players.length;
        this.nextTurn();
    }

    awardPotByFolding(winner) {
        // Collect bets
        this.players.forEach(p => {
            this.pot += p.roundBet;
            p.roundBet = 0;
        });

        this.phase = "CLEANUP";
        winner.chips += this.pot;
        this.logMessage(`${winner.name} wins the pot of $${this.pot.toLocaleString()} because all other players folded!`, "win");
        this.showSpeechBubble(`${winner.name} wins $${this.pot.toLocaleString()}!`);
        
        PokerAudio.playWin();

        this.pot = 0;
        this.renderTable();
        this.promptNextHand();
    }

    // ==========================================================================
    // SHOWDOWN HAND RESOLUTION & SIDE POTS CALCULATOR
    // ==========================================================================
    handleShowdown() {
        this.logMessage("Showdown! Comparing hands...", "system");
        this.showSpeechBubble("Showdown! Let's reveal the cards.");

        // Collect round bets
        this.players.forEach(p => {
            this.pot += p.roundBet;
            p.roundBet = 0;
        });

        // 1. Reveal bot cards
        this.renderTable();

        // 2. Evaluate hands of all non-folded players
        const active = this.players.filter(p => !p.isFolded && !p.isBankrupt);
        const playerScores = active.map(p => {
            const combo = [...p.cards, ...this.communityCards];
            const ev = PokerEvaluator.evaluate7CardHand(combo);
            return {
                player: p,
                score: ev.score,
                desc: ev.description,
                cards: ev.cards
            };
        });

        // Sort by score descending (best to worst)
        playerScores.sort((a, b) => PokerEvaluator.compareScores(b.score, a.score));

        // Print final cards info
        playerScores.forEach(ps => {
            this.logMessage(`${ps.player.name} holds: ${ps.desc} (${ps.player.cards.map(c => c.toString()).join(' ')})`);
        });

        // 3. Investment-Matching Side Pot Resolver
        // Keep track of how much each player invested in this hand
        const investments = {};
        this.players.forEach(p => {
            investments[p.id] = p.totalInvested;
        });

        let payouts = {};
        this.players.forEach(p => payouts[p.id] = 0);

        // We resolve side pots incrementally matching the investment of the winners
        while (Object.values(investments).some(v => v > 0)) {
            // Find active players with remaining investments
            const eligibleScores = playerScores.filter(ps => investments[ps.player.id] > 0);
            if (eligibleScores.length === 0) {
                // If only folded players have remaining investments (shouldn't happen, but safety fallback)
                break;
            }

            // The best hand among eligible active players
            const bestScore = eligibleScores[0].score;
            
            // Check for ties
            const winners = eligibleScores.filter(ps => PokerEvaluator.compareScores(ps.score, bestScore) === 0);
            
            // Find the minimum investment among these tied winners to cap this pot slice
            const winInvestments = winners.map(w => investments[w.player.id]);
            const minWinnerInvestment = Math.min(...winInvestments);

            // Collect up to minWinnerInvestment from all players' remaining investments
            let potSlice = 0;
            this.players.forEach(p => {
                const contribution = Math.min(investments[p.id], minWinnerInvestment);
                potSlice += contribution;
                investments[p.id] -= contribution;
            });

            // Split slice among winners
            const sliceShare = Math.floor(potSlice / winners.length);
            winners.forEach(w => {
                payouts[w.player.id] += sliceShare;
            });

            // Leftover pennies from division go to first winner
            const remainder = potSlice % winners.length;
            if (remainder > 0) {
                payouts[winners[0].player.id] += remainder;
            }
        }

        // 4. Distribute payouts
        let summaryText = "";
        this.players.forEach(p => {
            if (payouts[p.id] > 0) {
                p.chips += payouts[p.id];
                this.logMessage(`${p.name} wins $${payouts[p.id].toLocaleString()}`, "win");
                summaryText += `${p.name} (+$${payouts[p.id]}) `;
            }
        });

        this.showSpeechBubble(summaryText.trim());
        PokerAudio.playWin();

        this.pot = 0;
        this.phase = "CLEANUP";
        this.renderTable();
        this.promptNextHand();
    }

    promptNextHand() {
        const felt = document.querySelector(".table-felt");
        const nextBtn = document.createElement("button");
        nextBtn.className = "btn primary-btn gold-glow";
        nextBtn.id = "next-hand-btn";
        nextBtn.innerText = "Next Hand";
        nextBtn.style.position = "absolute";
        nextBtn.style.top = "68%";
        nextBtn.style.zIndex = "20";
        felt.appendChild(nextBtn);

        nextBtn.onclick = () => {
            nextBtn.remove();
            this.startNewHand();
        };
    }
}

// Instantiate and start engine
window.onload = () => {
    const game = new GameEngine();
    game.init();
    window.gameEngine = game;
};
