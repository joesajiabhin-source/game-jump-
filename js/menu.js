// ============================================================
// REALM WALKER — Menu System
// ============================================================

const Menu = {
    state: 'title', // title, pause, gameover, none
    selectedIndex: 0,
    titleParticles: [],
    titleTimer: 0,

    init() {
        this.state = 'title';
        this.selectedIndex = 0;
        this.titleTimer = 0;
        this._initTitleParticles();
    },

    _initTitleParticles() {
        this.titleParticles = [];
        for (let i = 0; i < 60; i++) {
            this.titleParticles.push({
                x: Math.random() * 1280,
                y: Math.random() * 720,
                vx: Utils.rand(-15, 15),
                vy: Utils.rand(-30, -5),
                size: Utils.rand(1, 3),
                hue: Utils.rand(180, 300),
                alpha: Utils.rand(0.2, 0.6),
                life: Utils.rand(2, 6),
                maxLife: Utils.rand(2, 6),
            });
        }
    },

    update(dt) {
        this.titleTimer += dt;

        // Update title particles
        for (const p of this.titleParticles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) {
                p.x = Math.random() * 1280;
                p.y = 720 + 20;
                p.life = p.maxLife;
            }
        }

        if (this.state === 'title') {
            if (Input.wasPressed('Enter') || Input.wasPressed('Space') || Input.wasPressed('KeyJ')) {
                return 'start_game';
            }
        } else if (this.state === 'pause') {
            if (Input.pause) {
                this.state = 'none';
                return 'resume';
            }
            if (Input.wasPressed('Enter') || Input.wasPressed('Space')) {
                if (this.selectedIndex === 0) { this.state = 'none'; return 'resume'; }
                if (this.selectedIndex === 1) return 'world_map';
                if (this.selectedIndex === 2) return 'title';
            }
            if (Input.wasPressed('ArrowUp') || Input.wasPressed('KeyW')) {
                this.selectedIndex = Math.max(0, this.selectedIndex - 1);
            }
            if (Input.wasPressed('ArrowDown') || Input.wasPressed('KeyS')) {
                this.selectedIndex = Math.min(2, this.selectedIndex + 1);
            }
        } else if (this.state === 'gameover') {
            if (Input.wasPressed('Enter') || Input.wasPressed('Space')) {
                if (this.selectedIndex === 0) return 'retry';
                if (this.selectedIndex === 1) return 'title';
            }
            if (Input.wasPressed('ArrowUp') || Input.wasPressed('KeyW')) {
                this.selectedIndex = Math.max(0, this.selectedIndex - 1);
            }
            if (Input.wasPressed('ArrowDown') || Input.wasPressed('KeyS')) {
                this.selectedIndex = Math.min(1, this.selectedIndex + 1);
            }
        }
        return null;
    },

    draw(ctx, w, h) {
        if (this.state === 'title') {
            this._drawTitle(ctx, w, h);
        } else if (this.state === 'pause') {
            this._drawPause(ctx, w, h);
        } else if (this.state === 'gameover') {
            this._drawGameOver(ctx, w, h);
        }
    },

    _drawTitle(ctx, w, h) {
        // Background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#050510');
        bgGrad.addColorStop(0.5, '#0a0a30');
        bgGrad.addColorStop(1, '#050520');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Particles
        for (const p of this.titleParticles) {
            ctx.fillStyle = Utils.hsl(p.hue, 70, 60, p.alpha * (p.life / p.maxLife));
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }

        // Title glow
        const glowPulse = 0.3 + Math.sin(this.titleTimer * 2) * 0.1;
        Utils.drawGlow(ctx, w / 2, h * 0.32, 200, { r: 100, g: 150, b: 255 }, glowPulse);

        // Title text
        ctx.textAlign = 'center';

        // Shadow
        ctx.font = 'bold 64px Outfit';
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillText('REALM WALKER', w / 2 + 3, h * 0.32 + 3);

        // Main title
        const titleGrad = ctx.createLinearGradient(w / 2 - 200, h * 0.28, w / 2 + 200, h * 0.36);
        titleGrad.addColorStop(0, '#88ccff');
        titleGrad.addColorStop(0.3, '#ffffff');
        titleGrad.addColorStop(0.7, '#ffcc88');
        titleGrad.addColorStop(1, '#ff88cc');
        ctx.fillStyle = titleGrad;
        ctx.fillText('REALM WALKER', w / 2, h * 0.32);

        // Subtitle
        ctx.font = '18px Outfit';
        ctx.fillStyle = 'rgba(200,200,255,0.6)';
        ctx.fillText('A Journey Through Four Worlds', w / 2, h * 0.40);

        // Decorative line
        ctx.strokeStyle = 'rgba(150,180,255,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 150, h * 0.44);
        ctx.lineTo(w / 2 + 150, h * 0.44);
        ctx.stroke();

        // Four world icons
        const worldColors = ['#44bb66', '#4488ff', '#ff6633', '#9944ff'];
        const worldNames = ['Earth', 'Galaxy', 'Inferno', 'Arcane'];
        for (let i = 0; i < 4; i++) {
            const ix = w / 2 - 135 + i * 90;
            const iy = h * 0.52;
            ctx.fillStyle = worldColors[i];
            ctx.globalAlpha = 0.6 + Math.sin(this.titleTimer * 1.5 + i * 0.8) * 0.2;
            ctx.beginPath(); ctx.arc(ix, iy, 12, 0, Math.PI * 2); ctx.fill();
            ctx.font = '9px Outfit';
            ctx.fillText(worldNames[i], ix, iy + 24);
        }
        ctx.globalAlpha = 1;

        // Start prompt
        const blink = Math.sin(this.titleTimer * 3) > 0;
        if (blink) {
            ctx.font = 'bold 20px Outfit';
            ctx.fillStyle = '#fff';
            ctx.fillText('PRESS ENTER TO START', w / 2, h * 0.72);
        }

        // Controls hint
        ctx.font = '12px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillText('A/D = Move   SPACE = Jump   J = Attack   K = Special   L = Dash   E = Interact', w / 2, h * 0.85);

        // Version
        ctx.font = '10px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillText('v1.0', w / 2, h * 0.95);
    },

    _drawPause(ctx, w, h) {
        // Overlay
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, w, h);

        // Panel
        const panelW = 300, panelH = 220;
        const px = (w - panelW) / 2, py = (h - panelH) / 2;

        ctx.fillStyle = 'rgba(20,20,40,0.9)';
        Utils.drawRoundRect(ctx, px, py, panelW, panelH, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100,150,255,0.3)';
        ctx.lineWidth = 2;
        Utils.drawRoundRect(ctx, px, py, panelW, panelH, 12);
        ctx.stroke();

        // Title
        ctx.textAlign = 'center';
        ctx.font = 'bold 28px Outfit';
        ctx.fillStyle = '#fff';
        ctx.fillText('PAUSED', w / 2, py + 45);

        // Options
        const options = ['Resume', 'World Map', 'Quit'];
        for (let i = 0; i < options.length; i++) {
            const oy = py + 80 + i * 45;
            const selected = i === this.selectedIndex;

            if (selected) {
                ctx.fillStyle = 'rgba(100,150,255,0.2)';
                Utils.drawRoundRect(ctx, px + 30, oy - 5, panelW - 60, 32, 6);
                ctx.fill();
            }

            ctx.font = selected ? 'bold 18px Outfit' : '16px Outfit';
            ctx.fillStyle = selected ? '#88ccff' : 'rgba(255,255,255,0.6)';
            ctx.fillText(options[i], w / 2, oy + 18);

            if (selected) {
                ctx.fillText('▸', w / 2 - 60, oy + 18);
            }
        }
    },

    _drawGameOver(ctx, w, h) {
        // Dark overlay
        ctx.fillStyle = 'rgba(10,0,0,0.85)';
        ctx.fillRect(0, 0, w, h);

        ctx.textAlign = 'center';

        // Game Over text
        ctx.font = 'bold 48px Outfit';
        ctx.fillStyle = '#ff3333';
        ctx.fillText('FALLEN', w / 2, h * 0.35);

        ctx.font = '16px Outfit';
        ctx.fillStyle = 'rgba(255,200,200,0.6)';
        ctx.fillText('The journey is not yet over...', w / 2, h * 0.43);

        // Stats
        ctx.font = '13px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText(`Level ${Progression.level}  |  ${Progression.totalKills} enemies defeated  |  ${Progression.coins} coins`, w / 2, h * 0.52);

        // Options
        const options = ['Retry', 'Quit to Title'];
        for (let i = 0; i < options.length; i++) {
            const oy = h * 0.62 + i * 45;
            const selected = i === this.selectedIndex;
            ctx.font = selected ? 'bold 18px Outfit' : '16px Outfit';
            ctx.fillStyle = selected ? '#ff8888' : 'rgba(255,255,255,0.5)';
            ctx.fillText(options[i], w / 2, oy);
            if (selected) ctx.fillText('▸', w / 2 - 60, oy);
        }
    },

    showPause() {
        this.state = 'pause';
        this.selectedIndex = 0;
    },

    showGameOver() {
        this.state = 'gameover';
        this.selectedIndex = 0;
    }
};
