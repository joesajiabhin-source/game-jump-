// ============================================================
// REALM WALKER — Enemy System
// ============================================================

const EnemySystem = {
    enemies: [],

    clear() { this.enemies = []; },

    spawn(type, x, y, worldIndex) {
        const templates = this.getTemplate(type, worldIndex);
        const enemy = {
            x, y,
            w: templates.w || 28,
            h: templates.h || 28,
            vx: 0, vy: 0,
            hp: templates.hp || 30,
            maxHp: templates.hp || 30,
            damage: templates.damage || 10,
            xpValue: templates.xpValue || 15,
            type: type,
            facing: -1,
            state: 'idle',
            stateTimer: 0,
            hurtTimer: 0,
            grounded: false,
            patrolDir: 1,
            patrolDist: 0,
            patrolMax: templates.patrolMax || 120,
            aggroRange: templates.aggroRange || 200,
            attackRange: templates.attackRange || 50,
            attackCooldown: 0,
            attackRate: templates.attackRate || 1.5,
            speed: templates.speed || 60,
            gravity: templates.gravity ?? 900,
            flying: templates.flying || false,
            hitColor: templates.hitColor || { r: 255, g: 200, b: 50 },
            deathColor: templates.deathColor || { r: 200, g: 50, b: 50 },
            isBoss: false,
            spawnX: x,
            spawnY: y,
            behavior: templates.behavior || 'patrol',
            shootTimer: 0,
            shootRate: templates.shootRate || 2,
            projectileColor: templates.projectileColor || { r: 255, g: 100, b: 100 },
        };
        this.enemies.push(enemy);
        return enemy;
    },

    getTemplate(type, worldIndex) {
        const templates = {
            // Earth
            slime: { w: 28, h: 24, hp: 25, damage: 8, speed: 40, xpValue: 10, patrolMax: 80, hitColor: { r: 100, g: 220, b: 100 }, deathColor: { r: 80, g: 180, b: 80 } },
            moss_creature: { w: 30, h: 36, hp: 40, damage: 12, speed: 35, xpValue: 18, patrolMax: 100, hitColor: { r: 100, g: 180, b: 60 }, deathColor: { r: 60, g: 140, b: 40 } },
            vine_monster: { w: 32, h: 32, hp: 35, damage: 15, speed: 25, xpValue: 20, aggroRange: 250, behavior: 'ranged', shootRate: 2.5, attackRange: 200, projectileColor: { r: 80, g: 200, b: 50 }, hitColor: { r: 80, g: 200, b: 50 } },
            stone_beast: { w: 36, h: 34, hp: 60, damage: 18, speed: 70, xpValue: 30, patrolMax: 150, behavior: 'charge', hitColor: { r: 150, g: 150, b: 170 }, deathColor: { r: 120, g: 120, b: 140 } },
            // Galaxy
            cosmic_slime: { w: 28, h: 24, hp: 35, damage: 12, speed: 45, xpValue: 15, flying: true, gravity: 0, patrolMax: 100, hitColor: { r: 100, g: 150, b: 255 }, deathColor: { r: 80, g: 120, b: 220 } },
            void_orb: { w: 28, h: 28, hp: 30, damage: 15, speed: 50, xpValue: 20, flying: true, gravity: 0, behavior: 'teleport', hitColor: { r: 170, g: 70, b: 255 }, deathColor: { r: 130, g: 50, b: 200 } },
            alien_drone: { w: 28, h: 28, hp: 40, damage: 14, speed: 55, xpValue: 22, flying: true, gravity: 0, behavior: 'ranged', shootRate: 1.8, attackRange: 250, projectileColor: { r: 50, g: 255, b: 180 }, hitColor: { r: 50, g: 255, b: 180 } },
            nebula_beast: { w: 40, h: 40, hp: 65, damage: 20, speed: 30, xpValue: 35, flying: true, gravity: 0, aggroRange: 300, hitColor: { r: 255, g: 80, b: 180 }, deathColor: { r: 180, g: 50, b: 130 } },
            // Fire
            fire_imp: { w: 24, h: 28, hp: 35, damage: 14, speed: 65, xpValue: 18, behavior: 'ranged', shootRate: 2, attackRange: 180, projectileColor: { r: 255, g: 120, b: 30 }, hitColor: { r: 255, g: 120, b: 30 }, deathColor: { r: 200, g: 60, b: 10 } },
            lava_slime: { w: 28, h: 24, hp: 40, damage: 16, speed: 35, xpValue: 16, hitColor: { r: 255, g: 160, b: 30 }, deathColor: { r: 220, g: 80, b: 0 } },
            flame_skull: { w: 26, h: 26, hp: 30, damage: 18, speed: 70, xpValue: 22, flying: true, gravity: 0, behavior: 'chase', hitColor: { r: 255, g: 200, b: 100 }, deathColor: { r: 220, g: 160, b: 50 } },
            magma_beast: { w: 40, h: 38, hp: 75, damage: 22, speed: 50, xpValue: 40, behavior: 'charge', hitColor: { r: 255, g: 100, b: 0 }, deathColor: { r: 180, g: 60, b: 0 } },
            // Arcane
            magic_sprite: { w: 22, h: 22, hp: 30, damage: 14, speed: 55, xpValue: 20, flying: true, gravity: 0, behavior: 'ranged', shootRate: 1.5, attackRange: 220, projectileColor: { r: 200, g: 100, b: 255 }, hitColor: { r: 200, g: 100, b: 255 } },
            shadow_mage: { w: 30, h: 38, hp: 50, damage: 20, speed: 40, xpValue: 30, behavior: 'teleport', hitColor: { r: 180, g: 80, b: 255 }, deathColor: { r: 120, g: 40, b: 180 } },
            arcane_golem: { w: 40, h: 44, hp: 90, damage: 25, speed: 35, xpValue: 45, hitColor: { r: 150, g: 120, b: 200 }, deathColor: { r: 100, g: 80, b: 160 } },
            crystal_beast: { w: 32, h: 36, hp: 60, damage: 18, speed: 45, xpValue: 35, behavior: 'ranged', shootRate: 2, attackRange: 200, projectileColor: { r: 180, g: 120, b: 255 }, hitColor: { r: 180, g: 120, b: 255 } },
        };
        return templates[type] || templates.slime;
    },

    update(dt, player, platforms) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];

            if (e.hp <= 0) {
                e.stateTimer += dt;
                if (e.stateTimer > 0.5) {
                    this.enemies.splice(i, 1);
                }
                continue;
            }

            e.stateTimer += dt;
            if (e.hurtTimer > 0) e.hurtTimer -= dt;
            if (e.attackCooldown > 0) e.attackCooldown -= dt;
            if (e.shootTimer > 0) e.shootTimer -= dt;

            const distToPlayer = Utils.dist(
                e.x + e.w / 2, e.y + e.h / 2,
                player.x + player.w / 2, player.y + player.h / 2
            );
            const dirToPlayer = player.x + player.w / 2 > e.x + e.w / 2 ? 1 : -1;

            // Behavior
            if (e.hurtTimer > 0) {
                // Knockback recovery
            } else if (distToPlayer < e.aggroRange && player.hp > 0) {
                e.facing = dirToPlayer;

                switch (e.behavior) {
                    case 'patrol':
                    case 'chase':
                        if (distToPlayer > e.attackRange) {
                            e.vx = dirToPlayer * e.speed;
                        } else {
                            e.vx = 0;
                            if (e.attackCooldown <= 0) {
                                this._meleeAttack(e, player);
                            }
                        }
                        break;

                    case 'charge':
                        if (distToPlayer < e.aggroRange && distToPlayer > e.attackRange) {
                            e.vx = dirToPlayer * e.speed * 1.5;
                            if (distToPlayer < e.attackRange + 20 && e.attackCooldown <= 0) {
                                this._meleeAttack(e, player);
                            }
                        } else if (distToPlayer <= e.attackRange) {
                            if (e.attackCooldown <= 0) this._meleeAttack(e, player);
                            e.vx = 0;
                        }
                        break;

                    case 'ranged':
                        if (distToPlayer <= e.attackRange && e.shootTimer <= 0) {
                            this._rangedAttack(e, player);
                        }
                        // Keep distance
                        if (distToPlayer < 80) {
                            e.vx = -dirToPlayer * e.speed;
                        } else if (distToPlayer > e.attackRange * 0.8) {
                            e.vx = dirToPlayer * e.speed * 0.5;
                        } else {
                            e.vx = 0;
                        }
                        break;

                    case 'teleport':
                        if (e.stateTimer > 3 && distToPlayer < e.aggroRange) {
                            // Teleport near player
                            const teleX = player.x + Utils.randSign() * Utils.rand(60, 120);
                            e.x = teleX;
                            e.stateTimer = 0;
                            Particles.burst(e.x + e.w / 2, e.y + e.h / 2, 10, {
                                color: e.hitColor, speedMin: 30, speedMax: 80,
                                sizeMin: 2, sizeMax: 4, lifeMin: 0.2, lifeMax: 0.5,
                                glow: true
                            });
                        }
                        if (distToPlayer < e.attackRange && e.attackCooldown <= 0) {
                            this._meleeAttack(e, player);
                        }
                        e.vx = dirToPlayer * e.speed * 0.3;
                        break;
                }
            } else {
                // Patrol
                e.patrolDist += Math.abs(e.vx * dt);
                if (e.patrolDist > e.patrolMax) {
                    e.patrolDir *= -1;
                    e.patrolDist = 0;
                }
                e.vx = e.patrolDir * e.speed * 0.5;
                e.facing = e.patrolDir;
            }

            // Physics
            if (!e.flying) {
                e.vy += e.gravity * dt;
                e.vy = Math.min(e.vy, 600);
            } else {
                // Float vertically toward spawn y
                const targetY = e.spawnY + Math.sin(Sprites.time * 2 + i) * 20;
                e.vy = (targetY - e.y) * 2;
            }

            e.x += e.vx * dt;
            e.y += e.vy * dt;

            // Platform collision for ground enemies
            if (!e.flying) {
                e.grounded = false;
                for (const plat of platforms) {
                    if (Utils.aabb(e, plat)) {
                        if (e.vy > 0 && e.y + e.h - e.vy * dt <= plat.y + 5) {
                            e.y = plat.y - e.h;
                            e.vy = 0;
                            e.grounded = true;
                        }
                    }
                }
            }

            // Contact damage to player
            if (player.hp > 0 && !player.invincible && Utils.aabb(e, player)) {
                Combat.damagePlayer(player, e.damage * 0.5, e.facing);
            }

            // Friction
            if (e.hurtTimer <= 0) {
                e.vx *= 0.9;
            } else {
                e.vx *= 0.95;
            }
        }
    },

    _meleeAttack(enemy, player) {
        enemy.attackCooldown = enemy.attackRate;
        if (Utils.dist(enemy.x + enemy.w / 2, enemy.y, player.x + player.w / 2, player.y) < enemy.attackRange + 20) {
            Combat.damagePlayer(player, enemy.damage, enemy.facing);
        }
    },

    _rangedAttack(enemy, player) {
        enemy.shootTimer = enemy.shootRate;
        const angle = Utils.angle(
            enemy.x + enemy.w / 2, enemy.y + enemy.h / 2,
            player.x + player.w / 2, player.y + player.h / 2
        );
        const speed = 200;
        Combat.spawnProjectile({
            x: enemy.x + enemy.w / 2,
            y: enemy.y + enemy.h / 2,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            w: 8, h: 8,
            damage: enemy.damage,
            owner: 'enemy',
            life: 3,
            color: enemy.projectileColor,
        });
    },

    draw(ctx) {
        for (const e of this.enemies) {
            if (e.hp <= 0) {
                // Death fade
                ctx.globalAlpha = 1 - e.stateTimer / 0.5;
                Sprites.drawEnemy(ctx, e);
                ctx.globalAlpha = 1;
            } else {
                Sprites.drawEnemy(ctx, e);
            }
        }
    },

    getAliveCount() {
        return this.enemies.filter(e => e.hp > 0).length;
    }
};
