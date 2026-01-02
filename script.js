// Get canvas and context
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');

// Game variables
const gridSize = 20;
const tileCount = canvas.width / gridSize;
let snake = [
    { x: 10, y: 10 }
];
let food = { x: 5, y: 5 };
let dx = 0;
let dy = 0;
let score = 0;
let gameSpeed = 100; // milliseconds
let gameRunning = false;
let gameLoop;

// Get DOM elements
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('start-btn');
const resetButton = document.getElementById('reset-btn');

// Colors
const snakeColor = '#4CAF50';
const snakeHeadColor = '#388E3C';
const foodColor = '#F44336';
const gridColor = '#333';

// Initialize game
function initGame() {
    snake = [{ x: 10, y: 10 }];
    generateFood();
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameRunning = false;
    clearInterval(gameLoop);
}

// Generate food at random position
function generateFood() {
    food.x = Math.floor(Math.random() * tileCount);
    food.y = Math.floor(Math.random() * tileCount);
    
    // Make sure food doesn't spawn on snake
    for (let i = 0; i < snake.length; i++) {
        if (food.x === snake[i].x && food.y === snake[i].y) {
            generateFood();
            break;
        }
    }
}

// Draw game elements
function draw() {
    // Clear canvas
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = gridColor;
    for (let i = 0; i < tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Draw food
    ctx.fillStyle = foodColor;
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    
    // Draw snake
    for (let i = 0; i < snake.length; i++) {
        // Use different color for head
        ctx.fillStyle = i === 0 ? snakeHeadColor : snakeColor;
        ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize, gridSize);
        
        // Add border to snake segments
        ctx.strokeStyle = '#222';
        ctx.strokeRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize, gridSize);
    }
}

// Update game state
function update() {
    // Move snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check for wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Check for self collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check for food collision
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score++;
        scoreElement.textContent = score;
        
        // Generate new food
        generateFood();
        
        // Increase speed slightly
        if (score % 5 === 0 && gameSpeed > 50) {
            gameSpeed -= 5;
            clearInterval(gameLoop);
            gameLoop = setInterval(gameStep, gameSpeed);
        }
    } else {
        // Remove tail if no food eaten
        snake.pop();
    }
}

// Game step function
function gameStep() {
    update();
    draw();
}

// Game over function
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    // Display game over message
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = '30px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 15);
    
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('Press Start to play again', canvas.width / 2, canvas.height / 2 + 50);
}

// Event listeners for keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    // Prevent reverse direction
    switch (e.key) {
        case 'ArrowUp':
            if (dy !== 1) { // Not going down
                dx = 0;
                dy = -1;
            }
            break;
        case 'ArrowDown':
            if (dy !== -1) { // Not going up
                dx = 0;
                dy = 1;
            }
            break;
        case 'ArrowLeft':
            if (dx !== 1) { // Not going right
                dx = -1;
                dy = 0;
            }
            break;
        case 'ArrowRight':
            if (dx !== -1) { // Not going left
                dx = 1;
                dy = 0;
            }
            break;
    }
});

// Start button event listener
startButton.addEventListener('click', () => {
    if (!gameRunning) {
        if (score > 0) {
            initGame();
        }
        gameRunning = true;
        dx = 1; // Start moving right
        dy = 0;
        gameLoop = setInterval(gameStep, gameSpeed);
    }
});

// Reset button event listener
resetButton.addEventListener('click', () => {
    initGame();
    draw();
});

// Initialize game on load
window.onload = () => {
    initGame();
    draw();
};