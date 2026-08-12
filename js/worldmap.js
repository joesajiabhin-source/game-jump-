// ============================================================
// REALM WALKER — World Map
// ============================================================

const WorldMap = {
    active: false,
    timer: 0,
    particles: [],

    show() {
        this.active = true;
        this.timer = 0;
        this.particles = [];
        for (let i = 0; i < 40; i++) {
            this.particles.push({
                x: Math.random() * 1280,
                y: Math.random() * 720,
                vx: Utils.rand(-10, 10),
                vy: Utils.rand(-20, -5),
                size: Utils.rand(1, 2.5),
                hue: Utils.rand(200, 300),
                alpha: Utils.rand(0.1, 0.4),
            });
        }
    },

    hide() {
        this.active = false;
    },

    update(dt) {
        if (!this.active) return null;
        this.timer += dt;

        for (const p of this.particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.y < -10) { p.y = 730; p.x = Math.random() * 1280; }
        }

        if (Input.pause || Input.wasPressed('Enter') || Input.wasPressed('Space') || Input.wasPressed('Escape')) {
            this.hide();
            return 'close';
        }
        return null;
    },

    draw(ctx, w, h) {
        if (!this.active) return;

        // Dark cosmic background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#050510');
        bgGrad.addColorStop(0.5, '#0a0825');
        bgGrad.addColorStop(1, '#050510');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Particles
        for (const p of this.particles) {
            ctx.fillStyle = Utils.hsl(p.hue, 60, 50, p.alpha);
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        }

        ctx.textAlign = 'center';

        // Title
        ctx.font = 'bold 32px Outfit';
        ctx.fillStyle = '#fff';
        ctx.fillText('JOURNEY MAP', w / 2, 55);

        // Decorative line
        ctx.strokeStyle = 'rgba(150,180,255,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(w / 2 - 100, 68); ctx.lineTo(w / 2 + 100, 68); ctx.stroke();

        // World nodes
        const worlds = [
            { name: 'VERDANT WILDS', subtitle: 'World 1 — Earth', color: '#44bb66', icon: '🌿', y: 140 },
            { name: 'BLUE GALAXY', subtitle: 'World 2 — Cosmos', color: '#4488ff', icon: '✦', y: 270 },
            { name: 'INFERNO', subtitle: 'World 3 — Fire', color: '#ff6633', icon: '🔥', y: 400 },
            { name: 'ARCANE REALM', subtitle: 'World 4 — Magic', color: '#9944ff', icon: '✧', y: 530 },
        ];

        const nodeX = w / 2;

        for (let i = 0; i < worlds.length; i++) {
            const world = worlds[i];
            const completed = Progression.worldsCompleted[i];
            const current = Progression.currentWorld === i && !completed;
            const locked = i > Progression.currentWorld && !completed;

            // Connection line to next
            if (i < worlds.length - 1) {
                ctx.strokeStyle = Progression.worldsCompleted[i]
                    ? 'rgba(255,255,255,0.3)'
                    : 'rgba(255,255,255,0.08)';
                ctx.lineWidth = 2;
                ctx.setLineDash(completed ? [] : [5, 5]);
                ctx.beginPath();
                ctx.moveTo(nodeX, world.y + 35);
                ctx.lineTo(nodeX, worlds[i + 1].y - 35);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            // Node background
            const nodeW = 280, nodeH = 60;
            const nx = nodeX - nodeW / 2;
            const ny = world.y - nodeH / 2;

            if (current) {
                // Current world glow
                ctx.fillStyle = world.color + '22';
                Utils.drawRoundRect(ctx, nx - 5, ny - 5, nodeW + 10, nodeH + 10, 14);
                ctx.fill();
            }

            ctx.fillStyle = locked ? 'rgba(20,20,30,0.6)' : 'rgba(20,20,40,0.8)';
            Utils.drawRoundRect(ctx, nx, ny, nodeW, nodeH, 10);
            ctx.fill();

            ctx.strokeStyle = completed ? world.color : (current ? world.color + '88' : 'rgba(255,255,255,0.1)');
            ctx.lineWidth = completed ? 2 : 1;
            Utils.drawRoundRect(ctx, nx, ny, nodeW, nodeH, 10);
            ctx.stroke();

            // World circle icon
            const iconX = nx + 30;
            const iconR = 18;
            ctx.fillStyle = locked ? '#333' : world.color;
            ctx.globalAlpha = locked ? 0.3 : (0.7 + Math.sin(this.timer * 2 + i) * 0.15);
            ctx.beginPath(); ctx.arc(iconX, world.y, iconR, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;

            // Completion check
            if (completed) {
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 18px Outfit';
                ctx.fillText('✓', iconX, world.y + 6);
            } else if (current) {
                ctx.fillStyle = '#fff';
                ctx.font = '12px Outfit';
                ctx.fillText('▸', iconX, world.y + 4);
            } else if (locked) {
                ctx.fillStyle = '#555';
                ctx.font = '14px Outfit';
                ctx.fillText('🔒', iconX, world.y + 5);
            }

            // World name
            ctx.font = completed || current ? 'bold 16px Outfit' : '15px Outfit';
            ctx.textAlign = 'left';
            ctx.fillStyle = locked ? 'rgba(255,255,255,0.2)' : '#fff';
            ctx.fillText(world.name, nx + 60, world.y - 3);

            // Subtitle
            ctx.font = '11px Outfit';
            ctx.fillStyle = locked ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)';
            ctx.fillText(world.subtitle, nx + 60, world.y + 16);

            ctx.textAlign = 'center';
        }

        // Final destination
        const endY = 630;
        ctx.strokeStyle = Progression.worldsCompleted[3] ? 'rgba(255,215,0,0.4)' : 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 2;
        ctx.setLineDash(Progression.worldsCompleted[3] ? [] : [5, 5]);
        ctx.beginPath();
        ctx.moveTo(nodeX, worlds[3].y + 35);
        ctx.lineTo(nodeX, endY - 15);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = 'bold 14px Outfit';
        ctx.fillStyle = Progression.worldsCompleted[3] ? '#ffcc44' : 'rgba(255,255,255,0.15)';
        ctx.fillText('★ THE END ★', nodeX, endY);

        // Close hint
        ctx.font = '11px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillText('Press ENTER or ESC to close', w / 2, h - 20);
    }
};
