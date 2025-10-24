// 游戏变量
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const soundBtn = document.getElementById('sound-btn');

// 游戏设置
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// 游戏状态
let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoop;
let speed = 150; // 初始速度
let lastDirection = { dx: 0, dy: 0 }; // 记录上一个方向

// 初始化游戏
function initGame() {
    // 初始化蛇
    snake = [
        {x: 10, y: 10}, // 蛇头
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    
    // 初始化食物位置
    const specialFood = placeSpecialFood();
    if (specialFood) {
        food = specialFood;
    } else {
        placeFood();
    }
    
    // 重置方向
    dx = 1;
    dy = 0;
    lastDirection = { dx: 0, dy: 0 };
    
    // 重置速度和分数
    speed = 150;
    score = 0;
    scoreDisplay.textContent = score;
    highScoreDisplay.textContent = highScore;
    
    // 清除游戏结束状态
    removeGameOver();
}

// 放置食物
function placeFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // 确保食物不在蛇身上
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            placeFood();
            break;
        }
    }
}

// 特殊食物（增加更多分数）
function placeSpecialFood() {
    // 10% 概率出现特殊食物
    if (Math.random() < 0.1) {
        return {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount),
            special: true
        };
    }
    return null;
}

// 绘制游戏元素
function drawGame() {
    // 清空画布
    ctx.fillStyle = '#0c1e3e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格背景
    ctx.strokeStyle = 'rgba(0, 255, 234, 0.1)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < tileCount; i++) {
        for (let j = 0; j < tileCount; j++) {
            ctx.strokeRect(i * gridSize, j * gridSize, gridSize, gridSize);
        }
    }
    
    // 绘制蛇
    snake.forEach((segment, index) => {
        if (index === 0) {
            // 蛇头
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
            
            // 蛇头高光效果
            ctx.fillStyle = '#66ff66';
            ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 4, gridSize - 8, gridSize - 8);
        } else {
            // 蛇身
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize, 
                segment.y * gridSize, 
                segment.x * gridSize + gridSize, 
                segment.y * gridSize + gridSize
            );
            gradient.addColorStop(0, '#00cc00');
            gradient.addColorStop(1, '#008800');
            ctx.fillStyle = gradient;
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
            
            // 蛇身边框
            ctx.strokeStyle = '#005500';
            ctx.lineWidth = 1;
            ctx.strokeRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
        }
    });
    
    // 绘制食物
    if (food.special) {
        // 特殊食物
        ctx.fillStyle = '#ff00ff';
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize/2,
            food.y * gridSize + gridSize/2,
            gridSize/2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 特殊食物高光效果
        ctx.fillStyle = '#ff66ff';
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize/3,
            food.y * gridSize + gridSize/3,
            gridSize/6,
            0,
            Math.PI * 2
        );
        ctx.fill();
    } else {
        // 普通食物
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize/2,
            food.y * gridSize + gridSize/2,
            gridSize/2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 食物高光效果
        ctx.fillStyle = '#ff6666';
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize/3,
            food.y * gridSize + gridSize/3,
            gridSize/6,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

// 移动蛇
function moveSnake() {
    // 创建新蛇头
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    // 将新头部添加到蛇数组开头
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        if (food.special) {
            score += 30; // 特殊食物获得更多分数
            // 播放特殊食物音效
            if (typeof soundManager !== 'undefined') {
                soundManager.play('specialEat');
            }
            // 增加速度
            if (speed > 50) {
                speed -= 5;
                clearInterval(gameLoop);
                gameLoop = setInterval(gameUpdate, speed);
            }
        } else {
            score += 10;
            // 播放普通食物音效
            if (typeof soundManager !== 'undefined') {
                soundManager.play('eat');
            }
        }
        scoreDisplay.textContent = score;
        
        // 放置新食物
        const specialFood = placeSpecialFood();
        if (specialFood) {
            food = specialFood;
        } else {
            placeFood();
        }
    } else {
        // 移除尾部（如果没有吃到食物）
        snake.pop();
    }
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查墙壁碰撞
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }
    
    // 检查自身碰撞
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 游戏循环
function gameUpdate() {
    if (!gameRunning) return;
    
    // 更新最后方向
    lastDirection = { dx, dy };
    
    moveSnake();
    
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    drawGame();
}

// 开始游戏
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gameLoop = setInterval(gameUpdate, speed);
        startBtn.textContent = "继续游戏";
    }
}

// 暂停游戏
function pauseGame() {
    gameRunning = !gameRunning;
    pauseBtn.textContent = gameRunning ? "暂停" : "继续";
}

// 重置游戏
function resetGame() {
    clearInterval(gameLoop);
    gameRunning = false;
    initGame();
    drawGame();
    startBtn.textContent = "开始游戏";
    pauseBtn.textContent = "暂停";
}

// 添加音效函数
function playSound(type) {
    // 在这里可以添加音效播放逻辑
    // 由于浏览器安全限制，需要用户交互才能播放音频
    console.log(`Playing sound: ${type}`);
}

// 游戏结束
function gameOver() {
    clearInterval(gameLoop);
    gameRunning = false;
    
    // 播放碰撞音效
    if (typeof soundManager !== 'undefined') {
        soundManager.play('collision');
    }
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreDisplay.textContent = highScore;
    }
    
    // 显示游戏结束界面
    showGameOver();
}

// 显示游戏结束界面
function showGameOver() {
    const gameOverDiv = document.createElement('div');
    gameOverDiv.className = 'game-over';
    gameOverDiv.id = 'game-over';
    gameOverDiv.innerHTML = `
        <h2>游戏结束!</h2>
        <p>最终得分: ${score}</p>
        <p>最高分: ${highScore}</p>
        <button class="restart-btn" onclick="resetGame()">再玩一次</button>
    `;
    document.querySelector('.game-container').appendChild(gameOverDiv);
}

// 移除游戏结束界面
function removeGameOver() {
    const gameOverDiv = document.getElementById('game-over');
    if (gameOverDiv) {
        gameOverDiv.remove();
    }
}

// 键盘控制
document.addEventListener('keydown', e => {
    // 不允许直接反向移动
    switch(e.key) {
        case 'ArrowUp':
            if (dy === 0 && lastDirection.dy !== 1) {
                dx = 0;
                dy = -1;
            }
            break;
        case 'ArrowDown':
            if (dy === 0 && lastDirection.dy !== -1) {
                dx = 0;
                dy = 1;
            }
            break;
        case 'ArrowLeft':
            if (dx === 0 && lastDirection.dx !== 1) {
                dx = -1;
                dy = 0;
            }
            break;
        case 'ArrowRight':
            if (dx === 0 && lastDirection.dx !== -1) {
                dx = 1;
                dy = 0;
            }
            break;
        case ' ': // 空格键暂停/继续
            pauseGame();
            break;
    }
});

// 按钮事件监听器
startBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('button');
    }
    startGame();
});

pauseBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('button');
    }
    pauseGame();
});

resetBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.play('button');
    }
    resetGame();
});

soundBtn.addEventListener('click', () => {
    if (typeof soundManager !== 'undefined') {
        soundManager.toggle();
        soundBtn.textContent = soundManager.enabled ? '🔊 音效' : '🔇 音效';
    }
});

// 初始化游戏
initGame();
drawGame();