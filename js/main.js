// Main game loop and state machine
const Game = {
  state: 'title', // title, howtoplay, select, countdown, fighting, ko_pause, results
  mode: '1v1', // '1v1' or '4p'
  fighters: [],
  projectiles: [],
  currentStage: null,
  countdownTimer: 0,
  koPauseTimer: 0,
  winner: null,
  loser: null,
  lastTime: 0,
  accumulator: 0,
  FIXED_DT: 1000 / 60,

  init() {
    Renderer.init();
    Input.init();
    Audio.init();
    Stages.init();
    this.lastTime = performance.now();
    // Use both rAF and setInterval fallback for background tabs
    const tick = (t) => {
      this.loop(t || performance.now());
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // Fallback for environments where rAF doesn't fire
    setInterval(() => this.loop(performance.now()), 1000 / 60);
  },

  loop(time) {
    try {
      const dt = Math.min(time - this.lastTime, 100); // cap dt to avoid spiral
      if (dt <= 0) return; // skip duplicate calls
      this.lastTime = time;
      this.accumulator += dt;

      // Fixed timestep
      while (this.accumulator >= this.FIXED_DT) {
        this.accumulator -= this.FIXED_DT;

        // Check hitstop
        const frozen = Particles.update();
        if (!frozen) {
          this.update();
        }
        Input.update();
      }

      this.render();
    } catch (e) {
      console.error('Game loop error:', e);
    }
    requestAnimationFrame((t) => this.loop(t));
  },

  update() {
    switch (this.state) {
      case 'title':
        if (Input.anyKeyPressed()) {
          this.state = 'howtoplay';
          Audio.playTitleChord();
        }
        break;

      case 'howtoplay':
        if (Input.justPressed('KeyZ') || Input.justPressed('Space')) {
          this.state = 'select';
          UI.resetSelect();
          Audio.playSelect();
        }
        if (Input.justPressed('KeyX')) {
          this.state = 'title';
          Audio.playSelect();
        }
        break;

      case 'select': {
        const result = UI.updateCharacterSelect(Input);
        if (result) {
          this.mode = result.mode || '1v1';
          if (this.mode === '4p') {
            this._startMatch4P(result.playerChar, result.cpuChars, result.stageIndex);
          } else {
            this._startMatch(result.playerChar, result.cpuChar, result.stageIndex);
          }
        }
        break;
      }

      case 'countdown':
        this.countdownTimer--;
        // Apply gravity during countdown so fighters land on stage
        for (const f of this.fighters) {
          Physics.applyGravity(f);
          f.x += f.vx;
          f.y += f.vy;
          Physics.checkPlatforms(f, this.currentStage.platforms);
        }
        Renderer.updateCamera(this.fighters);
        if (this.countdownTimer <= 0) {
          this.state = 'fighting';
          UI.announce(this.mode === '4p' ? '大乱闘スタート！' : 'いくわよ！', 50, '#FF4444', 60);
          Audio.playBGM('battle');
        } else if (this.countdownTimer === 120) {
          UI.announce(this.mode === '4p' ? 'おばあちゃん大集合！' : 'おばあちゃん、準備はいいかい？', 28, '#FFF', 90);
        }
        break;

      case 'fighting':
        this._updateFighting();
        break;

      case 'ko_pause':
        // Legacy - kept for safety, transitions immediately
        this.state = 'fighting';
        break;

      case 'results':
        if (UI.resultTimer > 90 && (Input.justPressed('KeyZ') || Input.justPressed('Space'))) {
          this.state = 'select';
          UI.resetSelect();
        }
        break;
    }

    UI.updateAnnounce();
  },

  // 1v1 match start
  _startMatch(playerCharId, cpuCharId, stageIndex) {
    this.currentStage = Stages.list[stageIndex];
    const sp = this.currentStage.spawnPoints;

    this.fighters = [
      new Fighter(playerCharId, 0, sp[0].x, sp[0].y),
      new Fighter(cpuCharId, 1, sp[1].x, sp[1].y),
    ];
    this._initMatch();
  },

  // 4-player match start
  _startMatch4P(playerCharId, cpuCharIds, stageIndex) {
    this.currentStage = Stages.list[stageIndex];
    const sp = this.currentStage.spawnPoints;

    this.fighters = [
      new Fighter(playerCharId, 0, sp[0].x, sp[0].y),
    ];
    for (let i = 0; i < cpuCharIds.length; i++) {
      this.fighters.push(new Fighter(cpuCharIds[i], i + 1, sp[i + 1].x, sp[i + 1].y));
    }
    this._initMatch();
  },

  _initMatch() {
    this.projectiles = [];
    this.state = 'countdown';
    this.countdownTimer = 180; // 3 seconds
    this.winner = null;
    this.loser = null;
    Particles.particles = [];
    Particles.screenShake.intensity = 0;
    Particles.hitstop = 0;
    Particles.slowmo = 0;
    Particles.slowmoRate = 1;
    Items.reset();
  },

  _updateFighting() {
    const stage = this.currentStage;

    // Get inputs and update all fighters
    for (let i = 0; i < this.fighters.length; i++) {
      const fighter = this.fighters[i];
      let input;
      if (i === 0) {
        // Player 1 - keyboard input
        input = Input.getPlayerInput();
      } else {
        // CPU fighters - AI input
        input = AI.generateInput(fighter, this.fighters, stage);
      }
      fighter.update(input, stage, this.fighters);
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      if (!proj.update(stage.platforms)) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check projectile hits against all fighters
      for (const fighter of this.fighters) {
        if (proj.checkHit(fighter)) {
          const result = fighter.takeDamage(proj.getHitData(), proj.x);
          if (result === 'hit') {
            this.projectiles.splice(i, 1);
            break;
          } else if (result === 'countered') {
            proj.vx *= -1;
            proj.owner = fighter;
            break;
          }
        }
      }
    }

    // Check melee hitbox collisions (all vs all)
    for (let i = 0; i < this.fighters.length; i++) {
      const attacker = this.fighters[i];
      if (!attacker.activeHitbox) continue;

      for (let j = 0; j < this.fighters.length; j++) {
        if (i === j) continue;
        const defender = this.fighters[j];
        if (defender.dead || defender.respawnTimer > 0) continue;
        if (attacker.hitThisAttack.has(defender)) continue;

        const hit = Physics.checkHitboxCollision(attacker, defender);
        if (hit) {
          const result = defender.takeDamage(hit, attacker.x);
          if (result === 'hit') {
            attacker.hitThisAttack.add(defender);
          } else if (result === 'countered') {
            const counterAtk = defender.def.attacks.downB;
            if (counterAtk) {
              const counterHit = {
                damage: hit.damage * (counterAtk.counterDamage || 1.3),
                knockbackBase: hit.knockbackBase * (counterAtk.counterKB || 1.5),
                knockbackScaling: hit.knockbackScaling,
                angle: hit.angle,
              };
              attacker.takeDamage(counterHit, defender.x);
              Particles.shake(15);
              UI.announce('カウンター！', 35, '#FF0', 40);
            }
          }
        }
      }
    }

    // Check blast zones
    for (const fighter of this.fighters) {
      if (fighter.dead || fighter.respawnTimer > 0) continue;
      if (Physics.checkBlastZone(fighter, stage.blastZones)) {
        fighter.ko();

        // Last stock slowmo (short, doesn't pause)
        const alive = this.fighters.filter(f => f.stocks > 0 && f !== fighter);
        if (alive.length <= 1) {
          Particles.triggerSlowmo(20);
        }

        if (fighter.stocks > 0) {
          const sp = stage.spawnPoints[fighter.playerIndex % stage.spawnPoints.length];
          fighter.respawn(sp);
          UI.announce('撃墜！', 40, '#FF4444', 45);
        } else {
          const aliveCount = this.fighters.filter(f => f.stocks > 0).length;
          if (aliveCount <= 1) {
            // Match over - go to results directly (no pause)
            this.state = 'results';
            this.winner = alive[0] || null;
            this.loser = fighter;
            Audio.stopBGM();
            Audio.playVictory();
            UI.resultTimer = 0;
            UI.announce('ゲームセット！', 40, '#FF0', 90);
            return;
          } else {
            UI.announce(`${fighter.def.name} 脱落！`, 35, '#FF4444', 45);
          }
        }
        // No pause - continue fighting immediately
      }
    }

    // Update items
    Items.update(stage, this.fighters);

    // Update camera
    Renderer.updateCamera(this.fighters);

    // Conveyor belt effect on supermarket stage
    if (stage.conveyorSpeed) {
      for (const fighter of this.fighters) {
        if (fighter.onGround) {
          fighter.x += stage.conveyorSpeed;
        }
      }
    }
  },

  render() {
    const ctx = Renderer.ctx;
    const w = Renderer.WIDTH;
    const h = Renderer.HEIGHT;

    switch (this.state) {
      case 'title':
        UI.drawTitle(ctx, w, h);
        break;

      case 'howtoplay':
        UI.drawHowToPlay(ctx, w, h);
        break;

      case 'select':
        UI.drawCharacterSelect(ctx, w, h);
        break;

      case 'countdown':
      case 'fighting':
      case 'ko_pause':
        Renderer.beginFrame();
        Renderer.drawStage(this.currentStage);
        Renderer.drawProjectiles(this.projectiles);
        for (const f of this.fighters) {
          Renderer.drawFighter(f);
        }
        Items.draw(Renderer.ctx);
        Renderer.drawParticles();
        Renderer.endFrame();

        // HUD overlay (screen space)
        Renderer.drawHUDOverlay(this.fighters);
        UI.drawAnnounce(ctx, w, h);
        break;

      case 'results':
        // Draw game in background
        Renderer.beginFrame();
        Renderer.drawStage(this.currentStage);
        Renderer.endFrame();
        UI.drawResults(ctx, w, h, this.winner, this.loser);
        break;
    }
  }
};

// Start the game!
window.addEventListener('load', () => Game.init());
