function openCrate(){
    const imageChest = document.getElementById("imgId");
    imageChest.src = "assets/img/chestOpened.png";
    imageChest.alt = "Chest was indeed opened";
    document.getElementById("imgId").addEventListener("click", () => {
});
}

document.getElementById("buttonId").onclick = openCrate;