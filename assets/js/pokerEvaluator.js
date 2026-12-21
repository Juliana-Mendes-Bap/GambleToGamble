/**
 * evaluator.js
 * A robust Texas Hold'em 7-card hand evaluator in ES6.
 */

const HAND_RANKS = {
    STRAIGHT_FLUSH: 8,
    FOUR_OF_A_KIND: 7,
    FULL_HOUSE: 6,
    FLUSH: 5,
    STRAIGHT: 4,
    THREE_OF_A_KIND: 3,
    TWO_PAIR: 2,
    PAIR: 1,
    HIGH_CARD: 0
};

const HAND_NAMES = [
    "High Card",
    "Pair",
    "Two Pair",
    "Three of a Kind",
    "Straight",
    "Flush",
    "Full House",
    "Four of a Kind",
    "Straight Flush"
];

// Helper to convert rank strings to values
const RANK_VALUES = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, 'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14,
    2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 14: 14
};

const RANK_NAMES = {
    2: "Deuce", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten",
    11: "Jack", 12: "Queen", 13: "King", 14: "Ace"
};

const SUIT_NAMES = {
    's': "Spades", 'h': "Hearts", 'd': "Diamonds", 'c': "Clubs"
};

/**
 * Parses a card string (e.g. "Ac", "Kh", "Ts", "2d") or card object to standard format
 */
function parseCard(card) {
    if (typeof card === 'string') {
        const rankStr = card[0];
        const suitStr = card[1].toLowerCase();
        return {
            rank: RANK_VALUES[rankStr],
            suit: suitStr,
            toString: () => rankStr + suitStr
        };
    }
    return {
        rank: RANK_VALUES[card.rank],
        suit: card.suit.toLowerCase(),
        toString: () => {
            const rankKeys = Object.keys(RANK_VALUES);
            const rankChar = rankKeys.find(k => RANK_VALUES[k] === card.rank) || card.rank;
            return rankChar + card.suit;
        }
    };
}

/**
 * Evaluates a 5-card hand and returns a score array:
 * [categoryScore, ...tiebreakers]
 */
function evaluate5CardHand(cards) {
    const parsed = cards.map(parseCard);
    
    // Sort descending by rank
    parsed.sort((a, b) => b.rank - a.rank);
    
    const ranks = parsed.map(c => c.rank);
    const suits = parsed.map(c => c.suit);
    
    const isFlush = suits.every(s => s === suits[0]);
    
    // Check for Straight
    let isStraight = false;
    let straightHigh = 0;
    
    // Check normal straight
    if (ranks[0] - ranks[4] === 4 && new Set(ranks).size === 5) {
        isStraight = true;
        straightHigh = ranks[0];
    } 
    // Check Ace-low straight (A, 5, 4, 3, 2)
    else if (ranks[0] === 14 && ranks[1] === 5 && ranks[2] === 4 && ranks[3] === 3 && ranks[4] === 2) {
        isStraight = true;
        straightHigh = 5; // 5 is the high card in A-5 straight
    }
    
    // Count rank frequencies
    const counts = {};
    ranks.forEach(r => counts[r] = (counts[r] || 0) + 1);
    
    // Sort ranks by frequency first, then by rank value
    const uniqueRanks = Object.keys(counts).map(Number);
    uniqueRanks.sort((a, b) => {
        const countDiff = counts[b] - counts[a];
        if (countDiff !== 0) return countDiff;
        return b - a;
    });
    
    // Determine hand category and build tiebreaker array
    if (isFlush && isStraight) {
        return {
            category: HAND_RANKS.STRAIGHT_FLUSH,
            score: [HAND_RANKS.STRAIGHT_FLUSH, straightHigh],
            description: straightHigh === 14 ? "Royal Flush" : `${RANK_NAMES[straightHigh]}-High Straight Flush`
        };
    }
    
    const freq1 = counts[uniqueRanks[0]];
    const freq2 = uniqueRanks[1] ? counts[uniqueRanks[1]] : 0;
    
    if (freq1 === 4) {
        // Four of a Kind
        const fourRank = uniqueRanks[0];
        const kicker = uniqueRanks[1];
        return {
            category: HAND_RANKS.FOUR_OF_A_KIND,
            score: [HAND_RANKS.FOUR_OF_A_KIND, fourRank, kicker],
            description: `Four of a Kind, ${RANK_NAMES[fourRank]}s`
        };
    }
    
    if (freq1 === 3 && freq2 === 2) {
        // Full House
        const threeRank = uniqueRanks[0];
        const pairRank = uniqueRanks[1];
        return {
            category: HAND_RANKS.FULL_HOUSE,
            score: [HAND_RANKS.FULL_HOUSE, threeRank, pairRank],
            description: `Full House, ${RANK_NAMES[threeRank]}s full of ${RANK_NAMES[pairRank]}s`
        };
    }
    
    if (isFlush) {
        return {
            category: HAND_RANKS.FLUSH,
            score: [HAND_RANKS.FLUSH, ...ranks],
            description: `Flush, ${RANK_NAMES[ranks[0]]}-High`
        };
    }
    
    if (isStraight) {
        return {
            category: HAND_RANKS.STRAIGHT,
            score: [HAND_RANKS.STRAIGHT, straightHigh],
            description: `${RANK_NAMES[straightHigh]}-High Straight`
        };
    }
    
    if (freq1 === 3) {
        // Three of a Kind
        const threeRank = uniqueRanks[0];
        const k1 = uniqueRanks[1];
        const k2 = uniqueRanks[2];
        return {
            category: HAND_RANKS.THREE_OF_A_KIND,
            score: [HAND_RANKS.THREE_OF_A_KIND, threeRank, k1, k2],
            description: `Three of a Kind, ${RANK_NAMES[threeRank]}s`
        };
    }
    
    if (freq1 === 2 && freq2 === 2) {
        // Two Pair
        const highPair = uniqueRanks[0];
        const lowPair = uniqueRanks[1];
        const kicker = uniqueRanks[2];
        return {
            category: HAND_RANKS.TWO_PAIR,
            score: [HAND_RANKS.TWO_PAIR, highPair, lowPair, kicker],
            description: `Two Pair, ${RANK_NAMES[highPair]}s and ${RANK_NAMES[lowPair]}s`
        };
    }
    
    if (freq1 === 2) {
        // One Pair
        const pairRank = uniqueRanks[0];
        const k1 = uniqueRanks[1];
        const k2 = uniqueRanks[2];
        const k3 = uniqueRanks[3];
        return {
            category: HAND_RANKS.PAIR,
            score: [HAND_RANKS.PAIR, pairRank, k1, k2, k3],
            description: `Pair of ${RANK_NAMES[pairRank]}s`
        };
    }
    
    // High Card
    return {
        category: HAND_RANKS.HIGH_CARD,
        score: [HAND_RANKS.HIGH_CARD, ...ranks],
        description: `High Card, ${RANK_NAMES[ranks[0]]}`
    };
}

