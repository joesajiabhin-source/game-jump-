// ============================================================
// REALM WALKER — Boss System
// ============================================================

const BossSystem = {
    boss: null,
    active: false,
    defeated: false,

    clear() {
        this.boss = null;
        this.active = false;
        this.defeated = false;
    },

    spawn(type, x, y) {
        const templates = {
            earth_guardian: { w: 80, h: 90, hp: 300, damage: 20, speed: 40, name: 'Earth Guardian' },
            cosmic_guardian: { w: 80, h: 80, hp: 400, damage: 25, speed: 50, name: 'Cosmic Guardian' },
            inferno_lord: { w: 90, h: 100, hp: 500, damage: 30, speed: 45, name: 'Inferno Lord' },
            arcane_sovereign: { w: 80, h: 110, hp: 600, damage: 35, speed: 40, name: 'Arcane Sovereign' },
        };

        const t = templates[type] || templates.earth_guardian;

        this.boss = {
            x, y,
            w: t.w, h: t.h,
            vx: 0, vy: 0,
            hp: t.hp, maxHp: t.hp,
            damage: t.damage,
            speed: t.speed,
            type,
            name: t.name,
            facing: -1,
            phase: 0,
            stateTimer: 0,
            hurtTimer: 0,
            attackTimer: 0,
            attackPattern: 0,
            isBoss: true,
            invincible: false,
            entranceTimer: 2, // 2 second entrance
            grounded: false,
            spawnX: x, spawnY: y,
            hitColor: { r: 255, g: 200, b: 50 },
        };

        this.active = true;
        this.defeated = false;
        Camera.shake(10, 0.5);
        return this.boss;
    },

    update(dt, player, platforms) {
        if (!this.boss || !this.active) return;
        const boss = this.boss;

        // Entrance animation
        if (boss.entranceTimer > 0) {
            boss.entranceTimer -= dt;
            Camera.shake(3, 0.1);
            return;
        }

        boss.stateTimer += dt;
        if (boss.hurtTimer > 0) boss.hurtTimer -= dt;
        boss.attackTimer += dt;

        if (boss.hp <= 0 && !this.defeated) {
            this.defeated = true;
            boss.hp = 0;
            Camera.shake(15, 0.5);
            Effects.triggerSlowMo(0.3, 1);
            Particles.deathEffect(boss.x + boss.w / 2, boss.y + boss.h / 2, { r: 255, g: 200, b: 50 });
            Particles.burst(boss.x + boss.w / 2, boss.y + boss.h / 2, 40, {
                speedMin: 100, speedMax: 300,
                sizeMin: 3, sizeMax: 10,
                lifeMin: 0.5, lifeMax: 1.5,
                color: { r: 255, g: 220, b: 100 },
                glow: true, gravity: -50
            });
            // Award large XP
            Progression.addXP(200 + Progression.currentWorld * 100);
            Progression.addCoins(50 + Progression.currentWorld * 25);
            return;
        }

        if (this.defeated) return;

        // Phase transitions
        const hpPercent = boss.hp / boss.maxHp;
        if (boss.type === 'arcane_sovereign') {
            if (hpPercent < 0.3 && boss.phase < 2) {
                boss.phase = 2;
                Camera.shake(12, 0.4);
                Camera.flash('#9944ff', 0.3);
            } else if (hpPercent < 0.6 && boss.phase < 1) {
                boss.phase = 1;
                Camera.shake(8, 0.3);
                Camera.flash('#6622cc', 0.2);
            }
        } else {
            if (hpPercent < 0.5 && boss.phase < 1) {
                boss.phase = 1;
                Camera.shake(8, 0.3);
            }
        }

        // Face player
        const dirToPlayer = player.x > boss.x ? 1 : -1;
        boss.facing = dirToPlayer;

        // AI based on type
        switch (boss.type) {
            case 'earth_guardian': this._earthGuardianAI(dt, boss, player); break;
            case 'cosmic_guardian': this._cosmicGuardianAI(dt, boss, player); break;
            case 'inferno_lord': this._infernoLordAI(dt, boss, player); break;
            case 'arcane_sovereign': this._arcaneSovereignAI(dt, boss, player); break;
        }

        // Physics
        boss.vy += 600 * dt;
        boss.vy = Math.min(boss.vy, 600);
        boss.x += boss.vx * dt;
        boss.y += boss.vy * dt;
        boss.vx *= 0.92;

        // Platform collision
        boss.grounded = false;
        for (const plat of platforms) {
            if (Utils.aabb(boss, plat)) {
                if (boss.vy > 0 && boss.y + boss.h - boss.vy * dt <= plat.y + 10) {
                    boss.y = plat.y - boss.h;
                    boss.vy = 0;
                    boss.grounded = true;
                }
            }
        }

        // Contact damage
        if (player.hp > 0 && !player.invincible && Utils.aabb(boss, player)) {
            Combat.damagePlayer(player, boss.damage, boss.facing);
        }
    },

    _earthGuardianAI(dt, boss, player) {
        const attackInterval = boss.phase === 0 ? 2.5 : 1.8;
        if (boss.attackTimer >= attackInterval) {
            boss.attackTimer = 0;
            const pattern = boss.attackPattern % 3;
            boss.attackPattern++;

            if (pattern === 0) {
                // Ground slam - shockwave
                Camera.shake(10, 0.3);
                Particles.burst(boss.x + boss.w / 2, boss.y + boss.h, 15, {
                    color: { r: 100, g: 180, b: 60 }, angle: -Math.PI / 2, spread: 0.8,
                    speedMin: 100, speedMax: 200, sizeMin: 3, sizeMax: 8,
                    lifeMin: 0.3, lifeMax: 0.7, gravity: 200
                });
                // Damage in area
                if (Math.abs(player.x - boss.x) < 150 && player.y + player.h > boss.y + boss.h - 30) {
                    Combat.damagePlayer(player, boss.damage, boss.facing);
                }
            } else if (pattern === 1) {
                // Vine projectiles
                for (let i = -1; i <= 1; i++) {
                    Combat.spawnProjectile({
                        x: boss.x + boss.w / 2,
                        y: boss.y + boss.h / 2,
                        vx: boss.facing * 180 + i * 50,
                        vy: -100 + i * 40,
                        w: 10, h: 10,
                        damage: boss.damage * 0.7,
                        owner: 'enemy', life: 2,
                        color: { r: 80, g: 200, b: 50 },
                        gravity: 100,
                    });
                }
            } else {
                // Charge
                boss.vx = boss.facing * 300;
                Camera.shake(5, 0.2);
            }
        }

        // Slowly approach player
        const dist = Math.abs(player.x - boss.x);
        if (dist > 120) {
            boss.vx += boss.facing * boss.speed * dt * 5;
        }
    },

    _cosmicGuardianAI(dt, boss, player) {
        const attackInterval = boss.phase === 0 ? 2 : 1.5;
        // Float
        boss.vy = Math.sin(Sprites.time * 2) * 30 - 300 * dt;

        if (boss.attackTimer >= attackInterval) {
            boss.attackTimer = 0;
            const pattern = boss.attackPattern % 4;
            boss.attackPattern++;

            if (pattern === 0 || pattern === 2) {
                // Energy beam burst
                const count = boss.phase === 0 ? 4 : 6;
                for (let i = 0; i < count; i++) {
                    const angle = (i / count) * Math.PI * 2 + Sprites.time;
                    Combat.spawnProjectile({
                        x: boss.x + boss.w / 2,
                        y: boss.y + boss.h / 2,
                        vx: Math.cos(angle) * 150,
                        vy: Math.sin(angle) * 150,
                        w: 8, h: 8,
                        damage: boss.damage * 0.6,
                        owner: 'enemy', life: 3,
                        color: { r: 100, g: 150, b: 255 },
                    });
                }
                Camera.shake(5, 0.15);
            } else if (pattern === 1) {
                // Gravity pull
                const pullDir = player.x < boss.x ? -1 : 1;
                player.vx += pullDir * -200;
                Camera.shake(6, 0.2);
                Particles.burst(boss.x + boss.w / 2, boss.y + boss.h / 2, 20, {
                    color: { r: 100, g: 100, b: 255 }, speedMin: 50, speedMax: 150,
                    sizeMin: 2, sizeMax: 5, lifeMin: 0.3, lifeMax: 0.8, glow: true
                });
            } else {
                // Homing orb
                Combat.spawnProjectile({
                    x: boss.x + boss.w / 2,
                    y: boss.y + boss.h / 2,
                    vx: boss.facing * 80,
                    vy: 0,
                    w: 12, h: 12,
                    damage: boss.damage * 0.8,
                    owner: 'enemy', life: 4,
                    color: { r: 150, g: 80, b: 255 },
                    homing: true, target: player,
                });
            }
        }

        // Drift toward player
        boss.vx += (player.x - boss.x) * 0.3 * dt;
    },

    _infernoLordAI(dt, boss, player) {
        const attackInterval = boss.phase === 0 ? 2.2 : 1.5;

        if (boss.attackTimer >= attackInterval) {
            boss.attackTimer = 0;
            const pattern = boss.attackPattern % 4;
            boss.attackPattern++;

            if (pattern === 0) {
                // Flame wave
                for (let i = 0; i < 5; i++) {
                    setTimeout(() => {
                        Combat.spawnProjectile({
                            x: boss.x + boss.w / 2,
                            y: boss.y + boss.h - 10,
                            vx: boss.facing * (150 + i * 30),
                            vy: -30,
                            w: 12, h: 12,
                            damage: boss.damage * 0.5,
                            owner: 'enemy', life: 2,
                            color: { r: 255, g: 100 + i * 20, b: 0 },
                            gravity: 100,
                        });
                    }, i * 100);
                }
                Camera.shake(8, 0.3);
            } else if (pattern === 1) {
                // Lava eruption
                for (let i = 0; i < 3; i++) {
                    Combat.spawnProjectile({
                        x: boss.x + boss.w / 2 + Utils.rand(-40, 40),
                        y: boss.y + boss.h,
                        vx: Utils.rand(-80, 80),
                        vy: -300 - i * 50,
                        w: 10, h: 10,
                        damage: boss.damage * 0.6,
                        owner: 'enemy', life: 2.5,
                        color: { r: 255, g: 160, b: 0 },
                        gravity: 300,
                    });
                }
                Camera.shake(10, 0.3);
            } else if (pattern === 2) {
                // Charge
                boss.vx = boss.facing * 400;
                boss.vy = -150;
                Camera.shake(6, 0.2);
            } else {
                // Ground slam
                boss.vy = 500;
                Camera.shake(12, 0.4);
                setTimeout(() => {
                    Particles.burst(boss.x + boss.w / 2, boss.y + boss.h, 20, {
                        color: { r: 255, g: 100, b: 0 }, angle: -Math.PI / 2, spread: 1,
                        speedMin: 80, speedMax: 200, sizeMin: 3, sizeMax: 8,
                        lifeMin: 0.3, lifeMax: 0.6, gravity: 300
                    });
                    if (Math.abs(player.x - boss.x) < 180 && player.grounded) {
                        Combat.damagePlayer(player, boss.damage * 1.2, boss.facing);
                    }
                }, 300);
            }
        }

        // Approach player
        const dist = Math.abs(player.x - boss.x);
        if (dist > 100) {
            boss.vx += boss.facing * boss.speed * dt * 4;
        }
    },

    _arcaneSovereignAI(dt, boss, player) {
        const intervals = [2.5, 2, 1.5];
        const attackInterval = intervals[boss.phase] || 2;

        if (boss.attackTimer >= attackInterval) {
            boss.attackTimer = 0;
            const pattern = boss.attackPattern % 5;
            boss.attackPattern++;

            // Phase 0: Basic magic
            if (pattern === 0 || pattern === 3) {
                // Magic missiles
                const count = 3 + boss.phase * 2;
                for (let i = 0; i < count; i++) {
                    const angle = Utils.angle(boss.x + boss.w / 2, boss.y + boss.h / 2,
                        player.x + player.w / 2, player.y + player.h / 2);
                    const spread = (i - (count - 1) / 2) * 0.15;
                    Combat.spawnProjectile({
                        x: boss.x + boss.w / 2,
                        y: boss.y + boss.h / 2,
                        vx: Math.cos(angle + spread) * 200,
                        vy: Math.sin(angle + spread) * 200,
                        w: 10, h: 10,
                        damage: boss.damage * 0.5,
                        owner: 'enemy', life: 3,
                        color: { r: 180, g: 80, b: 255 },
                    });
                }
                Camera.shake(5, 0.15);
            }

            // Phase 1+: Summons
            if (boss.phase >= 1 && pattern === 1) {
                // Summon minions
                const summonTypes = ['magic_sprite', 'shadow_mage'];
                const sType = Utils.randFrom(summonTypes);
                EnemySystem.spawn(sType,
                    boss.x + Utils.rand(-100, 100),
                    boss.y - 50,
                    3
                );
                Particles.burst(boss.x + boss.w / 2, boss.y, 15, {
                    color: { r: 200, g: 100, b: 255 }, speedMin: 50, speedMax: 150,
                    sizeMin: 3, sizeMax: 6, lifeMin: 0.3, lifeMax: 0.8, glow: true
                });
                Camera.shake(4, 0.15);
            }

            // Phase 2: Environment manipulation
            if (boss.phase >= 2 && (pattern === 2 || pattern === 4)) {
                // Spell circles (rapid fire)
                for (let i = 0; i < 8; i++) {
                    const angle = i * Math.PI / 4 + Sprites.time;
                    Combat.spawnProjectile({
                        x: boss.x + boss.w / 2 + Math.cos(angle) * 60,
                        y: boss.y + boss.h / 2 + Math.sin(angle) * 60,
                        vx: Math.cos(angle) * 120,
                        vy: Math.sin(angle) * 120,
                        w: 8, h: 8,
                        damage: boss.damage * 0.4,
                        owner: 'enemy', life: 3,
                        color: { r: 255, g: 100, b: 255 },
                    });
                }
                Camera.shake(10, 0.3);
                Camera.flash('rgba(150,50,255,0.2)', 0.3);
            }

            if (pattern === 2 && boss.phase < 2) {
                // Energy beam
                Combat.spawnProjectile({
                    x: boss.x + boss.w / 2,
                    y: boss.y + boss.h / 2,
                    vx: boss.facing * 300,
                    vy: 0,
                    w: 20, h: 8,
                    damage: boss.damage * 0.8,
                    owner: 'enemy', life: 2,
                    color: { r: 200, g: 100, b: 255 },
                    piercing: true,
                });
                Camera.shake(7, 0.2);
            }
        }

        // Movement
        const dist = Math.abs(player.x - boss.x);
        if (dist > 150) {
            boss.vx += boss.facing * boss.speed * dt * 3;
        } else if (dist < 80) {
            boss.vx -= boss.facing * boss.speed * dt * 2;
        }

        // Phase 2: slight levitation
        if (boss.phase >= 2) {
            boss.vy -= 200 * dt;
        }
    },

    draw(ctx) {
        if (!this.boss || !this.active) return;
        const boss = this.boss;

        // Entrance effect
        if (boss.entranceTimer > 0) {
            ctx.save();
            ctx.globalAlpha = 1 - boss.entranceTimer / 2;
            Sprites.drawBoss(ctx, boss);
            ctx.restore();
            return;
        }

        if (this.defeated) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - boss.stateTimer);
            Sprites.drawBoss(ctx, boss);
            ctx.restore();
            return;
        }

        Sprites.drawBoss(ctx, boss);
    },

    drawHealthBar(ctx, canvasW, canvasH) {
        if (!this.boss || !this.active || this.defeated) return;
        const boss = this.boss;
        if (boss.entranceTimer > 0) return;

        const barW = 320;
        const barH = 14;
        const barX = (canvasW - barW) / 2;
        const barY = canvasH - 75;

        // Background
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        Utils.drawRoundRect(ctx, barX - 5, barY - 20, barW + 10, barH + 30, 6);
        ctx.fill();

        // Boss name
        ctx.font = 'bold 13px Outfit';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffcc44';
        ctx.fillText(boss.name.toUpperCase(), canvasW / 2, barY - 5);

        // Bar border
        ctx.fillStyle = '#333';
        Utils.drawRoundRect(ctx, barX - 1, barY, barW + 2, barH + 2, 4);
        ctx.fill();

        // Bar fill
        const hpPercent = boss.hp / boss.maxHp;
        const barFillW = barW * hpPercent;
        const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
        barGrad.addColorStop(0, '#ff3333');
        barGrad.addColorStop(0.5, '#ff6633');
        barGrad.addColorStop(1, '#ff3333');
        ctx.fillStyle = barGrad;
        Utils.drawRoundRect(ctx, barX, barY + 1, barFillW, barH, 3);
        ctx.fill();

        // Phase indicators
        if (boss.type === 'arcane_sovereign') {
            for (let i = 1; i <= 2; i++) {
                const px = barX + barW * (i === 1 ? 0.6 : 0.3);
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(px, barY);
                ctx.lineTo(px, barY + barH);
                ctx.stroke();
            }
        }
    }
};
