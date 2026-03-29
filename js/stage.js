// Stage definitions and rendering
const Stages = {
  list: [],

  init() {
    this.list = [
      this.createKotatsu(),
      this.createSupermarket(),
      this.createHospital(),
    ];
  },

  createKotatsu() {
    return {
      name: '巨大こたつステージ',
      platforms: [
        // Main kotatsu table top
        { x: 200, y: 450, width: 600, type: 'solid' },
        // Left zabuton (cushion)
        { x: 150, y: 320, width: 120, type: 'passthrough' },
        // Right zabuton
        { x: 730, y: 320, width: 120, type: 'passthrough' },
        // Center floating platform
        { x: 420, y: 230, width: 160, type: 'passthrough' },
      ],
      spawnPoints: [{ x: 300, y: 300 }, { x: 500, y: 300 }, { x: 400, y: 200 }, { x: 700, y: 300 }],
      blastZones: { left: -300, right: 1300, top: -400, bottom: 800 },

      drawBG(ctx, camera) {
        // Room background
        ctx.fillStyle = '#8B7355';
        ctx.fillRect(0, 0, 1000, 600);

        // Wall
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(0, 0, 1000, 200);

        // Tatami floor
        ctx.fillStyle = '#A0B060';
        ctx.fillRect(0, 500, 1000, 100);

        // TV in background
        ctx.fillStyle = '#333';
        ctx.fillRect(420, 30, 160, 120);
        ctx.fillStyle = '#4488CC';
        ctx.fillRect(425, 35, 150, 110);
        // Sumo on TV
        ctx.fillStyle = '#DDB088';
        ctx.beginPath();
        ctx.arc(475, 95, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(525, 95, 20, 0, Math.PI * 2);
        ctx.fill();

        // Kotatsu body (below table)
        ctx.fillStyle = '#CC3333';
        ctx.fillRect(220, 450, 560, 50);
        // Kotatsu blanket draping
        ctx.fillStyle = '#BB2222';
        ctx.beginPath();
        ctx.moveTo(200, 450);
        ctx.lineTo(180, 500);
        ctx.lineTo(220, 500);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(800, 450);
        ctx.lineTo(820, 500);
        ctx.lineTo(780, 500);
        ctx.closePath();
        ctx.fill();

        // Legs kicking from under kotatsu (decorative)
        const t = Date.now() / 500;
        const kick = Math.sin(t) * 15;
        ctx.fillStyle = '#DDB088';
        ctx.fillRect(350 + kick, 500, 30, 40);
        ctx.fillRect(620 - kick, 500, 30, 40);
      },

      drawPlatforms(ctx) {
        // Kotatsu table top
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(200, 443, 600, 12);
        ctx.strokeStyle = '#6B3410';
        ctx.lineWidth = 2;
        ctx.strokeRect(200, 443, 600, 12);

        // Mikan (oranges) on table
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath(); ctx.arc(450, 438, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(470, 436, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(540, 438, 8, 0, Math.PI * 2); ctx.fill();

        // Zabuton platforms
        ctx.fillStyle = '#9933CC';
        this.drawZabuton(ctx, 150, 312, 120);
        ctx.fillStyle = '#CC3399';
        this.drawZabuton(ctx, 730, 312, 120);

        // Center platform (cushion)
        ctx.fillStyle = '#CC6633';
        this.drawZabuton(ctx, 420, 222, 160);
      },

      drawZabuton(ctx, x, y, w) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, 14, 5);
        ctx.fill();
        // Tassels
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x + 5, y + 14, 4, 6);
        ctx.fillRect(x + w - 9, y + 14, 4, 6);
      }
    };
  },

  createSupermarket() {
    return {
      name: '激安スーパーマーケット',
      platforms: [
        // Checkout counter (main)
        { x: 150, y: 450, width: 700, type: 'solid' },
        // Shopping basket stack (left)
        { x: 100, y: 310, width: 130, type: 'passthrough' },
        // 半額 banner (right)
        { x: 750, y: 300, width: 130, type: 'passthrough' },
        // 本日の特売 sign (center high)
        { x: 400, y: 190, width: 200, type: 'passthrough' },
      ],
      spawnPoints: [{ x: 300, y: 300 }, { x: 500, y: 300 }, { x: 250, y: 160 }, { x: 700, y: 300 }],
      blastZones: { left: -300, right: 1300, top: -400, bottom: 800 },
      conveyorSpeed: 1.5,

      drawBG(ctx) {
        // Store interior
        ctx.fillStyle = '#FFFFEE';
        ctx.fillRect(0, 0, 1000, 600);

        // Floor
        ctx.fillStyle = '#DDD';
        ctx.fillRect(0, 500, 1000, 100);
        // Floor tiles
        ctx.strokeStyle = '#CCC';
        for (let i = 0; i < 20; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 50, 500);
          ctx.lineTo(i * 50, 600);
          ctx.stroke();
        }

        // Shelves in background
        for (let row = 0; row < 3; row++) {
          ctx.fillStyle = '#8B7355';
          ctx.fillRect(50, 50 + row * 80, 900, 10);
          // Products on shelves
          const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF', '#FF8E72'];
          for (let i = 0; i < 15; i++) {
            ctx.fillStyle = colors[i % colors.length];
            ctx.fillRect(60 + i * 60, 20 + row * 80, 20, 30);
          }
        }

        // Price tags
        ctx.fillStyle = '#FF0000';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('¥98', 300, 160);
        ctx.fillText('¥198', 550, 80);
        ctx.fillText('¥半額!', 700, 160);
      },

      drawPlatforms(ctx) {
        // Checkout counter
        ctx.fillStyle = '#888';
        ctx.fillRect(150, 443, 700, 14);
        // Conveyor belt stripes
        const t = (Date.now() / 100) % 20;
        ctx.fillStyle = '#666';
        for (let i = -1; i < 36; i++) {
          ctx.fillRect(155 + i * 20 + t, 445, 10, 10);
        }
        // Cash register
        ctx.fillStyle = '#444';
        ctx.fillRect(800, 410, 40, 40);
        ctx.fillStyle = '#0F0';
        ctx.fillRect(805, 415, 30, 15);

        // Shopping basket stack
        ctx.fillStyle = '#FF4444';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(105 + i * 3, 300 - i * 5, 120 - i * 6, 12);
        }

        // 半額 banner
        ctx.fillStyle = '#FF0';
        ctx.fillRect(750, 292, 130, 16);
        ctx.fillStyle = '#F00';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('半額セール!!', 755, 305);

        // 本日の特売 sign
        ctx.fillStyle = '#FFF';
        ctx.fillRect(400, 182, 200, 16);
        ctx.fillStyle = '#F00';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('✨本日の特売✨', 420, 194);
      }
    };
  },

  createHospital() {
    return {
      name: '病院の待合室',
      platforms: [
        // Row of chairs (main)
        { x: 150, y: 450, width: 700, type: 'solid' },
        // Left TV
        { x: 120, y: 280, width: 130, type: 'passthrough' },
        // Right TV
        { x: 750, y: 280, width: 130, type: 'passthrough' },
        // Center sign
        { x: 400, y: 180, width: 200, type: 'passthrough' },
      ],
      spawnPoints: [{ x: 300, y: 300 }, { x: 500, y: 300 }, { x: 250, y: 250 }, { x: 700, y: 250 }],
      blastZones: { left: -300, right: 1300, top: -400, bottom: 800 },

      drawBG(ctx) {
        // Hospital wall
        ctx.fillStyle = '#E8E8E0';
        ctx.fillRect(0, 0, 1000, 600);

        // Floor
        ctx.fillStyle = '#B8D8B8';
        ctx.fillRect(0, 500, 1000, 100);

        // Baseboard
        ctx.fillStyle = '#888';
        ctx.fillRect(0, 490, 1000, 10);

        // Posters on wall
        ctx.fillStyle = '#FFF';
        ctx.fillRect(300, 50, 100, 80);
        ctx.fillStyle = '#4488CC';
        ctx.font = '10px sans-serif';
        ctx.fillText('インフルエンザ', 305, 75);
        ctx.fillText('予防接種', 315, 95);
        ctx.fillText('受付中', 325, 115);

        ctx.fillStyle = '#FFF';
        ctx.fillRect(600, 50, 100, 80);
        ctx.fillStyle = '#CC4444';
        ctx.fillText('手洗い', 625, 75);
        ctx.fillText('うがい', 625, 95);
        ctx.fillText('忘れずに！', 615, 115);

        // Number display
        const num = Math.floor(Date.now() / 3000) % 100;
        ctx.fillStyle = '#333';
        ctx.fillRect(460, 40, 80, 50);
        ctx.fillStyle = '#F00';
        ctx.font = 'bold 30px monospace';
        ctx.fillText(String(num).padStart(2, '0'), 472, 75);
        ctx.fillStyle = '#FFF';
        ctx.font = '10px sans-serif';
        ctx.fillText('受付番号', 470, 55);
      },

      drawPlatforms(ctx) {
        // Row of chairs
        ctx.fillStyle = '#6688AA';
        for (let i = 0; i < 8; i++) {
          const cx = 170 + i * 85;
          // Seat
          ctx.fillRect(cx, 443, 60, 10);
          // Back
          ctx.fillRect(cx, 420, 60, 5);
          // Legs
          ctx.fillStyle = '#888';
          ctx.fillRect(cx + 5, 453, 4, 20);
          ctx.fillRect(cx + 51, 453, 4, 20);
          ctx.fillStyle = '#6688AA';
        }

        // Left TV
        ctx.fillStyle = '#222';
        ctx.fillRect(120, 268, 130, 20);
        ctx.fillStyle = '#335';
        ctx.fillRect(122, 270, 126, 16);
        // TV content
        ctx.fillStyle = '#8B8';
        ctx.font = '10px sans-serif';
        ctx.fillText('お昼のワイドショー', 128, 282);

        // Right TV
        ctx.fillStyle = '#222';
        ctx.fillRect(750, 268, 130, 20);
        ctx.fillStyle = '#335';
        ctx.fillRect(752, 270, 126, 16);
        ctx.fillStyle = '#8B8';
        ctx.fillText('健康チェック!', 768, 282);

        // Center number board
        ctx.fillStyle = '#FFF';
        ctx.fillRect(400, 172, 200, 16);
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('💊 診察室はこちら →', 410, 184);
      }
    };
  }
};
