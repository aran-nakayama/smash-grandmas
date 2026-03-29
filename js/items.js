// Item system - items spawn during battle, can be held, and used strategically
const Items = {
  // Item frequency: 'none', 'normal', 'high'
  frequency: 'normal',
  items: [],
  spawnTimer: 0,

  // Kusoge chaos events
  chaosTimer: 0,
  activeChaos: null,
  chaosEndTimer: 0,

  SPAWN_INTERVALS: {
    none: Infinity,
    normal: 480, // every 8 seconds
    high: 180,   // every 3 seconds
  },

  ITEM_DEFS: {
    ohagi: {
      name: 'おはぎ',
      desc: '回復',
      color: '#8B4513',
      color2: '#D2691E',
      width: 16, height: 14,
      type: 'heal',
      useInstant: true, // heal items are used on pickup
      healAmount: 30,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(x, y, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5C3317';
        ctx.beginPath();
        ctx.arc(x - 3, y - 1, 2, 0, Math.PI * 2);
        ctx.arc(x + 3, y + 1, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(x - 2, y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
      },
    },
    greenTea: {
      name: '熱々緑茶',
      desc: '投げると火傷ダメージ',
      color: '#228B22',
      color2: '#90EE90',
      width: 12, height: 18,
      type: 'throw',
      damage: 18,
      knockbackBase: 35,
      knockbackScaling: 70,
      angle: 55,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#EEDD88';
        ctx.fillRect(x - 6, y - 5, 12, 13);
        ctx.fillStyle = '#228B22';
        ctx.fillRect(x - 5, y - 4, 10, 8);
        const steam = Math.sin(frame * 0.1);
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(x - 3 + i * 3, y - 6);
          ctx.quadraticCurveTo(x - 3 + i * 3 + steam * 3, y - 12, x - 3 + i * 3 + steam * 2, y - 16);
          ctx.stroke();
        }
      },
    },
    dentures: {
      name: '飛び出し入れ歯',
      desc: 'ぶつけて大ダメージ',
      color: '#FFE4E1',
      color2: '#FF6B6B',
      width: 18, height: 12,
      type: 'throw',
      damage: 22,
      knockbackBase: 45,
      knockbackScaling: 85,
      angle: 40,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#FFE4E1';
        ctx.beginPath();
        ctx.ellipse(x, y - 2, 9, 5, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        for (let i = -6; i <= 6; i += 3) {
          ctx.fillRect(x + i - 1, y - 4, 2, 4);
        }
        ctx.fillStyle = '#FFE4E1';
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 8, 4, 0, 0, Math.PI);
        ctx.fill();
        const chomp = Math.sin(frame * 0.3) * 2;
        ctx.save();
        ctx.translate(0, chomp);
        ctx.fillStyle = '#FFF';
        for (let i = -5; i <= 5; i += 3) {
          ctx.fillRect(x + i - 1, y, 2, 3);
        }
        ctx.restore();
      },
    },
    senbei: {
      name: 'せんべい手裏剣',
      desc: '遠くに飛ぶ飛び道具',
      color: '#DEB887',
      color2: '#8B7355',
      width: 14, height: 14,
      type: 'throw_projectile',
      damage: 12,
      knockbackBase: 25,
      knockbackScaling: 50,
      angle: 30,
      projSpeed: 10,
      projLife: 60,
      draw(ctx, x, y, frame) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(frame * 0.15);
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(-2, -2, 2, 0, Math.PI * 2);
        ctx.arc(3, 1, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    cane: {
      name: '黄金の杖',
      desc: 'スマッシュ力超UP',
      color: '#FFD700',
      color2: '#DAA520',
      width: 10, height: 24,
      type: 'powerup',
      useInstant: true,
      effect: 'smash_boost',
      duration: 600,
      multiplier: 2.0,
      draw(ctx, x, y, frame) {
        const glow = 0.5 + Math.sin(frame * 0.08) * 0.3;
        ctx.save();
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 5 + glow * 5;
        ctx.fillStyle = '#DAA520';
        ctx.fillRect(x - 2, y - 10, 4, 22);
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(x, y - 10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${glow})`;
        const sx = x + Math.cos(frame * 0.2) * 4;
        const sy = y - 10 + Math.sin(frame * 0.2) * 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 3); ctx.lineTo(sx + 1, sy - 1); ctx.lineTo(sx + 3, sy);
        ctx.lineTo(sx + 1, sy + 1); ctx.lineTo(sx, sy + 3); ctx.lineTo(sx - 1, sy + 1);
        ctx.lineTo(sx - 3, sy); ctx.lineTo(sx - 1, sy - 1);
        ctx.fill();
        ctx.restore();
      },
    },
    pillBottle: {
      name: '怪しい薬',
      desc: 'ランダム効果',
      color: '#FF69B4',
      color2: '#C71585',
      width: 12, height: 16,
      type: 'random',
      useInstant: true,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#DDD';
        ctx.fillRect(x - 4, y - 3, 8, 12);
        ctx.fillStyle = '#FF69B4';
        ctx.fillRect(x - 3, y - 6, 6, 4);
        ctx.fillStyle = '#C71585';
        ctx.fillRect(x - 3, y, 6, 4);
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', x, y + 4);
        const bubble = Math.sin(frame * 0.15) * 2;
        ctx.fillStyle = 'rgba(255,105,180,0.5)';
        ctx.beginPath();
        ctx.arc(x - 1, y - 7 + bubble, 2, 0, Math.PI * 2);
        ctx.fill();
      },
    },
    bomb: {
      name: 'みかん爆弾',
      desc: '大爆発！',
      color: '#FF8C00',
      color2: '#FF4500',
      width: 16, height: 16,
      type: 'bomb',
      damage: 25,
      knockbackBase: 55,
      knockbackScaling: 90,
      angle: 70,
      explosionRadius: 80,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#E07000';
        ctx.lineWidth = 0.5;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(x, y, 6, i * Math.PI / 2, i * Math.PI / 2 + 0.5);
          ctx.stroke();
        }
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.ellipse(x, y - 8, 3, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();
        const sparkle = Math.sin(frame * 0.3) > 0;
        if (sparkle) {
          ctx.fillStyle = '#FF0';
          ctx.beginPath();
          ctx.arc(x + 1, y - 12, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    },
    fan: {
      name: 'ハリセン',
      desc: '連打ヒット！',
      color: '#F5F5DC',
      color2: '#8B8682',
      width: 14, height: 18,
      type: 'melee',
      damage: 2,
      knockbackBase: 5,
      knockbackScaling: 15,
      angle: 60,
      hits: 8,
      hitInterval: 3,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#F5F5DC';
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.moveTo(-2, 8); ctx.lineTo(-7, -8); ctx.lineTo(7, -8); ctx.lineTo(2, 8);
        ctx.fill();
        ctx.strokeStyle = '#8B8682';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-4, -6); ctx.lineTo(-1, 7);
        ctx.moveTo(0, -7); ctx.lineTo(0, 7);
        ctx.moveTo(4, -6); ctx.lineTo(1, 7);
        ctx.stroke();
        ctx.fillStyle = '#8B8682';
        ctx.fillRect(-2, 6, 4, 5);
        ctx.restore();
      },
    },
    // === KUSOGE ITEMS ===
    goldenOhagi: {
      name: '金のおはぎ',
      desc: '巨大化！暴れろ！',
      color: '#FFD700',
      color2: '#FFA500',
      width: 18, height: 14,
      type: 'giant',
      useInstant: true,
      duration: 480, // 8 seconds
      draw(ctx, x, y, frame) {
        const glow = 0.6 + Math.sin(frame * 0.1) * 0.4;
        ctx.save();
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.ellipse(x, y, 9, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.arc(x - 3, y - 1, 2.5, 0, Math.PI * 2);
        ctx.arc(x + 3, y + 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${glow})`;
        ctx.beginPath();
        ctx.arc(x, y - 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    banana: {
      name: 'バナナの皮',
      desc: '踏むとすっころぶ！',
      color: '#FFE135',
      color2: '#DAA520',
      width: 14, height: 8,
      type: 'trap',
      stayOnGround: true,
      draw(ctx, x, y, frame) {
        ctx.fillStyle = '#FFE135';
        ctx.save();
        ctx.translate(x, y);
        // Banana peel
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-4, -6, 0, -3);
        ctx.quadraticCurveTo(4, -6, 6, 0);
        ctx.quadraticCurveTo(4, 3, 0, 2);
        ctx.quadraticCurveTo(-4, 3, -6, 0);
        ctx.fill();
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 0.5;
        ctx.stroke();
        // Brown spots
        ctx.fillStyle = '#8B6914';
        ctx.beginPath();
        ctx.arc(-2, -1, 1, 0, Math.PI * 2);
        ctx.arc(3, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    cursedTV: {
      name: '呪いのテレビ',
      desc: '操作が逆になる！',
      color: '#8B00FF',
      color2: '#4B0082',
      width: 16, height: 16,
      type: 'curse',
      useInstant: true,
      duration: 360, // 6 seconds
      draw(ctx, x, y, frame) {
        // TV body
        ctx.fillStyle = '#333';
        ctx.fillRect(x - 8, y - 7, 16, 14);
        ctx.fillStyle = '#4B0082';
        ctx.fillRect(x - 6, y - 5, 12, 10);
        // Static
        const static1 = Math.sin(frame * 0.5) > 0;
        ctx.fillStyle = static1 ? '#8B00FF' : '#6600CC';
        for (let i = 0; i < 5; i++) {
          const sx = x - 5 + ((frame * 3 + i * 7) % 10);
          const sy = y - 4 + ((frame * 2 + i * 5) % 8);
          ctx.fillRect(sx, sy, 2, 1);
        }
        // Antenna
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 3, y - 7); ctx.lineTo(x - 6, y - 12);
        ctx.moveTo(x + 3, y - 7); ctx.lineTo(x + 6, y - 12);
        ctx.stroke();
      },
    },
    superMochi: {
      name: 'スーパーもち',
      desc: '無敵のスターもち！',
      color: '#FF00FF',
      color2: '#FFD700',
      width: 14, height: 14,
      type: 'star',
      useInstant: true,
      duration: 360, // 6 seconds
      draw(ctx, x, y, frame) {
        const hue = (frame * 5) % 360;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(frame * 0.05);
        // Star shape
        ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
          const r = i === 0 ? 8 : 8;
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          const innerAngle = angle + 2 * Math.PI / 10;
          ctx.lineTo(Math.cos(innerAngle) * 4, Math.sin(innerAngle) * 4);
        }
        ctx.closePath();
        ctx.fill();
        // Face
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-2, -1, 1, 0, Math.PI * 2);
        ctx.arc(2, -1, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 1, 2, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      },
    },
    earthquake: {
      name: 'ぐらぐら地震マシン',
      desc: '全員ぐらぐら！',
      color: '#AA4400',
      color2: '#663300',
      width: 16, height: 14,
      type: 'earthquake',
      useInstant: true,
      draw(ctx, x, y, frame) {
        const shake = Math.sin(frame * 0.4) * 2;
        ctx.save();
        ctx.translate(shake, 0);
        // Machine body
        ctx.fillStyle = '#AA4400';
        ctx.fillRect(x - 7, y - 5, 14, 12);
        ctx.fillStyle = '#663300';
        ctx.fillRect(x - 5, y - 3, 10, 8);
        // Warning symbol
        ctx.fillStyle = '#FF0';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠', x, y + 3);
        // Shaking lines
        ctx.strokeStyle = '#FF4400';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 10, y - 2); ctx.lineTo(x - 12, y);
        ctx.moveTo(x + 10, y + 1); ctx.lineTo(x + 12, y + 3);
        ctx.stroke();
        ctx.restore();
      },
    },
  },

  reset() {
    this.items = [];
    this.spawnTimer = 120;
    this.chaosTimer = 600 + Math.floor(Math.random() * 600);
    this.activeChaos = null;
    this.chaosEndTimer = 0;
  },

  update(stage, fighters) {
    if (this.frequency === 'none') return;

    // === KUSOGE CHAOS EVENTS ===
    this._updateChaos(fighters);

    // Spawn timer
    this.spawnTimer--;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.SPAWN_INTERVALS[this.frequency] + Math.floor(Math.random() * 120) - 60;
      this._spawnItem(stage);
    }

    // Update existing items
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.frame++;

      if (item.state === 'falling') {
        item.vy += 0.3;
        if (item.vy > 8) item.vy = 8;
        item.y += item.vy;

        // Land on platforms
        for (const plat of stage.platforms) {
          if (item.x > plat.x && item.x < plat.x + plat.width &&
              item.y + item.def.height / 2 >= plat.y && item.y + item.def.height / 2 - item.vy < plat.y) {
            item.y = plat.y - item.def.height / 2;
            item.vy = 0;
            item.state = 'ground';
            break;
          }
        }

        if (item.y > 800) {
          this.items.splice(i, 1);
          continue;
        }
      }

      if (item.state === 'thrown') {
        item.x += item.vx;
        item.y += item.vy;
        item.vy += 0.4;
        item.throwLife--;

        for (const f of fighters) {
          if (f === item.thrower) continue;
          if (f.dead || f.respawnTimer > 0 || f.invincible > 0) continue;
          const dx = f.x - item.x;
          const dy = (f.y + 30) - item.y;
          if (Math.abs(dx) < 25 && Math.abs(dy) < 35) {
            const hitData = {
              damage: item.def.damage || 10,
              knockbackBase: item.def.knockbackBase || 30,
              knockbackScaling: item.def.knockbackScaling || 60,
              angle: item.def.angle || 45,
            };
            f.takeDamage(hitData, item.x);
            Particles.spawnHitSparks(item.x, item.y, hitData.damage / 10, true);
            Particles.shake(hitData.damage * 0.5);
            Audio.playHit(hitData.damage / 10);
            this.items.splice(i, 1);

            if (item.def.type === 'bomb') {
              this._explode(item, fighters);
            }
            break;
          }
        }

        if (item.throwLife <= 0 || item.y > 800) {
          if (item.def.type === 'bomb') {
            this._explode(item, fighters);
          }
          this.items.splice(i, 1);
          continue;
        }
      }

      // Ground items: check pickup by fighters
      if (item.state === 'ground') {
        item.groundTimer = (item.groundTimer || 0) + 1;

        // Trap items: check if anyone walks over
        if (item.def.type === 'trap') {
          for (const f of fighters) {
            if (f.dead || f.respawnTimer > 0 || f.invincible > 0) continue;
            const dx = f.x - item.x;
            const dy = (f.y + f.height) - item.y;
            if (Math.abs(dx) < 20 && Math.abs(dy) < 15 && f.onGround) {
              // BANANA SLIP!
              this._triggerTrap(item, f);
              this.items.splice(i, 1);
              break;
            }
          }
          // Traps stay longer
          if (item.groundTimer > 1200) {
            this.items.splice(i, 1);
            continue;
          }
          continue; // Don't do normal pickup for traps
        }

        // Despawn after 15 seconds
        if (item.groundTimer > 800) {
          item.blink = true;
        }
        if (item.groundTimer > 900) {
          this.items.splice(i, 1);
          continue;
        }

        for (const f of fighters) {
          if (f.dead || f.respawnTimer > 0) continue;
          const dx = f.x - item.x;
          const dy = (f.y + 30) - item.y;
          if (Math.abs(dx) < 25 && Math.abs(dy) < 35) {
            this._pickUp(item, f, fighters);
            this.items.splice(i, 1);
            break;
          }
        }
      }
    }

    // Update fighter held-item / powerup / status timers
    for (const f of fighters) {
      if (f.powerup) {
        f.powerupTimer--;
        if (f.powerupTimer <= 0) {
          // Giant mode end
          if (f.powerup === 'giant') {
            f.scaleMultiplier = 1;
          }
          // Curse end
          if (f.powerup === 'cursed') {
            // un-curse
          }
          f.powerup = null;
          f.powerupTimer = 0;
        }
      }
      // Star invincibility
      if (f.starTimer > 0) {
        f.starTimer--;
        f.invincible = 2; // Keep invincible while star is active
        if (f.starTimer <= 0) {
          f.starTimer = 0;
        }
      }
      // Tripping recovery
      if (f.tripTimer > 0) {
        f.tripTimer--;
        if (f.tripTimer <= 0) {
          if (f.state === 'hitstun') {
            f.state = f.onGround ? 'idle' : 'fall';
            f.stateFrame = 0;
          }
        }
      }
    }
  },

  // === KUSOGE CHAOS SYSTEM ===
  _updateChaos(fighters) {
    if (this.frequency === 'none') return;

    // Active chaos effect
    if (this.activeChaos) {
      this.chaosEndTimer--;
      if (this.chaosEndTimer <= 0) {
        this._endChaos(fighters);
      }
      return;
    }

    this.chaosTimer--;
    if (this.chaosTimer <= 0) {
      this.chaosTimer = 900 + Math.floor(Math.random() * 600);
      if (this.frequency === 'high') {
        this.chaosTimer = Math.floor(this.chaosTimer * 0.5);
      }
      this._startChaos(fighters);
    }
  },

  _startChaos(fighters) {
    const events = [
      'gravity_flip', 'sudden_death', 'speed_mania',
      'everyone_trips', 'random_warp', 'damage_rain',
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    this.activeChaos = event;

    switch (event) {
      case 'gravity_flip':
        this.chaosEndTimer = 300;
        this._savedGravity = Physics.GRAVITY;
        Physics.GRAVITY = 0.2; // Low gravity
        UI.announce('🌙 低重力タイム！', 35, '#88CCFF', 60);
        Particles.shake(10);
        break;

      case 'sudden_death':
        this.chaosEndTimer = 480;
        for (const f of fighters) {
          if (!f.dead) f.percent = 300;
        }
        UI.announce('💀 サドンデス！全員300%！', 35, '#FF0000', 60);
        Particles.shake(30);
        Audio.playStrongHit();
        break;

      case 'speed_mania':
        this.chaosEndTimer = 360;
        for (const f of fighters) {
          if (!f.dead) {
            f.powerup = 'speed';
            f.powerupTimer = 360;
            f.powerupMultiplier = 2.0;
          }
        }
        UI.announce('⚡ 全員スピードMAX！', 35, '#00FFFF', 60);
        break;

      case 'everyone_trips':
        this.chaosEndTimer = 1; // Instant
        for (const f of fighters) {
          if (!f.dead && !f.respawnTimer && f.onGround) {
            this._tripFighter(f);
          }
        }
        UI.announce('🍌 全員すっころんだ！', 35, '#FFE135', 60);
        Particles.shake(15);
        break;

      case 'random_warp':
        this.chaosEndTimer = 1;
        // Swap two random fighters' positions
        const alive = fighters.filter(f => !f.dead && f.respawnTimer <= 0);
        if (alive.length >= 2) {
          const a = alive[Math.floor(Math.random() * alive.length)];
          let b = a;
          while (b === a) b = alive[Math.floor(Math.random() * alive.length)];
          const tmpX = a.x; const tmpY = a.y;
          a.x = b.x; a.y = b.y;
          b.x = tmpX; b.y = tmpY;
          Particles.spawnSpecialFlash(a.x, a.y + 30, '#FF00FF');
          Particles.spawnSpecialFlash(b.x, b.y + 30, '#FF00FF');
          UI.announce('🔀 ワープ！位置入れ替え！', 35, '#FF00FF', 60);
        }
        break;

      case 'damage_rain':
        this.chaosEndTimer = 180;
        UI.announce('☔ おはぎの雨！', 35, '#8B4513', 60);
        break;
    }
  },

  _endChaos(fighters) {
    switch (this.activeChaos) {
      case 'gravity_flip':
        Physics.GRAVITY = this._savedGravity || 0.6;
        UI.announce('重力が戻った', 22, '#AAA', 40);
        break;
      case 'damage_rain':
        break;
    }
    this.activeChaos = null;
  },

  _spawnItem(stage) {
    // Max items on screen
    if (this.items.length >= 12) return;

    const defKeys = Object.keys(this.ITEM_DEFS);
    const key = defKeys[Math.floor(Math.random() * defKeys.length)];
    const def = this.ITEM_DEFS[key];

    const mainPlats = stage.platforms.filter(p => p.width > 100);
    const plat = mainPlats[Math.floor(Math.random() * mainPlats.length)] || stage.platforms[0];
    const x = plat.x + 30 + Math.random() * (plat.width - 60);
    const y = plat.y - 200 - Math.random() * 100;

    this.items.push({
      def: def,
      key: key,
      x: x,
      y: y,
      vx: 0,
      vy: 0,
      state: 'falling',
      frame: 0,
      groundTimer: 0,
      blink: false,
      thrower: null,
      throwLife: 0,
    });

    UI.announce(`${def.name}出現！`, 22, def.color, 40);
  },

  _pickUp(item, fighter, allFighters) {
    const def = item.def;
    Audio.playSelect();

    // Instant-use items are used right away
    if (def.useInstant) {
      this._useItem(def, fighter, allFighters);
      return;
    }

    // Holdable items: store in fighter's inventory
    if (fighter.heldItem) {
      // Drop current item (it's lost)
      UI.announce(`${fighter.heldItem.name}を捨てた！`, 18, '#888', 30);
    }
    fighter.heldItem = def;
    fighter.heldItemKey = item.key;
    UI.announce(`${fighter.def.name}が${def.name}を拾った！`, 22, def.color, 40);
  },

  useHeldItem(fighter, allFighters) {
    if (!fighter.heldItem) return;
    const def = fighter.heldItem;
    fighter.heldItem = null;
    fighter.heldItemKey = null;
    this._useItem(def, fighter, allFighters);
  },

  _useItem(def, fighter, allFighters) {
    switch (def.type) {
      case 'heal':
        fighter.percent = Math.max(0, fighter.percent - def.healAmount);
        Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#44FF44');
        UI.announce(`${fighter.def.name}回復！`, 24, '#44FF44', 40);
        break;

      case 'throw':
        this._throwAtNearest({ def, x: fighter.x, y: fighter.y + 10, vx: 0, vy: 0, frame: 0, state: 'thrown', groundTimer: 0, blink: false }, fighter, allFighters);
        break;

      case 'throw_projectile': {
        const projAtk = {
          projSpeed: def.projSpeed || 8,
          projLife: def.projLife || 60,
          projGravity: 0,
          damage: def.damage,
          knockbackBase: def.knockbackBase,
          knockbackScaling: def.knockbackScaling,
          angle: def.angle,
          hitbox: { x: 0, y: 0, w: 14, h: 14 },
        };
        const proj = new Projectile(
          fighter.x + 20 * fighter.facing,
          fighter.y + 15,
          projAtk.projSpeed * fighter.facing, 0,
          projAtk, fighter, fighter.charId
        );
        proj.drawOverride = def.draw;
        Game.projectiles.push(proj);
        Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, def.color);
        break;
      }

      case 'powerup':
        fighter.powerup = def.effect;
        fighter.powerupTimer = def.duration;
        fighter.powerupMultiplier = def.multiplier;
        Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#FFD700');
        UI.announce(`${fighter.def.name}パワーUP！`, 28, '#FFD700', 50);
        break;

      case 'random': {
        const effects = ['heal_big', 'heal_small', 'damage_self', 'speed_up', 'super_armor', 'giant_self', 'swap_percent'];
        const effect = effects[Math.floor(Math.random() * effects.length)];
        switch (effect) {
          case 'heal_big':
            fighter.percent = Math.max(0, fighter.percent - 50);
            UI.announce('大回復！ラッキー！', 28, '#44FF44', 50);
            Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#44FF44');
            break;
          case 'heal_small':
            fighter.percent = Math.max(0, fighter.percent - 15);
            UI.announce('ちょっと回復', 22, '#88FF88', 40);
            break;
          case 'damage_self':
            fighter.percent += 50;
            UI.announce('大ハズレ！自爆！！', 32, '#FF0000', 50);
            Particles.shake(20);
            Audio.playStrongHit();
            break;
          case 'speed_up':
            fighter.powerup = 'speed';
            fighter.powerupTimer = 480;
            fighter.powerupMultiplier = 1.5;
            UI.announce('スピードUP！', 26, '#44FFFF', 45);
            Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#44FFFF');
            break;
          case 'super_armor':
            fighter.powerup = 'armor';
            fighter.powerupTimer = 300;
            fighter.powerupMultiplier = 0.5;
            UI.announce('スーパーアーマー！', 26, '#FFAA00', 50);
            Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#FFAA00');
            break;
          case 'giant_self':
            fighter.powerup = 'giant';
            fighter.powerupTimer = 360;
            fighter.scaleMultiplier = 1.8;
            UI.announce('巨大化！！', 35, '#FF4400', 60);
            Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#FF4400');
            Particles.shake(15);
            break;
          case 'swap_percent': {
            // Swap percent with nearest enemy
            let nearest = null;
            let minDist = Infinity;
            for (const f of allFighters) {
              if (f === fighter || f.dead) continue;
              const d = Math.abs(f.x - fighter.x);
              if (d < minDist) { minDist = d; nearest = f; }
            }
            if (nearest) {
              const tmp = fighter.percent;
              fighter.percent = nearest.percent;
              nearest.percent = tmp;
              UI.announce('ダメージ入れ替え！！', 30, '#FF00FF', 50);
              Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#FF00FF');
              Particles.spawnSpecialFlash(nearest.x, nearest.y + 30, '#FF00FF');
            }
            break;
          }
        }
        break;
      }

      case 'bomb':
        this._throwAtNearest({ def, x: fighter.x, y: fighter.y + 10, vx: 0, vy: 0, frame: 0, state: 'thrown', groundTimer: 0, blink: false }, fighter, allFighters);
        break;

      case 'melee': {
        const range = 60;
        let hitSomeone = false;
        for (const f of allFighters) {
          if (f === fighter || f.dead || f.respawnTimer > 0) continue;
          const dx = Math.abs(f.x - fighter.x);
          const dy = Math.abs(f.y - fighter.y);
          if (dx < range && dy < range) {
            for (let h = 0; h < def.hits; h++) {
              setTimeout(() => {
                if (f.dead) return;
                const hitData = {
                  damage: def.damage,
                  knockbackBase: h === def.hits - 1 ? 30 : def.knockbackBase,
                  knockbackScaling: h === def.hits - 1 ? 60 : def.knockbackScaling,
                  angle: def.angle,
                };
                f.takeDamage(hitData, fighter.x);
              }, h * 50);
            }
            hitSomeone = true;
          }
        }
        if (hitSomeone) {
          UI.announce('バシバシバシ！', 30, '#FFF', 40);
        } else {
          UI.announce('空振り...', 22, '#888', 30);
        }
        break;
      }

      // === KUSOGE ITEM EFFECTS ===
      case 'giant':
        fighter.powerup = 'giant';
        fighter.powerupTimer = def.duration;
        fighter.scaleMultiplier = 1.8;
        UI.announce(`${fighter.def.name}巨大化！！`, 35, '#FF4400', 60);
        Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#FF4400');
        Particles.shake(20);
        break;

      case 'curse': {
        // Curse the nearest enemy!
        let nearest = null;
        let minDist = Infinity;
        for (const f of allFighters) {
          if (f === fighter || f.dead) continue;
          const d = Math.abs(f.x - fighter.x);
          if (d < minDist) { minDist = d; nearest = f; }
        }
        if (nearest) {
          nearest.powerup = 'cursed';
          nearest.powerupTimer = def.duration;
          UI.announce(`${nearest.def.name}に呪い！操作反転！`, 30, '#8B00FF', 60);
          Particles.spawnSpecialFlash(nearest.x, nearest.y + 30, '#8B00FF');
          Particles.shake(10);
        } else {
          // No enemy? Curse yourself lol
          fighter.powerup = 'cursed';
          fighter.powerupTimer = def.duration;
          UI.announce('自分に呪い！ドジ！', 28, '#8B00FF', 50);
        }
        break;
      }

      case 'star':
        fighter.starTimer = def.duration;
        fighter.invincible = def.duration;
        UI.announce(`${fighter.def.name}無敵！！`, 40, '#FFD700', 60);
        Particles.spawnSpecialFlash(fighter.x, fighter.y + 30, '#FFD700');
        Particles.shake(15);
        Audio.playStrongHit();
        break;

      case 'earthquake':
        // Damage and trip everyone including self
        for (const f of allFighters) {
          if (f.dead || f.respawnTimer > 0) continue;
          f.percent += 15;
          if (f.onGround) {
            this._tripFighter(f);
          } else {
            f.vy = 8; // Slam down
          }
        }
        Particles.shake(40);
        Audio.playStrongHit();
        UI.announce('大地震！！全員転倒！', 40, '#AA4400', 60);
        break;
    }
  },

  _tripFighter(fighter) {
    fighter.state = 'hitstun';
    fighter.stateFrame = 0;
    fighter.hitstun = 45;
    fighter.vy = -6;
    fighter.vx = (Math.random() - 0.5) * 6;
    fighter.tripTimer = 45;
    fighter.crouching = false;
    fighter.taunting = false;
    fighter.guarding = false;
    Particles.spawnHitSparks(fighter.x, fighter.y + fighter.height, 0.3);
  },

  _triggerTrap(item, fighter) {
    if (fighter.invincible > 0) return;
    this._tripFighter(fighter);
    UI.announce(`${fighter.def.name}がすべった！`, 28, '#FFE135', 40);
    Particles.shake(8);
    Audio.playHit(0.5);
    // Banana-specific: sometimes spawns more bananas (kusoge)
    if (Math.random() < 0.3) {
      UI.announce('バナナ増殖！', 20, '#FFE135', 30);
    }
  },

  _throwAtNearest(item, fighter, allFighters) {
    let nearest = null;
    let minDist = Infinity;
    for (const f of allFighters) {
      if (f === fighter || f.dead || f.respawnTimer > 0) continue;
      const dist = Math.abs(f.x - fighter.x) + Math.abs(f.y - fighter.y);
      if (dist < minDist) {
        minDist = dist;
        nearest = f;
      }
    }

    const throwDir = nearest ? (nearest.x > fighter.x ? 1 : -1) : fighter.facing;
    const throwAngle = nearest ? Math.atan2(nearest.y - fighter.y, (nearest.x - fighter.x) * throwDir) : -0.3;

    item.state = 'thrown';
    item.thrower = fighter;
    item.x = fighter.x + throwDir * 20;
    item.y = fighter.y + 10;
    item.vx = Math.cos(throwAngle) * 12 * throwDir;
    item.vy = Math.sin(throwAngle) * 12 - 3;
    item.throwLife = 90;
    this.items.push(item);
  },

  _explode(item, fighters) {
    const radius = item.def.explosionRadius || 80;
    Particles.spawnKOExplosion(item.x, item.y);
    Particles.shake(25);
    Audio.playStrongHit();
    UI.announce('ドッカーン！！', 40, '#FF4500', 50);

    for (const f of fighters) {
      if (f.dead || f.respawnTimer > 0 || f.invincible > 0) continue;
      const dx = f.x - item.x;
      const dy = (f.y + 30) - item.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < radius) {
        const hitData = {
          damage: item.def.damage * (1 - dist / radius * 0.5),
          knockbackBase: item.def.knockbackBase,
          knockbackScaling: item.def.knockbackScaling,
          angle: item.def.angle,
        };
        f.takeDamage(hitData, item.x);
      }
    }
  },

  draw(ctx) {
    // Draw chaos indicator
    if (this.activeChaos) {
      ctx.save();
      ctx.globalAlpha = 0.15 + Math.sin(Date.now() * 0.005) * 0.1;
      const chaosColors = {
        gravity_flip: '#88CCFF',
        sudden_death: '#FF0000',
        speed_mania: '#00FFFF',
        damage_rain: '#8B4513',
      };
      if (chaosColors[this.activeChaos]) {
        ctx.fillStyle = chaosColors[this.activeChaos];
        ctx.fillRect(-500, -500, 2000, 2000);
      }
      ctx.restore();

      // Damage rain: spawn falling ohagi (max 15 items on screen)
      if (this.activeChaos === 'damage_rain' && Math.random() < 0.03 && this.items.length < 15) {
        const rx = Math.random() * 800 + 100;
        this.items.push({
          def: this.ITEM_DEFS.ohagi,
          key: 'ohagi',
          x: rx, y: -20,
          vx: 0, vy: 2,
          state: 'falling',
          frame: 0, groundTimer: 0, blink: false,
          thrower: null, throwLife: 0,
        });
      }
    }

    // Draw ground items
    for (const item of this.items) {
      if (item.blink && Math.floor(item.groundTimer / 5) % 2 === 0) continue;

      ctx.save();

      if (item.state === 'ground') {
        const bob = Math.sin(item.frame * 0.05) * 3;
        ctx.translate(0, bob);
      }

      if (item.state === 'ground') {
        const glowPulse = 0.2 + Math.sin(item.frame * 0.08) * 0.1;
        ctx.fillStyle = `rgba(255,255,255,${glowPulse})`;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      item.def.draw(ctx, item.x, item.y, item.frame);

      if (item.state === 'falling' && item.y < 100) {
        ctx.fillStyle = item.def.color;
        ctx.beginPath();
        ctx.moveTo(item.x, 30);
        ctx.lineTo(item.x - 8, 15);
        ctx.lineTo(item.x + 8, 15);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.def.name, item.x, 12);
      }

      ctx.restore();
    }
  },

  // Draw held item indicator above a fighter
  drawHeldItem(ctx, fighter) {
    if (!fighter.heldItem) return;
    ctx.save();
    const ix = fighter.x;
    const iy = fighter.y - 12;
    // Background circle
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.arc(ix, iy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = fighter.heldItem.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Item icon
    fighter.heldItem.draw(ctx, ix, iy, Date.now() / 16);
    // "D" key hint for player
    if (fighter.playerIndex === 0) {
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('D', ix, iy + 22);
    }
    ctx.restore();
  },
};
