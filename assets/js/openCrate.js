import fullData from '/assets/JsonFiles/prize.json' with { type: 'json' };
import {Prize} from '/assets/js/rng/prizes.js';
const prizeList = Prize.CreatePrize();

const track = document.getElementById("track");
const spinBtn = document.getElementById("spin-btn");
const resultText = document.getElementById("result");
const CARD_WIDTH = 100;
const CARD_MARGIN = 10; // 5px left + 5px right
const SLOT_WIDTH = CARD_WIDTH + CARD_MARGIN; // 110px total per item
const REPEATS = 15; // Repeat list enough times to cover spin distance

let isSpinning = false;

// 1. Build the repeated track
function buildTrack() {
    track.innerHTML = "";
    for (let r = 0; r < REPEATS; r++) {
        for (const prize of prizeList) {
            const card = document.createElement("div");
            card.className = "card";
            card.style.backgroundColor = prize.color;

            const img = document.createElement("img");
            img.src = prize.ImgSource;
            img.alt = "Roulette item";

            card.appendChild(img);
            track.appendChild(card);
        }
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
  const minIndex = prizeList.length * 10;
  const maxIndex = prizeList.length * 12 - 1;
  let numberThing = 0;
  const winningIndex = Prize.RandomNumber();


  // Calculate offset so the center of the winning card aligns with the center of the container
  const containerCenter = track.parentElement.offsetWidth / 2;
  console.log(winningIndex[0].id);

  switch(winningIndex[0].id){
    case 1:
        numberThing = 110*12;
        break;
    case 2:
        numberThing = 220*12;
        break;
    case 3:
        numberThing = 330*12;
        break;
    case 4:
        numberThing = 440*12;
        break;
    case 5:
        numberThing = 550*12;
        break;
    case 6:
        numberThing = 660*12;
        break;
    case 7:
        numberThing = 770*12;
        break;
    case 8:
        numberThing = 880*12;
        break;
    case 9:
        numberThing = 990*12;
        break;
    case 10:
        numberThing = 1100*12;
        break;
    case 11:
        numberThing = 1210*12;
        break;
  }
  const cardCenter = numberThing - 55;
  
  // Add slight random jitter (-35px to +35px) so it doesn't always stop dead-center
  const jitter = Math.floor(Math.random() * 71) - 35;
  const finalOffset = cardCenter - containerCenter + jitter;

  // Apply smooth deceleration curve
  track.style.transition = "transform 4.5s cubic-bezier(0.12, 0.85, 0.25, 1)";
  track.style.transform = `translateX(-${finalOffset}px)`;

  // Handle spin completion
track.addEventListener("transitionend", () => {
    console.log("winningIndex")
    isSpinning = false;

    const winningItem = prizeList[(winningIndex[0].id-1) % prizeList.length];
    console.log(winningItem)
    resultText.textContent =
        `You won: ${winningItem.ImgSource.split("/").pop()}!`;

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

    document.getElementById("rewardImage").src = item.ImgSource;

    document.getElementById("rewardName").textContent = item.name;

    reveal.style.display = "flex";
}

document.getElementById("collectButton").onclick = function() {
    document.getElementById("rewardReveal").style.display = "none";
};