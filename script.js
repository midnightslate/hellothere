// =====================
// SPRITES
// =====================
const walkSrc = "cat.gif";
const sitSrc = "cat-sitting.gif";

// =====================
// DOM ELEMENTS
// =====================
const cat = document.querySelector('.cat');
const heartSegments = document.querySelectorAll('.heart-segment');
const endMessage = document.getElementById("endMessage");
const flower = document.getElementById("flower");
const envelopeOverlay = document.getElementById("envelopeOverlay");
const questOverlay = document.getElementById("questOverlay");
const startQuestBtn = document.getElementById("startQuest");
const questHUD = document.getElementById("questHUD");

const bgMusic = document.getElementById("bgMusic");
const catchSound = document.getElementById("catchSound");
const victorySound = document.getElementById("victorySound");
const bgLetterMusic = document.getElementById("bgLetterMusic");
const characterSelectOverlay = document.getElementById("characterSelectOverlay");
const selectHeroBtn = document.getElementById("selectHeroBtn");

// =====================
// INITIAL STATE
// =====================
cat.src = sitSrc;

let catPosition = 50;
let filledHearts = 0;
let isFacingRight = true;
let heartInterval;
let idleTimeout;

// =====================
// CAT MOVEMENT
// =====================
function getCatBounds() {
    return cat.getBoundingClientRect();
}

function setWalking() {
    if (!cat.src.includes(walkSrc)) {
        cat.src = walkSrc;
    }
}

function setSitting() {
    if (!cat.src.includes(sitSrc)) {
        cat.src = sitSrc;
    }
}

document.addEventListener('keydown', (event) => {

    clearTimeout(idleTimeout);

    if (event.key === "ArrowLeft" && catPosition > 5) {
        catPosition -= 5;
        setWalking();

        if (isFacingRight) {
            cat.style.transform = "translateX(-50%) scaleX(-1)";
            isFacingRight = false;
        }

    } else if (event.key === "ArrowRight" && catPosition < 95) {
        catPosition += 5;
        setWalking();

        if (!isFacingRight) {
            cat.style.transform = "translateX(-50%) scaleX(1)";
            isFacingRight = true;
        }
    }

    cat.style.left = catPosition + "%";
});

document.addEventListener('keyup', (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        idleTimeout = setTimeout(setSitting, 150);
    }
});

// =====================
// HEART CREATION
// =====================
function createHeart() {
    if (filledHearts >= 9) return;

    const heart = document.createElement("img");
    heart.src = "heart.svg";
    heart.classList.add("heart");
    document.body.appendChild(heart);

    heart.style.left = Math.random() * 90 + "%";
    heart.style.top = "-40px";

    const fallSpeed = Math.random() * 5 + 5;

    let fallInterval = setInterval(() => {

        const heartBounds = heart.getBoundingClientRect();
        const catBounds = getCatBounds();

        // Remove if missed
        if (heartBounds.top > window.innerHeight - 50) {
            clearInterval(fallInterval);
            heart.remove();
        }

        // Collision
        if (
            heartBounds.bottom >= catBounds.top &&
            heartBounds.left < catBounds.right &&
            heartBounds.right > catBounds.left
        ) {
            clearInterval(fallInterval);

            heart.classList.add("collected");
            setTimeout(() => heart.remove(), 300);

            // 🔊 Catch sound
            catchSound.currentTime = 0;
            catchSound.volume = 0.5;
            catchSound.play();

            fillHeartBar();
        }

        heart.style.top = (heartBounds.top + fallSpeed) + "px";

    }, 50);
}

// =====================
// HEART BAR LOGIC
// =====================
function fillHeartBar() {

    if (filledHearts < 9) {
        heartSegments[filledHearts].classList.add("filled");
        filledHearts++;
    }

    if (filledHearts === 9) {
        completeQuest();
    }
}

// =====================
// QUEST COMPLETE
// =====================
function completeQuest() {

    stopHeartRain();
    clearRemainingHearts();

    // Stop gameplay music
    bgMusic.pause();
    bgMusic.currentTime = 0;

    // Play victory sound
    victorySound.currentTime = 3; 
    victorySound.volume = 0.7;
    victorySound.play().catch(err => console.log("Victory blocked:", err));

    showEndMessage();
}

// =====================
// CLEANUP
// =====================
function stopHeartRain() {
    clearInterval(heartInterval);
}

function clearRemainingHearts() {
    document.querySelectorAll('.heart').forEach(heart => {
        heart.classList.add("clear-out");
        setTimeout(() => heart.remove(), 500);
    });
}

// =====================
// END MESSAGE + FLOWER
// =====================
function showEndMessage() {

    setTimeout(() => {
        endMessage.classList.add("visible");
    }, 400);

    setTimeout(() => {
        flower.classList.add("show");
    }, 900);
}

// =====================
// FLOWER CLICK → LETTER
// =====================
flower.addEventListener("click", () => {

    // Stop victory sound if still playing
    victorySound.pause();
    victorySound.currentTime = 0;

    envelopeOverlay.classList.add("show");

    // Start letter music
    bgLetterMusic.volume = 0;
    bgLetterMusic.play();

    let fadeIn = setInterval(() => {
        if (bgLetterMusic.volume < 0.4) {
            bgLetterMusic.volume += 0.02;
        } else {
            clearInterval(fadeIn);
        }
    }, 100);
});
// =====================
// START QUEST
// =====================

startQuestBtn.addEventListener("click", () => {
    questOverlay.style.display = "none";
    characterSelectOverlay.style.display = "flex";
});

selectHeroBtn.addEventListener("click", () => {
    characterSelectOverlay.style.display = "none";

    // Optional dramatic pause
    setTimeout(() => {
        setWalking();
        heartInterval = setInterval(createHeart, 2000);
        questHUD.classList.add("show");
        bgMusic.play().catch(() => {});
    }, 500);
});
