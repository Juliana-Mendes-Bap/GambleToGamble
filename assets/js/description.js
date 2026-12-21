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

function changeText(){
    document.getElementById("cardName").textContent = `${card.cardName}`;
    document.getElementById("rarete").textContent = `raretée: 1/${card.rarity}`;
    document.getElementById("nbrInv").textContent = `nombre dans l'inventaire: ${card.nbrInv}`;
    document.getElementById("nbrPull").textContent = `nombre obtenue: ${card.nbrgot}`;
    document.getElementById("description").textContent = `${card.desc}`;
    //document.getElementById("objImg") = `${card.img}`; //à finir
}

changeText();
