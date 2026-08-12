// ============================================================
// REALM WALKER — Combat System
// ============================================================

const Combat = {
    projectiles: [],
    weaponTrails: [],

    clear() {
        this.projectiles = [];
        this.weaponTrails = [];
    },

    // Spawn a projectile
    spawnProjectile(config) {
        const p = {
            x: config.x,
            y: config.y,
            vx: config.vx || 0,
            vy: config.vy || 0,
            w: config.w || 10,
            h: config.h || 10,
            damage: config.damage || 10,
            owner: config.owner || 'player', // 'player' or 'enemy'
            life: config.life || 2,
            color: config.color || { r: 255, g: 200, b: 50 },
            shape: config.shape || 'circle',
            piercing: config.piercing || false,
            homing: config.homing || false,
            target: config.target || null,
            trail: config.trail !== false,
            gravity: config.gravity || 0,
        };
        this.projectiles.push(p);
        return p;
    },

    // Player fires special attack
    playerSpecial(player) {
        if (player.mana < 15) return false;
        player.mana -= 15;

        const worldColors = [
            { r: 100, g: 255, b: 100 },  // Earth - green
            { r: 100, g: 150, b: 255 },  // Galaxy - blue
            { r: 255, g: 100, b: 50 },   // Fire - orange
            { r: 200, g: 100, b: 255 },  // Arcane - purple
        ];

        this.spawnProjectile({
            x: player.x + (player.facing === 1 ? player.w : -10),
            y: player.y + player.h / 2 - 5,
            vx: player.facing * 400,
            vy: 0,
            w: 16,
            h: 12,
            damage: Progression.getDamage(25),
            owner: 'player',
            life: 1.5,
            color: worldColors[Progression.currentWorld] || worldColors[0],
        });

        Camera.shake(3, 0.1);
        return true;
    },

    // Check melee attack hit
    meleeHit(attacker, targets, damage, knockbackForce = 200) {
        const hitbox = {
            x: attacker.facing === 1 ? attacker.x + attacker.w : attacker.x - 35,
            y: attacker.y - 5,
            w: 40,
            h: attacker.h + 10,
        };

        let hitAny = false;
        for (const target of targets) {
            if (target.hp <= 0 || target.invincible) continue;
            if (Utils.aabb(hitbox, target)) {
                const finalDamage = target.isBoss
                    ? damage
                    : Progression.getDamage(damage);
                this.applyDamage(target, finalDamage, attacker.facing, knockbackForce);
                hitAny = true;
            }
        }

        if (hitAny) {
            Effects.triggerHitStop(0.04);
            Camera.shake(4, 0.1);
        }

        return hitAny;
    },

    // Apply damage to a target
    applyDamage(target, damage, direction, knockback = 200) {
        target.hp -= damage;
        target.hurtTimer = 0.3;
        target.vx = direction * knockback;
        target.vy = -100;

        // Particles
        Particles.hitEffect(
            target.x + target.w / 2,
            target.y + target.h / 2,
            target.hitColor || { r: 255, g: 200, b: 50 }
        );

        // Damage number
        Effects.spawnDamageNumber(
            target.x + target.w / 2 + Utils.rand(-10, 10),
            target.y,
            damage,
            target.isBoss ? '#ff8844' : '#ffdd44'
        );

        if (target.hp <= 0) {
            target.hp = 0;
            this.onKill(target);
        }
    },

    // Apply damage to player
    damagePlayer(player, damage, direction = 0) {
        if (player.invincible || player.state === 'death') return;

        const finalDamage = Progression.getDefendedDamage(damage);
        player.hp -= finalDamage;
        player.state = 'hurt';
        player.stateTimer = 0;
        player.invincible = true;
        player.invincibleTimer = 0.8;
        player.vx = direction * 150;
        player.vy = -120;

        Camera.shake(6, 0.15);
        Camera.flash('rgba(255,0,0,0.3)', 0.2);

        Effects.spawnDamageNumber(
            player.x + player.w / 2,
            player.y,
            finalDamage,
            '#ff4444'
        );

        Particles.hitEffect(player.x + player.w / 2, player.y + player.h / 2, { r: 255, g: 80, b: 80 });

        if (player.hp <= 0) {
            player.hp = 0;
            player.state = 'death';
            player.stateTimer = 0;
        }
    },

    onKill(target) {
        Particles.deathEffect(
            target.x + target.w / 2,
            target.y + target.h / 2,
            target.deathColor || { r: 100, g: 200, b: 100 }
        );

        // Drop XP
        const xpAmount = target.xpValue || 15;
        Progression.addXP(xpAmount);
        Progression.totalKills++;

        // Drop coins (30% chance)
        if (Math.random() < 0.3) {
            Progression.addCoins(Utils.randInt(1, 5) * (Progression.currentWorld + 1));
            Particles.coinEffect(target.x + target.w / 2, target.y + target.h / 2);
        }

        // Drop essence (20% chance)
        if (Math.random() < 0.2) {
            Progression.addEssence(1);
        }
    },

    update(dt, player, enemies) {
        // Update projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.life -= dt;
            if (p.life <= 0) { this.projectiles.splice(i, 1); continue; }

            // Homing
            if (p.homing && p.target && p.target.hp > 0) {
                const angle = Utils.angle(p.x, p.y, p.target.x + p.target.w / 2, p.target.y + p.target.h / 2);
                const speed = Math.hypot(p.vx, p.vy);
                p.vx = Utils.lerp(p.vx, Math.cos(angle) * speed, 0.05);
                p.vy = Utils.lerp(p.vy, Math.sin(angle) * speed, 0.05);
            }

            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            // Trail particles
            if (p.trail) {
                Particles.spawn({
                    x: p.x, y: p.y,
                    vx: Utils.rand(-20, 20), vy: Utils.rand(-20, 20),
                    life: 0.2, size: 3, sizeEnd: 0,
                    color: p.color, alpha: 0.6, alphaEnd: 0,
                    glow: true
                });
            }

            // Collision check
            const pRect = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };

            if (p.owner === 'player') {
                // Hit enemies
                for (const enemy of enemies) {
                    if (enemy.hp <= 0) continue;
                    if (Utils.aabb(pRect, enemy)) {
                        this.applyDamage(enemy, p.damage, p.vx > 0 ? 1 : -1, 150);
                        if (!p.piercing) {
                            this.projectiles.splice(i, 1);
                            break;
                        }
                    }
                }
            } else if (p.owner === 'enemy') {
                // Hit player
                if (player && player.hp > 0) {
                    if (Utils.aabb(pRect, player)) {
                        this.damagePlayer(player, p.damage, p.vx > 0 ? 1 : -1);
                        this.projectiles.splice(i, 1);
                    }
                }
            }
        }
    },

    drawProjectiles(ctx) {
        for (const p of this.projectiles) {
            ctx.save();
            ctx.translate(p.x, p.y);

            // Glow
            Utils.drawGlow(ctx, 0, 0, p.w * 2, p.color, 0.5);

            ctx.fillStyle = Utils.rgba(p.color.r, p.color.g, p.color.b, 0.9);
            if (p.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            }

            // Bright core
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.beginPath();
            ctx.arc(0, 0, p.w / 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    }
};
