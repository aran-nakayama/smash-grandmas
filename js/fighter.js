// Fighter class and character definitions
const CHARACTER_DEFS = {
  ume: {
    name: 'ウメ',
    fullName: 'ウメおばあちゃん',
    title: 'めん棒の鬼',
    weight: 110,
    walkSpeed: 3,
    runSpeed: 5,
    jumpForce: -12,
    airSpeed: 0.5,
    doubleJumpForce: -10,
    maxJumps: 2,
    color: '#8B008B',
    color2: '#DDB088',
    attacks: {
      jab: {
        startup: 3, active: 3, endlag: 8,
        damage: 4, knockbackBase: 15, knockbackScaling: 30, angle: 45,
        hitbox: { x: 15, y: -10, w: 40, h: 25 },
      },
      dashAttack: {
        startup: 5, active: 5, endlag: 12,
        damage: 8, knockbackBase: 30, knockbackScaling: 60, angle: 50,
        hitbox: { x: 10, y: -15, w: 50, h: 35 },
      },
      fsmash: {
        startup: 12, active: 4, endlag: 20,
        damage: 16, knockbackBase: 30, knockbackScaling: 72, angle: 40,
        hitbox: { x: 10, y: -25, w: 60, h: 50 },
        chargeable: true, maxCharge: 60, chargeMultiplier: 1.5,
      },
      // Specials
      neutralB: {
        name: 'めん棒スマッシュ',
        startup: 15, active: 5, endlag: 25,
        damage: 20, knockbackBase: 50, knockbackScaling: 100, angle: 55,
        hitbox: { x: 5, y: -35, w: 70, h: 60 },
        chargeable: true, maxCharge: 90, chargeMultiplier: 1.8,
      },
      sideB: {
        name: 'おはぎミサイル',
        startup: 10, active: 1, endlag: 15,
        projectile: true,
        projSpeed: 7, projLife: 60, projGravity: 0.15,
        damage: 6, knockbackBase: 10, knockbackScaling: 20, angle: 30,
        hitbox: { x: 0, y: 0, w: 15, h: 15 },
      },
      upB: {
        name: '布団たたき竜巻',
        startup: 5, active: 20, endlag: 15,
        damage: 2, knockbackBase: 5, knockbackScaling: 10, angle: 80,
        hitbox: { x: -20, y: -30, w: 60, h: 40 },
        multiHit: true, hitInterval: 5,
        movement: { vy: -4 },
      },
      downB: {
        name: 'ぬか漬けカウンター',
        startup: 3, active: 20, endlag: 20,
        counter: true,
        counterDamage: 1.3,
        counterKB: 1.5,
      },
    },
    draw(ctx, fighter) {
      const f = fighter.facing;
      const x = 0, y = 0;
      const h = fighter.height;
      const shake = fighter.state === 'hitstun' ? (Math.random() - 0.5) * 4 : 0;

      // Body - purple kimono/apron
      ctx.fillStyle = '#8B008B';
      ctx.fillRect(x - 12 + shake, y + 20, 24, 30);

      // Apron
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 8 + shake, y + 22, 16, 25);

      // Head
      ctx.fillStyle = '#DDB088';
      ctx.beginPath();
      ctx.arc(x + shake, y + 12, 14, 0, Math.PI * 2);
      ctx.fill();

      // White hair bun
      ctx.fillStyle = '#EEE';
      ctx.beginPath();
      ctx.arc(x + shake, y + 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + shake, y - 3, 6, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(x - 5 * f + shake, y + 10, 3, 3);
      ctx.fillRect(x + 3 * f + shake, y + 10, 3, 3);

      // Smile
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + shake, y + 16, 4, 0, Math.PI);
      ctx.stroke();

      // Legs
      ctx.fillStyle = '#DDB088';
      ctx.fillRect(x - 10 + shake, y + 50, 8, 12);
      ctx.fillRect(x + 2 + shake, y + 50, 8, 12);

      // Rolling pin (when attacking)
      if (fighter.state === 'attack' || fighter.state === 'special') {
        ctx.fillStyle = '#CD853F';
        const rot = fighter.stateFrame * 0.2;
        ctx.save();
        ctx.translate(x + 15 * f + shake, y + 15);
        ctx.rotate(rot * f);
        ctx.fillRect(-3, -25, 6, 50);
        // Rolling pin ends
        ctx.fillRect(-5, -28, 10, 6);
        ctx.fillRect(-5, 22, 10, 6);
        ctx.restore();
      } else {
        // Arms
        ctx.fillStyle = '#DDB088';
        ctx.fillRect(x - 16 + shake, y + 22, 5, 15);
        ctx.fillRect(x + 11 + shake, y + 22, 5, 15);
      }
    }
  },

  catherine: {
    name: 'キャサリン',
    fullName: 'キャサリンばあば',
    title: '猫屋敷の主',
    weight: 85,
    walkSpeed: 4,
    runSpeed: 7,
    jumpForce: -13,
    airSpeed: 0.7,
    doubleJumpForce: -11,
    maxJumps: 2,
    color: '#FF69B4',
    color2: '#FFE4E1',
    attacks: {
      jab: {
        startup: 2, active: 3, endlag: 6,
        damage: 3, knockbackBase: 10, knockbackScaling: 25, angle: 60,
        hitbox: { x: 12, y: -8, w: 35, h: 20 },
      },
      dashAttack: {
        startup: 4, active: 6, endlag: 10,
        damage: 7, knockbackBase: 25, knockbackScaling: 55, angle: 45,
        hitbox: { x: 5, y: -12, w: 45, h: 30 },
      },
      fsmash: {
        startup: 10, active: 4, endlag: 18,
        damage: 14, knockbackBase: 26, knockbackScaling: 68, angle: 45,
        hitbox: { x: 10, y: -20, w: 55, h: 45 },
        chargeable: true, maxCharge: 60, chargeMultiplier: 1.4,
      },
      neutralB: {
        name: 'にゃんこ投げ',
        startup: 8, active: 1, endlag: 12,
        projectile: true,
        projSpeed: 6, projLife: 80, projGravity: 0.2,
        damage: 5, knockbackBase: 8, knockbackScaling: 15, angle: 50,
        hitbox: { x: 0, y: 0, w: 18, h: 18 },
      },
      sideB: {
        name: '毛糸玉ダッシュ',
        startup: 8, active: 15, endlag: 15,
        damage: 10, knockbackBase: 35, knockbackScaling: 65, angle: 30,
        hitbox: { x: -5, y: -15, w: 45, h: 35 },
        movement: { vx: 8 },
      },
      upB: {
        name: '猫タワー',
        startup: 5, active: 15, endlag: 20,
        damage: 3, knockbackBase: 10, knockbackScaling: 20, angle: 85,
        hitbox: { x: -15, y: -25, w: 50, h: 35 },
        multiHit: true, hitInterval: 5,
        movement: { vy: -5 },
      },
      downB: {
        name: '猫バリア',
        startup: 5, active: 40, endlag: 15,
        reflector: true,
        damage: 3, knockbackBase: 15, knockbackScaling: 20, angle: 60,
        hitbox: { x: -25, y: -25, w: 70, h: 55 },
      },
    },
    draw(ctx, fighter) {
      const f = fighter.facing;
      const x = 0, y = 0;
      const shake = fighter.state === 'hitstun' ? (Math.random() - 0.5) * 4 : 0;

      // Body - pink sweater
      ctx.fillStyle = '#FF69B4';
      ctx.fillRect(x - 11 + shake, y + 20, 22, 28);

      // Cat pattern on sweater
      ctx.fillStyle = '#FF1493';
      ctx.beginPath();
      ctx.arc(x + shake, y + 32, 4, 0, Math.PI * 2);
      ctx.fill();
      // Tiny cat ears on sweater
      ctx.beginPath();
      ctx.moveTo(x - 4 + shake, y + 28);
      ctx.lineTo(x + shake, y + 25);
      ctx.lineTo(x + 4 + shake, y + 28);
      ctx.fill();

      // Head
      ctx.fillStyle = '#FFE4E1';
      ctx.beginPath();
      ctx.arc(x + shake, y + 12, 13, 0, Math.PI * 2);
      ctx.fill();

      // Grey curly hair
      ctx.fillStyle = '#AAA';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(x + i * 6 + shake, y + 4, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glasses
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x - 5 + shake, y + 12, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 5 + shake, y + 12, 5, 0, Math.PI * 2);
      ctx.stroke();
      // Glasses chain
      ctx.beginPath();
      ctx.moveTo(x - 10 + shake, y + 12);
      ctx.quadraticCurveTo(x - 12 + shake, y + 30, x - 8 + shake, y + 35);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 10 + shake, y + 12);
      ctx.quadraticCurveTo(x + 12 + shake, y + 30, x + 8 + shake, y + 35);
      ctx.stroke();

      // Eyes behind glasses
      ctx.fillStyle = '#000';
      ctx.fillRect(x - 6 + shake, y + 11, 2, 2);
      ctx.fillRect(x + 4 + shake, y + 11, 2, 2);

      // Smile
      ctx.strokeStyle = '#C44';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + shake, y + 16, 3, 0, Math.PI);
      ctx.stroke();

      // Legs
      ctx.fillStyle = '#FFE4E1';
      ctx.fillRect(x - 9 + shake, y + 48, 7, 14);
      ctx.fillRect(x + 2 + shake, y + 48, 7, 14);

      // Slippers
      ctx.fillStyle = '#FF69B4';
      ctx.fillRect(x - 11 + shake, y + 58, 10, 4);
      ctx.fillRect(x + 1 + shake, y + 58, 10, 4);

      // Arms
      ctx.fillStyle = '#FFE4E1';
      ctx.fillRect(x - 15 + shake, y + 22, 5, 12);
      ctx.fillRect(x + 10 + shake, y + 22, 5, 12);

      // Cat companion floating around
      if (fighter.state !== 'hitstun') {
        const t = Date.now() / 400;
        const catX = x + Math.cos(t) * 20;
        const catY = y + 5 + Math.sin(t * 1.3) * 8;
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath();
        ctx.arc(catX + shake, catY, 6, 0, Math.PI * 2);
        ctx.fill();
        // Cat ears
        ctx.beginPath();
        ctx.moveTo(catX - 5 + shake, catY - 4);
        ctx.lineTo(catX - 3 + shake, catY - 9);
        ctx.lineTo(catX - 1 + shake, catY - 4);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(catX + 1 + shake, catY - 4);
        ctx.lineTo(catX + 3 + shake, catY - 9);
        ctx.lineTo(catX + 5 + shake, catY - 4);
        ctx.fill();
        // Cat eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(catX - 3 + shake, catY - 1, 2, 2);
        ctx.fillRect(catX + 1 + shake, catY - 1, 2, 2);
      }
    }
  },

  doctorTane: {
    name: 'ドクターたね',
    fullName: 'ドクターたね',
    title: '薬漬けの脅威',
    weight: 100,
    walkSpeed: 3.5,
    runSpeed: 5.5,
    jumpForce: -12,
    airSpeed: 0.6,
    doubleJumpForce: -10.5,
    maxJumps: 2,
    color: '#4488CC',
    color2: '#DDB088',
    attacks: {
      jab: {
        startup: 3, active: 4, endlag: 7,
        damage: 3.5, knockbackBase: 12, knockbackScaling: 28, angle: 50,
        hitbox: { x: 15, y: -10, w: 45, h: 20 },
      },
      dashAttack: {
        startup: 6, active: 5, endlag: 14,
        damage: 9, knockbackBase: 28, knockbackScaling: 58, angle: 55,
        hitbox: { x: 5, y: -15, w: 50, h: 35 },
      },
      fsmash: {
        startup: 14, active: 4, endlag: 22,
        damage: 17, knockbackBase: 28, knockbackScaling: 74, angle: 42,
        hitbox: { x: 10, y: -20, w: 65, h: 45 },
        chargeable: true, maxCharge: 60, chargeMultiplier: 1.5,
      },
      neutralB: {
        name: '入れ歯シュート',
        startup: 10, active: 1, endlag: 15,
        projectile: true,
        projSpeed: 9, projLife: 50, projGravity: 0,
        damage: 7, knockbackBase: 12, knockbackScaling: 30, angle: 25,
        hitbox: { x: 0, y: 0, w: 20, h: 12 },
      },
      sideB: {
        name: '点滴ウィップ',
        startup: 8, active: 5, endlag: 18,
        damage: 11, knockbackBase: 30, knockbackScaling: 70, angle: 35,
        hitbox: { x: 10, y: -15, w: 70, h: 30 },
      },
      upB: {
        name: '車椅子ロケット',
        startup: 6, active: 18, endlag: 20,
        damage: 4, knockbackBase: 15, knockbackScaling: 25, angle: 80,
        hitbox: { x: -15, y: -10, w: 50, h: 40 },
        multiHit: true, hitInterval: 6,
        movement: { vy: -5.5 },
      },
      downB: {
        name: '薬バラまき',
        startup: 10, active: 1, endlag: 20,
        projectile: true, projCount: 5,
        projSpeed: 4, projLife: 180, projGravity: 0.3,
        damage: 3, knockbackBase: 8, knockbackScaling: 15, angle: 70,
        hitbox: { x: 0, y: 0, w: 10, h: 10 },
        scatter: true,
      },
    },
    draw(ctx, fighter) {
      const f = fighter.facing;
      const x = 0, y = 0;
      const shake = fighter.state === 'hitstun' ? (Math.random() - 0.5) * 4 : 0;

      // IV pole (behind)
      ctx.strokeStyle = '#AAA';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 18 * f + shake, y + 55);
      ctx.lineTo(x - 18 * f + shake, y - 5);
      ctx.stroke();
      // IV bag
      ctx.fillStyle = '#88CCFF';
      ctx.fillRect(x - 24 * f + shake, y - 8, 12, 16);
      // IV tube to arm
      ctx.strokeStyle = '#88CCFF';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 18 * f + shake, y + 8);
      ctx.quadraticCurveTo(x - 10 * f + shake, y + 15, x - 14 * f + shake, y + 25);
      ctx.stroke();

      // Body - hospital gown
      ctx.fillStyle = '#4488CC';
      ctx.fillRect(x - 12 + shake, y + 18, 24, 32);
      // Gown pattern (dots)
      ctx.fillStyle = '#5599DD';
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          ctx.beginPath();
          ctx.arc(x - 6 + dx * 6 + shake, y + 24 + dy * 10, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Head
      ctx.fillStyle = '#DDB088';
      ctx.beginPath();
      ctx.arc(x + shake, y + 10, 13, 0, Math.PI * 2);
      ctx.fill();

      // Thin white hair
      ctx.fillStyle = '#DDD';
      ctx.beginPath();
      ctx.arc(x + shake, y + 4, 11, Math.PI, 0);
      ctx.fill();

      // Bandage on head
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 8 + shake, y + 1, 16, 5);
      ctx.fillStyle = '#F00';
      ctx.beginPath();
      ctx.arc(x + shake, y + 3, 3, 0, Math.PI * 2);
      ctx.fill();

      // Eyes (slightly tired)
      ctx.fillStyle = '#000';
      ctx.fillRect(x - 5 + shake, y + 10, 3, 2);
      ctx.fillRect(x + 3 + shake, y + 10, 3, 2);
      // Dark circles
      ctx.fillStyle = 'rgba(80,80,120,0.3)';
      ctx.fillRect(x - 6 + shake, y + 12, 5, 2);
      ctx.fillRect(x + 2 + shake, y + 12, 5, 2);

      // Legs with hospital socks
      ctx.fillStyle = '#DDB088';
      ctx.fillRect(x - 9 + shake, y + 50, 7, 8);
      ctx.fillRect(x + 2 + shake, y + 50, 7, 8);
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 9 + shake, y + 55, 7, 7);
      ctx.fillRect(x + 2 + shake, y + 55, 7, 7);

      // Arms
      ctx.fillStyle = '#DDB088';
      ctx.fillRect(x - 16 + shake, y + 20, 5, 14);
      ctx.fillRect(x + 11 + shake, y + 20, 5, 14);

      // Dentures (when using neutralB)
      if (fighter.state === 'special' && fighter.currentAttackName === 'neutralB') {
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(x + 20 * f + shake, y + 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FCC';
        ctx.beginPath();
        ctx.arc(x + 20 * f + shake, y + 10, 4, 0, Math.PI);
        ctx.fill();
      }
    }
  },

  metalYoshiko: {
    name: 'メタルよしこ',
    fullName: 'メタルよしこ',
    title: 'ゲートボールターミネーター',
    weight: 115,
    walkSpeed: 3,
    runSpeed: 5.5,
    jumpForce: -11.5,
    airSpeed: 0.5,
    doubleJumpForce: -10,
    maxJumps: 2,
    color: '#CC0000',
    color2: '#DDB088',
    attacks: {
      jab: {
        startup: 4, active: 3, endlag: 9,
        damage: 5, knockbackBase: 18, knockbackScaling: 35, angle: 40,
        hitbox: { x: 15, y: -10, w: 40, h: 25 },
      },
      dashAttack: {
        startup: 6, active: 6, endlag: 14,
        damage: 10, knockbackBase: 32, knockbackScaling: 65, angle: 45,
        hitbox: { x: 5, y: -15, w: 55, h: 35 },
      },
      fsmash: {
        startup: 15, active: 4, endlag: 24,
        damage: 19, knockbackBase: 34, knockbackScaling: 76, angle: 38,
        hitbox: { x: 10, y: -25, w: 65, h: 50 },
        chargeable: true, maxCharge: 60, chargeMultiplier: 1.6,
      },
      neutralB: {
        name: 'ゲートボールキャノン',
        startup: 12, active: 1, endlag: 18,
        projectile: true,
        projSpeed: 11, projLife: 60, projGravity: 0,
        damage: 9, knockbackBase: 20, knockbackScaling: 45, angle: 20,
        hitbox: { x: 0, y: 0, w: 16, h: 16 },
        chargeable: true, maxCharge: 60, chargeMultiplier: 1.5,
      },
      sideB: {
        name: 'グラウンドゴルフスライド',
        startup: 8, active: 8, endlag: 16,
        damage: 12, knockbackBase: 30, knockbackScaling: 75, angle: 70,
        hitbox: { x: 5, y: -20, w: 50, h: 40 },
        movement: { vx: 6 },
      },
      upB: {
        name: 'ラジオ体操トルネード',
        startup: 5, active: 22, endlag: 18,
        damage: 2.5, knockbackBase: 8, knockbackScaling: 15, angle: 75,
        hitbox: { x: -20, y: -30, w: 60, h: 45 },
        multiHit: true, hitInterval: 4,
        movement: { vy: -4.5 },
      },
      downB: {
        name: 'ゲートボール地雷',
        startup: 15, active: 1, endlag: 20,
        projectile: true,
        projSpeed: 3, projLife: 300, projGravity: 0.5, projGroundStick: true,
        damage: 14, knockbackBase: 40, knockbackScaling: 80, angle: 80,
        hitbox: { x: 0, y: 0, w: 16, h: 16 },
      },
    },
    draw(ctx, fighter) {
      const f = fighter.facing;
      const x = 0, y = 0;
      const shake = fighter.state === 'hitstun' ? (Math.random() - 0.5) * 4 : 0;

      // Body - red tracksuit
      ctx.fillStyle = '#CC0000';
      ctx.fillRect(x - 13 + shake, y + 18, 26, 32);
      // White stripes
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 13 + shake, y + 18, 3, 32);
      ctx.fillRect(x + 10 + shake, y + 18, 3, 32);

      // Tracksuit zipper
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + shake, y + 18);
      ctx.lineTo(x + shake, y + 35);
      ctx.stroke();

      // Head
      ctx.fillStyle = '#DDB088';
      ctx.beginPath();
      ctx.arc(x + shake, y + 10, 13, 0, Math.PI * 2);
      ctx.fill();

      // Short grey hair
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.arc(x + shake, y + 5, 12, Math.PI, 0);
      ctx.fill();

      // Headband
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 13 + shake, y + 3, 26, 5);
      // Hachimaki text
      ctx.fillStyle = '#F00';
      ctx.font = '5px sans-serif';
      ctx.fillText('必勝', x - 6 + shake, y + 7);

      // Visor (robot eye)
      ctx.fillStyle = '#333';
      ctx.fillRect(x - 10 + shake, y + 8, 20, 6);
      // Red glow
      const glow = 0.5 + Math.sin(Date.now() / 200) * 0.5;
      ctx.fillStyle = `rgba(255,0,0,${glow})`;
      ctx.fillRect(x - 4 * f + shake, y + 9, 6, 4);

      // Determined mouth
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 4 + shake, y + 17);
      ctx.lineTo(x + 4 + shake, y + 17);
      ctx.stroke();

      // Legs in track pants
      ctx.fillStyle = '#CC0000';
      ctx.fillRect(x - 10 + shake, y + 50, 8, 12);
      ctx.fillRect(x + 2 + shake, y + 50, 8, 12);
      // White stripe on pants
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 10 + shake, y + 50, 2, 12);
      ctx.fillRect(x + 8 + shake, y + 50, 2, 12);

      // Sneakers
      ctx.fillStyle = '#FFF';
      ctx.fillRect(x - 12 + shake, y + 59, 10, 4);
      ctx.fillRect(x + 2 + shake, y + 59, 10, 4);

      // Arms
      ctx.fillStyle = '#CC0000';
      ctx.fillRect(x - 17 + shake, y + 20, 5, 14);
      ctx.fillRect(x + 12 + shake, y + 20, 5, 14);

      // Gateball mallet
      ctx.fillStyle = '#8B4513';
      ctx.save();
      ctx.translate(x + 16 * f + shake, y + 30);
      if (fighter.state === 'attack' || fighter.state === 'special') {
        ctx.rotate(-fighter.stateFrame * 0.15 * f);
      }
      ctx.fillRect(-2, -30, 4, 35);
      ctx.fillStyle = '#444';
      ctx.fillRect(-5, -32, 10, 6);
      ctx.restore();
    }
  },
};

