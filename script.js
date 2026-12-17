
// =====================================
// MINESWEEPER: ROGUELIKE
// =====================================

// GAME SETTINGS
const ROWS = 9;
const COLS = 9;
let TOTAL_MINES = 10;
const REWARD_PER_CELL = 5;
const CLEAR_REWARD = 50;

// GAME VARIABLES
let board = [];
let gold = 0;
let level = 1;
let revealedCount = 0;
let flagCount = 0;
let gameOver = false;
let firstClick = true;
let timer = 0;
let timerInterval = null;
let pendingPenalty = 0;
let penaltyActive = false;

// INVENTORY SYSTEM

let inventory = {
    safeReveal: 0,
    mineDetector: 0,
    shield: 0,
    goldBonus: 0,
    endingTicket: 0,
    specialEndingTicket: 0
};

// Ending Collection
const endingVideos = [
    {
        id: 1,
        title: "ENDING 1",
        video: "ending1.mp4"
    },
    {
        id: 2,
        title: "ENDING 2",
        video: "ending2.mp4"
    },
    {
        id: 3,
        title: "ENDING 3",
        video: "ending3.mp4"
    }
];

const specialEnding = {
    title: "SPECIAL ENDING",
    video: "special-ending.mp4"
};

// Reset Ending history whenever the page is refreshed
localStorage.removeItem("viewedEndings");
localStorage.removeItem("specialEndingUnlocked");

// Reset Ending data
let viewedEndings = [];

let specialEndingUnlocked = false;

function playRandomEnding() {
    const randomIndex = Math.floor(
        Math.random() * endingVideos.length
    );

    const ending = endingVideos[randomIndex];

    showEnding(ending.title, ending.video);

    // บันทึกฉากจบที่เคยดู
    if (!viewedEndings.includes(ending.id)) {
        viewedEndings.push(ending.id);

        localStorage.setItem(
            "viewedEndings",
            JSON.stringify(viewedEndings)
        );
    }

    checkSpecialEndingUnlock();
}

function checkSpecialEndingUnlock() {
    if (viewedEndings.length >= 3 && !specialEndingUnlocked) {
        specialEndingUnlocked = true;

        localStorage.setItem(
            "specialEndingUnlocked",
            "true"
        );

        document.getElementById(
            "special-ending-shop-item"
        ).style.display = "block";

        document.getElementById("game-message").textContent =
            "🌟 SPECIAL ENDING UNLOCKED!";
    }
}

function showEnding(title, videoPath) {
    const modal = document.getElementById("ending-modal");
    const video = document.getElementById("ending-video");

    document.getElementById("ending-title").textContent = title;

    video.src = videoPath;
    video.load();

    modal.classList.add("active");

    video.play().catch(error => {
        console.log("Video playback requires user interaction:", error);
    });
}

// ACTIVE EFFECTS

let shieldCharges = 0;
let goldMultiplier = 1;
let detectorMode = false;



// =====================================
// START GAME
// =====================================


function startGame() {
    clearInterval(timerInterval);

    // Reset game board
    board = [];
    gold = 1000000000000000000;
    level = 1;
    TOTAL_MINES = 10;
    revealedCount = 0;
    flagCount = 0;
    gameOver = false;
    firstClick = true;
    timer = 0;

    // Reset inventory
    inventory = {
        safeReveal: 0,
        mineDetector: 0,
        shield: 0,
        goldBonus: 0,
        endingTicket: 0,
        specialEndingTicket: 0
    };

    // Reset effects
    shieldCharges = 0;
    goldMultiplier = 1;
    detectorMode = false;

    // Reset shop prices
    purchaseCounts = {
        safeReveal: 0,
        mineDetector: 0,
        shield: 0,
        goldBonus: 0,
        endingTicket: 0,
        specialEndingTicket: 0
    };

    // Update display
    document.getElementById("level").textContent = level;
    document.getElementById("mines").textContent = TOTAL_MINES;
    updateGold();
    updateInventory();
    updateShopGold();
    updateShopPrices();
    updateEndingShop();
    document.getElementById("timer").textContent = "0";
    document.getElementById("game-message").textContent = "";
    document.getElementById("shop-message").textContent = "";

    // Close shop if open
    document.getElementById("shop-modal").classList.remove("active");
    

    createBoard();
    renderBoard();
}



