// Physics constants and collision system
const Physics = {
  GRAVITY: 0.6,
  MAX_FALL_SPEED: 15,
  GROUND_FRICTION: 0.85,
  AIR_FRICTION: 0.95,
  HITSTUN_DECAY: 0.95,

  // Smash Bros-style knockback formula (tuned for this game)
  calcKnockback(damage, targetPercent, weight, baseKB, kbScaling) {
    const p = targetPercent;
    const d = damage;
    const w = weight;
    // Low knockback at 0%, scales up with accumulated damage
    const kb = ((p / 10 + p * d / 20) * (200 / (w + 100)) * 1.4 + 4) * (kbScaling / 100) + baseKB * 0.3;
    return kb;
  },

  // Apply gravity to a fighter
  applyGravity(fighter) {
    if (!fighter.onGround) {
      fighter.vy += this.GRAVITY;
      if (fighter.vy > this.MAX_FALL_SPEED) fighter.vy = this.MAX_FALL_SPEED;
    }
  },

  // Check platform collisions
  checkPlatforms(fighter, platforms) {
    const fw = fighter.width || 40;
    const fh = fighter.height || 60;
    const feet = fighter.y + fh;
    const prevFeet = (fighter.y - fighter.vy) + fh;

    fighter.onGround = false;

    for (const plat of platforms) {
      // Only collide if falling down through platform
      if (fighter.vy < 0) continue;

      // Check if fighter is within platform horizontal bounds
      if (fighter.x + fw / 2 < plat.x || fighter.x - fw / 2 > plat.x + plat.width) continue;

      // Check if feet crossed platform surface this frame
      if (prevFeet <= plat.y && feet >= plat.y) {
        // Drop-through: if holding down and platform is passthrough
        if (fighter.dropThrough && plat.type === 'passthrough') continue;

        fighter.y = plat.y - fh;
        fighter.vy = 0;
        fighter.onGround = true;
        fighter.jumpsRemaining = fighter.maxJumps;
        break;
      }

      // Also snap if very close (standing on platform)
      if (feet >= plat.y && feet <= plat.y + 8 && fighter.vy >= 0) {
        if (fighter.dropThrough && plat.type === 'passthrough') continue;
        fighter.y = plat.y - fh;
        fighter.vy = 0;
        fighter.onGround = true;
        fighter.jumpsRemaining = fighter.maxJumps;
        break;
      }
    }
  },

  // Check blast zone KO
  checkBlastZone(fighter, blastZones) {
    const cx = fighter.x;
    const cy = fighter.y;
    if (cx < blastZones.left || cx > blastZones.right ||
        cy < blastZones.top || cy > blastZones.bottom) {
      return true; // KO'd
    }
    return false;
  },

  // Hitbox overlap check
  checkHitboxCollision(attacker, defender) {
    if (!attacker.activeHitbox) return null;

    const hb = attacker.activeHitbox;
    const facing = attacker.facing;

    // Transform hitbox based on facing direction
    const hx = attacker.x + (facing === 1 ? hb.x : -hb.x - hb.w);
    const hy = attacker.y + hb.y;

    const dw = defender.width || 40;
    const dh = defender.height || 60;
    const dx = defender.x - dw / 2;
    const dy = defender.y;

    // AABB overlap
    if (hx < dx + dw && hx + hb.w > dx && hy < dy + dh && hy + hb.h > dy) {
      return {
        x: (hx + hx + hb.w) / 2,
        y: (hy + hy + hb.h) / 2,
        damage: hb.damage,
        knockbackBase: hb.knockbackBase,
        knockbackScaling: hb.knockbackScaling,
        angle: hb.angle * facing,
      };
    }
    return null;
  },

  // Apply knockback to a fighter
  applyKnockback(fighter, hit, attackerX) {
    const kb = this.calcKnockback(
      hit.damage,
      fighter.percent,
      fighter.weight || 100,
      hit.knockbackBase,
      hit.knockbackScaling
    );

    const angle = hit.angle * (Math.PI / 180);
    const dir = attackerX < fighter.x ? 1 : -1;

    fighter.vx = Math.cos(angle) * kb * dir;
    fighter.vy = -Math.sin(angle) * kb;
    fighter.hitstun = Math.floor(kb * 0.4);
    fighter.state = 'hitstun';
    fighter.stateFrame = 0;
  }
};