// Projectile class
class Projectile {
  constructor(x, y, vx, vy, attackData, owner, charId) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = attackData.projLife || 60;
    this.maxLife = this.life;
    this.damage = attackData.damage;
    this.knockbackBase = attackData.knockbackBase;
    this.knockbackScaling = attackData.knockbackScaling;
    this.angle = attackData.angle;
    this.hitbox = { ...attackData.hitbox };
    this.gravity = attackData.projGravity || 0;
    this.groundStick = attackData.projGroundStick || false;
    this.owner = owner;
    this.charId = charId;
    this.stuck = false;
    this.width = attackData.hitbox.w;
    this.height = attackData.hitbox.h;
  }

  update(platforms) {
    if (this.stuck) {
      this.life--;
      return this.life > 0;
    }

    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;

    // Ground stick projectiles
    if (this.groundStick) {
      for (const plat of platforms) {
        if (this.y + this.height >= plat.y && this.y + this.height <= plat.y + 10 &&
            this.x >= plat.x && this.x <= plat.x + plat.width) {
          this.y = plat.y - this.height;
          this.vx = 0;
          this.vy = 0;
          this.stuck = true;
          break;
        }
      }
    }

    this.life--;
    return this.life > 0;
  }

  draw(ctx) {
    ctx.save();
    if (this.drawOverride) {
      this.drawOverride(ctx, this.x, this.y, this.maxLife - this.life);
      ctx.restore();
      return;
    }
    if (this.charId === 'ume') {
      // Ohagi (rice ball)
      ctx.fillStyle = '#4A2828';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2A1818';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.charId === 'catherine') {
      // Cat projectile
      ctx.fillStyle = '#FF8C00';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
      ctx.fill();
      // Ears
      ctx.beginPath();
      ctx.moveTo(this.x - 6, this.y - 5);
      ctx.lineTo(this.x - 3, this.y - 11);
      ctx.lineTo(this.x, this.y - 5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(this.x, this.y - 5);
      ctx.lineTo(this.x + 3, this.y - 11);
      ctx.lineTo(this.x + 6, this.y - 5);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(this.x - 4, this.y - 2, 2, 2);
      ctx.fillRect(this.x + 2, this.y - 2, 2, 2);
    } else if (this.charId === 'doctorTane') {
      if (this.groundStick || this.gravity > 0.2) {
        // Pill
        const colors = ['#FF4444', '#44FF44', '#4444FF', '#FFFF44', '#FF44FF'];
        ctx.fillStyle = colors[Math.floor(this.x) % colors.length];
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, 5, 3, 0, Math.PI, Math.PI * 2);
        ctx.fill();
      } else {
        // Dentures
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FCC';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI);
        ctx.fill();
        // Teeth
        ctx.fillStyle = '#FFF';
        const chomp = Math.sin(Date.now() / 80) * 3;
        ctx.fillRect(this.x - 6, this.y - 2 - chomp, 12, 3);
        ctx.fillRect(this.x - 6, this.y + chomp, 12, 3);
      }
    } else if (this.charId === 'metalYoshiko') {
      // Gateball
      ctx.fillStyle = this.stuck ? '#FF4400' : '#FFF';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F00';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Fire trail if fast
      if (Math.abs(this.vx) > 8) {
        ctx.fillStyle = 'rgba(255,100,0,0.5)';
        ctx.beginPath();
        ctx.arc(this.x - this.vx * 0.5, this.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Warning for mines
      if (this.stuck) {
        const blink = Math.sin(Date.now() / 200) > 0;
        if (blink) {
          ctx.fillStyle = '#F00';
          ctx.beginPath();
          ctx.arc(this.x, this.y - 3, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  getHitData() {
    return {
      x: this.x,
      y: this.y,
      damage: this.damage,
      knockbackBase: this.knockbackBase,
      knockbackScaling: this.knockbackScaling,
      angle: this.angle,
    };
  }

  checkHit(fighter) {
    if (fighter === this.owner) return false;
    const fw = fighter.width || 40;
    const fh = fighter.height || 60;
    const dx = fighter.x - fw / 2;
    const dy = fighter.y;
    const px = this.x - this.width / 2;
    const py = this.y - this.height / 2;
    return px < dx + fw && px + this.width > dx && py < dy + fh && py + this.height > dy;
  }
}

// Fighter class
class Fighter {
  constructor(charId, playerIndex, x, y) {
    const def = CHARACTER_DEFS[charId];
    this.charId = charId;
    this.def = def;
    this.playerIndex = playerIndex;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = playerIndex === 0 ? 1 : -1;
    this.percent = 0;
    this.stocks = 3;
    this.state = 'idle';
    this.stateFrame = 0;
    this.onGround = false;
    this.jumpsRemaining = def.maxJumps;
    this.maxJumps = def.maxJumps;
    this.width = 40;
    this.height = 62;
    this.weight = def.weight;
    this.hitstun = 0;
    this.invincible = 0;
    this.activeHitbox = null;
    this.currentAttack = null;
    this.currentAttackName = '';
    this.chargeFrames = 0;
    this.hitThisAttack = new Set();
    this.multiHitTimer = 0;
    this.dropThrough = false;
    this.dropThroughTimer = 0;
    this.respawnTimer = 0;
    this.dead = false;
    this.counterActive = false;

    // Powerup (from items)
    this.powerup = null; // 'smash_boost', 'speed', 'armor', 'giant', 'cursed'
    this.powerupTimer = 0;
    this.powerupMultiplier = 1;
    this.scaleMultiplier = 1; // giant mode
    this.starTimer = 0;
    this.tripTimer = 0;

    // Held item (not yet used)
    this.heldItem = null;
    this.heldItemKey = null;

    // Animation
    this.animFrame = 0;
    this.walkCycle = 0;

    // AI state (for CPU-controlled fighters)
    this.aiState = {
      decisionTimer: 0,
      currentAction: null,
      idleTimer: 0,
      derp: false,
    };

    // Crouch & Taunt
    this.crouching = false;
    this.taunting = false;
    this.tauntFrame = 0;
    this.tauntType = 0; // random taunt variation

    // Guard/Shield
    this.guarding = false;
    this.shieldHP = 100;
    this.shieldBreakStun = 0;
  }

  update(input, stage, opponent) {
    if (this.dead) return;
    if (this.respawnTimer > 0) {
      this.respawnTimer--;
      if (this.respawnTimer === 0) {
        this.invincible = 180; // 3 seconds
      }
      return;
    }

    // Cursed input reversal (kusoge!)
    if (this.powerup === 'cursed') {
      const tmp = input.left;
      input.left = input.right;
      input.right = tmp;
      // Also swap jump and down sometimes for extra chaos
      if (Math.sin(this.stateFrame * 0.1) > 0.5) {
        const tmp2 = input.jump;
        input.jump = input.down;
        input.down = !!tmp2;
      }
    }

    // Use held item (D key for player, AI auto-decides)
    if (input.useItem && this.heldItem) {
      Items.useHeldItem(this, opponent || []);
    }

    if (this.invincible > 0) this.invincible--;

    // Shield regeneration when not guarding
    if (!this.guarding && this.shieldHP < 100 && this.state !== 'guardbreak') {
      this.shieldHP = Math.min(100, this.shieldHP + 0.08);
    }

    this.stateFrame++;
    this.dropThrough = false;
    if (this.dropThroughTimer > 0) {
      this.dropThroughTimer--;
      this.dropThrough = true;
    }

    switch (this.state) {
      case 'idle':
      case 'walk':
        // Guard (S key) - only on ground
        if (input.guard && this.onGround && this.shieldHP > 0) {
          this.state = 'guard';
          this.stateFrame = 0;
          this.guarding = true;
          this.crouching = false;
          break;
        }
        // Taunt (C key) - only on ground and idle/walk
        if (input.taunt && this.onGround) {
          this.state = 'taunt';
          this.stateFrame = 0;
          this.taunting = true;
          this.tauntType = Math.floor(Math.random() * 3);
          this.crouching = false;
          break;
        }
        // Crouch - hold down without attacking
        if (input.down && this.onGround && !input.attack && !input.special) {
          this.state = 'crouch';
          this.stateFrame = 0;
          this.crouching = true;
          this.dropThrough = true;
          break;
        }
        this.crouching = false;
        this._handleMovement(input);
        this._handleAttacks(input);
        if (input.jump) this._jump();
        if (input.down) {
          this.dropThrough = true;
        }
        break;

      case 'crouch':
        this.crouching = true;
        this.dropThrough = true;
        this.dropThroughTimer = 8; // persist drop-through for 8 frames
        if (!input.down) {
          this.state = 'idle';
          this.stateFrame = 0;
          this.crouching = false;
          this.dropThroughTimer = 0;
        }
        // Can attack/special out of crouch
        this._handleAttacks(input);
        if (input.jump) {
          this.crouching = false;
          this._jump();
        }
        break;

      case 'guard':
        this.guarding = true;
        this.shieldHP -= 0.15; // shield decays over time
        if (!input.guard || this.shieldHP <= 0) {
          this.guarding = false;
          if (this.shieldHP <= 0) {
            // Shield break!
            this.state = 'guardbreak';
            this.stateFrame = 0;
            this.shieldBreakStun = 120; // 2 seconds stun
            this.shieldHP = 0;
            Particles.shake(20);
            Particles.spawnKOExplosion(this.x, this.y + 30);
            UI.announce('シールドブレイク！', 30, '#FF0', 50);
          } else {
            this.state = 'idle';
            this.stateFrame = 0;
          }
        }
        break;

      case 'guardbreak':
        this.shieldBreakStun--;
        if (this.shieldBreakStun <= 0) {
          this.state = 'idle';
          this.stateFrame = 0;
          this.shieldHP = 100;
        }
        break;

      case 'taunt':
        this.taunting = true;
        // Taunt lasts 60 frames, can be cancelled after 30
        if (this.stateFrame >= 60 || (this.stateFrame >= 30 && (input.attack || input.special || input.jump || input.left || input.right))) {
          this.state = 'idle';
          this.stateFrame = 0;
          this.taunting = false;
        }
        break;

      case 'jump':
      case 'fall':
        this._handleAirMovement(input);
        this._handleAttacks(input);
        if (input.jump && this.jumpsRemaining > 0) this._jump();
        if (this.vy > 0) this.state = 'fall';
        break;

      case 'attack':
      case 'special':
        this._updateAttack(input);
        break;

      case 'hitstun':
        this.hitstun--;
        // DI
        if (input.left) this.vx -= 0.3;
        if (input.right) this.vx += 0.3;
        if (this.hitstun <= 0) {
          this.state = this.onGround ? 'idle' : 'fall';
          this.stateFrame = 0;
        }
        break;
    }

    // Apply physics
    this.vx *= this.onGround ? Physics.GROUND_FRICTION : Physics.AIR_FRICTION;
    Physics.applyGravity(this);

    this.x += this.vx;
    this.y += this.vy;

    // Platform collision
    Physics.checkPlatforms(this, stage.platforms);

    // Land on ground
    if (this.onGround && (this.state === 'jump' || this.state === 'fall')) {
      this.state = 'idle';
      this.stateFrame = 0;
    }

    // Fall off platform
    if (!this.onGround && (this.state === 'idle' || this.state === 'walk' || this.state === 'crouch' || this.state === 'taunt' || this.state === 'guard' || this.state === 'guardbreak')) {
      this.state = 'fall';
      this.stateFrame = 0;
      this.crouching = false;
      this.taunting = false;
      this.guarding = false;
    }

    // Animation
    if (this.state === 'walk') {
      this.walkCycle += 0.15;
    }
  }

  _getSpeedMult() {
    return this.powerup === 'speed' ? this.powerupMultiplier : 1;
  }

  _handleMovement(input) {
    const speed = this.def.walkSpeed * this._getSpeedMult();
    if (input.left) {
      this.vx -= speed * 0.3;
      if (this.vx < -speed) this.vx = -speed;
      this.facing = -1;
      this.state = 'walk';
      this.walkCycle += 0.15;
      // Kusoge random trip (1% chance per frame while running)
      if (this.onGround && Math.abs(this.vx) > speed * 0.7 && Math.random() < 0.005) {
        Items._tripFighter(this);
        UI.announce('ズコッ！', 25, '#FFE135', 30);
        return;
      }
    } else if (input.right) {
      this.vx += speed * 0.3;
      if (this.vx > speed) this.vx = speed;
      this.facing = 1;
      this.state = 'walk';
      this.walkCycle += 0.15;
      if (this.onGround && Math.abs(this.vx) > speed * 0.7 && Math.random() < 0.005) {
        Items._tripFighter(this);
        UI.announce('ズコッ！', 25, '#FFE135', 30);
        return;
      }
    } else {
      if (this.state === 'walk') {
        this.state = 'idle';
        this.stateFrame = 0;
      }
    }
  }

  _handleAirMovement(input) {
    if (input.left) {
      this.vx -= this.def.airSpeed;
      this.facing = -1;
    } else if (input.right) {
      this.vx += this.def.airSpeed;
      this.facing = 1;
    }
  }

  _jump() {
    if (this.jumpsRemaining <= 0) return;
    if (this.state === 'attack' || this.state === 'special' || this.state === 'guardbreak') return;

    const isDoubleJump = !this.onGround;
    this.vy = isDoubleJump ? this.def.doubleJumpForce : this.def.jumpForce;
    this.jumpsRemaining--;
    this.onGround = false;
    this.state = 'jump';
    this.stateFrame = 0;
    Audio.playJump();
    if (isDoubleJump) {
      Particles.spawnSmoke(this.x, this.y + this.height, 5);
    }
  }

  _handleAttacks(input) {
    if (input.attack) {
      // Smash attack: direction + attack
      if ((input.left || input.right) && this.onGround) {
        this._startAttack('fsmash');
        if (input.left) this.facing = -1;
        if (input.right) this.facing = 1;
      } else if (Math.abs(this.vx) > this.def.walkSpeed * 0.8 && this.onGround) {
        this._startAttack('dashAttack');
      } else {
        this._startAttack('jab');
      }
    }

    if (input.special) {
      if (input.up) {
        this._startSpecial('upB');
      } else if (input.down) {
        this._startSpecial('downB');
      } else if (input.left || input.right) {
        this._startSpecial('sideB');
        if (input.left) this.facing = -1;
        if (input.right) this.facing = 1;
      } else {
        this._startSpecial('neutralB');
      }
    }
  }

  _startAttack(name) {
    const atk = this.def.attacks[name];
    if (!atk) return;
    this.crouching = false;
    this.taunting = false;
    this.state = 'attack';
    this.stateFrame = 0;
    this.currentAttack = atk;
    this.currentAttackName = name;
    this.chargeFrames = 0;
    this.activeHitbox = null;
    this.hitThisAttack = new Set();
    this.multiHitTimer = 0;
  }

  _startSpecial(name) {
    const atk = this.def.attacks[name];
    if (!atk) return;
    this.crouching = false;
    this.taunting = false;
    this.state = 'special';
    this.stateFrame = 0;
    this.currentAttack = atk;
    this.currentAttackName = name;
    this.chargeFrames = 0;
    this.activeHitbox = null;
    this.hitThisAttack = new Set();
    this.multiHitTimer = 0;
    this.counterActive = false;
    // Flash effect on special startup
    Particles.spawnSpecialFlash(this.x, this.y + 30, this.def.color);
  }

  _updateAttack(input) {
    const atk = this.currentAttack;
    if (!atk) { this.state = 'idle'; return; }

    const frame = this.stateFrame;

    // Charging
    if (atk.chargeable && frame >= atk.startup - 1 && input.attackHeld && this.chargeFrames < (atk.maxCharge || 60)) {
      this.chargeFrames++;
      this.stateFrame = atk.startup - 1;
      return;
    }
    if (atk.chargeable && atk.name && frame >= atk.startup - 1 && input.specialHeld && this.chargeFrames < (atk.maxCharge || 60)) {
      this.chargeFrames++;
      this.stateFrame = atk.startup - 1;
      return;
    }

    // Movement specials
    if (atk.movement && frame >= atk.startup && frame < atk.startup + atk.active) {
      if (atk.movement.vy) this.vy = atk.movement.vy;
      if (atk.movement.vx) this.vx = atk.movement.vx * this.facing;
    }

    // Counter
    if (atk.counter) {
      if (frame >= atk.startup && frame < atk.startup + atk.active) {
        this.counterActive = true;
      } else {
        this.counterActive = false;
      }
    }

    // Hitbox active frames
    if (frame >= atk.startup && frame < atk.startup + atk.active) {
      if (atk.projectile && frame === atk.startup) {
        this._spawnProjectile(atk);
        this.activeHitbox = null;
      } else if (!atk.projectile && !atk.counter) {
        // Multi-hit
        if (atk.multiHit) {
          this.multiHitTimer++;
          if (this.multiHitTimer >= (atk.hitInterval || 5)) {
            this.hitThisAttack.clear();
            this.multiHitTimer = 0;
          }
        }

        const chargeMult = atk.chargeable ? 1 + (this.chargeFrames / (atk.maxCharge || 60)) * ((atk.chargeMultiplier || 1.5) - 1) : 1;
        const powerMult = this.powerup === 'smash_boost' ? this.powerupMultiplier : 1;
        const giantMult = this.scaleMultiplier || 1;
        this.activeHitbox = {
          x: atk.hitbox.x * giantMult,
          y: atk.hitbox.y * giantMult,
          w: atk.hitbox.w * giantMult * (atk.chargeable ? 1 + this.chargeFrames / (atk.maxCharge || 60) * 0.3 : 1),
          h: atk.hitbox.h * giantMult,
          damage: atk.damage * chargeMult * powerMult * giantMult,
          knockbackBase: atk.knockbackBase * chargeMult * powerMult * giantMult,
          knockbackScaling: atk.knockbackScaling,
          angle: atk.angle,
        };
      }
    } else {
      this.activeHitbox = null;
    }

    // End of attack
    if (frame >= atk.startup + atk.active + atk.endlag) {
      this.state = this.onGround ? 'idle' : 'fall';
      this.stateFrame = 0;
      this.currentAttack = null;
      this.currentAttackName = '';
      this.activeHitbox = null;
      this.counterActive = false;
    }
  }

  _spawnProjectile(atk) {
    const count = atk.projCount || 1;
    for (let i = 0; i < count; i++) {
      let vx = atk.projSpeed * this.facing;
      // Give arc projectiles an upward launch to compensate for gravity
      let vy = atk.projGravity > 0 ? -atk.projSpeed * 0.4 : 0;
      if (atk.scatter) {
        vx = (Math.random() - 0.5) * atk.projSpeed * 2;
        vy = -3 - Math.random() * 4;
      }

      const proj = new Projectile(
        this.x + 20 * this.facing,
        this.y + 10, // spawn at mid-body height
        vx, vy,
        atk, this, this.charId
      );
      Game.projectiles.push(proj);
    }
  }

  takeDamage(hit, attackerX) {
    if (this.invincible > 0) return;
    if (this.dead) return;

    // Counter check
    if (this.counterActive) {
      return 'countered';
    }

    // Guard check
    if (this.guarding) {
      const shieldDamage = hit.damage * 2.5;
      this.shieldHP -= shieldDamage;
      this.percent += hit.damage * 0.3; // reduced damage
      Particles.spawnHitSparks(this.x, this.y + 30, 0.5);
      Particles.shake(3);
      Audio.playHit(0.3);
      if (this.shieldHP <= 0) {
        this.guarding = false;
        this.state = 'guardbreak';
        this.stateFrame = 0;
        this.shieldBreakStun = 120;
        this.shieldHP = 0;
        Particles.shake(20);
        UI.announce('シールドブレイク！', 30, '#FF0', 50);
      }
      return 'guarded';
    }

    this.percent += hit.damage;
    this.crouching = false;
    this.taunting = false;
    // Armor powerup reduces knockback
    const armorHit = this.powerup === 'armor' ? {
      ...hit,
      knockbackBase: hit.knockbackBase * this.powerupMultiplier,
      knockbackScaling: hit.knockbackScaling * this.powerupMultiplier,
    } : hit;
    Physics.applyKnockback(this, armorHit, attackerX);

    const strength = hit.damage / 10;
    const isSpecialHit = hit.damage >= 10;
    Particles.spawnHitSparks(this.x, this.y + 20, strength, isSpecialHit);
    Particles.shake(hit.damage * 0.8);
    Particles.freeze(Math.floor(hit.damage * 0.35));

    if (hit.damage >= 12) {
      Audio.playStrongHit();
    } else {
      Audio.playHit(strength);
    }

    return 'hit';
  }

  respawn(spawnPoint) {
    this.x = spawnPoint.x;
    this.y = spawnPoint.y - 80;
    this.vx = 0;
    this.vy = 0;
    this.percent = 0;
    this.state = 'idle';
    this.stateFrame = 0;
    this.hitstun = 0;
    this.respawnTimer = 60;
    this.dead = false;
    this.activeHitbox = null;
    this.counterActive = false;
    this.powerup = null;
    this.powerupTimer = 0;
    this.scaleMultiplier = 1;
    this.starTimer = 0;
    this.tripTimer = 0;
    this.heldItem = null;
    this.heldItemKey = null;
    Particles.spawnRespawnEffect(spawnPoint.x, spawnPoint.y - 40);
  }

  ko() {
    this.stocks--;
    Audio.playKO();
    Particles.spawnKOExplosion(this.x, this.y + 30);
    if (this.stocks <= 0) {
      this.stocks = 0;
      this.dead = true;
    }
  }

  draw(ctx) {
    if (this.dead) return;
    if (this.respawnTimer > 0) {
      // Draw revival platform
      ctx.fillStyle = 'rgba(136,204,255,0.5)';
      ctx.fillRect(this.x - 30, this.y + this.height - 5, 60, 5);
      return;
    }

    // Invincibility blink
    if (this.invincible > 0 && Math.floor(this.invincible / 3) % 2 === 0) return;

    // === ATTACK WIND-UP EFFECT (startup frames) ===
    if ((this.state === 'attack' || this.state === 'special') && this.currentAttack) {
      const atk = this.currentAttack;
      if (this.stateFrame < atk.startup) {
        // Charging/startup flash ring
        const progress = this.stateFrame / atk.startup;
        const pulseSize = 20 + progress * 30;
        ctx.save();
        ctx.globalAlpha = 0.3 + progress * 0.4;
        ctx.strokeStyle = this.state === 'special' ? '#FF44FF' : '#FFAA00';
        ctx.lineWidth = 2 + progress * 3;
        ctx.beginPath();
        ctx.arc(this.x, this.y + 30, pulseSize, 0, Math.PI * 2);
        ctx.stroke();
        // Wind lines for smash/special
        if (atk.damage >= 10 || this.state === 'special') {
          for (let i = 0; i < 3; i++) {
            const angle = (Date.now() / 100 + i * 2.1) % (Math.PI * 2);
            const dist = pulseSize + 5;
            const lx = this.x + Math.cos(angle) * dist;
            const ly = this.y + 30 + Math.sin(angle) * dist;
            ctx.strokeStyle = this.state === 'special' ? 'rgba(255,100,255,0.6)' : 'rgba(255,200,0,0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + Math.cos(angle) * 12, ly + Math.sin(angle) * 12);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // === HITBOX VISUALIZATION (active attack frames) ===
    if (this.activeHitbox) {
      const hb = this.activeHitbox;
      const hx = this.x + (this.facing === 1 ? hb.x : -hb.x - hb.w);
      const hy = this.y + hb.y;
      ctx.save();
      // Glow effect
      const pulse = 0.4 + Math.sin(this.stateFrame * 0.8) * 0.2;
      const isSmash = this.currentAttackName === 'fsmash';
      const isSpecial = this.state === 'special';
      const glowColor = isSmash ? `rgba(255,100,0,${pulse})` :
                         isSpecial ? `rgba(200,50,255,${pulse})` :
                         `rgba(255,255,100,${pulse})`;
      ctx.fillStyle = glowColor;
      ctx.fillRect(hx, hy, hb.w, hb.h);
      // Border
      ctx.strokeStyle = isSmash ? '#FF6600' : isSpecial ? '#CC44FF' : '#FFFF00';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(hx, hy, hb.w, hb.h);
      ctx.setLineDash([]);
      ctx.restore();
    }

    // === MOTION TRAIL for attack/special ===
    if ((this.state === 'attack' || this.state === 'special') && this.currentAttack) {
      const atk = this.currentAttack;
      // Skip trail for counter/non-hitbox moves
      if (atk.hitbox && this.stateFrame >= atk.startup && this.stateFrame < atk.startup + atk.active) {
        // Swoosh arc trail
        ctx.save();
        const progress = (this.stateFrame - atk.startup) / Math.max(atk.active, 1);
        const arcAngle = -Math.PI * 0.8 + progress * Math.PI * 1.6;
        const arcR = 35 + (atk.hitbox.w || 30) * 0.5;
        const cx = this.x + this.facing * 15;
        const cy = this.y + 20;

        // Draw swoosh trail
        ctx.strokeStyle = this.state === 'special' ? 'rgba(200,100,255,0.7)' : 'rgba(255,255,200,0.7)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const startAngle = arcAngle - 0.8;
        ctx.arc(cx, cy, arcR, startAngle * this.facing, arcAngle * this.facing, this.facing === -1);
        ctx.stroke();

        // Bright tip
        const tipX = cx + Math.cos(arcAngle * this.facing) * arcR;
        const tipY = cy + Math.sin(arcAngle * this.facing) * arcR;
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(tipX, tipY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Counter pose visual (glowing aura)
      if (atk.counter && this.counterActive) {
        ctx.save();
        const pulse = 0.3 + Math.sin(this.stateFrame * 0.3) * 0.2;
        ctx.fillStyle = `rgba(255,255,100,${pulse})`;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + this.height / 2, 30, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(255,200,0,${pulse + 0.2})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(this.x, this.y);

    // Giant mode scaling
    if (this.scaleMultiplier !== 1) {
      ctx.scale(this.scaleMultiplier, this.scaleMultiplier);
    }

    if (this.facing === -1) {
      ctx.scale(-1, 1);
    }

    // Star mode rainbow flash
    if (this.starTimer > 0) {
      const hue = (this.stateFrame * 15) % 360;
      ctx.filter = `hue-rotate(${hue}deg) brightness(1.5)`;
    }

    // Cursed mode purple tint
    if (this.powerup === 'cursed') {
      ctx.filter = (ctx.filter || 'none') === 'none' ? 'hue-rotate(270deg)' : ctx.filter + ' hue-rotate(270deg)';
    }

    // Walking bob
    if (this.state === 'walk') {
      ctx.translate(0, Math.sin(this.walkCycle * 5) * 2);
    }

    // Crouch squash
    if (this.crouching) {
      ctx.translate(0, 15);
      ctx.scale(1.2, 0.7);
    }

    // Taunt animation
    if (this.taunting) {
      const t = this.stateFrame;
      if (this.tauntType === 0) {
        // Taunt 0: Bouncing laugh
        ctx.translate(0, -Math.abs(Math.sin(t * 0.2)) * 10);
      } else if (this.tauntType === 1) {
        // Taunt 1: Spinning
        const rot = t * 0.15;
        ctx.rotate(rot);
      } else {
        // Taunt 2: Side-to-side wiggle
        ctx.translate(Math.sin(t * 0.3) * 8, 0);
      }
    }

    // Character-specific draw
    this.def.draw(ctx, this);

    ctx.restore();

    // Held item indicator
    Items.drawHeldItem(ctx, this);

    // === TAUNT TEXT BUBBLE ===
    if (this.taunting && this.stateFrame < 50) {
      const tauntTexts = {
        ume: ['ホッホッホッ', 'まだまだじゃ！', 'お茶でもどう？'],
        catherine: ['にゃんにゃん♪', 'うふふ〜', 'お手♡'],
        doctorTane: ['お薬の時間よ', 'ナースコール！', '容態は安定...してないわ！'],
        metalYoshiko: ['ラジオ体操！', '気合じゃ！', '必殺！必殺！'],
      };
      const texts = tauntTexts[this.charId] || ['よっこらしょ'];
      const text = texts[this.tauntType % texts.length];
      const alpha = this.stateFrame < 40 ? 1 : 1 - (this.stateFrame - 40) / 10;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Speech bubble
      const bubbleX = this.x + this.facing * 30;
      const bubbleY = this.y - 15;
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.roundRect(bubbleX - 45, bubbleY - 18, 90, 28, 8);
      ctx.fill();
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Bubble tail
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.moveTo(this.x + this.facing * 5, this.y);
      ctx.lineTo(bubbleX - 10, bubbleY + 10);
      ctx.lineTo(bubbleX + 5, bubbleY + 10);
      ctx.fill();
      // Text
      ctx.fillStyle = '#333';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, bubbleX, bubbleY + 2);
      ctx.restore();
    }

    // Guard bubble
    if (this.guarding) {
      ctx.save();
      const shieldAlpha = 0.2 + (this.shieldHP / 100) * 0.4;
      const shieldColor = this.shieldHP > 50 ? `rgba(100,200,255,${shieldAlpha})` :
                          this.shieldHP > 25 ? `rgba(255,200,50,${shieldAlpha})` :
                          `rgba(255,50,50,${shieldAlpha})`;
      ctx.fillStyle = shieldColor;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + this.height / 2, 28, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.shieldHP > 50 ? 'rgba(100,200,255,0.6)' :
                        this.shieldHP > 25 ? 'rgba(255,200,50,0.6)' :
                        'rgba(255,50,50,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Guard break dizzy stars
    if (this.state === 'guardbreak') {
      ctx.save();
      const t = this.stateFrame * 0.1;
      for (let i = 0; i < 3; i++) {
        const angle = t + (i / 3) * Math.PI * 2;
        const sx = this.x + Math.cos(angle) * 18;
        const sy = this.y - 5 + Math.sin(angle * 0.5) * 5;
        ctx.fillStyle = '#FFD700';
        ctx.font = '14px sans-serif';
        ctx.fillText('★', sx - 5, sy);
      }
      ctx.restore();
    }

    // Powerup aura
    if (this.powerup) {
      ctx.save();
      const pulse = 0.15 + Math.sin(this.stateFrame * 0.1) * 0.1;
      const colors = {
        smash_boost: `rgba(255,215,0,${pulse})`,
        speed: `rgba(0,255,255,${pulse})`,
        armor: `rgba(255,170,0,${pulse})`,
      };
      ctx.fillStyle = colors[this.powerup] || `rgba(255,255,255,${pulse})`;
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + this.height / 2, 22, 35, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sparkles
      for (let i = 0; i < 2; i++) {
        const angle = this.stateFrame * 0.08 + i * Math.PI;
        const sx = this.x + Math.cos(angle) * 20;
        const sy = this.y + 15 + Math.sin(angle) * 30;
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Shadow
    if (this.onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + this.height, this.crouching ? 18 : 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