/**
 * Helper to generate all combinations of size k from an array
 */
function getCombinations(array, k) {
    const result = [];
    function helper(start, combo) {
        if (combo.length === k) {
            result.push([...combo]);
            return;
        }
        for (let i = start; i < array.length; i++) {
            combo.push(array[i]);
            helper(i + 1, combo);
            combo.pop();
        }
    }
    helper(0, []);
    return result;
}

/**
 * Evaluates a 7-card hand by checking all 21 combinations of 5 cards
 * Returns the best 5-card evaluation.
 */
function evaluate7CardHand(cards) {
    if (cards.length < 5) {
        throw new Error("Must provide at least 5 cards to evaluate");
    }
    
    const combos = getCombinations(cards, 5);
    let bestEval = null;
    
    for (const combo of combos) {
        const currentEval = evaluate5CardHand(combo);
        if (bestEval === null || compareScores(currentEval.score, bestEval.score) > 0) {
            bestEval = currentEval;
            bestEval.cards = combo; // Keep track of the cards making this hand
        }
    }
    
    return bestEval;
}

/**
 * Compares two hand scores.
 * Returns > 0 if scoreA is better, < 0 if scoreB is better, and 0 if equal.
 */
function compareScores(scoreA, scoreB) {
    const len = Math.max(scoreA.length, scoreB.length);
    for (let i = 0; i < len; i++) {
        const valA = scoreA[i] || 0;
        const valB = scoreB[i] || 0;
        if (valA !== valB) {
            return valA - valB;
        }
    }
    return 0;
}

/**
 * Runs quick tests to verify the evaluator is correct
 */
function runTests() {
    console.log("Running Evaluator Tests...");
    
    // Test 1: Royal Flush
    const royalFlush = ["As", "Ks", "Qs", "Js", "Ts", "2c", "3d"];
    const ev1 = evaluate7CardHand(royalFlush);
    console.assert(ev1.category === HAND_RANKS.STRAIGHT_FLUSH && ev1.score[1] === 14, "Fail Royal Flush");
    
    // Test 2: Full House vs Flush
    const fullHouse = ["As", "Ac", "Ad", "Kh", "Kc", "3d", "5h"]; // AAAKK
    const flush = ["As", "Ks", "Js", "7s", "2s", "Qd", "Tc"]; // Ace High Flush
    const evFH = evaluate7CardHand(fullHouse);
    const evF = evaluate7CardHand(flush);
    console.assert(evFH.category === HAND_RANKS.FULL_HOUSE, "Fail Full House detection");
    console.assert(evF.category === HAND_RANKS.FLUSH, "Fail Flush detection");
    console.assert(compareScores(evFH.score, evF.score) > 0, "Fail Full House beats Flush");
    
    // Test 3: Ace-low straight
    const aceLowStraight = ["5c", "4d", "3h", "2s", "Ah", "Kd", "Qc"];
    const evALS = evaluate7CardHand(aceLowStraight);
    console.assert(evALS.category === HAND_RANKS.STRAIGHT && evALS.score[1] === 5, "Fail Ace-Low Straight");
    
    // Test 4: Two Pair kicker battle
    const handA = ["As", "Ah", "Kd", "Kc", "Qc", "2s", "3d"]; // AA KK Q kicker
    const handB = ["Ac", "Ad", "Kh", "Ks", "Jc", "4s", "5d"]; // AA KK J kicker
    const evA = evaluate7CardHand(handA);
    const evB = evaluate7CardHand(handB);
    console.assert(compareScores(evA.score, evB.score) > 0, "Fail Two Pair kicker tie-breaker");
    
    console.log("All Evaluator Tests Passed!");
}

// Export for environment (node/browser)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        HAND_RANKS,
        HAND_NAMES,
        RANK_VALUES,
        RANK_NAMES,
        SUIT_NAMES,
        evaluate5CardHand,
        evaluate7CardHand,
        compareScores,
        runTests
    };
} else {
    // Browser global export
    window.PokerEvaluator = {
        HAND_RANKS,
        HAND_NAMES,
        RANK_VALUES,
        RANK_NAMES,
        SUIT_NAMES,
        evaluate5CardHand,
        evaluate7CardHand,
        compareScores,
        runTests
    };
}
