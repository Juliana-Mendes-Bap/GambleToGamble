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

function changeText(){
    document.getElementById("cardName").textContent = `${card.cardName}`;
    document.getElementById("rarete").textContent = `${card.rarity}`;
    document.getElementById("weight").textContent = `Chance de pull: 1/${card.weight}`;
    document.getElementById("nbrInv").textContent = `nombre dans l'inventaire: ${card.nbrInv}`;
    document.getElementById("nbrPull").textContent = `nombre obtenue: ${card.nbrgot}`;
    document.getElementById("description").textContent = `${card.desc}`;
    //document.getElementById("objImg").src = `${card.img}`; //à finir
}

changeText();