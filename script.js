const CONFIG = {
    easy: { rows: 4, cols: 4 },
    medium: { rows: 4, cols: 6 },
    hard: { rows: 6, cols: 6 }
};

const THEMES = {
    emoji: ['🔥', '⭐', '🍀', '💎', '🌈', '🌙', '☀️', '🍎', '⚽', '🎨', '🚀', '🎸', '🍦', '🍕', '🦁', '🤖', '👾', '👑'],
    animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦'],
    fashion: ['👟', '👜', '🕶️', '👗', '⌚', '💎', '🧢', '👕', '💄', '🧥', '🧣', '🧤', '👠', '👢', '💍', '💼', '👖', '👔']
};

const sounds = {
    start: document.getElementById('snd-start'),
    win: document.getElementById('snd-win'),
    lose: document.getElementById('snd-lose'),
    flip: document.getElementById('snd-flip'),
    match: document.getElementById('snd-match')
};

let flippedCards = [];
let moves = 0;
let timerInterval;
let timeLeft = 0;

function startGame() {
    // 1. Clear any existing timer immediately
    clearInterval(timerInterval);

    // 2. Unlock audio for mobile browsers
    Object.values(sounds).forEach(s => { 
        if(s) { s.play().then(() => { s.pause(); s.currentTime = 0; }).catch(() => {}); } 
    });

    const diff = document.getElementById('difficulty').value;
    const theme = document.getElementById('theme').value;
    const chosenTime = parseInt(document.getElementById('timeLimit').value);
    const { rows, cols } = CONFIG[diff];
    
    // 3. Reset State & UI
    moves = 0;
    timeLeft = chosenTime;
    flippedCards = [];
    document.getElementById('moveCount').innerText = moves;
    document.getElementById('winPopup').style.display = 'none';
    document.getElementById('timer').classList.remove('low-time'); // Reset color
    
    if(sounds.start) sounds.start.play();

    updateTimerDisplay();
    
    // 4. Build Deck
    const pairCount = (rows * cols) / 2;
    const selectedIcons = THEMES[theme].slice(0, pairCount);
    const deck = [...selectedIcons, ...selectedIcons].sort(() => Math.random() - 0.5);

    const board = document.getElementById('gameBoard');
    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    board.innerHTML = '';

    deck.forEach(icon => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `<div class="card-back">?</div><div class="card-front">${icon}</div>`;
        card.onclick = () => flipCard(card);
        board.appendChild(card);
    });

    startCountdown();
    displayLeaderboard();
}

function startCountdown() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        // Intensity warning at 30 seconds
        if (timeLeft === 30) {
            document.getElementById('timer').classList.add('low-time');
        }

        if (timeLeft <= 0) endGame(false);
    }, 1000);
}

function updateTimerDisplay() {
    let m = Math.floor(timeLeft / 60);
    let s = timeLeft % 60;
    document.getElementById('timer').innerText = `${m}:${s < 10 ? '0' : ''}${s}`;
}

function flipCard(card) {
    if (flippedCards.length < 2 && !card.classList.contains('flipped')) {
        if(sounds.flip) sounds.flip.play();
        card.classList.add('flipped');
        flippedCards.push(card);
        
        if (flippedCards.length === 2) {
            moves++;
            document.getElementById('moveCount').innerText = moves;
            checkMatch();
        }
    }
}

function checkMatch() {
    const [c1, c2] = flippedCards;
    if (c1.querySelector('.card-front').innerText === c2.querySelector('.card-front').innerText) {
        if(sounds.match) sounds.match.play();
        flippedCards = [];
        checkWin();
    } else {
        setTimeout(() => {
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            flippedCards = [];
        }, 800);
    }
}

function checkWin() {
    const total = document.querySelectorAll('.card').length;
    const flipped = document.querySelectorAll('.card.flipped').length;
    if (total === flipped) endGame(true);
}

function endGame(isWin) {
    clearInterval(timerInterval);
    const popup = document.getElementById('winPopup');
    const title = document.getElementById('modalTitle');
    const saveBtn = document.getElementById('saveBtn');

    if (isWin) {
        if(sounds.win) sounds.win.play();
        title.innerText = "🎉 Victory!";
        saveBtn.style.display = "inline-block";
    } else {
        if(sounds.lose) sounds.lose.play();
        title.innerText = "⌛ Time's Up!";
        saveBtn.style.display = "none";
    }

    document.getElementById('finalMoves').innerText = moves;
    document.getElementById('finalTime').innerText = document.getElementById('timer').innerText;
    popup.style.display = 'flex';
}

function saveScore() {
    const name = document.getElementById('playerName').value || "Player";
    let scores = JSON.parse(localStorage.getItem('dewiseScores')) || [];
    // We save "Time Taken" (Chosen - Left) instead of Time Left for better ranking
    scores.push({ name, moves, time: timeLeft });
    scores.sort((a, b) => a.moves - b.moves);
    localStorage.setItem('dewiseScores', JSON.stringify(scores.slice(0, 5)));
    displayLeaderboard();
    closePopup();
}

function displayLeaderboard() {
    const scores = JSON.parse(localStorage.getItem('dewiseScores')) || [];
    const container = document.getElementById('leaderboard');
    if(scores.length === 0) {
        container.innerHTML = "<p style='text-align:center; opacity:0.6; font-size:0.8rem;'>No champions yet.</p>";
        return;
    }
    container.innerHTML = `<h3>🏆 Top Champions</h3>` + scores.map(s => `
        <div class="score-row"><span>${s.name}</span><strong>${s.moves} moves</strong></div>
    `).join('');
}

function closePopup() { document.getElementById('winPopup').style.display = 'none'; }

// Attach event listener via JS to keep HTML clean
document.getElementById('startBtn').addEventListener('click', startGame);
window.onload = displayLeaderboard;
