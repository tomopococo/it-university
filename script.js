const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const healthEl = document.getElementById("health");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const startButton = document.getElementById("startButton");

const game = {
  running: false,
  score: 0,
  health: 100,
  lastTime: 0,
  spawnTimer: 0,
  spawnInterval: 1200,
};

const player = {
  x: 140,
  y: canvas.height / 2,
  width: 140,
  height: 70,
  speed: 320,
};

const bullets = [];
const enemies = [];
const keys = new Set();

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const resetGame = () => {
  game.score = 0;
  game.health = 100;
  game.lastTime = 0;
  game.spawnTimer = 0;
  game.spawnInterval = 1200;
  bullets.length = 0;
  enemies.length = 0;
  player.x = 140;
  player.y = canvas.height / 2;
  updateHud();
};

const updateHud = () => {
  scoreEl.textContent = `スコア: ${game.score}`;
  healthEl.textContent = `HP: ${game.health}`;
};

const spawnEnemy = () => {
  const size = 40 + Math.random() * 30;
  const y = 60 + Math.random() * (canvas.height - 120);
  enemies.push({
    x: canvas.width + size,
    y,
    width: size,
    height: size * 0.7,
    speed: 90 + Math.random() * 140,
    hp: 2,
  });
};

const shoot = () => {
  if (!game.running) return;
  bullets.push({
    x: player.x + player.width - 10,
    y: player.y + player.height / 2,
    radius: 6,
    speed: 520,
  });
};

const update = (delta) => {
  const moveX = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) -
    (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0);
  const moveY = (keys.has("ArrowDown") || keys.has("s") ? 1 : 0) -
    (keys.has("ArrowUp") || keys.has("w") ? 1 : 0);

  player.x = clamp(player.x + moveX * player.speed * delta, 40, canvas.width - 200);
  player.y = clamp(player.y + moveY * player.speed * delta, 30, canvas.height - player.height - 30);

  bullets.forEach((bullet) => {
    bullet.x += bullet.speed * delta;
  });

  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    if (bullets[i].x > canvas.width + 30) {
      bullets.splice(i, 1);
    }
  }

  enemies.forEach((enemy) => {
    enemy.x -= enemy.speed * delta;
  });

  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const enemy = enemies[i];
    if (enemy.x + enemy.width < 0) {
      enemies.splice(i, 1);
      game.health = Math.max(0, game.health - 15);
      updateHud();
      if (game.health === 0) {
        endGame();
      }
    }
  }

  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const enemy = enemies[i];
    for (let j = bullets.length - 1; j >= 0; j -= 1) {
      const bullet = bullets[j];
      const dx = bullet.x - (enemy.x + enemy.width / 2);
      const dy = bullet.y - (enemy.y + enemy.height / 2);
      const distance = Math.hypot(dx, dy);
      if (distance < bullet.radius + enemy.width / 2) {
        bullets.splice(j, 1);
        enemy.hp -= 1;
        if (enemy.hp <= 0) {
          enemies.splice(i, 1);
          game.score += 10;
          game.spawnInterval = Math.max(600, game.spawnInterval - 15);
          updateHud();
        }
        break;
      }
    }
  }

  game.spawnTimer += delta * 1000;
  if (game.spawnTimer > game.spawnInterval) {
    spawnEnemy();
    game.spawnTimer = 0;
  }
};

const drawDragon = () => {
  ctx.save();
  ctx.translate(player.x, player.y);

  ctx.fillStyle = "#6fe3ff";
  ctx.beginPath();
  ctx.ellipse(40, 40, 34, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#5bc0eb";
  ctx.beginPath();
  ctx.ellipse(80, 45, 36, 24, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffcc6a";
  ctx.beginPath();
  ctx.moveTo(20, 40);
  ctx.lineTo(0, 25);
  ctx.lineTo(10, 48);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#ffd27a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(90, 40);
  ctx.lineTo(120, 28);
  ctx.stroke();

  ctx.fillStyle = "#2d1b4f";
  ctx.beginPath();
  ctx.roundRect(60, 20, 26, 12, 6);
  ctx.fill();

  ctx.fillStyle = "#1f2438";
  ctx.beginPath();
  ctx.roundRect(86, 22, 40, 10, 5);
  ctx.fill();

  ctx.fillStyle = "#f16c4a";
  ctx.beginPath();
  ctx.arc(100, 15, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

const draw = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#1b3b77");
  gradient.addColorStop(0.7, "#0b1431");
  gradient.addColorStop(1, "#090b16");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
  for (let i = 0; i < 50; i += 1) {
    ctx.beginPath();
    ctx.arc(60 + i * 18, 40 + (i % 5) * 16, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawDragon();

  bullets.forEach((bullet) => {
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 209, 102, 0.3)";
    ctx.beginPath();
    ctx.arc(bullet.x - 10, bullet.y, bullet.radius + 4, 0, Math.PI * 2);
    ctx.fill();
  });

  enemies.forEach((enemy) => {
    ctx.fillStyle = "#f85f73";
    ctx.beginPath();
    ctx.roundRect(enemy.x, enemy.y, enemy.width, enemy.height, 8);
    ctx.fill();

    ctx.fillStyle = "#fcd5ce";
    ctx.fillRect(enemy.x + enemy.width * 0.2, enemy.y + enemy.height * 0.25, enemy.width * 0.2, enemy.height * 0.2);
    ctx.fillRect(enemy.x + enemy.width * 0.6, enemy.y + enemy.height * 0.25, enemy.width * 0.2, enemy.height * 0.2);
  });

  ctx.fillStyle = "rgba(255, 122, 78, 0.3)";
  ctx.fillRect(0, canvas.height - 80, canvas.width, 80);
};

const gameLoop = (time) => {
  if (!game.running) return;
  if (!game.lastTime) game.lastTime = time;
  const delta = (time - game.lastTime) / 1000;
  game.lastTime = time;

  update(delta);
  draw();
  requestAnimationFrame(gameLoop);
};

const startGame = () => {
  resetGame();
  game.running = true;
  overlay.classList.add("hidden");
  requestAnimationFrame(gameLoop);
};

const endGame = () => {
  game.running = false;
  overlayTitle.textContent = "ゲームオーバー";
  overlayMessage.textContent = `スコア: ${game.score}。もう一度遊ぶ？`;
  startButton.textContent = "リトライ";
  overlay.classList.remove("hidden");
};

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
  }
  keys.add(event.key);
  if (event.key === " ") {
    shoot();
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key);
});

canvas.addEventListener("pointerdown", () => {
  shoot();
});

startButton.addEventListener("click", startGame);
overlay.addEventListener("click", () => {
  if (!game.running) startGame();
});

draw();
