import fullData from '/assets/JsonFiles/prize.json' with { type: 'json' };
export class Prize {
    static #nextId = 1;
    static #prizes = [];
    #id;
    #name;
    #description;
    #rarety;
    #dropChance;
    #imgSource;



    constructor(name, description, rarety, dropChance, imgSource){
        this.#id = Prize.#nextId++;
        this.#name = name;
        this.#description = description;
        this.#rarety = rarety;
        this.#dropChance = dropChance;
        this.#imgSource = imgSource;
        Prize.#prizes.push(this);
    }

    get id() {
        return this.#id;
    }
    get name() {
        return this.#name;
    }
    get description() {
        return this.#description;
    }
    get rarety() {
        return this.#rarety;
    }
    get DropChance() {
        return this.#dropChance;
    }
    get ImgSource() {
        return this.#imgSource;
    }

    static CreatePrize(){
        let prizeList = [];
        prizeList.push(new Prize("Nothing", "Nothing", "Nothing", 1, "assets/img/EtmlCoffee.png"));
        for (const prize of fullData) {
            prizeList.push(new Prize(prize.nom, prize.description, prize.rarete, prize.poids, prize.img));
        }
        return prizeList;
    }

    static RandomNumber(getRNG){
        let prizeList = Prize.#prizes;
        let rng = Math.random();
        for (const prize of prizeList) {
            let probability;
            probability = prize.id == 1 ? 0 : 1 / prize.#dropChance;
            if(rng < probability){
                console.log(`Prize : ${prize.name}`);
                //return prize;
                return [prize, rng];

            }
            rng -= probability;
        }
        //return prizeList[0];
        return [prizeList[0], rng];
    }

    static  DisplayPrize() {
        let prizeName = document.getElementById('prizeName');
        let prizeDescription = document.getElementById('prizeDescription');
        let prizeRarety = document.getElementById('prizeRarety');
        let prizeDropChance = document.getElementById('prizeDropChance');
        let prizeID = document.getElementById('prizeID');

        let prizeObject = Prize.RandomNumber();
        let objectName = prizeObject.name;
        let objectDescription = prizeObject.description;
        let objectRarety = prizeObject.rarety;
        let objectDropchance = `1/${prizeObject.DropChance}`;
        let objectID = prizeObject.id;


        let informationPrize = [prizeName, prizeDescription, prizeRarety, prizeDropChance, prizeID];
        let listThing = [objectName, objectDescription, objectRarety, objectDropchance, objectID];

        for (let index = 0; index < informationPrize.length; index++) {
            const element = informationPrize[index];
            element.textContent = listThing[index];
        }
    }
}