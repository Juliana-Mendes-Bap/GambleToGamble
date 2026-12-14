import {Prize} from './prize.js';
export class Randomity {
    /*
    static  RandomThing() {
        let prizeName = document.getElementById('prizeName');
        let prizeDescription = document.getElementById('prizeDescription');
        let prizeRarety = document.getElementById('prizeRarety');
        let prizeDropChance = document.getElementById('prizeDropChance');
        let prizeID = document.getElementById('prizeID');

        let prizeObject = Prize.CreateThing();

        prizeName.textContent = prizeObject[0].name;
        prizeDescription.textContent = prizeObject[0].description;
        prizeRarety.textContent = prizeObject[0].rarety;
        prizeDropChance.textContent = prizeObject[0].DropChance;
        prizeID.textContent = prizeObject[0].id;
    }*/
}

document.getElementById('gamble').addEventListener('click', Prize.DisplayPrize);
document.getElementById('create').addEventListener('click', Prize.CreatePrize);