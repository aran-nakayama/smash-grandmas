// UI system - title screen, character select, announcer text, results
const UI = {
  announceText: '',
  announceTimer: 0,
  announceSize: 40,
  announceColor: '#FFF',
  typewriterIndex: 0,
  typewriterText: '',
  typewriterTimer: 0,

  // Title screen animation
  titleFrame: 0,

  // Character select state
  selectCursor: 0,
  selectConfirmed: false,
  cpuCharCursor: 0,
  cpuConfirmed: false,
  selectPhase: 'player', // 'mode', 'player', 'cpu', 'difficulty', 'items', 'stage'

  // Stage select
  stageCursor: 0,

  // Difficulty select
  difficultyCursor: 1,

  // Items select
  itemsCursor: 1,

  // Results
  resultTimer: 0,

  // Announcer
  announce(text, size, color, duration) {
    this.typewriterText = text;
    this.typewriterIndex = 0;
    this.announceText = '';
    this.announceTimer = duration || 120;
    this.announceSize = size || 40;
    this.announceColor = color || '#FFF';
    this.typewriterTimer = 0;
  },

  updateAnnounce() {
    if (this.announceTimer <= 0) return;

    // Typewriter effect
    if (this.typewriterIndex < this.typewriterText.length) {
      this.typewriterTimer++;
      if (this.typewriterTimer >= 3) {
        this.typewriterIndex++;
        this.announceText = this.typewriterText.substring(0, this.typewriterIndex);
        this.typewriterTimer = 0;
        Audio.playTypewriter();
      }
    }

    this.announceTimer--;
  },

  drawAnnounce(ctx, w, h) {
    if (this.announceTimer <= 0 || !this.announceText) return;

    const alpha = this.announceTimer < 20 ? this.announceTimer / 20 : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Scale animation on appearance
    const scale = this.announceTimer > 100 ? 1 + (this.announceTimer - 100) * 0.02 : 1;
    ctx.translate(w / 2, h / 2 - 50);
    ctx.scale(scale, scale);

    // Outline
    ctx.font = `bold ${this.announceSize}px sans-serif`;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 6;
    ctx.strokeText(this.announceText, 0, 0);

    // Fill
    ctx.fillStyle = this.announceColor;
    ctx.fillText(this.announceText, 0, 0);

    ctx.restore();
  },

  // How To Play Screen
  drawHowToPlay(ctx, w, h) {
    ctx.fillStyle = '#0a0a1e';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px sans-serif';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.strokeText('操作方法', w / 2, 45);
    ctx.fillStyle = '#FFD700';
    ctx.fillText('操作方法', w / 2, 45);

    // Two columns layout
    const leftX = w * 0.28;
    const rightX = w * 0.72;

    // === Left column: Basic controls ===
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#FF6B6B';
    ctx.fillText('【基本操作】', leftX, 85);

    const controls = [
      ['← →', '移動'],
      ['↑', 'ジャンプ（2段可）'],
      ['↓', 'しゃがみ / すり抜け'],
      ['Z', '攻撃'],
      ['X', '必殺技'],
      ['S', 'ガード（シールド）'],
      ['C', 'アピール（煽り）'],
      ['D', 'アイテム使用'],
    ];

    ctx.font = '15px sans-serif';
    controls.forEach(([key, desc], i) => {
      const y = 115 + i * 26;
      // Key box
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.roundRect(leftX - 80, y - 14, 50, 22, 4);
      ctx.fill();
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(key, leftX - 55, y + 1);
      // Description
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#CCC';
      ctx.fillText(desc, leftX - 20, y + 2);
      ctx.textAlign = 'center';
    });

    // Attack types
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('【攻撃の種類】', leftX, 320);

    const attacks = [
      ['Z のみ', '弱攻撃（ジャブ）'],
      ['走り中+Z', 'ダッシュ攻撃'],
      ['←/→ +Z', 'スマッシュ（溜め可）'],
    ];

    ctx.font = '14px sans-serif';
    attacks.forEach(([input, desc], i) => {
      const y = 345 + i * 24;
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(input, leftX - 5, y);
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#CCC';
      ctx.fillText('→ ' + desc, leftX + 5, y);
      ctx.textAlign = 'center';
    });

    // Special moves
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('【必殺技の出し方】', leftX, 430);

    const specials = [
      ['X のみ', 'ニュートラル必殺技'],
      ['←/→ +X', '横必殺技'],
      ['↑ + X', '上必殺技（復帰用）'],
      ['↓ + X', '下必殺技'],
    ];

    ctx.font = '14px sans-serif';
    specials.forEach(([input, desc], i) => {
      const y = 455 + i * 24;
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(input, leftX - 5, y);
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#CCC';
      ctx.fillText('→ ' + desc, leftX + 5, y);
      ctx.textAlign = 'center';
    });

    // === Right column: Character special moves ===
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#FF6B6B';
    ctx.fillText('【キャラ別必殺技】', rightX, 85);

    const charData = [
      { name: 'ウメ', color: '#8B008B', moves: ['めん棒スマッシュ（溜め）', 'おはぎミサイル', '布団たたき竜巻', 'ぬか漬けカウンター'] },
      { name: 'キャサリン', color: '#FF69B4', moves: ['にゃんこ投げ', '毛糸玉ダッシュ', '猫タワー', '猫バリア（反射）'] },
      { name: 'ドクターたね', color: '#4488CC', moves: ['入れ歯シュート', '点滴ウィップ', '車椅子ロケット', '薬バラまき'] },
      { name: 'メタルよしこ', color: '#CC0000', moves: ['ゲートボールキャノン', 'ゴルフスライド', 'ラジオ体操トルネード', 'ゲートボール地雷'] },
    ];

    const specLabels = ['X', '横X', '上X', '下X'];

    charData.forEach((ch, ci) => {
      const baseY = 110 + ci * 108;

      // Character name
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = ch.color;
      ctx.fillText(ch.name, rightX, baseY);

      // Moves
      ch.moves.forEach((move, mi) => {
        const y = baseY + 20 + mi * 20;
        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#888';
        ctx.textAlign = 'right';
        ctx.fillText(specLabels[mi], rightX - 60, y);
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#BBB';
        ctx.fillText(move, rightX - 50, y);
        ctx.textAlign = 'center';
      });
    });

    // Rule summary at bottom
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('【ルール】%が上がるほど吹っ飛ぶ → 画面外でKO → 3ストック先取！', w / 2, h - 50);

    // Press Z to continue
    const blink = Math.sin(Date.now() * 0.005) > 0;
    if (blink) {
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#FFF';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.strokeText('〜 Z/Spaceでキャラ選択へ  Xで戻る 〜', w / 2, h - 20);
      ctx.fillText('〜 Z/Spaceでキャラ選択へ  Xで戻る 〜', w / 2, h - 20);
    }
  },

  // Title Screen
  drawTitle(ctx, w, h) {
    this.titleFrame++;

    // Background
    ctx.fillStyle = '#1a0a2e';
    ctx.fillRect(0, 0, w, h);

    // Dramatic lines
    const t = this.titleFrame * 0.02;
    for (let i = 0; i < 20; i++) {
      ctx.strokeStyle = `rgba(255,${50 + i * 10},0,${0.1 + Math.sin(t + i) * 0.05})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      const angle = (i / 20) * Math.PI * 2 + t;
      ctx.lineTo(w / 2 + Math.cos(angle) * 600, h / 2 + Math.sin(angle) * 600);
      ctx.stroke();
    }

    // Title text with shake
    const shk = Math.sin(this.titleFrame * 0.1) * 2;
    ctx.save();
    ctx.translate(w / 2 + shk, 150);
    ctx.textAlign = 'center';

    // Main title
    ctx.font = 'bold 48px sans-serif';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 8;
    ctx.strokeText('大乱闘', 0, 0);
    ctx.fillStyle = '#FF4444';
    ctx.fillText('大乱闘', 0, 0);

    ctx.font = 'bold 56px sans-serif';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 8;
    ctx.strokeText('スマッシュグランマーズ', 0, 60);
    ctx.fillStyle = '#FFD700';
    ctx.fillText('スマッシュグランマーズ', 0, 60);

    // Subtitle
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#FFF';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeText('〜 おばあちゃん大戦争 〜', 0, 100);
    ctx.fillText('〜 おばあちゃん大戦争 〜', 0, 100);

    ctx.restore();

    // Grandma silhouettes
    this._drawTitleGrandma(ctx, 150, h - 150, '#8B008B', this.titleFrame);
    this._drawTitleGrandma(ctx, w - 150, h - 150, '#CC0000', -this.titleFrame);

    // VS text
    ctx.save();
    ctx.translate(w / 2, h - 150);
    const vsScale = 1 + Math.sin(this.titleFrame * 0.05) * 0.1;
    ctx.scale(vsScale, vsScale);
    ctx.textAlign = 'center';
    ctx.font = 'bold 60px sans-serif';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 6;
    ctx.strokeText('VS', 0, 0);
    ctx.fillStyle = '#F00';
    ctx.fillText('VS', 0, 0);
    ctx.restore();

    // Press any key
    const blink = Math.sin(this.titleFrame * 0.08) > 0;
    if (blink) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = '#FFF';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.strokeText('〜 なにかキーを押してね 〜', w / 2, h - 30);
      ctx.fillText('〜 なにかキーを押してね 〜', w / 2, h - 30);
    }
  },

  _drawTitleGrandma(ctx, x, y, color, frame) {
    ctx.save();
    ctx.translate(x, y);

    // Fighting pose wobble
    const wobble = Math.sin(frame * 0.05) * 5;
    ctx.rotate(wobble * 0.02);

    // Body
    ctx.fillStyle = color;
    ctx.fillRect(-15, -10, 30, 40);

    // Head
    ctx.fillStyle = '#DDB088';
    ctx.beginPath();
    ctx.arc(0, -22, 16, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#EEE';
    ctx.beginPath();
    ctx.arc(0, -30, 10, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (angry)
    ctx.fillStyle = '#000';
    ctx.fillRect(-6, -24, 4, 3);
    ctx.fillRect(2, -24, 4, 3);

    // Fist
    ctx.fillStyle = '#DDB088';
    ctx.beginPath();
    ctx.arc(20 + wobble, -5, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // Character Select Screen
  drawCharacterSelect(ctx, w, h) {
    ctx.fillStyle = '#1a1a3e';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#FFD700';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.strokeText('おばあちゃんを選べ！', w / 2, 45);
    ctx.fillText('おばあちゃんを選べ！', w / 2, 45);

    // Phase indicator
    const phaseText = this.selectPhase === 'mode' ? '【モード選択】' :
                      this.selectPhase === 'player' ? '【P1 キャラ選択】' :
                      this.selectPhase === 'cpu' ? '【CPU キャラ選択】' :
                      this.selectPhase === 'difficulty' ? '【難易度選択】' :
                      this.selectPhase === 'items' ? '【アイテム設定】' :
                      '【ステージ選択】';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#FFF';
    ctx.fillText(phaseText, w / 2, 75);

    if (this.selectPhase === 'mode') {
      this._drawModeSelect(ctx, w, h);
    } else if (this.selectPhase === 'player' || this.selectPhase === 'cpu') {
      this._drawCharGrid(ctx, w, h);
    } else if (this.selectPhase === 'difficulty') {
      this._drawDifficultySelect(ctx, w, h);
    } else if (this.selectPhase === 'items') {
      this._drawItemsSelect(ctx, w, h);
    } else if (this.selectPhase === 'stage') {
      this._drawStageSelect(ctx, w, h);
    }
  },

  _drawModeSelect(ctx, w, h) {
    const modes = [
      { name: '1対1', desc: '一人のCPUと真剣勝負！', icon: 'VS', color: '#4488FF' },
      { name: '大乱闘（4人）', desc: '全おばあちゃん参戦！カオスバトル！', icon: '4P', color: '#FF4444' },
    ];

    for (let i = 0; i < modes.length; i++) {
      const m = modes[i];
      const x = w / 2;
      const y = 200 + i * 140;
      const selected = i === this.modeCursor;

      // Card
      ctx.fillStyle = selected ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = selected ? m.color : '#555';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.beginPath();
      ctx.roundRect(x - 200, y - 40, 400, 100, 12);
      ctx.fill();
      ctx.stroke();

      // Icon
      ctx.font = 'bold 40px sans-serif';
      ctx.fillStyle = selected ? m.color : '#666';
      ctx.textAlign = 'center';
      ctx.fillText(m.icon, x - 130, y + 20);

      // Name
      ctx.font = 'bold 28px sans-serif';
      ctx.fillStyle = selected ? '#FFF' : '#888';
      ctx.fillText(m.name, x + 30, y + 5);

      // Description
      ctx.font = '14px sans-serif';
      ctx.fillStyle = selected ? '#CCC' : '#666';
      ctx.fillText(m.desc, x + 30, y + 30);
    }

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#AAA';
    ctx.textAlign = 'center';
    ctx.fillText('↑ ↓ で選択  Z/Space で決定', w / 2, h - 30);
  },

  _drawCharGrid(ctx, w, h) {
    const charIds = Object.keys(CHARACTER_DEFS);
    const cols = 2;
    const cellW = 200;
    const cellH = 200;
    const startX = w / 2 - cols * cellW / 2;
    const startY = 100;
    const cursor = this.selectPhase === 'player' ? this.selectCursor : this.cpuCharCursor;

    for (let i = 0; i < charIds.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * cellW + 20;
      const y = startY + row * cellH + 10;
      const def = CHARACTER_DEFS[charIds[i]];
      const selected = i === cursor;

      // Card background
      ctx.fillStyle = selected ? 'rgba(255,215,0,0.3)' : 'rgba(255,255,255,0.1)';
      ctx.strokeStyle = selected ? '#FFD700' : '#555';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.beginPath();
      ctx.roundRect(x, y, cellW - 40, cellH - 20, 10);
      ctx.fill();
      ctx.stroke();

      // Selection markers
      if (this.selectConfirmed && this.selectCursor === i) {
        ctx.fillStyle = 'rgba(0,150,255,0.2)';
        ctx.fill();
        ctx.fillStyle = '#4AF';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('P1', x + 5, y + 15);
      }
      if (this.cpuConfirmed && this.cpuCharCursor === i) {
        ctx.fillStyle = 'rgba(255,50,50,0.2)';
        ctx.fill();
        ctx.fillStyle = '#F44';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('CPU', x + cellW - 45, y + 15);
      }

      // Draw character preview
      ctx.save();
      ctx.translate(x + (cellW - 40) / 2, y + 80);
      ctx.scale(1.5, 1.5);
      const dummyFighter = {
        facing: 1, state: 'idle', stateFrame: 0,
        width: 40, height: 62, walkCycle: 0,
        def: def
      };
      def.draw(ctx, dummyFighter);
      ctx.restore();

      // Name and title
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#FFF';
      ctx.fillText(def.fullName, x + (cellW - 40) / 2, y + cellH - 40);
      ctx.font = '12px sans-serif';
      ctx.fillStyle = def.color;
      ctx.fillText(def.title, x + (cellW - 40) / 2, y + cellH - 25);
    }

    // Instructions
    ctx.textAlign = 'center';
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#AAA';
    ctx.fillText('← → で選択  Z で選択（何度でも変更可）  Space で決定  X で戻る', w / 2, h - 30);
  },

  _drawDifficultySelect(ctx, w, h) {
    const names = ['よわよわ', 'ふつう', '鬼ばあちゃん', '修羅ばあちゃん', '魔王ばあちゃん'];
    const descs = ['のんびりおばあちゃん', 'そこそこ手ごわい', '容赦なし！鬼の形相', '読み合いを制す！超反応', '人類には勝てない'];
    const colors = ['#4AF', '#FFD700', '#F44', '#FF00FF', '#8800FF'];
    const count = names.length;

    for (let i = 0; i < count; i++) {
      const x = w / 2;
      const y = 120 + i * 72;
      const selected = i === this.difficultyCursor;

      ctx.fillStyle = selected ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = selected ? colors[i] : '#555';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.beginPath();
      ctx.roundRect(x - 150, y - 20, 300, 50, 10);
      ctx.fill();
      ctx.stroke();

      // Nightmare mode gets a shaking effect
      const shake = (selected && i >= 3) ? Math.sin(Date.now() * 0.02) * 2 : 0;

      ctx.textAlign = 'center';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = colors[i];
      ctx.fillText(names[i], x + shake, y + 5);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#AAA';
      ctx.fillText(descs[i], x, y + 22);

      // Danger icons for high tiers
      if (i >= 3) {
        const skulls = i === 3 ? '💀💀' : '💀💀💀';
        ctx.font = '12px sans-serif';
        ctx.fillText(skulls, x + 120, y + 5);
      }
    }

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#AAA';
    ctx.fillText('↑ ↓ で選択  Z/Space で決定  X で戻る', w / 2, h - 30);
  },

  _drawItemsSelect(ctx, w, h) {
    const options = [
      { name: 'なし', desc: 'アイテムは出現しない', color: '#888', icon: '×' },
      { name: 'ふつう', desc: 'たまにアイテムが落ちてくる', color: '#44CC44', icon: '◆' },
      { name: '多い', desc: 'アイテム大量！カオス！', color: '#FF4444', icon: '◆◆' },
    ];

    for (let i = 0; i < 3; i++) {
      const x = w / 2;
      const y = 170 + i * 90;
      const selected = i === this.itemsCursor;

      ctx.fillStyle = selected ? 'rgba(100,255,100,0.15)' : 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = selected ? options[i].color : '#555';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.beginPath();
      ctx.roundRect(x - 160, y - 25, 320, 60, 10);
      ctx.fill();
      ctx.stroke();

      // Icon
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = options[i].color;
      ctx.textAlign = 'center';
      ctx.fillText(options[i].icon, x - 110, y + 7);

      // Name
      ctx.font = 'bold 24px sans-serif';
      ctx.fillStyle = options[i].color;
      ctx.fillText(options[i].name, x, y + 5);

      // Description
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#AAA';
      ctx.fillText(options[i].desc, x, y + 25);

      // Draw sample items when selected
      if (selected && i > 0) {
        const sampleItems = Object.values(Items.ITEM_DEFS);
        const count = Math.min(sampleItems.length, 4);
        for (let j = 0; j < count; j++) {
          const ix = x + 90 + j * 22;
          const iy = y;
          sampleItems[j].draw(ctx, ix, iy, Date.now() / 16);
        }
      }
    }

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#AAA';
    ctx.textAlign = 'center';
    ctx.fillText('↑ ↓ で選択  Z/Space で決定  X で戻る', w / 2, h - 30);
  },

  _drawStageSelect(ctx, w, h) {
    if (!Stages.list.length) return;

    for (let i = 0; i < Stages.list.length; i++) {
      const stage = Stages.list[i];
      const x = 100 + i * 280;
      const y = 180;
      const selected = i === this.stageCursor;

      // Thumbnail
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, 240, 150, 8);
      ctx.clip();

      // Mini stage preview
      ctx.scale(0.24, 0.25);
      ctx.translate(x / 0.24, y / 0.25);
      stage.drawBG(ctx);
      ctx.restore();

      // Border
      ctx.strokeStyle = selected ? '#FFD700' : '#555';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.beginPath();
      ctx.roundRect(x, y, 240, 150, 8);
      ctx.stroke();

      // Name
      ctx.textAlign = 'center';
      ctx.font = selected ? 'bold 18px sans-serif' : '16px sans-serif';
      ctx.fillStyle = selected ? '#FFD700' : '#AAA';
      ctx.fillText(stage.name, x + 120, y + 180);
    }

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#AAA';
    ctx.textAlign = 'center';
    ctx.fillText('← → で選択  Z/Space で決定  X で戻る', w / 2, h - 30);
  },

  // Results screen
  drawResults(ctx, w, h, winner, loser) {
    this.resultTimer++;

    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, w, h);

    if (!winner) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillStyle = '#FFF';
      ctx.fillText('引き分け！', w / 2, h / 2);
      if (this.resultTimer > 90) {
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('〜 Zキーでもう一回 〜', w / 2, h / 2 + 60);
      }
      return;
    }

    // Winner announcement
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px sans-serif';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    const winText = `勝者：${winner.def.fullName}！`;
    ctx.strokeText(winText, w / 2, 120);
    ctx.fillStyle = '#FFD700';
    ctx.fillText(winText, w / 2, 120);

    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#FFF';
    ctx.fillText('お見事！！', w / 2, 160);

    // Winner character (big)
    ctx.save();
    ctx.translate(w / 2, 320);
    ctx.scale(3, 3);
    const dummyWinner = {
      facing: 1, state: 'idle', stateFrame: this.resultTimer,
      width: 40, height: 62, walkCycle: this.resultTimer * 0.05,
      def: winner.def, currentAttackName: ''
    };
    winner.def.draw(ctx, dummyWinner);
    ctx.restore();

    // Sparkles around winner
    const t = this.resultTimer * 0.05;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + t;
      const r = 100 + Math.sin(t * 2 + i) * 20;
      const sx = w / 2 + Math.cos(angle) * r;
      const sy = 300 + Math.sin(angle) * r * 0.6;
      ctx.fillStyle = `hsl(${(i * 45 + this.resultTimer * 3) % 360}, 100%, 70%)`;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Play again prompt
    if (this.resultTimer > 90) {
      const blink = Math.sin(this.resultTimer * 0.08) > 0;
      if (blink) {
        ctx.font = 'bold 20px sans-serif';
        ctx.fillStyle = '#FFF';
        ctx.fillText('〜 Zキーでもう一回 〜', w / 2, h - 50);
      }
    }
  },

  // Handle character select input
  // Z = select character (plays voice, repeatable in char phases) or confirm in non-char phases
  // Space = advance to next phase
  // X = go back to previous phase
  updateCharacterSelect(input) {
    const confirm = input.justPressed('KeyZ') || input.justPressed('Space');
    const back = input.justPressed('KeyX');

    if (this.selectPhase === 'mode') {
      if (input.justPressed('ArrowUp') || input.justPressed('ArrowDown')) {
        this.modeCursor = 1 - this.modeCursor;
        Audio.playSelect();
      }
      if (confirm) {
        this.selectedMode = this.modeCursor === 0 ? '1v1' : '4p';
        this.selectPhase = 'player';
        Audio.playSelect();
      }
      // No back from mode (first screen)
    } else if (this.selectPhase === 'player') {
      const prevCursor = this.selectCursor;
      if (input.justPressed('ArrowLeft')) { this.selectCursor = (this.selectCursor + 3) % 4; }
      if (input.justPressed('ArrowRight')) { this.selectCursor = (this.selectCursor + 1) % 4; }
      if (input.justPressed('ArrowUp')) { this.selectCursor = (this.selectCursor + 2) % 4; }
      if (input.justPressed('ArrowDown')) { this.selectCursor = (this.selectCursor + 2) % 4; }
      if (this.selectCursor !== prevCursor) {
        Audio.playSelect();
      }
      // Z = select character (plays voice, can repeat)
      if (input.justPressed('KeyZ')) {
        this.selectConfirmed = true;
        const charIds = Object.keys(CHARACTER_DEFS);
        Audio.playCharacterVoice(charIds[this.selectCursor]);
      }
      // Space = advance to next phase
      if (input.justPressed('Space')) {
        this.selectConfirmed = true;
        Audio.playSelect();
        if (this.selectedMode === '4p') {
          this.selectPhase = 'difficulty';
        } else {
          this.selectPhase = 'cpu';
          this.cpuCharCursor = (this.selectCursor + 1) % 4;
        }
      }
      // X = back to mode select
      if (back && !input.justPressed('Space')) {
        this.selectPhase = 'mode';
        this.selectConfirmed = false;
        Audio.playSelect();
      }
    } else if (this.selectPhase === 'cpu') {
      if (input.justPressed('ArrowLeft')) { this.cpuCharCursor = (this.cpuCharCursor + 3) % 4; Audio.playSelect(); }
      if (input.justPressed('ArrowRight')) { this.cpuCharCursor = (this.cpuCharCursor + 1) % 4; Audio.playSelect(); }
      if (input.justPressed('ArrowUp')) { this.cpuCharCursor = (this.cpuCharCursor + 2) % 4; Audio.playSelect(); }
      if (input.justPressed('ArrowDown')) { this.cpuCharCursor = (this.cpuCharCursor + 2) % 4; Audio.playSelect(); }
      // Z = select CPU character (plays voice, can repeat)
      if (input.justPressed('KeyZ')) {
        this.cpuConfirmed = true;
        const charIds = Object.keys(CHARACTER_DEFS);
        Audio.playCharacterVoice(charIds[this.cpuCharCursor]);
      }
      // Space = advance to difficulty
      if (input.justPressed('Space')) {
        this.cpuConfirmed = true;
        this.selectPhase = 'difficulty';
        Audio.playSelect();
      }
      // X = back to player select
      if (back && !input.justPressed('Space')) {
        this.selectPhase = 'player';
        this.cpuConfirmed = false;
        Audio.playSelect();
      }
    } else if (this.selectPhase === 'difficulty') {
      if (input.justPressed('ArrowUp')) { this.difficultyCursor = (this.difficultyCursor + 4) % 5; Audio.playSelect(); }
      if (input.justPressed('ArrowDown')) { this.difficultyCursor = (this.difficultyCursor + 1) % 5; Audio.playSelect(); }
      if (confirm) {
        AI.difficulty = ['easy', 'normal', 'hard', 'veryhard', 'nightmare'][this.difficultyCursor];
        this.selectPhase = 'items';
        Audio.playSelect();
      }
      // X = back to player or cpu select
      if (back) {
        if (this.selectedMode === '4p') {
          this.selectPhase = 'player';
        } else {
          this.selectPhase = 'cpu';
        }
        Audio.playSelect();
      }
    } else if (this.selectPhase === 'items') {
      if (input.justPressed('ArrowUp')) { this.itemsCursor = (this.itemsCursor + 2) % 3; Audio.playSelect(); }
      if (input.justPressed('ArrowDown')) { this.itemsCursor = (this.itemsCursor + 1) % 3; Audio.playSelect(); }
      if (confirm) {
        Items.frequency = ['none', 'normal', 'high'][this.itemsCursor];
        this.selectPhase = 'stage';
        Audio.playSelect();
      }
      // X = back to difficulty
      if (back) {
        this.selectPhase = 'difficulty';
        Audio.playSelect();
      }
    } else if (this.selectPhase === 'stage') {
      if (input.justPressed('ArrowLeft')) { this.stageCursor = (this.stageCursor + Stages.list.length - 1) % Stages.list.length; Audio.playSelect(); }
      if (input.justPressed('ArrowRight')) { this.stageCursor = (this.stageCursor + 1) % Stages.list.length; Audio.playSelect(); }
      if (confirm) {
        Audio.playSelect();
        const charIds = Object.keys(CHARACTER_DEFS);
        if (this.selectedMode === '4p') {
          const cpuChars = charIds.filter((_, i) => i !== this.selectCursor);
          return {
            mode: '4p',
            playerChar: charIds[this.selectCursor],
            cpuChars: cpuChars,
            stageIndex: this.stageCursor,
          };
        } else {
          return {
            mode: '1v1',
            playerChar: charIds[this.selectCursor],
            cpuChar: charIds[this.cpuCharCursor],
            stageIndex: this.stageCursor,
          };
        }
      }
      // X = back to items
      if (back) {
        this.selectPhase = 'items';
        Audio.playSelect();
      }
    }
    return null;
  },

  resetSelect() {
    this.selectCursor = 0;
    this.selectConfirmed = false;
    this.cpuCharCursor = 1;
    this.cpuConfirmed = false;
    this.selectPhase = 'mode';
    this.stageCursor = 0;
    this.difficultyCursor = 1;
    this.itemsCursor = 1;
    this.resultTimer = 0;
    this.modeCursor = 0;
    this.selectedMode = '1v1';
  }
};
