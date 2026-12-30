(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const muteBtn = document.getElementById("muteBtn");
  const restartBtn = document.getElementById("restartBtn");

  const ROOM_W = 500;
  const ROOM_H = 500;
  const WIN_SCORE = 1000;
  const FIXED_DT = 1000 / 60;

  // Load sprites from cloned Space Rocks project
  const spriteSources = {
    ship: "assets/sprites/spr_ship.png",
    huge: "assets/sprites/spr_asteroid_huge.png",
    med: "assets/sprites/spr_asteroid_med.png",
    small: "assets/sprites/spr_asteroid_small.png",
    bullet: "assets/sprites/spr_bullet.png",
  };

  const sprites = {};
  for (const [key, src] of Object.entries(spriteSources)) {
    const img = new Image();
    img.src = src;
    sprites[key] = img;
  }

  // Load audio
  const bgm = new Audio("assets/sounds/mcs_song.mp3");
  bgm.loop = true;
  bgm.volume = 0.45;

  const sfxWin = new Audio("assets/sounds/snd_win.mp3");
  const sfxLose = new Audio("assets/sounds/snd_lose.mp3");

  let muted = false;

  function playSfx(src, volume = 0.7) {
    if (muted) return;
    const a = new Audio(src);
    a.volume = volume;
    a.play().catch(() => {});
  }

  function playOneShotAudio(audioObj) {
    if (muted) return;
    audioObj.currentTime = 0;
    audioObj.play().catch(() => {});
  }

  function stopBgm() {
    bgm.pause();
    bgm.currentTime = 0;
  }

  function startBgm() {
    if (muted) return;
    bgm.play().catch(() => {});
  }

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "Sound: OFF" : "Sound: ON";
    if (muted) {
      bgm.pause();
      sfxWin.pause();
      sfxLose.pause();
    } else if (state.room === "rm_game") {
      startBgm();
    }
    canvas.focus();
  });

  // Subtle starfield for background depth
  const stars = Array.from({ length: 65 }, () => ({
    x: Math.random() * ROOM_W,
    y: Math.random() * ROOM_H,
    size: Math.random() < 0.75 ? 1 : 2,
    alpha: 0.25 + Math.random() * 0.55,
  }));

  // Input state
  const keys = new Set();
  const pressedThisFrame = new Set();

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", " "].includes(e.key) || e.code === "Space") {
      e.preventDefault();
    }
    if (!keys.has(e.code)) {
      pressedThisFrame.add(e.code);
    }
    keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener("click", () => {
    canvas.focus();
    if (state.room === "rm_start") {
      startGame();
    } else if (state.room === "rm_win" || state.room === "rm_gameover") {
      resetToStart();
    }
  });

  restartBtn.addEventListener("click", () => {
    resetToStart();
    canvas.focus();
  });

  // Game state
  const state = {
    room: "rm_start",
    score: 0,
    lives: 3,
    ship: null,
    asteroids: [],
    bullets: [],
    debris: [],
    spawnTimer: 0,
    respawnTimer: 0,
  };

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function choose(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createShip() {
    return {
      x: ROOM_W / 2,
      y: ROOM_H / 2,
      vx: 0,
      vy: 0,
      angle: 90, // pointing up
      radius: 18,
      alive: true,
    };
  }

  function asteroidRadius(size) {
    if (size === "huge") return 28;
    if (size === "med") return 17;
    return 10;
  }

  function createAsteroid(x, y, size) {
    const chosenSize = size || choose(["small", "med", "huge"]);
    const dir = randRange(0, 360);
    const rad = (dir * Math.PI) / 180;
    const speed = 1;
    return {
      x,
      y,
      vx: Math.cos(rad) * speed,
      vy: -Math.sin(rad) * speed,
      angle: randRange(0, 360),
      size: chosenSize,
      radius: asteroidRadius(chosenSize),
    };
  }

  function spawnDebris(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const dir = randRange(0, 360);
      const rad = (dir * Math.PI) / 180;
      const speed = 1;
      state.debris.push({
        x,
        y,
        vx: Math.cos(rad) * speed,
        vy: -Math.sin(rad) * speed,
        alpha: 1,
      });
    }
  }

  function wrapEntity(ent, margin) {
    if (ent.x < -margin) ent.x = ROOM_W + margin;
    else if (ent.x > ROOM_W + margin) ent.x = -margin;
    if (ent.y < -margin) ent.y = ROOM_H + margin;
    else if (ent.y > ROOM_H + margin) ent.y = -margin;
  }

  function startRoomGame() {
    state.room = "rm_game";
    state.ship = createShip();
    state.asteroids = [];
    state.bullets = [];
    state.debris = [];
    state.respawnTimer = 0;
    state.spawnTimer = 60;

    for (let i = 0; i < 6; i++) {
      const xx = choose([
        randRange(0, ROOM_W * 0.3),
        randRange(ROOM_W * 0.7, ROOM_W),
      ]);
      const yy = choose([
        randRange(0, ROOM_H * 0.3),
        randRange(ROOM_H * 0.7, ROOM_H),
      ]);
      state.asteroids.push(createAsteroid(xx, yy));
    }

    stopBgm();
    startBgm();
  }

  function startGame() {
    state.score = 0;
    state.lives = 3;
    sfxWin.pause();
    sfxLose.pause();
    startRoomGame();
  }

  function resetToStart() {
    stopBgm();
    sfxWin.pause();
    sfxLose.pause();
    state.room = "rm_start";
    state.score = 0;
    state.lives = 3;
    state.asteroids = [];
    state.bullets = [];
    state.debris = [];
    state.ship = null;
  }

  function update() {
    if (pressedThisFrame.has("Enter") || pressedThisFrame.has("NumpadEnter")) {
      if (state.room === "rm_start") {
        startGame();
      } else if (state.room === "rm_win" || state.room === "rm_gameover") {
        resetToStart();
      }
    }

    if (state.room !== "rm_game") {
      pressedThisFrame.clear();
      return;
    }

    // Check win / lose
    if (state.score >= WIN_SCORE) {
      state.room = "rm_win";
      stopBgm();
      playOneShotAudio(sfxWin);
      pressedThisFrame.clear();
      return;
    }

    if (state.lives <= 0) {
      state.room = "rm_gameover";
      stopBgm();
      playOneShotAudio(sfxLose);
      pressedThisFrame.clear();
      return;
    }

    // Respawn timer (Alarm_1)
    if (state.respawnTimer > 0) {
      state.respawnTimer -= 1;
      if (state.respawnTimer === 0) {
        if (state.lives > 0) {
          startRoomGame();
        }
      }
    }

    // Asteroid spawn timer (Alarm_0)
    state.spawnTimer -= 1;
    if (state.spawnTimer <= 0) {
      let xx, yy;
      if (Math.random() < 0.5) {
        xx = choose([0, ROOM_W]);
        yy = randRange(0, ROOM_H);
      } else {
        xx = randRange(0, ROOM_W);
        yy = choose([0, ROOM_H]);
      }
      state.asteroids.push(createAsteroid(xx, yy));
      state.spawnTimer = 4 * 60;
    }

    // Ship update
    const ship = state.ship;
    if (ship && ship.alive) {
      if (keys.has("ArrowLeft") || keys.has("KeyA")) {
        ship.angle += 5;
      }
      if (keys.has("ArrowRight") || keys.has("KeyD")) {
        ship.angle -= 5;
      }
      if (keys.has("ArrowUp") || keys.has("KeyW")) {
        const rad = (ship.angle * Math.PI) / 180;
        ship.vx += Math.cos(rad) * 0.05;
        ship.vy += -Math.sin(rad) * 0.05;
      }
      if (pressedThisFrame.has("Space")) {
        const rad = (ship.angle * Math.PI) / 180;
        state.bullets.push({
          x: ship.x,
          y: ship.y,
          vx: Math.cos(rad) * 6,
          vy: -Math.sin(rad) * 6,
          radius: 3,
        });
        playSfx("assets/sounds/snd_zap.wav", 0.55);
      }

      ship.x += ship.vx;
      ship.y += ship.vy;
      wrapEntity(ship, 16);
    }

    // Bullets update
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx;
      b.y += b.vy;
      if (b.x < -10 || b.x > ROOM_W + 10 || b.y < -10 || b.y > ROOM_H + 10) {
        state.bullets.splice(i, 1);
      }
    }

    // Asteroids update
    for (const ast of state.asteroids) {
      ast.x += ast.vx;
      ast.y += ast.vy;
      ast.angle += 1;
      wrapEntity(ast, ast.radius);
    }

    // Bullet-asteroid collisions
    for (let bi = state.bullets.length - 1; bi >= 0; bi--) {
      const b = state.bullets[bi];
      let hit = false;
      for (let ai = state.asteroids.length - 1; ai >= 0; ai--) {
        const ast = state.asteroids[ai];
        const dx = b.x - ast.x;
        const dy = b.y - ast.y;
        const distSq = dx * dx + dy * dy;
        const r = b.radius + ast.radius;
        if (distSq <= r * r) {
          hit = true;
          state.score += 10;
          playSfx("assets/sounds/snd_die.wav", 0.5);
          spawnDebris(ast.x, ast.y, 10);

          if (ast.size === "huge") {
            state.asteroids.push(createAsteroid(ast.x, ast.y, "med"));
            state.asteroids.push(createAsteroid(ast.x, ast.y, "med"));
          } else if (ast.size === "med") {
            state.asteroids.push(createAsteroid(ast.x, ast.y, "small"));
            state.asteroids.push(createAsteroid(ast.x, ast.y, "small"));
          }

          state.asteroids.splice(ai, 1);
          break;
        }
      }
      if (hit) {
        state.bullets.splice(bi, 1);
      }
    }

    // Ship-asteroid collisions
    if (ship && ship.alive) {
      for (const ast of state.asteroids) {
        const dx = ship.x - ast.x;
        const dy = ship.y - ast.y;
        const distSq = dx * dx + dy * dy;
        const r = ship.radius + ast.radius;
        if (distSq <= r * r) {
          ship.alive = false;
          state.lives -= 1;
          state.respawnTimer = 60;
          playSfx("assets/sounds/snd_die.wav", 0.7);
          spawnDebris(ship.x, ship.y, 10);
          break;
        }
      }
    }

    // Debris update
    for (let i = state.debris.length - 1; i >= 0; i--) {
      const d = state.debris[i];
      d.x += d.vx;
      d.y += d.vy;
      d.alpha -= 0.01;
      if (d.alpha <= 0) {
        state.debris.splice(i, 1);
      }
    }

    pressedThisFrame.clear();
  }

  function drawSprite(img, x, y, angleDeg) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((-angleDeg * Math.PI) / 180);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  function draw() {
    ctx.fillStyle = "#04060c";
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);

    // Draw starfield
    for (const s of stars) {
      ctx.fillStyle = `rgba(210, 230, 255, ${s.alpha})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    if (state.room === "rm_game") {
      // Debris
      for (const d of state.debris) {
        ctx.fillStyle = `rgba(255, 220, 140, ${d.alpha})`;
        ctx.fillRect(d.x, d.y, 2, 2);
      }

      // Bullets
      for (const b of state.bullets) {
        drawSprite(sprites.bullet, b.x, b.y, 0);
      }

      // Asteroids
      for (const ast of state.asteroids) {
        drawSprite(sprites[ast.size], ast.x, ast.y, ast.angle);
      }

      // Ship
      if (state.ship && state.ship.alive) {
        drawSprite(sprites.ship, state.ship.x, state.ship.y, state.ship.angle);
      }

      // HUD
      ctx.font = "bold 16px 'Courier New', monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`SCORE: ${state.score} / ${WIN_SCORE}`, 18, 28);
      ctx.fillText(`LIVES: ${state.lives}`, 18, 50);

      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(94, 234, 212, 0.85)";
      ctx.fillText("VINH EDITION", ROOM_W - 18, 28);
      ctx.textAlign = "left";
      return;
    }

    ctx.textAlign = "center";

    if (state.room === "rm_start") {
      ctx.font = "bold 24px 'Courier New', monospace";
      ctx.fillStyle = "#facc15";
      ctx.fillText("VINH'S", ROOM_W / 2, 110);

      ctx.font = "bold 42px 'Courier New', monospace";
      ctx.fillStyle = "#5eead4";
      ctx.fillText("SPACE ROCKS", ROOM_W / 2, 155);

      ctx.font = "15px 'Courier New', monospace";
      ctx.fillStyle = "#e2e8f0";
      const lines = [
        "CUSTOMIZED BY VINH",
        "Score 1000 points to win!",
        "",
        "UP / W: thrust forward",
        "LEFT / RIGHT (A/D): rotate ship",
        "SPACE: fire laser",
        "",
        ">> PRESS ENTER OR CLICK TO START <<",
      ];
      lines.forEach((line, idx) => {
        if (idx === lines.length - 1) ctx.fillStyle = "#5eead4";
        ctx.fillText(line, ROOM_W / 2, 225 + idx * 24);
      });
    } else if (state.room === "rm_win") {
      ctx.font = "bold 42px 'Courier New', monospace";
      ctx.fillStyle = "#4ade80";
      ctx.fillText("VICTORY!", ROOM_W / 2, 185);

      ctx.font = "16px 'Courier New', monospace";
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText("AWESOME JOB, VINH!", ROOM_W / 2, 245);
      ctx.fillText("YOU CONQUERED THE ASTEROIDS!", ROOM_W / 2, 275);
      ctx.fillText(`FINAL SCORE: ${state.score}`, ROOM_W / 2, 310);

      ctx.fillStyle = "#5eead4";
      ctx.fillText(">> PRESS ENTER TO PLAY AGAIN <<", ROOM_W / 2, 365);
    } else if (state.room === "rm_gameover") {
      ctx.font = "bold 42px 'Courier New', monospace";
      ctx.fillStyle = "#f87171";
      ctx.fillText("GAME OVER", ROOM_W / 2, 175);

      ctx.font = "16px 'Courier New', monospace";
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(`FINAL SCORE: ${state.score}`, ROOM_W / 2, 235);
      ctx.fillText("DON'T GIVE UP, VINH!", ROOM_W / 2, 280);
      ctx.fillText("THE GALAXY NEEDS YOU.", ROOM_W / 2, 308);

      ctx.fillStyle = "#5eead4";
      ctx.fillText(">> PRESS ENTER TO TRY AGAIN <<", ROOM_W / 2, 365);
    }

    ctx.textAlign = "left";
  }

  let lastTime = performance.now();
  let accumulator = 0;

  function loop(now) {
    const dt = Math.min(now - lastTime, 100);
    lastTime = now;
    accumulator += dt;

    while (accumulator >= FIXED_DT) {
      update();
      accumulator -= FIXED_DT;
    }

    draw();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
