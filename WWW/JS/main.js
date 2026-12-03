// player and enemy health
let enemyHealth = 100;
let playerHealth = 125;

//battle messages
function log(message) {
  document.getElementById("log").innerHTML += "<p>" + message + "</p>";
}

function updateScreen(){ // screen should update w/ the correct values
    document.getElementById("enemy-hp").textContent = enemyHealth;
    document.getElementById("player-hp").textContent = playerHealth;
}

function endBattle(message) { //this ends the battle after one character has won or lost.
    log(message);
    document.getElementById("attack-btn").disabled = true;
}
function resetBattle() {
  enemyHealth = 100;
  playerHealth = 125; // more hp than enemy
  document.getElementById("log").innerHTML = "";
  document.getElementById("attack-btn").disabled = false;
  updateScreen();
}
//battle functions
function attack() {

//enemy's hitpoints
    enemyHealth = enemyHealth - 25; //this subtracts 25 from the enemy's health bar after using the attack button. 
    log("You fought the Enemy. You did 25 DMG!");
    if (enemyHealth <= 0){
        enemyHealth = 0; // makes it so that the enemy's hp shows as 0 (not a negative num)
        updateScreen();
        endBattle("Enemy ran away, never to be seen again...")
        setTimeout(function () {
          enemyAlive = false;
          document.getElementById("world-enemy").style.display = "none"; // enemy wont show up if defeated
          showScreen("world"); // world shows without enemy in it
        }, 3000);
        return;
    }
//player's hit points
    playerHealth = playerHealth - 20; // enemy will always attack
    log("Enemy hit Player, dealing 20 DMG!");
    if (playerHealth <= 0){
        playerHealth = 0;
        updateScreen();
        endBattle("YOU LOST...");
        setTimeout(function () {
          showScreen("death");
        }, 3000); // time it takes in milliseconds to change the screen
        return;
    }
    updateScreen();
}
//buttons for each screen
document.getElementById("attack-btn").addEventListener("click", attack); //button is clicked and subtracts health from characters

document.getElementById("start-btn").addEventListener("click", function () {
  showScreen("world");
});

document.getElementById("retry-btn").addEventListener("click", function () {
  resetBattle();
  playerX = 100;
  playerY = 100;
  placePlayer();
  showScreen("world");
});


//player movement
let playerX = 100;
let playerY = 100;
const speed = 10;
const playerSize = 128;
let enemyAlive = true; // enemy status

// puts the player image at playerX / playerY. 

function placePlayer() {
  const player = document.getElementById("player");
  player.style.left = playerX + "px";
  player.style.top = playerY + "px";
  updateTalkButton();
}
function startBattle() {
  resetBattle();
  showScreen("battle");
}

// i wanted to add collision detection to start the battle, so that is what's below.
function checkCollision() {
  if (!enemyAlive) {
    return;
  }

  const enemy = document.getElementById("world-enemy");

  const touching =
    playerX < enemy.offsetLeft + enemy.offsetWidth &&
    playerX + playerSize > enemy.offsetLeft &&
    playerY < enemy.offsetTop + enemy.offsetHeight &&
    playerY + playerSize > enemy.offsetTop;

  if (touching) {
    startBattle(); //battle begins once the player is in contact with enemy.
  }
}