// =====================================
// CREATE BOARD
// =====================================

function createBoard() {

    for (let r = 0; r < ROWS; r++) {

        let row = [];

        for (let c = 0; c < COLS; c++) {

            row.push({
                mine: false,
                revealed: false,
                flagged: false,
                adjacentMines: 0
            });

        }

        board.push(row);
    }
}


// =====================================
// PLACE MINES
// =====================================

function placeMines(safeRow, safeCol) {

    let placed = 0;

    while (placed < TOTAL_MINES) {

        const r = Math.floor(Math.random() * ROWS);
        const c = Math.floor(Math.random() * COLS);

        // Do not place a mine on the first clicked cell
        if (r === safeRow && c === safeCol) {
            continue;
        }

        if (!board[r][c].mine) {

            board[r][c].mine = true;
            placed++;

        }
    }

    calculateNumbers();
}


// =====================================
// CALCULATE ADJACENT MINES
// =====================================

function calculateNumbers() {

    for (let r = 0; r < ROWS; r++) {

        for (let c = 0; c < COLS; c++) {

            if (board[r][c].mine) continue;

            let count = 0;

            for (let dr = -1; dr <= 1; dr++) {

                for (let dc = -1; dc <= 1; dc++) {

                    const nr = r + dr;
                    const nc = c + dc;

                    if (
                        nr >= 0 && nr < ROWS &&
                        nc >= 0 && nc < COLS &&
                        board[nr][nc].mine
                    ) {
                        count++;
                    }
                }
            }

            board[r][c].adjacentMines = count;
        }
    }
}


// =====================================
// RENDER BOARD
// =====================================

function renderBoard() {

    const gameBoard = document.getElementById("game-board");
    gameBoard.innerHTML = "";

    for (let r = 0; r < ROWS; r++) {

        for (let c = 0; c < COLS; c++) {

            const cell = board[r][c];

            const button = document.createElement("button");

            button.className = "cell";
            button.type = "button";

            // Revealed cells
            if (cell.revealed) {

                button.classList.add("revealed");

                if (cell.mine) {

                    button.textContent = "💣";

                } else if (cell.adjacentMines > 0) {

                    button.textContent = cell.adjacentMines;

                    button.classList.add(
                        "num-" + cell.adjacentMines
                    );

                }

            }

            // Flagged cells
            else if (cell.flagged) {

                button.textContent = "🚩";

            }

            // Mouse controls
            button.addEventListener("click", () => {
                revealCell(r, c);
            });

            button.addEventListener("contextmenu", (event) => {

                event.preventDefault();
                toggleFlag(r, c);

            });

            gameBoard.appendChild(button);
        }
    }
}


// =====================================
// REVEAL CELL
// =====================================



function revealCell(r, c) {
    if (gameOver) return;

    const cell = board[r][c];

    if (cell.revealed || cell.flagged) return;

    if (firstClick) {
        placeMines(r, c);
        firstClick = false;
        startTimer();
    }

    // Mine Detector
    if (detectorMode) {
        detectorMode = false;

        if (cell.mine) {
            document.getElementById("game-message").textContent =
                "💣 Mine detected! This tile is dangerous.";
        } else {
            document.getElementById("game-message").textContent =
                "Safe! This tile has no mine.";
        }

        updateInventory();
        return;
    }

    // เจอระเบิด
    if (cell.mine) {

        // มี Shield
        if (shieldCharges > 0) {
            shieldCharges--;

            // ใช้ Shield และปักธงให้ระเบิดที่พบโดยอัตโนมัติ
            cell.flagged = true;
            flagCount++;

            document.getElementById("game-message").textContent =
                "🛡️ Shield protected you! Mine has been flagged.";

            updateInventory();
            renderBoard();
            return;
        }

        // ไม่มี Shield = แพ้
        loseGame();
        renderBoard();
        return;
    }

    // ช่องปลอดภัย
    revealSafeCell(r, c);
    renderBoard();
}



