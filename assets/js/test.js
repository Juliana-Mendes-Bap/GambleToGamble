const track = document.getElementById("track");
const spinBtn = document.getElementById("spin-btn");
const resultText = document.getElementById("result");

const items = [
  { label: "100", color: "#e74c3c" },
  { label: "200", color: "#3498db" },
  { label: "500", color: "#2ecc71" },
  { label: "50",  color: "#9b59b6" },
  { label: "1000", color: "#f39c12" }
];

const CARD_WIDTH = 100;
const CARD_MARGIN = 10; // 5px left + 5px right
const SLOT_WIDTH = CARD_WIDTH + CARD_MARGIN; // 110px total per item
const REPEATS = 15; // Repeat list enough times to cover spin distance

let isSpinning = false;

// 1. Build the repeated track
function buildTrack() {
  track.innerHTML = "";
  for (let r = 0; r < REPEATS; r++) {
    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";
      card.style.backgroundColor = item.color;
      card.textContent = item.label;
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
  const minIndex = items.length * 10;
  const maxIndex = items.length * 12 - 1;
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
    const winningItem = items[winningIndex % items.length];
    resultText.textContent = `You won: ${winningItem.label}!`;
  }, { once: true });
}

buildTrack();
spinBtn.addEventListener("click", spin);
