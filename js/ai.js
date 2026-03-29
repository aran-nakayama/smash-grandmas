// CPU AI - controls the opponent fighter
const AI = {
  difficulty: 'normal', // 'easy', 'normal', 'hard', 'veryhard', 'nightmare'

  DIFFICULTY_SETTINGS: {
    easy: { reactionDelay: 30, accuracy: 0.4, aggression: 0.3, derpChance: 0.15, name: 'よわよわ' },
    normal: { reactionDelay: 15, accuracy: 0.65, aggression: 0.55, derpChance: 0.08, name: 'ふつう' },
    hard: { reactionDelay: 5, accuracy: 0.85, aggression: 0.8, derpChance: 0.02, name: '鬼ばあちゃん' },
    veryhard: { reactionDelay: 2, accuracy: 0.95, aggression: 0.9, derpChance: 0.005, name: '修羅ばあちゃん' },
    nightmare: { reactionDelay: 1, accuracy: 1.0, aggression: 1.0, derpChance: 0, name: '魔王ばあちゃん' },
  },

  // Character-specific AI tendencies
  CHAR_TENDENCIES: {
    ume: { preferMelee: 0.7, useProjectiles: 0.3, aggression: 0.6 },
    catherine: { preferMelee: 0.4, useProjectiles: 0.5, aggression: 0.3 },
    doctorTane: { preferMelee: 0.5, useProjectiles: 0.6, aggression: 0.5 },
    metalYoshiko: { preferMelee: 0.8, useProjectiles: 0.3, aggression: 0.9 },
  },

  getSettings() {
    return this.DIFFICULTY_SETTINGS[this.difficulty] || this.DIFFICULTY_SETTINGS.normal;
  },

  getTendency(charId) {
    return this.CHAR_TENDENCIES[charId] || this.CHAR_TENDENCIES.ume;
  },

  // Generate AI input for a CPU fighter - now uses per-fighter AI state
  generateInput(cpuFighter, allFighters, stage) {
    const settings = this.getSettings();
    const tendency = this.getTendency(cpuFighter.charId);
    const ai = cpuFighter.aiState;
    const input = {
      left: false, right: false, up: false, down: false,
      jump: false, attack: false, special: false,
      attackHeld: false, specialHeld: false,
      taunt: false, guard: false, useItem: false,
    };

    // Don't act during hitstun
    if (cpuFighter.state === 'hitstun' || cpuFighter.respawnTimer > 0) {
      if (cpuFighter.state === 'hitstun') {
        if (cpuFighter.vx > 0) input.left = true;
        else input.right = true;
      }
      return input;
    }

    // Currently in attack, taunt, or guard break - just hold through
    if (cpuFighter.state === 'attack' || cpuFighter.state === 'special' || cpuFighter.state === 'taunt' || cpuFighter.state === 'guardbreak') {
      return input;
    }

    // Find nearest living opponent
    let target = null;
    let targetDist = Infinity;
    for (const f of allFighters) {
      if (f === cpuFighter || f.dead || f.respawnTimer > 0) continue;
      const d = Math.abs(f.x - cpuFighter.x) + Math.abs(f.y - cpuFighter.y);
      if (d < targetDist) {
        targetDist = d;
        target = f;
      }
    }
    if (!target) return input;

    // Decision timer
    ai.decisionTimer--;
    if (ai.decisionTimer > 0 && ai.currentAction) {
      return this._executeAction(ai.currentAction, cpuFighter, target, input);
    }

    // Derp chance
    if (Math.random() < settings.derpChance) {
      ai.derp = true;
      ai.decisionTimer = 30 + Math.random() * 60;
      ai.currentAction = this._getDerpAction();
      return this._executeAction(ai.currentAction, cpuFighter, target, input);
    }
    ai.derp = false;

    // Recovery
    const dx = target.x - cpuFighter.x;
    const dy = target.y - cpuFighter.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (!cpuFighter.onGround && cpuFighter.y > 400) {
      ai.currentAction = 'recover';
      ai.decisionTimer = 10;
      return this._executeAction('recover', cpuFighter, target, input);
    }

    // Use held item strategically
    if (cpuFighter.heldItem && Math.random() < 0.03) {
      // Use throw/bomb items when close, other items randomly
      const itemType = cpuFighter.heldItem.type;
      if ((itemType === 'throw' || itemType === 'bomb' || itemType === 'melee') && dist < 120) {
        input.useItem = true;
      } else if (itemType === 'throw_projectile' && dist > 80) {
        input.useItem = true;
      } else if (Math.random() < 0.15) {
        input.useItem = true; // Sometimes just use whatever
      }
    }

    // Choose action based on distance
    const aggression = settings.aggression * tendency.aggression;
    const isElite = (this.difficulty === 'veryhard' || this.difficulty === 'nightmare');
    let action;

    // Elite AI: edge guard when opponent is off-stage
    if (isElite && !target.onGround && target.y > 300 && (target.x < 150 || target.x > 850)) {
      if (dist < 150) {
        action = 'aerial_chase';
      } else {
        action = 'edge_guard';
      }
      ai.decisionTimer = 3;
      ai.currentAction = action;
      return this._executeAction(action, cpuFighter, target, input);
    }

    // Elite AI: punish landing/endlag
    if (isElite && (target.state === 'attack' || target.state === 'special') && target.stateFrame > 10 && dist < 100) {
      action = target.percent > 100 ? 'smash' : 'jab';
      ai.decisionTimer = 2;
      ai.currentAction = action;
      return this._executeAction(action, cpuFighter, target, input);
    }

    // Elite AI: react to projectiles with jump or guard
    if (isElite && this._projectileIncoming(cpuFighter)) {
      action = cpuFighter.onGround ? (Math.random() < 0.6 ? 'jump_over' : 'guard') : 'aerial_dodge';
      ai.decisionTimer = 5;
      ai.currentAction = action;
      return this._executeAction(action, cpuFighter, target, input);
    }

    if (dist < 80) {
      // Close range
      const attackChance = isElite ? 0.92 : 0.85;
      if (Math.random() < attackChance) {
        if (target.percent > 80 && Math.random() < (isElite ? 0.7 : 0.5)) {
          action = 'smash';
        } else if (isElite && target.percent > 40 && Math.random() < 0.3) {
          // Combo: jab into special
          action = 'combo_starter';
        } else {
          action = Math.random() < 0.65 ? 'jab' : 'special_melee';
        }
      } else {
        // Sometimes guard or retreat
        const guardChance = isElite ? 0.5 : 0.3;
        if (Math.random() < guardChance && cpuFighter.shieldHP > 30) {
          action = 'guard';
        } else {
          action = Math.random() < 0.5 ? 'retreat' : 'jump_away';
        }
      }
    } else if (dist < 200) {
      if (Math.random() < (isElite ? 0.8 : 0.7)) {
        action = isElite ? 'dash_approach' : 'approach';
      } else if (Math.random() < tendency.useProjectiles) {
        action = 'projectile';
      } else {
        action = 'approach';
      }
    } else {
      if (Math.random() < 0.3 && tendency.useProjectiles > 0.4) {
        action = 'projectile';
      } else {
        action = isElite ? 'dash_approach' : 'approach';
      }
    }

    ai.decisionTimer = Math.floor(settings.reactionDelay * 0.7) + Math.random() * (isElite ? 3 : 8);
    ai.currentAction = action;

    return this._executeAction(action, cpuFighter, target, input);
  },

  _executeAction(action, cpu, player, input) {
    const dx = player.x - cpu.x;
    const towardPlayer = dx > 0;

    switch (action) {
      case 'approach':
        input.left = !towardPlayer;
        input.right = towardPlayer;
        if (player.y < cpu.y - 50 && Math.random() < 0.1) input.jump = true;
        break;

      case 'retreat':
        input.left = towardPlayer;
        input.right = !towardPlayer;
        break;

      case 'jump_away':
        input.left = towardPlayer;
        input.right = !towardPlayer;
        input.jump = true;
        break;

      case 'jab':
        if (towardPlayer) input.right = true; else input.left = true;
        input.attack = true;
        break;

      case 'smash':
        if (towardPlayer) input.right = true; else input.left = true;
        input.attack = true;
        break;

      case 'special_melee':
        if (towardPlayer) input.right = true; else input.left = true;
        input.special = true;
        break;

      case 'projectile':
        input.special = true;
        break;

      case 'recover':
        if (cpu.x < 500) input.right = true; else input.left = true;
        input.up = true;
        input.special = true;
        break;

      case 'guard':
        input.guard = true;
        break;

      case 'wait':
        break;

      // Derp actions
      case 'derp_spin':
        input.left = Math.random() > 0.5;
        input.right = !input.left;
        break;

      case 'derp_jump':
        input.jump = true;
        break;

      case 'derp_taunt':
        input.taunt = true;
        break;

      case 'derp_crouch':
        input.down = (cpu.stateFrame || 0) % 10 < 5;
        break;

      case 'derp_walk_off':
        if (cpu.x < 500) input.left = true; else input.right = true;
        break;

      case 'derp_spam':
        input.attack = true;
        if (towardPlayer) input.right = true; else input.left = true;
        break;

      // === Elite AI actions ===
      case 'dash_approach':
        input.left = !towardPlayer;
        input.right = towardPlayer;
        // Dash in with an attack ready
        if (Math.abs(dx) < 100 && Math.random() < 0.3) {
          input.attack = true;
        }
        if (player.y < cpu.y - 50) input.jump = true;
        break;

      case 'combo_starter':
        if (towardPlayer) input.right = true; else input.left = true;
        input.attack = true;
        // Queue up a follow-up
        cpu.aiState._comboFollow = true;
        break;

      case 'aerial_chase':
        if (towardPlayer) input.right = true; else input.left = true;
        if (cpu.onGround) input.jump = true;
        if (Math.abs(dx) < 60) input.attack = true;
        break;

      case 'edge_guard':
        // Stay near edge and throw projectiles
        if (player.x < 200) {
          if (cpu.x > 200) input.left = true;
          else input.special = true;
        } else if (player.x > 800) {
          if (cpu.x < 800) input.right = true;
          else input.special = true;
        }
        break;

      case 'jump_over':
        input.jump = true;
        if (towardPlayer) input.right = true; else input.left = true;
        break;

      case 'aerial_dodge':
        // Move away from projectile direction
        if (cpu.x < 500) input.right = true; else input.left = true;
        break;
    }

    // Combo follow-up: after landing a jab, immediately special
    if (cpu.aiState._comboFollow && cpu.state === 'idle') {
      cpu.aiState._comboFollow = false;
      input.special = true;
      if (towardPlayer) input.right = true; else input.left = true;
    }

    return input;
  },

  // Check if a projectile is heading toward the CPU
  _projectileIncoming(cpu) {
    if (!Game.projectiles) return false;
    for (const p of Game.projectiles) {
      if (p.owner === cpu) continue;
      const dx = p.x - cpu.x;
      const dy = p.y - (cpu.y + 30);
      if (Math.abs(dx) < 120 && Math.abs(dy) < 60) {
        // Check if moving toward CPU
        if ((dx > 0 && p.vx < 0) || (dx < 0 && p.vx > 0) || Math.abs(dx) < 40) {
          return true;
        }
      }
    }
    return false;
  },

  _getDerpAction() {
    const actions = [
      'derp_spin', 'derp_jump', 'derp_taunt',
      'derp_walk_off', 'derp_spam', 'derp_spam', 'derp_crouch',
    ];
    return actions[Math.floor(Math.random() * actions.length)];
  }
};
