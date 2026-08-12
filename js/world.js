// ============================================================
// REALM WALKER — World Base System
// ============================================================

const WorldSystem = {
    platforms: [],
    hazards: [],
    collectibles: [],
    portals: [],
    decorations: [],
    worldWidth: 0,
    worldHeight: 720,
    currentSection: 0,
    sections: [],
    worldIndex: 0,
    bossSpawned: false,
    bossArea: false,

    worldNames: ['VERDANT WILDS', 'BLUE GALAXY', 'INFERNO', 'ARCANE REALM'],
    sectionNames: [],

    clear() {
        this.platforms = [];
        this.hazards = [];
        this.collectibles = [];
        this.portals = [];
        this.decorations = [];
        EnemySystem.clear();
        BossSystem.clear();
        Combat.clear();
        Particles.clear();
        this.bossSpawned = false;
        this.bossArea = false;
    },

    loadWorld(index) {
        this.clear();
        this.worldIndex = index;
        Progression.currentWorld = index;

        switch (index) {
            case 0: WorldEarth.generate(this); break;
            case 1: WorldGalaxy.generate(this); break;
            case 2: WorldInferno.generate(this); break;
            case 3: WorldArcane.generate(this); break;
        }

        // Set camera bounds
        Camera.bounds = {
            minX: 0, minY: 0,
            maxX: this.worldWidth,
            maxY: this.worldHeight + 100
        };
    },

    addPlatform(x, y, w, h, type = 'normal') {
        this.platforms.push({ x, y, w, h, type });
    },

    addHazard(x, y, w, h, type = 'spike', damage = 15) {
        this.hazards.push({ x, y, w, h, type, damage, timer: 0 });
    },

    addCollectible(x, y, type = 'coin') {
        this.collectibles.push({
            x, y, w: 16, h: 16,
            type, collected: false,
            bobOffset: Math.random() * Math.PI * 2
        });
    },

    addPortal(x, y, active = false, color = null) {
        const portal = {
            x, y, w: 50, h: 60,
            active, color: color || { r: 100, g: 150, b: 255 }
        };
        this.portals.push(portal);
        return portal;
    },

    update(dt, player) {
        // Update hazards
        for (const haz of this.hazards) {
            haz.timer += dt;
            if (haz.type === 'geyser') {
                // Periodic geyser
                if (Math.sin(haz.timer * 2) > 0.7) {
                    if (!player.invincible && Utils.aabb(player, {
                        x: haz.x, y: haz.y - 60, w: haz.w, h: 60
                    })) {
                        Combat.damagePlayer(player, haz.damage, 0);
                        player.vy = -300;
                    }
                }
            } else if (haz.type === 'lava') {
                if (!player.invincible && Utils.aabb(player, haz)) {
                    Combat.damagePlayer(player, haz.damage, 0);
                    player.vy = -400;
                    player.y = haz.y - player.h - 10;
                }
            } else if (haz.type === 'spike') {
                if (!player.invincible && Utils.aabb(player, haz)) {
                    Combat.damagePlayer(player, haz.damage, 0);
                    player.vy = -250;
                }
            }
        }

        // Update collectibles
        for (const c of this.collectibles) {
            if (c.collected) continue;
            c.bobOffset += dt * 3;

            if (Utils.aabb(player, { x: c.x, y: c.y + Math.sin(c.bobOffset) * 3, w: c.w, h: c.h })) {
                c.collected = true;
                if (c.type === 'coin') {
                    Progression.addCoins(Utils.randInt(1, 3));
                    Particles.coinEffect(c.x + 8, c.y + 8);
                } else if (c.type === 'health') {
                    player.heal(30);
                    Particles.burst(c.x + 8, c.y + 8, 8, {
                        color: { r: 50, g: 255, b: 50 }, speedMin: 30, speedMax: 80,
                        sizeMin: 2, sizeMax: 4, lifeMin: 0.3, lifeMax: 0.6, glow: true
                    });
                } else if (c.type === 'mana') {
                    player.restoreMana(20);
                    Particles.burst(c.x + 8, c.y + 8, 8, {
                        color: { r: 50, g: 100, b: 255 }, speedMin: 30, speedMax: 80,
                        sizeMin: 2, sizeMax: 4, lifeMin: 0.3, lifeMax: 0.6, glow: true
                    });
                } else if (c.type === 'essence') {
                    Progression.addEssence(1);
                    Particles.burst(c.x + 8, c.y + 8, 12, {
                        color: { r: 200, g: 100, b: 255 }, speedMin: 40, speedMax: 100,
                        sizeMin: 2, sizeMax: 5, lifeMin: 0.4, lifeMax: 0.8, glow: true
                    });
                }
            }
        }

        // Check portal interaction
        for (const portal of this.portals) {
            if (portal.active && Utils.aabb(player, portal) && Input.interact) {
                return 'portal_enter';
            }
        }

        // Check if player reached boss area
        if (!this.bossSpawned && player.x > this.worldWidth - 1500) {
            this._spawnBoss();
        }

        // Activate portal after boss defeated
        if (BossSystem.defeated && !this.portals[this.portals.length - 1].active) {
            this.portals[this.portals.length - 1].active = true;
        }

        // Determine current section
        for (let i = 0; i < this.sections.length; i++) {
            if (player.x >= this.sections[i].startX && player.x < this.sections[i].endX) {
                this.currentSection = i;
                break;
            }
        }

        return null;
    },

    _spawnBoss() {
        this.bossSpawned = true;
        this.bossArea = true;
        const bossTypes = ['earth_guardian', 'cosmic_guardian', 'inferno_lord', 'arcane_sovereign'];
        const bx = this.worldWidth - 800;
        const by = 300;
        BossSystem.spawn(bossTypes[this.worldIndex], bx, by);
    },

    drawPlatforms(ctx) {
        for (const plat of this.platforms) {
            this._drawPlatform(ctx, plat);
        }
    },

    _drawPlatform(ctx, plat) {
        const wi = this.worldIndex;
        const colors = [
            // Earth
            { top: '#4a6b3a', main: '#3a5a2a', dark: '#2a4a1a', accent: '#5a7b4a' },
            // Galaxy
            { top: '#3a3a6b', main: '#2a2a5a', dark: '#1a1a4a', accent: '#4a4a7b' },
            // Fire
            { top: '#5a3a2a', main: '#4a2a1a', dark: '#3a1a0a', accent: '#6b4a3a' },
            // Arcane
            { top: '#4a3a5a', main: '#3a2a4a', dark: '#2a1a3a', accent: '#5a4a6b' },
        ];
        const c = colors[wi];

        // Main body
        const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
        grad.addColorStop(0, c.top);
        grad.addColorStop(0.3, c.main);
        grad.addColorStop(1, c.dark);
        ctx.fillStyle = grad;
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

        // Top edge highlight
        ctx.fillStyle = c.accent;
        ctx.fillRect(plat.x, plat.y, plat.w, 3);

        // Texture lines
        ctx.strokeStyle = Utils.rgba(0, 0, 0, 0.15);
        ctx.lineWidth = 1;
        for (let i = 1; i < plat.w / 30; i++) {
            const lx = plat.x + i * 30 + Utils.noise(i * 0.3 + plat.x * 0.01, 5) * 10;
            ctx.beginPath();
            ctx.moveTo(lx, plat.y + 3);
            ctx.lineTo(lx + 5, plat.y + plat.h);
            ctx.stroke();
        }

        // World-specific details
        if (wi === 0) {
            // Grass tufts on top
            ctx.fillStyle = '#6a9b4a';
            for (let gx = plat.x + 5; gx < plat.x + plat.w - 5; gx += 8) {
                const gh = 4 + Utils.noise(gx * 0.1, 3) * 4;
                ctx.fillRect(gx, plat.y - gh, 3, gh);
            }
        } else if (wi === 1) {
            // Crystal accents
            if (plat.w > 60) {
                ctx.fillStyle = '#6688cc';
                ctx.shadowColor = '#6688cc'; ctx.shadowBlur = 4;
                const cx = plat.x + plat.w / 2;
                ctx.beginPath();
                ctx.moveTo(cx, plat.y - 6);
                ctx.lineTo(cx - 4, plat.y);
                ctx.lineTo(cx + 4, plat.y);
                ctx.closePath();
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        } else if (wi === 2) {
            // Lava cracks
            ctx.strokeStyle = '#ff660066';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < plat.w / 50; i++) {
                const cx = plat.x + 20 + i * 50;
                ctx.beginPath();
                ctx.moveTo(cx, plat.y + 5);
                ctx.lineTo(cx + 5, plat.y + plat.h - 5);
                ctx.stroke();
            }
        } else if (wi === 3) {
            // Rune markings
            ctx.strokeStyle = '#9966ff44';
            ctx.lineWidth = 1;
            if (plat.w > 80) {
                const rx = plat.x + plat.w / 2;
                const ry = plat.y + plat.h / 2;
                ctx.beginPath(); ctx.arc(rx, ry, 8, 0, Math.PI * 2); ctx.stroke();
            }
        }
    },

    drawHazards(ctx) {
        for (const haz of this.hazards) {
            if (haz.type === 'spike') {
                ctx.fillStyle = '#667';
                for (let sx = haz.x; sx < haz.x + haz.w; sx += 12) {
                    ctx.beginPath();
                    ctx.moveTo(sx, haz.y + haz.h);
                    ctx.lineTo(sx + 6, haz.y);
                    ctx.lineTo(sx + 12, haz.y + haz.h);
                    ctx.closePath();
                    ctx.fill();
                }
            } else if (haz.type === 'lava') {
                const grad = ctx.createLinearGradient(haz.x, haz.y, haz.x, haz.y + haz.h);
                grad.addColorStop(0, '#ff6600');
                grad.addColorStop(0.3, '#ff4400');
                grad.addColorStop(1, '#cc2200');
                ctx.fillStyle = grad;
                ctx.fillRect(haz.x, haz.y, haz.w, haz.h);
                // Bubbling
                ctx.fillStyle = '#ffaa00';
                for (let i = 0; i < haz.w / 40; i++) {
                    const bx = haz.x + 20 + i * 40 + Math.sin(Sprites.time * 2 + i) * 10;
                    const by = haz.y + 5 + Math.abs(Math.sin(Sprites.time * 3 + i * 2)) * 8;
                    ctx.beginPath();
                    ctx.arc(bx, by, 3 + Math.sin(Sprites.time * 4 + i) * 1.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                // Glow
                ctx.fillStyle = 'rgba(255,100,0,0.15)';
                ctx.fillRect(haz.x, haz.y - 20, haz.w, 20);
            } else if (haz.type === 'geyser') {
                // Base
                ctx.fillStyle = '#554444';
                ctx.fillRect(haz.x, haz.y, haz.w, haz.h);
                // Active flame
                if (Math.sin(haz.timer * 2) > 0.7) {
                    ctx.fillStyle = '#ff6600';
                    ctx.globalAlpha = 0.7;
                    ctx.fillRect(haz.x + 2, haz.y - 50, haz.w - 4, 50);
                    ctx.globalAlpha = 1;
                    // Glow
                    ctx.fillStyle = 'rgba(255,100,0,0.2)';
                    ctx.fillRect(haz.x - 10, haz.y - 60, haz.w + 20, 70);
                }
            }
        }
    },

    drawCollectibles(ctx) {
        for (const c of this.collectibles) {
            if (c.collected) continue;
            const bobY = Math.sin(c.bobOffset) * 3;
            ctx.save();
            ctx.translate(c.x + c.w / 2, c.y + c.h / 2 + bobY);

            if (c.type === 'coin') {
                // Gold coin
                ctx.fillStyle = '#ffcc00';
                ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 6;
                ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ffee66';
                ctx.beginPath(); ctx.arc(-2, -2, 3, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
            } else if (c.type === 'health') {
                // Health orb
                ctx.fillStyle = '#44ff44';
                ctx.shadowColor = '#44ff44'; ctx.shadowBlur = 8;
                ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#88ff88';
                ctx.fillRect(-1.5, -4, 3, 8);
                ctx.fillRect(-4, -1.5, 8, 3);
                ctx.shadowBlur = 0;
            } else if (c.type === 'mana') {
                // Mana orb
                ctx.fillStyle = '#4488ff';
                ctx.shadowColor = '#4488ff'; ctx.shadowBlur = 8;
                ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#88bbff';
                ctx.beginPath();
                ctx.moveTo(0, -5); ctx.lineTo(-3, 0); ctx.lineTo(0, 5); ctx.lineTo(3, 0);
                ctx.closePath(); ctx.fill();
                ctx.shadowBlur = 0;
            } else if (c.type === 'essence') {
                // Essence crystal
                const hue = 280 + Math.sin(Sprites.time * 3) * 20;
                ctx.fillStyle = Utils.hsl(hue, 70, 60);
                ctx.shadowColor = Utils.hsl(hue, 70, 60); ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.moveTo(0, -8); ctx.lineTo(-5, 0); ctx.lineTo(0, 8); ctx.lineTo(5, 0);
                ctx.closePath(); ctx.fill();
                ctx.shadowBlur = 0;
            }

            ctx.restore();
        }
    },

    drawPortals(ctx) {
        for (const portal of this.portals) {
            Sprites.drawPortal(ctx, portal);
        }
    },

    getCurrentSectionName() {
        if (this.sections[this.currentSection]) {
            return this.sections[this.currentSection].name;
        }
        return '';
    },

    getWorldName() {
        return this.worldNames[this.worldIndex] || 'UNKNOWN';
    }
};
