// player and enemy health
let enemyHealth = 100;
let playerHealth = 125;
let hasSword = false; // this will be true, after interacting w/ neil npc

//battle information/messages that are shown after each interactiom
function log(message) {
  const box = document.getElementById("log");
  box.innerHTML += "<p>" + message + "</p>";
  box.scrollTop = box.scrollHeight; // each new message will be shown
} 

function updateScreen(){ // screen should update w/ the correct values. bars are shown to indicate progress. 
    document.getElementById("enemy-hp").textContent = enemyHealth;
    document.getElementById("player-hp").textContent = playerHealth;
    document.getElementById("enemy-bar").value = enemyHealth;
    document.getElementById("player-bar").value = playerHealth;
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

function attack() {
//enemy's hitpoints
    const damage = hasSword ? 25 : 5; // damage will be low without the sword. you will lose.
    enemyHealth = enemyHealth - damage; //this subtracts the damage from the enemy's health bar after using the attack button.
    if (hasSword) {
      log("The sword is powerful! You did " + damage + " DMG!");
      swingSword(); //animation plays pulled from function and combined w/ css styling.
    } else {
      log("You did " + damage + " DMG... Maybe you need some help with this fight.");
    }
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
document.getElementById("again-btn").addEventListener("click", function () {
  location.reload(); // reload the game, send to menu
});
//player movement
let playerX = 100;
let playerY = 100;
const speed = 240;
const playerSize = 128;
let enemyAlive = true; // enemy status

// puts the player image at playerX / playerY. 

function placePlayer() {
  const player = document.getElementById("player");
  player.style.left = Math.round(playerX) + "px";
  player.style.top = Math.round(playerY) + "px";
  player.scrollIntoView({ block: "nearest", inline: "center" }); //screen should follow the player, because of this function. 
  updateTalkButton();
}
function startBattle() {
  document.getElementById("battle-sword").hidden = !hasSword; // if the player has the item, then the item is shown in battle. 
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
//movement stuff
//DISCLAIMER! This was heavily assisted by Claude! I wanted to see how to do this for my own enjoyment. I didn't want the player to be static. 
const held = { left: false, right: false, up: false, down: false }; //current held buttons

//keyboard key becomes direction. 
const keyToDirection = {
  a: "left", arrowleft: "left",
  d: "right", arrowright: "right",
  w: "up", arrowup: "up",
  s: "down", arrowdown: "down"
};

function handleKeyDown(event) {
  const key = event.key.toLowerCase();
  const direction = keyToDirection[key];

  if (direction) {
    held[direction] = true;
    event.preventDefault(); // stops the arrow keys from scrolling the page
  }

  if (key === "e" && !event.repeat) {
    interact(); // for the dialogue! not movement related
  }
}

function handleKeyUp(event) {
  const direction = keyToDirection[event.key.toLowerCase()];
  if (direction) {
    held[direction] = false;
  }
}

function releaseAll() {
  held.left = false;
  held.right = false;
  held.up = false;
  held.down = false;
}

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", releaseAll);

// on-screen buttons
document.querySelectorAll("#dpad button").forEach(function (button) {
  const direction = button.dataset.direction;

  button.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    held[direction] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(function (eventName) {
    button.addEventListener(eventName, function () {
      held[direction] = false;
    });
  });
});
//working out frames 
let facing = "side"; // "side", "front", or "back"

function showPlayerFrame(dx, dy) {
  const player = document.getElementById("player");
  const moving = dx !== 0 || dy !== 0;

  // work out which way he faces (left/right wins over up/down)
  if (dx < 0) {
    facing = "side";
    player.style.transform = "scaleX(1)"; 
  } else if (dx > 0) {
    facing = "side";
    player.style.transform = "scaleX(-1)"; // mirroring the sprite
  } else if (dy < 0) {
    facing = "back";
    player.style.transform = "scaleX(1)";
  } else if (dy > 0) {
    facing = "front";
    player.style.transform = "scaleX(1)";
  }

  // turn the CSS classes on or off to match
  player.classList.toggle("face-front", facing === "front");
  player.classList.toggle("face-back", facing === "back");
  player.classList.toggle("walking", moving && facing === "side");
}
let lastTime = null;

function updatePlayer(time) {
  // seconds since the last frame (capped so a lag spike can't teleport the player)
  if (lastTime === null) {
    lastTime = time;
  }
  const seconds = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  const worldScreen = document.getElementById("world-screen");
  const canMove = worldScreen.classList.contains("active") && !dialogueOpen;

  let dx = 0; // -1 = left, 1 = right
  let dy = 0; // -1 = up, 1 = down
  if (canMove) {
    if (held.left) { dx = dx - 1; }
    if (held.right) { dx = dx + 1; }
    if (held.up) { dy = dy - 1; }
    if (held.down) { dy = dy + 1; }
  }

  if (dx !== 0 || dy !== 0) {
    playerX = playerX + dx * speed * seconds;
    playerY = playerY + dy * speed * seconds;

    const world = document.getElementById("world");
    playerX = Math.max(0, Math.min(playerX, world.clientWidth - playerSize));
    playerY = Math.max(0, Math.min(playerY, world.clientHeight - playerSize));

    placePlayer();
    checkCollision();
  } 
  showPlayerFrame(dx, dy);
  requestAnimationFrame(updatePlayer); // run again on the next frame
  }
requestAnimationFrame(updatePlayer);


// dialogue
let dialogueOpen = false; 
let choosing = false; 
let dialogueLines = []; // lines read
let dialogueIndex = 0; // I noticed indexing is similar across coding languages. I am also learning python so I can infer that 0 is the first index
let currentNpc = null; //the player's current interaction is null. 

// collision, similar to the enemy
//you can either speak to the cats, or neil. 
const npcs = [
  {
    id: "cats",
    getLines: function () { //calling the function to get the lines, to return them to the screen
      return [
        { speaker: "Pete and Monty", text: "Don't forget to change the litterbox." }
      ];
    }
  },
  {
    id: "neil",
    getLines: function () {
      if (hasSword) {
        // second interaction lines if the player talks to neil while having the sword.. 
        return [
          { speaker: "Neil", text: "We're counting on you, please go defeat that thing!" }
        ];
      }
      // first interaction  lines
      return [
        { speaker: "Neil", text: "Here, I have something for you. It will help you defeat our perturber." },
        { speaker: "Neil", text: "He seems to be guarding the litter box. Monty and Pete need you to help them. He's been there since..." },
        { speaker: "Neil", text: "Nevermind all of that. Take this Space Sword, and go!" }, // commas ensure that everything is added correctly.
        { speaker: "Neil", text: "(You got the Space Sword.)" }
      ];
    },
    afterTalk: function () {
      giveSword(); //added to inventory
    }
  },
  {
    id: "catlitter",
    getLines: function () {
      if (enemyAlive) {
        return [
          { speaker: "Litter Box", text: "Seems to be full of gold. The enemy spies treasure inside..." }
        ];
      }
      return [
        { speaker: "Litter Box", text: "You were able to defeat him. The cats are pleased." }
      ];
    },
    afterTalk: function () {
      if (!enemyAlive) {
        showScreen("win");
      }
    }
  }
];

//player standing next to the element with specific id.
function isNear(elementId) {
  const el = document.getElementById(elementId);
  const margin = 40; // works similar to padding
  if (!el) {
    return false; //if else
  }
  return (
    playerX < el.offsetLeft + el.offsetWidth + margin &&
    playerX + playerSize > el.offsetLeft - margin &&
    playerY < el.offsetTop + el.offsetHeight + margin &&
    playerY + playerSize > el.offsetTop - margin
  );
}


function findNearbyNpc() {
  return npcs.find(function (npc) {
    return isNear(npc.id);
  });
}

// the purpose interaction with the space cat Neil :)
function giveSword() {
  hasSword = true;
  document.getElementById("items-text").textContent = "Space Sword"; // items, and then the name of the sword
  document.getElementById("item-sword").hidden = false; // the sword is not hidden anymore after the interaction. 
}
function swingSword() {
  const sword = document.getElementById("battle-sword"); // pulls the item into the function
  sword.classList.remove("swing"); //swings
  void sword.offsetWidth; // animation can replay during battle
  sword.classList.add("swing");
}
// collision checking, talk button shown when nearby.
function updateTalkButton() {
  const talkBtn = document.getElementById("talk-btn");
  talkBtn.hidden = dialogueOpen || !findNearbyNpc(); //updated from just findcats to findnearbynpc, since later I added neil.
}
// most of this was assisted by Claude or the internet, since I do not have much experience with JavaScript and making npc dialogue. 
function showLine() {
  const line = dialogueLines[dialogueIndex];
  document.getElementById("dialogue-speaker").textContent = line.speaker;
  document.getElementById("dialogue-text").textContent = line.text;

  const isLast = dialogueIndex === dialogueLines.length - 1;
  choosing = isLast;
  document.getElementById("dialogue-next").hidden = isLast;
  document.getElementById("dialogue-choices").hidden = !isLast;
  //after the last piece of dialogue & player chooses a response, everything should now be hidden
}


function nextLine() {
  dialogueIndex = dialogueIndex + 1; //adds to the list, or the index of dialogue if there is more lines
  showLine();
}

//below i have utilized true and false statements to play if certain conditions are met. in this case, for the npcs
function openDialogue(npc) {
  dialogueOpen = true;
  currentNpc = npc; // the current speakers data
  dialogueLines = npc.getLines(); // the lines for the npc called in order.
  dialogueIndex = 0; //index begins at zero for the lines,
  document.getElementById("dialogue-box").hidden = false;
  showLine();
  updateTalkButton(); // talk button is updated for the lines progression
}

function closeDialogue() {
  const npc = currentNpc; 
  currentNpc = null;
  dialogueOpen = false;
  choosing = false;
  document.getElementById("dialogue-box").hidden = true; //the dialogue box will NOT show unless the player is close. thus, hidden = true
  updateTalkButton();
  if (npc && npc.afterTalk) {
    npc.afterTalk(); // after an npc talks, a world element changes
  }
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

  const npc = findNearbyNpc(); // this will check if the player is near an npc.
  if (npc) {
    openDialogue(npc); // dialogue box is called to open
  }
}

document.getElementById("talk-btn").addEventListener("click", interact);
document.getElementById("dialogue-next").addEventListener("click", nextLine);
document.getElementById("dialogue-ok").addEventListener("click", closeDialogue);