// =====================================
// REVEAL SAFE CELL
// =====================================


function revealSafeCell(r, c) {
    // ตรวจสอบว่าพิกัดอยู่นอกกระดานหรือไม่
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) {
        return;
    }

    const cell = board[r][c];

    // ไม่เปิดช่องที่เปิดแล้ว เป็นระเบิด หรือถูกปักธง
    if (cell.revealed || cell.mine || cell.flagged) {
        return;
    }

    // เปิดช่องนี้
    cell.revealed = true;
    revealedCount++;

    // เพิ่มเงิน
    gold += REWARD_PER_CELL * goldMultiplier;
    updateGold();

    // ถ้ามีตัวเลข ให้หยุดการเปิดต่อเนื่อง
    if (cell.adjacentMines > 0) {
        return;
    }

    // ถ้าไม่มีตัวเลข ให้เปิดช่องรอบ ๆ ทั้ง 8 ทิศทาง
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;

            revealSafeCell(r + dr, c + dc);
        }
    }
}



// =====================================
// FLAG SYSTEM
// =====================================


function toggleFlag(r, c) {
    if (gameOver) return;

    const cell = board[r][c];

    if (cell.revealed) return;

    if (cell.flagged) {
        cell.flagged = false;
        flagCount--;
    } else {
        cell.flagged = true;
        flagCount++;
    }

    renderBoard();
}



// =====================================
// GOLD SYSTEM
// =====================================

function updateGold() {

    document.getElementById("gold").textContent =
        gold + " G";

}


// =====================================
// TIMER
// =====================================

function startTimer() {

    timerInterval = setInterval(() => {

        if (gameOver) return;

        timer++;

        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;

        document.getElementById("timer").textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");

    }, 1000);

}


// =====================================
// WIN SYSTEM
// =====================================

function checkWin() {
    // เปลี่ยนมาใช้ปุ่ม FINISH ROUND แทน
}


// =====================================
// LOSE SYSTEM
// =====================================

function loseGame() {

    gameOver = true;

    clearInterval(timerInterval);

    // Reveal all mines
    for (let r = 0; r < ROWS; r++) {

        for (let c = 0; c < COLS; c++) {

            if (board[r][c].mine) {
                board[r][c].revealed = true;
            }
        }
    }

    document.getElementById("game-message").textContent =
        "💥 GAME OVER! You hit a mine.";

    // Reset run resources
    gold = 0;
    level = 1;

    inventory = {
        safeReveal: 0,
        mineDetector: 0,
        shield: 0,
        goldBonus: 0,
        endingTicket: 0,
        specialEndingTicket: 0
    };

    shieldCharges = 0;
    goldMultiplier = 1;
    detectorMode = false;

    purchaseCounts = {
        safeReveal: 0,
        mineDetector: 0,
        shield: 0,
        goldBonus: 0,
        endingTicket: 0,
        specialEndingTicket: 0
    };

    goldMultiplier = 1;

    updateGold();
    updateInventory();

}


// =====================================
// NEW GAME BUTTON
// =====================================

document.getElementById("restart-button").addEventListener(
    "click",
    () => {

        level = 1;
        startGame();

    }
);


// =====================================
// INITIALIZE GAME
// =====================================


// =====================================
// SHOP OPEN / CLOSE
// =====================================

const shopModal = document.getElementById("shop-modal");

document.getElementById("shop-button").addEventListener("click", () => {
    if (gameOver) return;

    shopModal.classList.add("active");
    updateShopGold();
    updateShopPrices();
});

document.getElementById("close-shop").addEventListener("click", () => {

    shopModal.classList.remove("active");

});


// =====================================
// SHOP GOLD DISPLAY
// =====================================

function updateShopGold() {

    document.getElementById("shop-gold").textContent = gold;

}


// =====================================
// BUY ITEMS
// =====================================


