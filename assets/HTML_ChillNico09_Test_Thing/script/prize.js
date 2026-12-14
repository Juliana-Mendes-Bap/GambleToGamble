export class Prize {
    static #nextId = 1;
    static #prizes = [];
    #id;
    #name;
    #description;
    #rarety;
    #dropChance;



    constructor(name, description, rarety, dropChance){
        this.#id = Prize.#nextId++;
        this.#name = name;
        this.#description = description;
        this.#rarety = rarety;
        this.#dropChance = dropChance;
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
    
    static CreatePrize(){
        const prizeToken = new Prize(`Token`, `For the homies who didn't get it in Fortnite.`, `Legend`, 137500);
        const prizeFurryRacist = new Prize(`Far right femboy furry-catboy`, `Special furry variation.`, `Mythical`, 20000);
        const prizeCharlieKirk = new Prize(`Charlie Kirk YouTube golden play button`, `We carry the plate.`, `Legendary`, 10000);
    }

    static RandomNumber(){
        let prizeList = Prize.#prizes;
        /*
        let rolledNumber = document.getElementById('rolledNumber');
        rolledNumber.textContent = rng;

        let prizeList = [];
        const prizeToken = new Prize(`Token`, `For the homies who didn't get it in Fortnite.`, `Legend`, 137500);
        const prizeFurryRacist = new Prize(`Far right femboy furry-catboy`, `Special furry variation.`, `Mythical`, 20000);
        prizeList.push(prizeToken, prizeFurryRacist);
        */
        let totalWeight = 0;
        for (const prize of prizeList) {
            totalWeight += prize.#dropChance;
        }

        let rng = Math.round(Math.random()*totalWeight);

        if(rng >= 137500){
            return prizeList[0];
        }
        else if(rng >= 20000){
            //console.log("sdfsdf" , prizeList[1].#name);
            return prizeList[1];
        }
        else if(rng >= 10000){
            //console.log("sdfsdf" , prizeList[1].#name);
            return prizeList[2];
        }
        else{
            //console.log(`You got nothing.`);
            return false;
        }
        
    }

    static  DisplayPrize() {
        let prizeName = document.getElementById('prizeName');
        let prizeDescription = document.getElementById('prizeDescription');
        let prizeRarety = document.getElementById('prizeRarety');
        let prizeDropChance = document.getElementById('prizeDropChance');
        let prizeID = document.getElementById('prizeID');

        let prizeObject = Prize.RandomNumber();
        prizeName.textContent = prizeObject.name;
        prizeDescription.textContent = prizeObject.description;
        prizeRarety.textContent = prizeObject.rarety;
        prizeDropChance.textContent = prizeObject.DropChance;
        prizeID.textContent = prizeObject.id;
    }
}

