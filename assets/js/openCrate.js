import fullData from '/assets/JsonFiles/prize.json' with { type: 'json' };
import {Prize} from '/assets/js/rng/prizes.js';
const prizeList = Prize.CreatePrize();
let itemImage = [];

const track = document.getElementById("track");
const spinBtn = document.getElementById("spin-btn");
const resultText = document.getElementById("result");

for (const prize of prizeList) {
    itemImage.push(prize.ImgSource);
}
/*
const itemImage = [
  { image: "assets/img/TripleT.jpg"},
  { image: "assets/img/jetaisAssis.jpg"},
  { image: "assets/img/mbappe-special.png"},
  { image: "assets/img/YoutubeGolden.jpg"},
  { image: "assets/img/BigYahu.png"},
  { image: "assets/img/UltraGogeta.webp"},
  { image: "assets/img/EtmlCoffee.png"},
  { image: "assets/img/Token.png"},
  { image: "assets/img/ouagh.jpg"},
  { image: "assets/img/gta6.png"}
];
*/
const CARD_WIDTH = 100;
const CARD_MARGIN = 10; // 5px left + 5px right
const SLOT_WIDTH = CARD_WIDTH + CARD_MARGIN; // 110px total per item
const REPEATS = 15; // Repeat list enough times to cover spin distance

let isSpinning = false;

// 1. Build the repeated track
function buildTrack() {
    track.innerHTML = "";

    for (let r = 0; r < REPEATS; r++) {
        itemImage.forEach((item) => {
            const card = document.createElement("div");
            card.className = "card";
            card.style.backgroundColor = item.color;

            const img = document.createElement("img");
            img.src = item.image;
            img.alt = "Roulette item";

            card.appendChild(img);
            track.appendChild(card);
        });
    }
}

// 2. Spin to a winning item
function spin() {
  if (isSpinning) return;
  isSpinning = true;
  resultText.textContent = "Spinning...";

  // Reset position instantly without animation
  track.style.transition = "none";
  track.style.transform = "translateX(0px)";
  track.offsetHeight; // Force browser reflow

  // Pick a random winning index deep into the track (e.g., between repeat 10 and 12)
  const minIndex = itemImage.length * 10;
  const maxIndex = itemImage.length * 12 - 1;
  const winningIndex = Math.floor(Math.random() * (maxIndex - minIndex + 1)) + minIndex;

  // Calculate offset so the center of the winning card aligns with the center of the container
  const containerCenter = track.parentElement.offsetWidth / 2;
  const cardCenter = winningIndex * SLOT_WIDTH + SLOT_WIDTH / 2;
  
  // Add slight random jitter (-35px to +35px) so it doesn't always stop dead-center
  const jitter = Math.floor(Math.random() * 71) - 35;
  const finalOffset = cardCenter - containerCenter + jitter;

  // Apply smooth deceleration curve
  track.style.transition = "transform 4.5s cubic-bezier(0.12, 0.85, 0.25, 1)";
  track.style.transform = `translateX(-${finalOffset}px)`;

  // Handle spin completion
track.addEventListener("transitionend", () => {
    isSpinning = false;

    const winningItem = itemImage[winningIndex % itemImage.length];

    resultText.textContent =
        `You won: ${winningItem.image.split("/").pop()}!`;

    showReward(winningItem);

}, { once: true });
}

function openCrate() {
    const imageChest = document.getElementById("imgId");

    imageChest.src = "assets/img/chestOpened.png";
    imageChest.alt = "Chest was indeed opened";
}

buildTrack();
document.getElementById("buttonId").onclick = function() {
    document.querySelector(".roulette-container").style.display = "block";

    openCrate();
    spin();
};
function showReward(item) {
    const reveal = document.getElementById("rewardReveal");

    document.getElementById("rewardImage").src = item.image;

    document.getElementById("rewardName").textContent =
        item.image.split("/").pop();

    reveal.style.display = "flex";
}

document.getElementById("collectButton").onclick = function() {
    document.getElementById("rewardReveal").style.display = "none";
};