function move(direction) {
  const worldScreen = document.getElementById("world-screen");
  if (!worldScreen.classList.contains("active")) {
    return;
  }

  const player = document.getElementById("player");

  if (direction === "left") {
    playerX = playerX - speed;
    player.style.transform = "scaleX(1)";
  }
  if (direction === "right") {
    playerX = playerX + speed;
    player.style.transform = "scaleX(-1)";
  }
  if (direction === "up") {
    playerY = playerY - speed;
  }
  if (direction === "down") {
    playerY = playerY + speed;
  }
    if (dialogueOpen) { //player shouldnt be able to move when npc dialogue runs
    return;
  }

  const world = document.getElementById("world");
  playerX = Math.max(0, Math.min(playerX, world.clientWidth - playerSize)); // player shouldnt move away from the box
  playerY = Math.max(0, Math.min(playerY, world.clientHeight - playerSize)); //worldclient height means that the movement will adjust with the world as needed.

  placePlayer();
  checkCollision();
}
// player on laptop/desktop can move with both the arrow keys & the wasd keys.
function handleKey(event) {
  const key = event.key.toLowerCase();

  if (key === "a" || key === "arrowleft") {
    move("left");
  }
  if (key === "d" || key === "arrowright") {
    move("right");
  }
  if (key === "w" || key === "arrowup") {
    move("up");
  }
  if (key === "s" || key === "arrowdown") {
    move("down");
  }
    if (key === "e" && !event.repeat) {
    interact(); // for the dialogue! not movement related
  }
}

document.addEventListener("keydown", handleKey);

//function for buttons when clicked by user
document.querySelectorAll("#dpad button").forEach(function (button) { // allows character to move
  button.addEventListener("click", function () {
    move(button.dataset.direction); 

  });
});

// dialogue
let dialogueOpen = false; 
let choosing = false; 
let dialogueLines = []; // lines read
let dialogueIndex = 0; // I noticed indexing is similar across coding languages. I am also learning python so I can infer that 0 is the first line


// collision, similar to the enemy
function nearCats() {
  const cats = document.getElementById("cats"); // pulled from index
  const margin = 40; // works similar to padding

  return (
    playerX < cats.offsetLeft + cats.offsetWidth + margin &&
    playerX + playerSize > cats.offsetLeft - margin &&
    playerY < cats.offsetTop + cats.offsetHeight + margin &&
    playerY + playerSize > cats.offsetTop - margin
  );
}

// collision checking, talk button shown when nearby.
function updateTalkButton() {
  const talkBtn = document.getElementById("talk-btn");
  talkBtn.hidden = dialogueOpen || !nearCats();
}


const catLines = [
  { speaker: "Pete and Monty", text: "Don't forget to change the litterbox." }

];

// most of this was assisted by Claude or the internet, since I do not have much experience with JavaScript. 
function showLine() {
  const line = dialogueLines[dialogueIndex];
  document.getElementById("dialogue-speaker").textContent = line.speaker;
  document.getElementById("dialogue-text").textContent = line.text;

  const isLast = dialogueIndex === dialogueLines.length - 1;
  choosing = isLast;
  document.getElementById("dialogue-next").hidden = isLast;
  document.getElementById("dialogue-choices").hidden = !isLast;
  //after the last piece of dialogue & player chooses a response, everything is hidden
}


function nextLine() {
  dialogueIndex = dialogueIndex + 1; //adds to the list, or the index of dialogue if there is more lines
  showLine();
}

//below i have utilized true and false statements to play if certain conditions are met. 
function openDialogue() {
  dialogueOpen = true;
  dialogueLines = catLines;
  dialogueIndex = 0;
  document.getElementById("dialogue-box").hidden = false;
  showLine();
  updateTalkButton(); //talk button visibility is updated.
}

function closeDialogue() {
  dialogueOpen = false;
  choosing = false;
  document.getElementById("dialogue-box").hidden = true; //hidden until interaction 
  updateTalkButton(); // talk button shows before and after the dialogue is opened or closed
}


function interact() {
  const worldScreen = document.getElementById("world-screen");
  if (!worldScreen.classList.contains("active")) {
    return;
  }

  if (dialogueOpen) {
    if (choosing) {
      closeDialogue(); //dialogue should wrap up after the player makes a choice
    } else {
      nextLine(); //if player isn't choosing, then the next line is added.
    }
    return;
  }

  if (nearCats()) { //if statement that checks if the player is near the npcs.
    openDialogue(); 
  }
}

document.getElementById("talk-btn").addEventListener("click", interact);
document.getElementById("dialogue-next").addEventListener("click", nextLine);
document.getElementById("dialogue-ok").addEventListener("click", closeDialogue);
