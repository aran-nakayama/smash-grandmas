// Particle and effect system
const Particles = {
  particles: [],
  screenShake: { x: 0, y: 0, intensity: 0 },
  hitstop: 0,
  slowmo: 0,
  slowmoRate: 1,

  update() {
    // Update screen shake
    if (this.screenShake.intensity > 0) {
      this.screenShake.x = (Math.random() - 0.5) * this.screenShake.intensity;
      this.screenShake.y = (Math.random() - 0.5) * this.screenShake.intensity;
      this.screenShake.intensity *= 0.9;
      if (this.screenShake.intensity < 0.5) this.screenShake.intensity = 0;
    }

    // Update hitstop
    if (this.hitstop > 0) {
      this.hitstop--;
      return true; // signal to freeze game logic
    }

    // Update slowmo - skip 3 out of 4 frames for 0.25x speed effect
    if (this.slowmo > 0) {
      this.slowmo--;
      this.slowmoSkip = (this.slowmoSkip || 0) + 1;
      if (this.slowmoSkip % 4 !== 0) {
        return true; // freeze this frame (like hitstop but for slowmo)
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      if (p.gravity) p.vy += p.gravity;
      if (p.friction) {
        p.vx *= p.friction;
        p.vy *= p.friction;
      }
    }

    return false; // no freeze
  },

  draw(ctx) {
    for (const p of this.particles) {
      const t = 1 - p.life / p.maxLife;
      const alpha = 1 - t;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.type === 'spark') {
        ctx.fillStyle = p.color || '#FFD700';
        const size = p.size * (1 - t * 0.5);
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      } else if (p.type === 'ring') {
        ctx.strokeStyle = p.color || '#FFF';
        ctx.lineWidth = 3 * (1 - t);
        const r = p.size * (1 + t * 3);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'text') {
        const scale = 1 + t * 0.5;
        ctx.font = `bold ${Math.floor(p.size * scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color || '#FFF';
        ctx.fillText(p.text, p.x, p.y);
      } else if (p.type === 'star') {
        ctx.fillStyle = p.color || '#FFD700';
        this._drawStar(ctx, p.x, p.y, 5, p.size * (1 - t * 0.3), p.size * 0.5 * (1 - t * 0.3));
      } else if (p.type === 'smoke') {
        ctx.fillStyle = p.color || 'rgba(200,200,200,0.5)';
        const r = p.size * (1 + t * 2);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  },

  _drawStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  },

  // Spawn hit sparks
  spawnHitSparks(x, y, strength, isSpecial) {
    const count = 6 + strength * 4;
    const colors = isSpecial
      ? ['#FF44FF', '#DD88FF', '#FFF', '#FF88CC', '#AA44FF']
      : ['#FFD700', '#FF6B35', '#FFF', '#FF4444', '#FFFF88'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5 * strength;
      this.particles.push({
        type: 'spark',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 12 + Math.random() * 12,
        maxLife: 24,
        size: 3 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        friction: 0.94,
        gravity: 0.15,
      });
    }

    // Impact ring (bigger for strong hits)
    this.particles.push({
      type: 'ring',
      x, y,
      vx: 0, vy: 0,
      life: 14,
      maxLife: 14,
      size: 12 + strength * 8,
      color: isSpecial ? '#FF88FF' : '#FFF',
    });

    // Second ring for strong hits
    if (strength > 1.2) {
      this.particles.push({
        type: 'ring',
        x, y,
        vx: 0, vy: 0,
        life: 18,
        maxLife: 18,
        size: 8 + strength * 4,
        color: isSpecial ? '#CC44FF' : '#FFD700',
      });
    }

    // Hit text - more variety and larger
    const normalTexts = ['バキッ!', 'ドカッ!', 'ゴッ!', 'ボコッ!', 'メキッ!', 'ガツン!'];
    const bigTexts = ['ドッカーン!!', 'ズドン!!', 'メキメキ!!', 'グシャッ!!', '痛っ!!'];
    if (strength > 1.2) {
      const texts = strength > 2 ? bigTexts : normalTexts;
      this.particles.push({
        type: 'text',
        x: x + (Math.random() - 0.5) * 30,
        y: y - 25,
        vx: (Math.random() - 0.5) * 2,
        vy: -1.5,
        life: 30,
        maxLife: 30,
        size: 22 + strength * 10,
        text: texts[Math.floor(Math.random() * texts.length)],
        color: isSpecial ? '#FF44FF' : '#FF4444',
      });
    }
  },

  // Spawn KO explosion
  spawnKOExplosion(x, y) {
    // Big ring
    this.particles.push({
      type: 'ring',
      x, y, vx: 0, vy: 0,
      life: 30, maxLife: 30,
      size: 30, color: '#FF0',
    });

    // Stars
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      this.particles.push({
        type: 'star',
        x, y,
        vx: Math.cos(angle) * 5,
        vy: Math.sin(angle) * 5,
        life: 40, maxLife: 40,
        size: 12,
        color: '#FFD700',
        friction: 0.96,
        gravity: 0.1,
      });
    }

    // Lots of sparks
    this.spawnHitSparks(x, y, 4);

    // 撃墜 text
    this.particles.push({
      type: 'text',
      x, y: y - 40,
      vx: 0, vy: -0.5,
      life: 60, maxLife: 60,
      size: 40,
      text: '撃墜!!',
      color: '#FF0',
    });
  },

  // Spawn respawn effect
  spawnRespawnEffect(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      this.particles.push({
        type: 'spark',
        x, y,
        vx: Math.cos(angle) * 3,
        vy: Math.sin(angle) * 3,
        life: 20, maxLife: 20,
        size: 5,
        color: '#88CCFF',
        friction: 0.95,
      });
    }
  },

  // Screen shake
  shake(intensity) {
    this.screenShake.intensity = Math.max(this.screenShake.intensity, intensity);
  },

  // Hitstop freeze
  freeze(frames) {
    this.hitstop = Math.max(this.hitstop, frames);
  },

  // Slowmo
  triggerSlowmo(frames) {
    this.slowmo = frames;
  },

  // Spawn smash charge effect
  spawnChargeEffect(x, y) {
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Date.now() / 300;
      this.particles.push({
        type: 'spark',
        x: x + Math.cos(angle) * 25,
        y: y + Math.sin(angle) * 25,
        vx: -Math.cos(angle) * 2,
        vy: -Math.sin(angle) * 2,
        life: 8, maxLife: 8,
        size: 4,
        color: '#FFAA00',
        friction: 0.9,
      });
    }
  },

  // Spawn special move flash
  spawnSpecialFlash(x, y, color) {
    this.particles.push({
      type: 'ring',
      x, y, vx: 0, vy: 0,
      life: 10, maxLife: 10,
      size: 15,
      color: color || '#FF88FF',
    });
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      this.particles.push({
        type: 'star',
        x, y,
        vx: Math.cos(angle) * 3,
        vy: Math.sin(angle) * 3,
        life: 15, maxLife: 15,
        size: 5,
        color: color || '#FF88FF',
        friction: 0.92,
      });
    }
  },

  // Spawn smoke puff
  spawnSmoke(x, y, count) {
    for (let i = 0; i < (count || 3); i++) {
      this.particles.push({
        type: 'smoke',
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 2,
        life: 20 + Math.random() * 10,
        maxLife: 30,
        size: 5 + Math.random() * 5,
        color: 'rgba(200,200,200,0.4)',
      });
    }
  },
};
