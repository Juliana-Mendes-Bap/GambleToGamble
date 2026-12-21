let cardName
let rarity
let nbrInv
let nbrgot
let desc
let img

const card = {
  cardName: "Triple T",
  rarity: 6000,
  nbrInv: 2,
  nbrgot: 5,
  desc: "The one and only",
  img: "..\assets\img\TripleT.jpg"
};

let coin = 1000

function changeText(){
    document.getElementById("cardName").textContent = `${card.cardName}`;
    document.getElementById("rarete").textContent = `1/${card.rarity}`;
    document.getElementById("coin").textContent = `Coins: ${coin}`;
    //document.getElementById("objImg").src = `${card.img}`; //à finir
}

changeText();