const basePrices = {
    safeReveal: 40,
    mineDetector: 60,
    shield: 100,
    goldBonus: 80,
    endingTicket: 10000,
    specialEndingTicket: 50000
};

// จำนวนครั้งที่ซื้อสินค้าแต่ละชนิด
let purchaseCounts = {
    safeReveal: 0,
    mineDetector: 0,
    shield: 0,
    goldBonus: 0,
    endingTicket: 0,
    specialEndingTicket: 0
};

// คำนวณราคาปัจจุบัน
function getItemPrice(item) {
    return Math.ceil(
        basePrices[item] * Math.pow(1.5, purchaseCounts[item])
    );
}




function buyItem(item) {
    if (basePrices[item] === undefined) return;
    if (gameOver) return;

    const price = getItemPrice(item);

    if (gold < price) {
        document.getElementById("shop-message").textContent =
            "Not enough Gold!";
        return;
    }

    // หักเงิน
    gold -= price;

    // เพิ่มจำนวนครั้งที่ซื้อ
    purchaseCounts[item]++;

    // เพิ่มจำนวนสินค้าใน Inventory
    inventory[item]++;

    updateGold();
    updateShopGold();
    updateShopPrices();
    updateInventory();

    document.getElementById("shop-message").textContent =
        "Purchase successful!";
}



startGame();


// =====================================
// INVENTORY DISPLAY
// =====================================

const itemNames = {
    safeReveal: "Safe Reveal",
    mineDetector: "Mine Detector",
    shield: "Shield",
    goldBonus: "Gold Bonus",
    endingTicket: "🎬 Ending Ticket",
    specialEndingTicket: "🌟 Special Ending Ticket"
};

function updateInventory() {

    const inventoryElement =
        document.getElementById("inventory");

    inventoryElement.innerHTML = "";

    let hasItems = false;

    for (const item in inventory) {

        if (inventory[item] <= 0) continue;

        hasItems = true;

        const itemBox = document.createElement("div");
        itemBox.className = "inventory-item";

        const name = document.createElement("span");
        name.textContent =
            `${itemNames[item]} x${inventory[item]}`;

        const useButton = document.createElement("button");
        useButton.textContent = "USE";

        useButton.addEventListener("click", () => {
            useItem(item);
        });

        itemBox.appendChild(name);
        itemBox.appendChild(useButton);

        inventoryElement.appendChild(itemBox);
    }

    if (!hasItems) {
        inventoryElement.textContent = "No items yet";
    }

    const activeStatus = document.createElement("p");

    activeStatus.className = "active-effects";

    if (shieldCharges > 0) {
        activeStatus.textContent +=
            `Shield: ${shieldCharges} charge(s) `;
    }

    if (goldMultiplier > 1) {
        activeStatus.textContent +=
            `Gold Bonus: ${goldMultiplier} `;
    }

    if (detectorMode) {
        activeStatus.textContent +=
            "Detector: Select a tile ";
    }

    if (activeStatus.textContent) {
        inventoryElement.appendChild(activeStatus);
    }

    

}


// =====================================
// ITEM EFFECT SYSTEM
// =====================================

