// ============================================================
// REALM WALKER — Player Character
// ============================================================

const Player = {
    x: 200,
    y: 400,
    w: 24,
    h: 36,
    vx: 0,
    vy: 0,
    facing: 1, // 1 = right, -1 = left
    grounded: false,
    hp: 100,
    mana: 50,
    state: 'idle', // idle, walk, run, jump, fall, attack, special, dash, hurt, death, victory, portal
    stateTimer: 0,
    invincible: false,
    invincibleTimer: 0,
    doubleJumpUsed: false,
    dashCooldown: 0,
    attackCombo: 0,
    comboTimer: 0,
    worldIndex: 0,

    // Physics constants
    GRAVITY: 900,
    MOVE_SPEED: 200,
    RUN_SPEED: 280,
    JUMP_FORCE: -420,
    DASH_SPEED: 500,
    DASH_DURATION: 0.15,
    MAX_FALL: 600,
    FRICTION: 0.85,
    AIR_FRICTION: 0.95,

    init() {
        this.hp = Progression.maxHp;
        this.mana = Progression.maxMana;
        this.state = 'idle';
        this.stateTimer = 0;
        this.vx = 0;
        this.vy = 0;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.grounded = false;
        this.doubleJumpUsed = false;
        this.dashCooldown = 0;
        this.attackCombo = 0;
        this.comboTimer = 0;
    },

    spawn(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.init();
    },

    update(dt, platforms) {
        this.stateTimer += dt;
        this.worldIndex = Progression.currentWorld;

        // Invincibility
        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }

        // Dash cooldown
        if (this.dashCooldown > 0) this.dashCooldown -= dt;

        // Combo timer
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) this.attackCombo = 0;
        }

        // Mana regen
        if (Progression.abilities.manaRegen) {
            this.mana = Math.min(this.mana + 3 * dt, Progression.maxMana);
        }

        // State machine
        if (this.state === 'death') {
            this.vy += this.GRAVITY * dt;
            this.y += this.vy * dt;
            return;
        }

        if (this.state === 'victory' || this.state === 'portal') {
            return;
        }

        if (this.state === 'hurt') {
            if (this.stateTimer > 0.3) {
                this.state = 'idle';
                this.stateTimer = 0;
            }
            // Still apply physics during hurt
            this._applyPhysics(dt, platforms);
            return;
        }

        if (this.state === 'dash') {
            if (this.stateTimer > this.DASH_DURATION) {
                this.state = this.grounded ? 'idle' : 'fall';
                this.stateTimer = 0;
                this.vx *= 0.3;
            } else {
                this.vx = this.facing * this.DASH_SPEED;
                this.vy = 0;
                // Dash particles
                Particles.spawn({
                    x: this.x + this.w / 2 - this.facing * 10,
                    y: this.y + this.h / 2 + Utils.rand(-5, 5),
                    vx: -this.facing * Utils.rand(30, 80),
                    vy: Utils.rand(-20, 20),
                    life: 0.2, size: Utils.rand(3, 6), sizeEnd: 0,
                    color: { r: 200, g: 220, b: 255 }, alpha: 0.5, alphaEnd: 0,
                    glow: true
                });
            }
            this._applyPhysics(dt, platforms);
            return;
        }

        if (this.state === 'attack' || this.state === 'special') {
            const attackDuration = this.state === 'special' ? 0.4 : 0.25;
            if (this.stateTimer > attackDuration) {
                this.state = this.grounded ? 'idle' : 'fall';
                this.stateTimer = 0;
            }
            this._applyPhysics(dt, platforms);
            return;
        }

        // Normal controls
        let moveX = 0;
        if (Input.left) moveX = -1;
        if (Input.right) moveX = 1;

        if (moveX !== 0) {
            this.facing = moveX;
            this.vx = moveX * this.MOVE_SPEED;
            if (this.grounded && this.state !== 'jump') {
                this.state = 'walk';
                this.stateTimer += dt;
            }
        } else if (this.grounded) {
            this.state = 'idle';
        }

        // Jump
        if (Input.jump) {
            if (this.grounded) {
                this.vy = this.JUMP_FORCE;
                this.grounded = false;
                this.state = 'jump';
                this.stateTimer = 0;
                this.doubleJumpUsed = false;
                Particles.burst(this.x + this.w / 2, this.y + this.h, 5, {
                    color: { r: 200, g: 200, b: 200 },
                    speedMin: 30, speedMax: 80,
                    sizeMin: 2, sizeMax: 4,
                    lifeMin: 0.2, lifeMax: 0.4,
                    angle: -Math.PI / 2, spread: 0.5,
                    gravity: 100
                });
            } else if (Progression.abilities.doubleJump && !this.doubleJumpUsed) {
                this.vy = this.JUMP_FORCE * 0.85;
                this.doubleJumpUsed = true;
                Particles.burst(this.x + this.w / 2, this.y + this.h, 8, {
                    color: { r: 150, g: 200, b: 255 },
                    speedMin: 40, speedMax: 100,
                    sizeMin: 2, sizeMax: 5,
                    lifeMin: 0.2, lifeMax: 0.5,
                    glow: true
                });
            }
        }

        // Variable jump height
        if (!Input.jumpHeld && this.vy < 0) {
            this.vy *= 0.9;
        }

        // Attack
        if (Input.attack && (this.grounded || true)) {
            this.state = 'attack';
            this.stateTimer = 0;
            this.attackCombo = (this.attackCombo + 1) % 3;
            this.comboTimer = 0.6;

            // Attack hit check happens in Game.update
        }

        // Special attack
        if (Input.special) {
            if (Combat.playerSpecial(this)) {
                this.state = 'special';
                this.stateTimer = 0;
            }
        }

        // Dash
        if (Input.dash && this.dashCooldown <= 0) {
            this.state = 'dash';
            this.stateTimer = 0;
            this.dashCooldown = 0.8;
            this.invincible = true;
            this.invincibleTimer = this.DASH_DURATION;
        }

        // Apply physics
        this._applyPhysics(dt, platforms);

        // Fall state
        if (!this.grounded && this.state !== 'jump' && this.state !== 'attack' && this.state !== 'special') {
            this.state = this.vy > 0 ? 'fall' : 'jump';
        }
    },

    _applyPhysics(dt, platforms) {
        const gravMod = Progression.currentWorld === 1 ? 0.6 : 1; // Low gravity in galaxy
        this.vy += this.GRAVITY * gravMod * dt;
        this.vy = Math.min(this.vy, this.MAX_FALL);

        // Horizontal friction
        if (this.state !== 'dash') {
            this.vx *= this.grounded ? this.FRICTION : this.AIR_FRICTION;
        }

        // Move X
        this.x += this.vx * dt;

        // Collide X with platforms
        this.grounded = false;
        for (const plat of platforms) {
            if (this._collidesWith(plat)) {
                if (this.vx > 0) this.x = plat.x - this.w;
                else if (this.vx < 0) this.x = plat.x + plat.w;
                this.vx = 0;
            }
        }

        // Move Y
        this.y += this.vy * dt;

        // Collide Y with platforms
        for (const plat of platforms) {
            if (this._collidesWith(plat)) {
                if (this.vy > 0) {
                    // Landing on top
                    if (this.y + this.h - this.vy * dt <= plat.y + 5) {
                        this.y = plat.y - this.h;
                        this.vy = 0;
                        this.grounded = true;
                        this.doubleJumpUsed = false;
                        if (this.state === 'fall' || this.state === 'jump') {
                            this.state = 'idle';
                            this.stateTimer = 0;
                        }
                    }
                } else if (this.vy < 0) {
                    // Hitting ceiling
                    this.y = plat.y + plat.h;
                    this.vy = 0;
                }
            }
        }

        // World bounds
        if (this.y > 800) {
            // Fell off — respawn with damage
            this.y = 100;
            this.vy = 0;
            this.hp -= 20;
            Camera.shake(8, 0.2);
            if (this.hp <= 0) {
                this.hp = 0;
                this.state = 'death';
                this.stateTimer = 0;
            }
        }
    },

    _collidesWith(rect) {
        return Utils.aabb(this, rect);
    },

    draw(ctx) {
        // Invincibility blink
        if (this.invincible && Math.sin(this.invincibleTimer * 30) < 0) return;

        Sprites.drawPlayer(ctx, this);
    },

    getAttackDamage() {
        const baseDmg = [12, 15, 22][this.attackCombo]; // Combo scaling
        return Progression.getDamage(baseDmg);
    },

    heal(amount) {
        this.hp = Math.min(this.hp + amount, Progression.maxHp);
    },

    restoreMana(amount) {
        this.mana = Math.min(this.mana + amount, Progression.maxMana);
    }
};
