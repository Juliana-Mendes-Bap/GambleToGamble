let cardName
let rarity
let weight
let nbrInv
let nbrgot
let desc
let img

const card = {
  cardName: "Triple T",
  desc: "The one and only",
  rarity: "Legendary",
  weight: 6000,
  nbrInv: 2,
  nbrgot: 5,
  img: "..\assets\img\TripleT.jpg"
};

let id;

let coin = 1000

function changeText(){
    document.getElementById("cardName").textContent = `${card.cardName}`;
    document.getElementById("rarete").textContent = `${card.rarity}`;
    document.getElementById("coin").textContent = `Coins: ${coin}`;
    //document.getElementById("objImg") = `${card.img}`; //à finir
}

async function loadPrizes() {
  const response = await fetch("prize.json");
  const products = await response.json();
}

changeText();
loadPrizes();