function useItem(item) {

    if (gameOver) return;

    // ใช้ Ending Ticket
    if (item === "endingTicket") {
        if (inventory.endingTicket <= 0) return;

        inventory.endingTicket--;

        updateInventory();
        playRandomEnding();
        return;
    }

    // ใช้ Special Ending Ticket
    if (item === "specialEndingTicket") {
        if (inventory.specialEndingTicket <= 0) return;

        inventory.specialEndingTicket--;

        updateInventory();

        showEnding(
            specialEnding.title,
            specialEnding.video
        );

        return;
    }

    if (inventory[item] <= 0) return;

    // SAFE REVEAL
    if (item === "safeReveal") {

        // Initialize board if this is the first action
        if (firstClick) {

            const r = Math.floor(Math.random() * ROWS);
            const c = Math.floor(Math.random() * COLS);

            placeMines(r, c);
            firstClick = false;
            startTimer();
        }

        let safeCells = [];

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {

                const cell = board[r][c];

                if (!cell.mine && !cell.revealed && !cell.flagged) {
                    safeCells.push({ r, c });
                }
            }
        }

        if (safeCells.length === 0) return;

        const target =
            safeCells[Math.floor(Math.random() * safeCells.length)];

        inventory.safeReveal--;

        revealSafeCell(target.r, target.c);

        renderBoard();
        checkWin();

        document.getElementById("game-message").textContent =
            "Safe Reveal activated!";

    }


    // MINE DETECTOR
    else if (item === "mineDetector") {

        if (firstClick) {

            document.getElementById("game-message").textContent =
                "Open your first tile before using Mine Detector!";

            return;
        }

        inventory.mineDetector--;

        detectorMode = true;

        document.getElementById("game-message").textContent =
            "Mine Detector: Click a tile to inspect it!";

    }


    // PROTECTION SHIELD
    else if (item === "shield") {

        inventory.shield--;

        shieldCharges++;

        document.getElementById("game-message").textContent =
            "Protection Shield activated!";

    }


    // GOLD BONUS
    else if (item === "goldBonus") {

        inventory.goldBonus--;

        goldMultiplier += 1;

        document.getElementById("game-message").textContent =
            "Gold Bonus activated! Gold x2";

    }

    updateInventory();

}


function updateShopPrices() {
    document.getElementById("price-safeReveal").textContent =
        getItemPrice("safeReveal") + " G";

    document.getElementById("price-mineDetector").textContent =
        getItemPrice("mineDetector") + " G";

    document.getElementById("price-shield").textContent =
        getItemPrice("shield") + " G";

    document.getElementById("price-goldBonus").textContent =
        getItemPrice("goldBonus") + " G";
    
    document.getElementById("price-endingTicket").textContent =
        getItemPrice("endingTicket");

    document.getElementById("price-specialEndingTicket").textContent =
        getItemPrice("specialEndingTicket");
}


document.getElementById("finish-button").addEventListener("click", finishRound);


function finishRound() {
    if (gameOver || penaltyActive) return;

    if (firstClick) {
        document.getElementById("game-message").textContent =
            "Please open the first tile before finishing!";
        return;
    }

    let correctFlags = 0;

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = board[r][c];

            if (cell.mine && cell.flagged) {
                correctFlags++;
            }
        }
    }

    const missingMines = TOTAL_MINES - correctFlags;

    if (missingMines <= 0) {
        completeLevel();
        return;
    }

    // จำนวนสิ่งที่สามารถเสียได้
    const goldStacks = Math.floor((goldMultiplier - 1) / 2);

    const availableSacrifices =
        inventory.safeReveal +
        inventory.mineDetector +
        inventory.shield +
        shieldCharges +
        inventory.goldBonus +
        goldStacks;

    // ถ้าของไม่พอสำหรับจ่ายค่าปรับ ให้แพ้ทันที
    if (availableSacrifices < missingMines) {
        document.getElementById("game-message").textContent =
            "Not enough items or buffs! GAME OVER!";

        loseGame();
        return;
    }

    pendingPenalty = missingMines;
    penaltyActive = true;

    document.getElementById("finish-button").disabled = true;

    showPenaltyOptions();
}


