// ============================================================
// REALM WALKER — Main Game Loop
// ============================================================

const Game = {
    canvas: null,
    ctx: null,
    width: 1280,
    height: 720,
    state: 'menu', // menu, playing, cinematic, world_map, game_over
    player: Player,
    lastTime: 0,
    gameTime: 0,
    deathTimer: 0,

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        // Disable image smoothing for crisp pixels where needed
        this.ctx.imageSmoothingEnabled = true;

        Input.init(this.canvas);
        Camera.init(this.width, this.height);
        Progression.init();
        Menu.init();

        this.state = 'menu';
        this.lastTime = performance.now();

        // Start game loop
        requestAnimationFrame(this._loop.bind(this));
    },

    _loop(timestamp) {
        const rawDt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
        this.lastTime = timestamp;

        // Apply time effects
        Effects.update(rawDt);
        const dt = rawDt * Effects.timeScale;

        this.gameTime += dt;
        Sprites.update(dt);
        Backgrounds.update(dt);

        // Update input (always)
        const prevKeys = { ...Input.keys };
        Input.update();

        // State machine
        switch (this.state) {
            case 'menu':
                this._updateMenu(dt);
                this._drawMenu();
                break;
            case 'playing':
                this._updatePlaying(dt);
                this._drawPlaying();
                break;
            case 'cinematic':
                this._updateCinematic(dt);
                this._drawCinematic();
                break;
            case 'world_map':
                this._updateWorldMap(dt);
                this._drawWorldMap();
                break;
            case 'game_over':
                this._updateGameOver(dt);
                this._drawGameOver();
                break;
        }

        requestAnimationFrame(this._loop.bind(this));
    },

    // ===== MENU STATE =====
    _updateMenu(dt) {
        const action = Menu.update(dt);
        if (action === 'start_game') {
            this._startGame();
        } else if (action === 'resume') {
            this.state = 'playing';
        } else if (action === 'world_map') {
            this.state = 'world_map';
            WorldMap.show();
        } else if (action === 'title') {
            Menu.init();
        } else if (action === 'retry') {
            this._loadWorld(Progression.currentWorld);
            this.state = 'playing';
            Menu.state = 'none';
            Camera.fadeIn(0.5);
        }
    },

    _drawMenu() {
        const ctx = this.ctx;
        // If paused, draw frozen game world behind
        if (Menu.state === 'pause') {
            ctx.clearRect(0, 0, this.width, this.height);
            Backgrounds.draw(ctx, WorldSystem.worldIndex, Camera.x, Camera.y, this.width, this.height);
            Camera.applyTransform(ctx);
            WorldSystem.drawPlatforms(ctx);
            WorldSystem.drawHazards(ctx);
            WorldSystem.drawCollectibles(ctx);
            WorldSystem.drawPortals(ctx);
            EnemySystem.draw(ctx);
            BossSystem.draw(ctx);
            Player.draw(ctx);
            Particles.draw(ctx);
            Camera.restoreTransform(ctx);
        }
        Menu.draw(ctx, this.width, this.height);
    },

    // ===== PLAYING STATE =====
    _startGame() {
        Progression.init();
        this._loadWorld(0);
        this.state = 'playing';
        Menu.state = 'none';
        Camera.fadeIn(1);
    },

    _loadWorld(worldIndex) {
        Progression.currentWorld = worldIndex;
        WorldSystem.loadWorld(worldIndex);
        Player.spawn(200, 400);
        Player.hp = Progression.maxHp;
        Player.mana = Progression.maxMana;
        Camera.follow(Player, true);
        this.deathTimer = 0;
    },

    _updatePlaying(dt) {
        // Pause
        if (Input.pause) {
            Menu.showPause();
            this.state = 'menu';
            return;
        }

        // Update player
        Player.update(dt, WorldSystem.platforms);

        // Player death check
        if (Player.state === 'death') {
            this.deathTimer += dt;
            if (this.deathTimer > 2) {
                Menu.showGameOver();
                this.state = 'game_over';
            }
            // Still update camera and particles
            Camera.update(dt, Player);
            Particles.update(dt);
            Effects.updateDamageNumbers(dt);
            Utils.updateTweens(dt);
            return;
        }

        // Attack hit detection
        if (Player.state === 'attack' && Player.stateTimer < 0.1) {
            const damage = Player.getAttackDamage();
            // Hit regular enemies
            Combat.meleeHit(Player, EnemySystem.enemies, damage);
            // Hit boss
            if (BossSystem.boss && BossSystem.active && !BossSystem.defeated && BossSystem.boss.hp > 0) {
                Combat.meleeHit(Player, [BossSystem.boss], damage);
            }
        }

        // Update enemies
        EnemySystem.update(dt, Player, WorldSystem.platforms);

        // Update boss
        BossSystem.update(dt, Player, WorldSystem.platforms);

        // Update combat projectiles
        const allEnemies = [...EnemySystem.enemies];
        if (BossSystem.boss && BossSystem.active && !BossSystem.defeated) {
            allEnemies.push(BossSystem.boss);
        }
        Combat.update(dt, Player, allEnemies);

        // Update world (hazards, collectibles, portals)
        const worldAction = WorldSystem.update(dt, Player);
        if (worldAction === 'portal_enter') {
            this._onPortalEnter();
        }

        // Update camera
        Camera.update(dt, Player);

        // Update particles
        Particles.update(dt);

        // Update effects
        Effects.updateDamageNumbers(dt);
        Utils.updateTweens(dt);
    },

    _onPortalEnter() {
        const currentWorld = Progression.currentWorld;
        Progression.completeWorld(currentWorld);

        if (currentWorld < 3) {
            // World completion cinematic
            Cinematics.start('world_complete', currentWorld, () => {
                this._loadWorld(currentWorld + 1);
                this.state = 'playing';
                Camera.fadeIn(1);
            });
            this.state = 'cinematic';
        } else {
            // Final cinematic
            Cinematics.start('final', currentWorld, () => {
                // After final cinematic, show play again option
                this.state = 'menu';
                Menu.init();
            });
            this.state = 'cinematic';
        }
    },

    _drawPlaying() {
        const ctx = this.ctx;

        // Clear
        ctx.clearRect(0, 0, this.width, this.height);

        // Background (no camera transform - it handles its own parallax)
        Backgrounds.draw(ctx, WorldSystem.worldIndex, Camera.x, Camera.y, this.width, this.height);

        // Camera transform for world elements
        Camera.applyTransform(ctx);

        // World decorations
        switch (WorldSystem.worldIndex) {
            case 0: WorldEarth.drawDecorations(ctx, Camera.x); break;
            case 1: WorldGalaxy.drawDecorations(ctx, Camera.x); break;
            case 2: WorldInferno.drawDecorations(ctx, Camera.x); break;
            case 3: WorldArcane.drawDecorations(ctx, Camera.x); break;
        }

        // Platforms
        WorldSystem.drawPlatforms(ctx);

        // Hazards
        WorldSystem.drawHazards(ctx);

        // Collectibles
        WorldSystem.drawCollectibles(ctx);

        // Portals
        WorldSystem.drawPortals(ctx);

        // Enemies
        EnemySystem.draw(ctx);

        // Boss
        BossSystem.draw(ctx);

        // Projectiles
        Combat.drawProjectiles(ctx);

        // Player
        Player.draw(ctx);

        // Particles
        Particles.draw(ctx);

        // Damage numbers (world space)
        Effects.drawDamageNumbers(ctx);

        Camera.restoreTransform(ctx);

        // ===== SCREEN SPACE =====
        // Camera effects (flash, fade, vignette)
        Camera.drawEffects(ctx);

        // Boss health bar (screen space)
        BossSystem.drawHealthBar(ctx, this.width, this.height);

        // HUD
        HUD.draw(ctx, this.width, this.height, Player);
    },

    // ===== CINEMATIC STATE =====
    _updateCinematic(dt) {
        Cinematics.update(dt);
        Particles.update(dt);
        Utils.updateTweens(dt);
    },

    _drawCinematic() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Draw the game world behind (frozen)
        Backgrounds.draw(ctx, WorldSystem.worldIndex, Camera.x, Camera.y, this.width, this.height);
        Camera.applyTransform(ctx);
        WorldSystem.drawPlatforms(ctx);
        WorldSystem.drawPortals(ctx);
        Player.draw(ctx);
        Camera.restoreTransform(ctx);

        // Cinematic overlay
        Cinematics.draw(ctx, this.width, this.height);
    },

    // ===== WORLD MAP STATE =====
    _updateWorldMap(dt) {
        const action = WorldMap.update(dt);
        if (action === 'close') {
            this.state = 'playing';
            Menu.state = 'none';
        }
    },

    _drawWorldMap() {
        WorldMap.draw(this.ctx, this.width, this.height);
    },

    // ===== GAME OVER STATE =====
    _updateGameOver(dt) {
        const action = Menu.update(dt);
        if (action === 'retry') {
            // Retry current world
            this._loadWorld(Progression.currentWorld);
            this.state = 'playing';
            Menu.state = 'none';
            Camera.fadeIn(0.5);
        } else if (action === 'title') {
            this.state = 'menu';
            Menu.init();
        }
    },

    _drawGameOver() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);
        // Draw frozen game behind
        Backgrounds.draw(ctx, WorldSystem.worldIndex, Camera.x, Camera.y, this.width, this.height);
        // Game over overlay
        Menu.draw(ctx, this.width, this.height);
    },
};

// ===== START =====
window.addEventListener('load', () => {
    Game.init();
});
