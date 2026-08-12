// ============================================================
// REALM WALKER — Particle System
// ============================================================

const Particles = {
    particles: [],
    emitters: [],
    MAX_PARTICLES: 800,

    clear() {
        this.particles = [];
        this.emitters = [];
    },

    // Spawn a single particle
    spawn(config) {
        if (this.particles.length >= this.MAX_PARTICLES) return;
        const p = {
            x: config.x || 0,
            y: config.y || 0,
            vx: config.vx || 0,
            vy: config.vy || 0,
            ax: config.ax || 0,
            ay: config.ay || 0,
            life: config.life || 1,
            maxLife: config.life || 1,
            size: config.size || 3,
            sizeEnd: config.sizeEnd ?? 0,
            color: config.color || { r: 255, g: 255, b: 255 },
            colorEnd: config.colorEnd || null,
            alpha: config.alpha ?? 1,
            alphaEnd: config.alphaEnd ?? 0,
            rotation: config.rotation || 0,
            rotSpeed: config.rotSpeed || 0,
            shape: config.shape || 'circle', // circle, square, star, spark, line
            glow: config.glow || false,
            glowSize: config.glowSize || 2,
            friction: config.friction ?? 0.99,
            gravity: config.gravity ?? 0,
        };
        this.particles.push(p);
        return p;
    },

    // Burst spawn
    burst(x, y, count, config = {}) {
        for (let i = 0; i < count; i++) {
            const angle = config.angle !== undefined ? config.angle + Utils.rand(-config.spread || 0.5, config.spread || 0.5) : Utils.rand(0, Math.PI * 2);
            const speed = Utils.rand(config.speedMin || 30, config.speedMax || 120);
            this.spawn({
                x: x + Utils.rand(-config.offsetX || 0, config.offsetX || 0),
                y: y + Utils.rand(-config.offsetY || 0, config.offsetY || 0),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Utils.rand(config.lifeMin || 0.3, config.lifeMax || 0.8),
                size: Utils.rand(config.sizeMin || 2, config.sizeMax || 5),
                sizeEnd: config.sizeEnd ?? 0,
                color: config.color || { r: 255, g: 255, b: 255 },
                colorEnd: config.colorEnd || null,
                alpha: config.alpha ?? 1,
                alphaEnd: config.alphaEnd ?? 0,
                shape: config.shape || 'circle',
                glow: config.glow || false,
                glowSize: config.glowSize || 2,
                friction: config.friction ?? 0.96,
                gravity: config.gravity ?? 0,
                rotSpeed: Utils.rand(-3, 3),
            });
        }
    },

    // Hit effect
    hitEffect(x, y, color = { r: 255, g: 200, b: 50 }) {
        this.burst(x, y, 12, {
            color, speedMin: 80, speedMax: 250,
            sizeMin: 2, sizeMax: 6, lifeMin: 0.15, lifeMax: 0.4,
            glow: true, glowSize: 3, gravity: 200
        });
        // Sparks
        this.burst(x, y, 6, {
            color: { r: 255, g: 255, b: 200 }, shape: 'spark',
            speedMin: 100, speedMax: 300,
            sizeMin: 1, sizeMax: 3, lifeMin: 0.1, lifeMax: 0.3,
            gravity: 100
        });
    },

    // Death burst
    deathEffect(x, y, color = { r: 200, g: 50, b: 50 }) {
        this.burst(x, y, 25, {
            color, speedMin: 50, speedMax: 200,
            sizeMin: 3, sizeMax: 8, lifeMin: 0.3, lifeMax: 0.8,
            glow: true, gravity: 150
        });
        this.burst(x, y, 10, {
            color: { r: 255, g: 255, b: 255 }, shape: 'star',
            speedMin: 20, speedMax: 80,
            sizeMin: 2, sizeMax: 5, lifeMin: 0.5, lifeMax: 1.2,
        });
    },

    // Coin collect
    coinEffect(x, y) {
        this.burst(x, y, 10, {
            color: { r: 255, g: 215, b: 0 }, shape: 'star',
            speedMin: 40, speedMax: 120,
            sizeMin: 2, sizeMax: 5, lifeMin: 0.3, lifeMax: 0.7,
            glow: true, gravity: -50
        });
    },

    // Portal swirl
    portalEffect(x, y, color = { r: 100, g: 150, b: 255 }) {
        for (let i = 0; i < 3; i++) {
            const angle = Utils.rand(0, Math.PI * 2);
            const dist = Utils.rand(20, 50);
            this.spawn({
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                vx: Math.cos(angle + Math.PI / 2) * 30,
                vy: Math.sin(angle + Math.PI / 2) * 30 - 20,
                life: Utils.rand(0.5, 1),
                size: Utils.rand(2, 5),
                color, alpha: 0.8, alphaEnd: 0,
                glow: true, glowSize: 3,
                friction: 0.95
            });
        }
    },

    // Ambient emitter
    addEmitter(config) {
        const emitter = {
            x: config.x, y: config.y,
            width: config.width || 0, height: config.height || 0,
            rate: config.rate || 5, // per second
            timer: 0,
            config: config.particle || {},
            active: true,
            worldSpace: config.worldSpace !== false,
        };
        this.emitters.push(emitter);
        return emitter;
    },

    update(dt) {
        // Update emitters
        for (let i = this.emitters.length - 1; i >= 0; i--) {
            const em = this.emitters[i];
            if (!em.active) { this.emitters.splice(i, 1); continue; }
            em.timer += dt;
            const interval = 1 / em.rate;
            while (em.timer >= interval) {
                em.timer -= interval;
                const cfg = { ...em.config };
                cfg.x = em.x + Utils.rand(0, em.width);
                cfg.y = em.y + Utils.rand(0, em.height);
                if (!cfg.vx) cfg.vx = Utils.rand(-20, 20);
                if (!cfg.vy) cfg.vy = Utils.rand(-40, -10);
                if (!cfg.life) cfg.life = Utils.rand(1, 3);
                if (!cfg.size) cfg.size = Utils.rand(1, 3);
                this.spawn(cfg);
            }
        }

        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            if (p.life <= 0) { this.particles.splice(i, 1); continue; }

            p.vx += p.ax * dt;
            p.vy += (p.ay + p.gravity) * dt;
            p.vx *= p.friction;
            p.vy *= p.friction;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rotation += p.rotSpeed * dt;
        }
    },

    draw(ctx) {
        for (const p of this.particles) {
            const t = 1 - p.life / p.maxLife;
            const alpha = Utils.lerp(p.alpha, p.alphaEnd, t);
            if (alpha <= 0.01) continue;

            const size = Utils.lerp(p.size, p.sizeEnd, t);
            let color = p.color;
            if (p.colorEnd) {
                color = Utils.lerpColor(p.color, p.colorEnd, t);
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.globalAlpha = alpha;

            // Glow
            if (p.glow) {
                const gs = size * p.glowSize;
                const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, gs);
                grad.addColorStop(0, Utils.rgba(color.r, color.g, color.b, 0.4));
                grad.addColorStop(1, Utils.rgba(color.r, color.g, color.b, 0));
                ctx.fillStyle = grad;
                ctx.fillRect(-gs, -gs, gs * 2, gs * 2);
            }

            ctx.fillStyle = Utils.rgba(color.r, color.g, color.b, 1);

            switch (p.shape) {
                case 'circle':
                    ctx.beginPath();
                    ctx.arc(0, 0, size, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'square':
                    ctx.fillRect(-size, -size, size * 2, size * 2);
                    break;
                case 'star':
                    this._drawStar(ctx, 0, 0, size, size * 0.4, 5);
                    break;
                case 'spark':
                    ctx.beginPath();
                    ctx.moveTo(-size * 2, 0);
                    ctx.lineTo(0, -size * 0.3);
                    ctx.lineTo(size * 2, 0);
                    ctx.lineTo(0, size * 0.3);
                    ctx.closePath();
                    ctx.fill();
                    break;
                case 'line':
                    ctx.strokeStyle = Utils.rgba(color.r, color.g, color.b, 1);
                    ctx.lineWidth = size * 0.5;
                    ctx.beginPath();
                    ctx.moveTo(0, -size);
                    ctx.lineTo(0, size);
                    ctx.stroke();
                    break;
            }

            ctx.restore();
        }
        ctx.globalAlpha = 1;
    },

    _drawStar(ctx, cx, cy, outerR, innerR, points) {
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (i * Math.PI / points) - Math.PI / 2;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
    }
};