function showPenaltyOptions() {
    const modal = document.getElementById("penalty-modal");
    const options = document.getElementById("penalty-options");

    document.getElementById("penalty-description").textContent =
        `You must sacrifice ${pendingPenalty} item(s) or buff stack(s).`;

    options.innerHTML = "";

    const choices = [
        {
            id: "safeReveal",
            name: "Safe Reveal",
            count: inventory.safeReveal,
            type: "item"
        },
        {
            id: "mineDetector",
            name: "Mine Detector",
            count: inventory.mineDetector,
            type: "item"
        },
        {
            id: "shield",
            name: "Shield Item",
            count: inventory.shield,
            type: "item"
        },
        {
            id: "shieldCharge",
            name: "Shield Charge",
            count: shieldCharges,
            type: "charge"
        },
        {
            id: "goldBonus",
            name: "Gold Bonus Item",
            count: inventory.goldBonus,
            type: "item"
        },
        {
            id: "goldMultiplier",
            name: `Gold Multiplier (×${goldMultiplier})`,
            count: Math.floor((goldMultiplier - 1) / 2),
            type: "buff"
        }
    ];

    choices.forEach(choice => {
        if (choice.count <= 0) return;

        const row = document.createElement("div");
        row.className = "penalty-option";

        row.innerHTML = `
            <div>
                <strong>${choice.name}</strong>
                <span> ×${choice.count}</span>
            </div>
            <button type="button">SACRIFICE</button>
        `;

        row.querySelector("button").addEventListener("click", () => {
            sacrificeItem(choice.id, choice.type);
        });

        options.appendChild(row);
    });

    document.getElementById("penalty-message").textContent =
        `Remaining sacrifices: ${pendingPenalty}`;

    modal.classList.add("active");
}


function sacrificeItem(item, type) {
    if (!penaltyActive || pendingPenalty <= 0) return;

    if (type === "item") {
        if (inventory[item] <= 0) return;

        inventory[item]--;
    }

    if (type === "charge") {
        if (shieldCharges <= 0) return;

        shieldCharges--;
    }

    if (type === "buff") {
        if (goldMultiplier <= 1) return;

        goldMultiplier -= 2;
    }

    pendingPenalty--;

    updateInventory();

    if (pendingPenalty <= 0) {
        penaltyActive = false;

        document.getElementById("penalty-modal")
            .classList.remove("active");

        document.getElementById("finish-button").disabled = false;

        completeLevel();
        return;
    }

    showPenaltyOptions();
}



function completeLevel() {
    clearInterval(timerInterval);

    gameOver = true;
    penaltyActive = false;

    // รับรางวัลเมื่อผ่านด่าน
    gold += CLEAR_REWARD;

    updateGold();
    updateInventory();

    document.getElementById("game-message").textContent =
        `🎉 LEVEL ${level} CLEARED!`;

    // ซ่อนปุ่ม Finish
    document.getElementById("finish-button").style.display = "none";

    // ไปด่านถัดไปทันที
    startNextLevel();
}



function startNextLevel() {
    clearInterval(timerInterval);

    // เพิ่ม Level
    level++;

    // เพิ่มจำนวนระเบิด
    TOTAL_MINES = Math.min(10 + (level - 1) * 2, 40);

    // รีเซ็ตข้อมูลกระดาน
    board = [];
    revealedCount = 0;
    flagCount = 0;
    gameOver = false;
    firstClick = true;
    timer = 0;

    // รีเซ็ตตัวจับเวลา
    document.getElementById("timer").textContent = "0";

    // อัปเดตข้อมูล Level และระเบิด
    document.getElementById("level").textContent = level;
    document.getElementById("mines").textContent = TOTAL_MINES;

    // ล้างข้อความ
    document.getElementById("game-message").textContent = "";

    // ตั้งค่าปุ่ม
    document.getElementById("finish-button").style.display = "block";
    document.getElementById("finish-button").disabled = false;

    // ปิดหน้าต่าง Penalty
    document.getElementById("penalty-modal").classList.remove("active");

    // สร้างกระดานใหม่
    createBoard();
    renderBoard();

    // อัปเดตข้อมูลอื่น
    updateGold();
    updateInventory();
    updateShopGold();
    updateShopPrices();
}

document.getElementById("finish-button")
    .addEventListener("click", finishRound);

document.getElementById("close-ending").addEventListener("click", () => {
    const video = document.getElementById("ending-video");

    video.pause();
    video.removeAttribute("src");
    video.load();

    document.getElementById("ending-modal").classList.remove("active");
});

function updateEndingShop() {
    const specialItem = document.getElementById(
        "special-ending-shop-item"
    );

    if (specialItem) {
        specialItem.style.display =
            specialEndingUnlocked ? "block" : "none";
    }
}

updateEndingShop();
