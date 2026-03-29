// Input handler for 1P keyboard controls
const Input = {
  keys: {},
  prevKeys: {},

  init() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      e.preventDefault();
    });
  },

  update() {
    this.prevKeys = { ...this.keys };
  },

  isDown(code) {
    return !!this.keys[code];
  },

  justPressed(code) {
    return !!this.keys[code] && !this.prevKeys[code];
  },

  // Get player input as a normalized structure
  getPlayerInput() {
    return {
      left: this.isDown('ArrowLeft'),
      right: this.isDown('ArrowRight'),
      up: this.isDown('ArrowUp'),
      down: this.isDown('ArrowDown'),
      jump: this.justPressed('ArrowUp'),
      attack: this.justPressed('KeyZ'),
      special: this.justPressed('KeyX'),
      attackHeld: this.isDown('KeyZ'),
      specialHeld: this.isDown('KeyX'),
      guard: this.isDown('KeyS'),
      taunt: this.justPressed('KeyC'),
      useItem: this.justPressed('KeyD'),
    };
  },

  // Any key pressed (for title screen)
  anyKeyPressed() {
    for (const code in this.keys) {
      if (this.keys[code] && !this.prevKeys[code]) return true;
    }
    return false;
  }
};
