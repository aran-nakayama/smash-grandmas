// Canvas rendering, camera, and visual effects
const Renderer = {
  canvas: null,
  ctx: null,
  WIDTH: 1000,
  HEIGHT: 600,

  // Camera
  camera: {
    x: 0, y: 0, zoom: 1,
    targetX: 0, targetY: 0, targetZoom: 1,
  },

  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = this.WIDTH;
    this.canvas.height = this.HEIGHT;
    this._resize();
    window.addEventListener('resize', () => this._resize());
  },

  _resize() {
    const ratio = this.WIDTH / this.HEIGHT;
    let w = window.innerWidth;
    let h = window.innerHeight;
    if (w / h > ratio) {
      w = h * ratio;
    } else {
      h = w / ratio;
    }
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
  },

  // Camera now supports N fighters
  updateCamera(fighters) {
    const alive = fighters.filter(f => !f.dead && f.respawnTimer <= 0);
    if (alive.length === 0) return;

    // Center between all alive fighters
    let sumX = 0, sumY = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const f of alive) {
      sumX += f.x;
      sumY += f.y;
      minX = Math.min(minX, f.x);
      maxX = Math.max(maxX, f.x);
      minY = Math.min(minY, f.y);
      maxY = Math.max(maxY, f.y);
    }
    const cx = sumX / alive.length;
    const cy = sumY / alive.length;

    // Zoom based on max spread
    const spreadX = maxX - minX;
    const spreadY = maxY - minY;
    const maxSpread = Math.max(spreadX, spreadY, 200);
    let zoom = 1;
    if (maxSpread > 400) {
      zoom = 400 / maxSpread;
      zoom = Math.max(zoom, 0.4); // Allow slightly more zoom-out for 4P
    }

    this.camera.targetX = cx - this.WIDTH / (2 * zoom);
    this.camera.targetY = cy - this.HEIGHT / (2 * zoom) + 80;
    this.camera.targetZoom = zoom;

    // Smooth follow
    this.camera.x += (this.camera.targetX - this.camera.x) * 0.08;
    this.camera.y += (this.camera.targetY - this.camera.y) * 0.08;
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * 0.08;

    // Clamp camera to keep stage visible
    this.camera.x = Math.max(-200, Math.min(200, this.camera.x));
    this.camera.y = Math.max(-150, Math.min(150, this.camera.y));
  },

  beginFrame() {
    const ctx = this.ctx;
    ctx.save();

    // Clear
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, this.WIDTH, this.HEIGHT);

    // Apply screen shake
    const shake = Particles.screenShake;
    ctx.translate(shake.x, shake.y);

    // Apply camera zoom
    const z = this.camera.zoom;
    if (z !== 1) {
      ctx.translate(this.WIDTH / 2, this.HEIGHT / 2);
      ctx.scale(z, z);
      ctx.translate(-this.WIDTH / 2, -this.HEIGHT / 2);
    }

    // Apply camera pan
    ctx.translate(-this.camera.x, -this.camera.y);
  },

  endFrame() {
    this.ctx.restore();
  },

  drawStage(stage) {
    const ctx = this.ctx;
    ctx.save();
    stage.drawBG(ctx, this.camera);
    stage.drawPlatforms(ctx);
    ctx.restore();
  },

  drawFighter(fighter) {
    fighter.draw(this.ctx);
  },

  drawProjectiles(projectiles) {
    for (const proj of projectiles) {
      proj.draw(this.ctx);
    }
  },

  drawParticles() {
    Particles.draw(this.ctx);
  },

  // HUD overlay supporting up to 4 fighters
  drawHUDOverlay(fighters) {
    const ctx = this.ctx;
    const n = fighters.length;

    if (n <= 2) {
      // 1v1 layout: left and right
      for (let i = 0; i < n; i++) {
        const f = fighters[i];
        const hx = i === 0 ? 80 : this.WIDTH - 200;
        const hy = this.HEIGHT - 80;
        this._drawHUDPanel(ctx, f, hx, hy, i);
      }
    } else {
      // 4P layout: spread across bottom
      const panelW = 170;
      const totalW = n * panelW + (n - 1) * 15;
      const startX = (this.WIDTH - totalW) / 2;
      for (let i = 0; i < n; i++) {
        const f = fighters[i];
        const hx = startX + i * (panelW + 15) + 10;
        const hy = this.HEIGHT - 75;
        this._drawHUDPanel(ctx, f, hx, hy, i);
      }
    }

    // Difficulty display
    const settings = AI.DIFFICULTY_SETTINGS[AI.difficulty];
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`CPU: ${settings.name}`, this.WIDTH / 2, this.HEIGHT - 12);
    ctx.textAlign = 'left';
  },

  _drawHUDPanel(ctx, f, hx, hy, index) {
    // Background panel
    const isDead = f.stocks <= 0;
    ctx.fillStyle = isDead ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.roundRect(hx - 10, hy - 10, 165, 58, 8);
    ctx.fill();

    // Colored border for each player
    const borderColors = ['#4488FF', '#FF4444', '#44CC44', '#FFAA00'];
    ctx.strokeStyle = isDead ? '#555' : (borderColors[index] || '#FFF');
    ctx.lineWidth = 2;
    ctx.stroke();

    // Character name
    ctx.fillStyle = isDead ? '#666' : '#FFF';
    ctx.font = 'bold 12px sans-serif';
    const label = index === 0 ? `P1 ${f.def.name}` : `CPU${index} ${f.def.name}`;
    ctx.fillText(label, hx, hy + 3);

    if (isDead) {
      ctx.fillStyle = '#666';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('DEAD', hx, hy + 32);
      return;
    }

    // Damage percent
    const percentColor = f.percent < 50 ? '#FFF' :
                         f.percent < 100 ? '#FF0' :
                         f.percent < 150 ? '#F80' : '#F00';
    ctx.fillStyle = percentColor;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${Math.floor(f.percent)}%`, hx, hy + 36);

    // Stock icons
    for (let s = 0; s < f.stocks; s++) {
      ctx.fillStyle = f.def.color;
      ctx.beginPath();
      ctx.arc(hx + 105 + s * 15, hy + 32, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Shield bar (small)
    if (f.shieldHP < 100) {
      const barW = 60;
      const barH = 4;
      const barX = hx + 85;
      const barY = hy + 42;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(barX, barY, barW, barH);
      const shieldRatio = f.shieldHP / 100;
      ctx.fillStyle = shieldRatio > 0.5 ? '#44AAFF' : shieldRatio > 0.25 ? '#FFAA44' : '#FF4444';
      ctx.fillRect(barX, barY, barW * shieldRatio, barH);
    }

    // Held item indicator
    if (f.heldItem) {
      ctx.save();
      const itemX = hx + 145;
      const itemY = hy + 15;
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.arc(itemX, itemY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = f.heldItem.color;
      ctx.lineWidth = 1;
      ctx.stroke();
      f.heldItem.draw(ctx, itemX, itemY, Date.now() / 16);
      ctx.restore();
    }

    // Powerup/status indicator
    if (f.powerup) {
      const statusText = {
        smash_boost: '💪', speed: '⚡', armor: '🛡', giant: '🔥', cursed: '💀',
      };
      const icon = statusText[f.powerup] || '';
      if (icon) {
        ctx.font = '14px sans-serif';
        ctx.fillText(icon, hx + 70, hy + 5);
      }
    }
    if (f.starTimer > 0) {
      ctx.font = '14px sans-serif';
      ctx.fillText('⭐', hx + 85, hy + 5);
    }
  },

  // Draw debug hitboxes
  drawDebug(fighters) {
    const ctx = this.ctx;
    for (const f of fighters) {
      if (f.activeHitbox) {
        const hb = f.activeHitbox;
        const hx = f.x + (f.facing === 1 ? hb.x : -hb.x - hb.w);
        const hy = f.y + hb.y;
        ctx.strokeStyle = 'rgba(255,0,0,0.7)';
        ctx.lineWidth = 2;
        ctx.strokeRect(hx, hy, hb.w, hb.h);
      }
      // Hurtbox
      ctx.strokeStyle = 'rgba(0,255,0,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(f.x - f.width / 2, f.y, f.width, f.height);
    }
  }
};
