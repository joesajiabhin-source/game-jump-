// ============================================================
// REALM WALKER — Procedural Sprite Drawing
// ============================================================

const Sprites = {
    time: 0,

    update(dt) {
        this.time += dt;
    },

    // ===== MAIN CHARACTER =====
    drawPlayer(ctx, player) {
        const { x, y, w, h, facing, state, stateTimer, worldIndex } = player;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        if (facing === -1) ctx.scale(-1, 1);

        const animT = stateTimer;
        const bobY = state === 'idle' ? Math.sin(this.time * 3) * 2 : 0;
        const worldColors = [
            { cape: '#44bb66', glow: '#66ff88' },  // Earth
            { cape: '#4466ff', glow: '#66aaff' },  // Galaxy
            { cape: '#ff4422', glow: '#ff8844' },  // Fire
            { cape: '#9944ff', glow: '#cc66ff' },  // Arcane
        ];
        const wc = worldColors[worldIndex || 0];

        ctx.translate(0, bobY);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(0, h / 2 - 2, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Character glow aura
        const glowPulse = 0.3 + Math.sin(this.time * 4) * 0.1;
        Utils.drawGlow(ctx, 0, 0, 35, this._parseColor(wc.glow), glowPulse);

        // Legs
        let legAngle1 = 0, legAngle2 = 0;
        if (state === 'walk' || state === 'run') {
            const speed = state === 'run' ? 12 : 8;
            legAngle1 = Math.sin(this.time * speed) * 0.4;
            legAngle2 = Math.sin(this.time * speed + Math.PI) * 0.4;
        } else if (state === 'jump' || state === 'fall') {
            legAngle1 = -0.3; legAngle2 = 0.3;
        }

        // Left leg
        ctx.save();
        ctx.translate(-4, 6);
        ctx.rotate(legAngle1);
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(-2, 0, 4, 10);
        ctx.fillStyle = '#555577';
        ctx.fillRect(-2.5, 9, 5, 3);
        ctx.restore();

        // Right leg
        ctx.save();
        ctx.translate(4, 6);
        ctx.rotate(legAngle2);
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(-2, 0, 4, 10);
        ctx.fillStyle = '#555577';
        ctx.fillRect(-2.5, 9, 5, 3);
        ctx.restore();

        // Body
        ctx.fillStyle = '#3a3a4f';
        Utils.drawRoundRect(ctx, -8, -8, 16, 18, 3);
        ctx.fill();

        // Body detail - belt
        ctx.fillStyle = '#665533';
        ctx.fillRect(-8, 4, 16, 3);
        ctx.fillStyle = '#ffcc44';
        ctx.fillRect(-2, 4, 4, 3); // Belt buckle

        // Cape
        ctx.save();
        const capeWave = Math.sin(this.time * 3 + 1) * 0.15;
        ctx.translate(-6, -4);
        ctx.rotate(capeWave + 0.1);
        ctx.fillStyle = wc.cape;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, 18 + Math.sin(this.time * 4) * 2);
        ctx.lineTo(-2, 16);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Head
        ctx.fillStyle = '#e8ddd0';
        ctx.beginPath();
        ctx.arc(0, -14, 10, 0, Math.PI * 2);
        ctx.fill();

        // Hair / helmet
        ctx.fillStyle = '#2a2a3a';
        ctx.beginPath();
        ctx.arc(0, -16, 10, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-10, -18, 20, 4);

        // Eyes
        const blinkPhase = this.time % 4;
        const eyeOpen = blinkPhase > 3.8 ? 0.2 : 1;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, -16, 5, 4 * eyeOpen);
        ctx.fillStyle = '#44eeff';
        ctx.fillRect(4, -16, 3, 3 * eyeOpen);
        // Eye glow
        if (eyeOpen > 0.5) {
            ctx.shadowColor = '#44eeff';
            ctx.shadowBlur = 6;
            ctx.fillRect(4, -16, 3, 3);
            ctx.shadowBlur = 0;
        }

        // Arm + Weapon
        ctx.save();
        let armAngle = 0;
        if (state === 'attack') {
            armAngle = Math.sin(animT * 20) * 1.2 - 0.5;
        } else if (state === 'special') {
            armAngle = -0.8 + Math.sin(animT * 15) * 0.3;
        } else {
            armAngle = Math.sin(this.time * 2) * 0.15;
        }
        ctx.translate(8, -2);
        ctx.rotate(armAngle);

        // Arm
        ctx.fillStyle = '#3a3a4f';
        ctx.fillRect(-2, 0, 4, 10);

        // Sword
        ctx.fillStyle = '#aabbcc';
        ctx.fillRect(-1.5, 8, 3, 18);
        // Sword tip
        ctx.fillStyle = '#ddeeff';
        ctx.beginPath();
        ctx.moveTo(-1.5, 26);
        ctx.lineTo(0, 30);
        ctx.lineTo(1.5, 26);
        ctx.closePath();
        ctx.fill();
        // Guard
        ctx.fillStyle = '#ffcc44';
        ctx.fillRect(-4, 7, 8, 2);
        // Sword glow
        ctx.shadowColor = wc.glow;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = wc.glow;
        ctx.globalAlpha = 0.3 + Math.sin(this.time * 6) * 0.1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.lineTo(0, 30);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        ctx.restore();

        // Hurt flash
        if (state === 'hurt') {
            ctx.globalCompositeOperation = 'source-atop';
            ctx.fillStyle = 'rgba(255,100,100,0.5)';
            ctx.fillRect(-20, -30, 40, 50);
            ctx.globalCompositeOperation = 'source-over';
        }

        // Dash afterimage
        if (state === 'dash') {
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = wc.glow;
            ctx.fillRect(-12, -24, 24, 40);
            ctx.globalAlpha = 1;
        }

        ctx.restore();
    },

    // ===== ENEMIES =====
    drawEnemy(ctx, enemy) {
        const { x, y, w, h, type, hp, maxHp, hurtTimer } = enemy;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        if (enemy.facing === -1) ctx.scale(-1, 1);

        // Hurt flash
        if (hurtTimer > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(hurtTimer * 30) * 0.5;
        }

        switch (type) {
            case 'slime': this._drawSlime(ctx, enemy); break;
            case 'moss_creature': this._drawMossCreature(ctx, enemy); break;
            case 'vine_monster': this._drawVineMonster(ctx, enemy); break;
            case 'stone_beast': this._drawStoneBeast(ctx, enemy); break;
            case 'cosmic_slime': this._drawCosmicSlime(ctx, enemy); break;
            case 'void_orb': this._drawVoidOrb(ctx, enemy); break;
            case 'alien_drone': this._drawAlienDrone(ctx, enemy); break;
            case 'nebula_beast': this._drawNebulaBeast(ctx, enemy); break;
            case 'fire_imp': this._drawFireImp(ctx, enemy); break;
            case 'lava_slime': this._drawLavaSlime(ctx, enemy); break;
            case 'flame_skull': this._drawFlameSkull(ctx, enemy); break;
            case 'magma_beast': this._drawMagmaBeast(ctx, enemy); break;
            case 'magic_sprite': this._drawMagicSprite(ctx, enemy); break;
            case 'shadow_mage': this._drawShadowMage(ctx, enemy); break;
            case 'arcane_golem': this._drawArcaneGolem(ctx, enemy); break;
            case 'crystal_beast': this._drawCrystalBeast(ctx, enemy); break;
            default: this._drawDefaultEnemy(ctx, enemy); break;
        }

        ctx.globalAlpha = 1;
        ctx.restore();

        // Health bar
        if (hp < maxHp) {
            const barW = w * 0.8;
            const barH = 4;
            const barX = x + (w - barW) / 2;
            const barY = y - 10;
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
            ctx.fillStyle = '#ff3333';
            ctx.fillRect(barX, barY, barW * (hp / maxHp), barH);
        }
    },

    _drawSlime(ctx, e) {
        const squish = 1 + Math.sin(this.time * 4) * 0.1;
        ctx.save();
        ctx.scale(squish, 1 / squish);
        // Body
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 5, 18);
        grad.addColorStop(0, '#66dd66');
        grad.addColorStop(1, '#228833');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 4, 14, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-5, -2, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -2, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#222';
        ctx.beginPath(); ctx.arc(-4, -1, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -1, 2, 0, Math.PI * 2); ctx.fill();
        // Shine
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath(); ctx.arc(-6, -6, 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawMossCreature(ctx, e) {
        // Body - mossy humanoid
        ctx.fillStyle = '#3a6633';
        Utils.drawRoundRect(ctx, -12, -10, 24, 28, 5);
        ctx.fill();
        // Moss patches
        ctx.fillStyle = '#5a8844';
        ctx.beginPath(); ctx.arc(-5, -3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, 5, 4, 0, Math.PI * 2); ctx.fill();
        // Eyes
        ctx.fillStyle = '#ffff44';
        ctx.shadowColor = '#ffff44';
        ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(-5, -5, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -5, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Vine arms
        ctx.strokeStyle = '#2a5522';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.quadraticCurveTo(20, 5 + Math.sin(this.time * 3) * 3, 18, 15);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.quadraticCurveTo(-20, 5 + Math.sin(this.time * 3 + 1) * 3, -18, 15);
        ctx.stroke();
    },

    _drawVineMonster(ctx, e) {
        // Tangled vine body
        ctx.strokeStyle = '#336622';
        ctx.lineWidth = 4;
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(
                Math.cos(a) * 15, Math.sin(a) * 15 + Math.sin(this.time * 2 + i) * 3,
                Math.cos(a) * 25 + Math.sin(this.time * 1.5 + i) * 5,
                Math.sin(a) * 25
            );
            ctx.stroke();
        }
        // Core
        ctx.fillStyle = '#883366';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        // Eye
        ctx.fillStyle = '#ff66ff';
        ctx.shadowColor = '#ff66ff'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(0, -2, 4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    },

    _drawStoneBeast(ctx, e) {
        // Large rocky body
        ctx.fillStyle = '#667788';
        ctx.beginPath();
        ctx.moveTo(-16, 15);
        ctx.lineTo(-18, -5);
        ctx.lineTo(-10, -15);
        ctx.lineTo(10, -15);
        ctx.lineTo(18, -5);
        ctx.lineTo(16, 15);
        ctx.closePath();
        ctx.fill();
        // Rock details
        ctx.strokeStyle = '#556677';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-5, -15); ctx.lineTo(-8, 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(7, -10); ctx.lineTo(10, 8); ctx.stroke();
        // Glowing eyes
        ctx.fillStyle = '#ff8800';
        ctx.shadowColor = '#ff8800'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(-6, -6, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -6, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Crystal embedded
        ctx.fillStyle = '#44ddff';
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(-3, -12); ctx.lineTo(3, -12);
        ctx.closePath();
        ctx.fill();
    },

    // Galaxy enemies
    _drawCosmicSlime(ctx, e) {
        const float = Math.sin(this.time * 2) * 5;
        ctx.translate(0, float);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 16);
        grad.addColorStop(0, '#aaccff');
        grad.addColorStop(0.5, '#4466cc');
        grad.addColorStop(1, '#223388');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 3, 14 + Math.sin(this.time * 3) * 2, 12 + Math.cos(this.time * 3) * 2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Stars inside
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 4; i++) {
            const sx = Math.sin(this.time + i * 1.5) * 8;
            const sy = Math.cos(this.time * 0.7 + i * 2) * 6;
            ctx.beginPath(); ctx.arc(sx, sy + 2, 1.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-4, -1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#112266';
        ctx.beginPath(); ctx.arc(-3, 0, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, 0, 1.5, 0, Math.PI * 2); ctx.fill();
    },

    _drawVoidOrb(ctx, e) {
        const pulse = Math.sin(this.time * 5) * 0.15 + 1;
        ctx.save();
        ctx.scale(pulse, pulse);
        // Dark core
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
        grad.addColorStop(0, '#000011');
        grad.addColorStop(0.6, '#220044');
        grad.addColorStop(1, '#6600aa');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        // Energy ring
        ctx.strokeStyle = '#aa44ff';
        ctx.shadowColor = '#aa44ff'; ctx.shadowBlur = 10;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, this.time * 2, this.time * 2 + Math.PI * 1.5);
        ctx.stroke();
        ctx.shadowBlur = 0;
        // Eye
        ctx.fillStyle = '#ff44ff';
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawAlienDrone(ctx, e) {
        // Metallic body
        ctx.fillStyle = '#445566';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(14, 4);
        ctx.lineTo(10, 12);
        ctx.lineTo(-10, 12);
        ctx.lineTo(-14, 4);
        ctx.closePath();
        ctx.fill();
        // Lights
        ctx.fillStyle = '#44ffaa';
        ctx.shadowColor = '#44ffaa'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(0, 2, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff4444';
        ctx.shadowColor = '#ff4444';
        ctx.beginPath(); ctx.arc(-8, 6, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8, 6, 2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Antenna
        ctx.strokeStyle = '#667788';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -18); ctx.stroke();
        ctx.fillStyle = '#44ffaa';
        ctx.beginPath(); ctx.arc(0, -18, 2, 0, Math.PI * 2); ctx.fill();
    },

    _drawNebulaBeast(ctx, e) {
        // Large nebula creature
        const pulse = 0.9 + Math.sin(this.time * 2) * 0.1;
        ctx.save(); ctx.scale(pulse, pulse);
        const grad = ctx.createRadialGradient(0, -5, 0, 0, 0, 22);
        grad.addColorStop(0, '#ff44aa');
        grad.addColorStop(0.5, '#8822aa');
        grad.addColorStop(1, '#2211660');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
        // Tentacles
        ctx.strokeStyle = '#aa44cc';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
            const baseAngle = Math.PI * 0.5 + (i - 1.5) * 0.4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(baseAngle) * 15, Math.sin(baseAngle) * 15);
            ctx.quadraticCurveTo(
                Math.cos(baseAngle) * 25 + Math.sin(this.time * 2 + i) * 5,
                Math.sin(baseAngle) * 25,
                Math.cos(baseAngle) * 30 + Math.sin(this.time * 3 + i) * 8,
                Math.sin(baseAngle) * 35
            );
            ctx.stroke();
        }
        // Eyes
        ctx.fillStyle = '#ffccff';
        ctx.beginPath(); ctx.arc(-6, -5, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -5, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#440066';
        ctx.beginPath(); ctx.arc(-5, -4, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, -4, 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    // Fire enemies
    _drawFireImp(ctx, e) {
        // Small fiery imp
        ctx.fillStyle = '#cc3311';
        Utils.drawRoundRect(ctx, -8, -6, 16, 18, 4);
        ctx.fill();
        // Horns
        ctx.fillStyle = '#661100';
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-8, -14); ctx.lineTo(-3, -6); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(8, -14); ctx.lineTo(3, -6); ctx.fill();
        // Eyes
        ctx.fillStyle = '#ffff00';
        ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(-3, -1, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(3, -1, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Flame on head
        ctx.fillStyle = '#ff6600';
        for (let i = 0; i < 3; i++) {
            const fx = (i - 1) * 4;
            const fh = 8 + Math.sin(this.time * 8 + i * 2) * 3;
            ctx.beginPath();
            ctx.moveTo(fx - 2, -8);
            ctx.quadraticCurveTo(fx, -8 - fh, fx + 2, -8);
            ctx.fill();
        }
    },

    _drawLavaSlime(ctx, e) {
        const squish = 1 + Math.sin(this.time * 3) * 0.12;
        ctx.save(); ctx.scale(squish, 1 / squish);
        const grad = ctx.createRadialGradient(0, 2, 0, 0, 5, 16);
        grad.addColorStop(0, '#ffaa22');
        grad.addColorStop(0.5, '#ff4400');
        grad.addColorStop(1, '#881100');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.ellipse(0, 4, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
        // Molten cracks
        ctx.strokeStyle = '#ffcc44';
        ctx.shadowColor = '#ffcc44'; ctx.shadowBlur = 4;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-2, 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(3, -2); ctx.lineTo(6, 6); ctx.stroke();
        ctx.shadowBlur = 0;
        // Eyes
        ctx.fillStyle = '#ffff88';
        ctx.beginPath(); ctx.arc(-4, -1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#661100';
        ctx.beginPath(); ctx.arc(-3, 0, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, 0, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawFlameSkull(ctx, e) {
        const float = Math.sin(this.time * 3) * 4;
        ctx.translate(0, float);
        // Skull
        ctx.fillStyle = '#ddccbb';
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ddccbb';
        ctx.fillRect(-8, 0, 16, 8);
        // Eye sockets
        ctx.fillStyle = '#ff4400';
        ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(-4, -2, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -2, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Jaw
        ctx.fillStyle = '#ccbbaa';
        ctx.fillRect(-6, 6, 2, 3);
        ctx.fillRect(-2, 6, 2, 3);
        ctx.fillRect(2, 6, 2, 3);
        // Flame
        ctx.fillStyle = '#ff8800';
        for (let i = -2; i <= 2; i++) {
            const fh = 12 + Math.sin(this.time * 10 + i) * 4;
            ctx.beginPath();
            ctx.moveTo(i * 3 - 2, -10);
            ctx.quadraticCurveTo(i * 3, -10 - fh, i * 3 + 2, -10);
            ctx.fill();
        }
    },

    _drawMagmaBeast(ctx, e) {
        // Large rocky magma creature
        ctx.fillStyle = '#443322';
        ctx.beginPath();
        ctx.moveTo(-18, 16);
        ctx.lineTo(-20, -8);
        ctx.lineTo(-12, -18);
        ctx.lineTo(12, -18);
        ctx.lineTo(20, -8);
        ctx.lineTo(18, 16);
        ctx.closePath();
        ctx.fill();
        // Magma cracks
        ctx.strokeStyle = '#ff6600';
        ctx.shadowColor = '#ff6600'; ctx.shadowBlur = 6;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-8, -15); ctx.lineTo(-12, 5); ctx.lineTo(-6, 14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(5, -12); ctx.lineTo(8, 3); ctx.lineTo(12, 12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-3, -10); ctx.lineTo(2, 8); ctx.stroke();
        ctx.shadowBlur = 0;
        // Glowing eyes
        ctx.fillStyle = '#ffcc00';
        ctx.shadowColor = '#ffcc00'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(-7, -8, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, -8, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    },

    // Arcane enemies
    _drawMagicSprite(ctx, e) {
        const float = Math.sin(this.time * 4) * 6;
        ctx.translate(0, float);
        // Wings
        ctx.fillStyle = 'rgba(150,100,255,0.4)';
        ctx.beginPath();
        ctx.ellipse(-10, -2, 8, 14, -0.3 + Math.sin(this.time * 6) * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(10, -2, 8, 14, 0.3 - Math.sin(this.time * 6) * 0.2, 0, Math.PI * 2);
        ctx.fill();
        // Body
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
        grad.addColorStop(0, '#eeddff');
        grad.addColorStop(1, '#8844cc');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        // Eyes
        ctx.fillStyle = '#ffaaff';
        ctx.shadowColor = '#ff66ff'; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(3, -2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    },

    _drawShadowMage(ctx, e) {
        // Hooded figure
        ctx.fillStyle = '#221133';
        ctx.beginPath();
        ctx.moveTo(-12, 16);
        ctx.lineTo(-14, -4);
        ctx.lineTo(-8, -14);
        ctx.lineTo(8, -14);
        ctx.lineTo(14, -4);
        ctx.lineTo(12, 16);
        ctx.closePath();
        ctx.fill();
        // Hood
        ctx.fillStyle = '#110022';
        ctx.beginPath();
        ctx.arc(0, -10, 12, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-12, -10, 24, 6);
        // Eyes
        ctx.fillStyle = '#cc44ff';
        ctx.shadowColor = '#cc44ff'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(-4, -6, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -6, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Magic orbs floating
        ctx.fillStyle = '#9944ff';
        const orbAngle = this.time * 2;
        ctx.beginPath(); ctx.arc(Math.cos(orbAngle) * 18, Math.sin(orbAngle) * 12, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(Math.cos(orbAngle + Math.PI) * 18, Math.sin(orbAngle + Math.PI) * 12, 3, 0, Math.PI * 2); ctx.fill();
    },

    _drawArcaneGolem(ctx, e) {
        // Large stone golem with runes
        ctx.fillStyle = '#556677';
        ctx.beginPath();
        ctx.moveTo(-18, 18);
        ctx.lineTo(-22, -5);
        ctx.lineTo(-14, -20);
        ctx.lineTo(14, -20);
        ctx.lineTo(22, -5);
        ctx.lineTo(18, 18);
        ctx.closePath();
        ctx.fill();
        // Rune markings
        ctx.strokeStyle = '#9966ff';
        ctx.shadowColor = '#9966ff'; ctx.shadowBlur = 6;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
        ctx.shadowBlur = 0;
        // Eyes
        ctx.fillStyle = '#ff99ff';
        ctx.shadowColor = '#ff99ff'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(-7, -10, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, -10, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    },

    _drawCrystalBeast(ctx, e) {
        // Crystal creature
        const hue = (this.time * 40) % 360;
        // Body crystals
        ctx.fillStyle = Utils.hsl(270, 60, 50);
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(-12, -4); ctx.lineTo(-8, 14);
        ctx.lineTo(8, 14); ctx.lineTo(12, -4);
        ctx.closePath();
        ctx.fill();
        // Crystal facets
        ctx.fillStyle = Utils.hsl(280, 70, 65, 0.5);
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(0, 14); ctx.lineTo(12, -4);
        ctx.closePath();
        ctx.fill();
        // Glow
        ctx.fillStyle = Utils.hsl(290, 80, 70);
        ctx.shadowColor = Utils.hsl(290, 80, 70); ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(0, -2, 4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    },

    _drawDefaultEnemy(ctx, e) {
        ctx.fillStyle = '#cc3333';
        ctx.fillRect(-e.w / 2, -e.h / 2, e.w, e.h);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-4, -4, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -4, 3, 0, Math.PI * 2); ctx.fill();
    },

    // ===== BOSSES =====
    drawBoss(ctx, boss) {
        ctx.save();
        ctx.translate(boss.x + boss.w / 2, boss.y + boss.h / 2);
        if (boss.facing === -1) ctx.scale(-1, 1);

        if (boss.hurtTimer > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(boss.hurtTimer * 30) * 0.5;
        }

        switch (boss.type) {
            case 'earth_guardian': this._drawEarthGuardian(ctx, boss); break;
            case 'cosmic_guardian': this._drawCosmicGuardian(ctx, boss); break;
            case 'inferno_lord': this._drawInfernoLord(ctx, boss); break;
            case 'arcane_sovereign': this._drawArcaneSovereign(ctx, boss); break;
        }

        ctx.globalAlpha = 1;
        ctx.restore();

        // Boss health bar (large, centered)
        if (boss.hp > 0) {
            const barW = 300;
            const barH = 12;
            const barX = Camera.width / 2 - barW / 2;
            const barY = Camera.height - 80;
            // Draw in screen space
        }
    },

    _drawEarthGuardian(ctx, boss) {
        const s = 1 + Math.sin(this.time * 1.5) * 0.03;
        ctx.scale(s, s);
        // Large stone body
        ctx.fillStyle = '#556644';
        ctx.beginPath();
        ctx.moveTo(-35, 40); ctx.lineTo(-40, -10); ctx.lineTo(-25, -35);
        ctx.lineTo(25, -35); ctx.lineTo(40, -10); ctx.lineTo(35, 40);
        ctx.closePath();
        ctx.fill();
        // Moss/vine details
        ctx.fillStyle = '#448833';
        ctx.beginPath(); ctx.arc(-20, -15, 10, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(15, -5, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-10, 15, 12, 0, Math.PI * 2); ctx.fill();
        // Stone cracks
        ctx.strokeStyle = '#334422';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-15, -30); ctx.lineTo(-20, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10, -25); ctx.lineTo(15, 20); ctx.stroke();
        // Glowing crystal heart
        ctx.fillStyle = '#44ffaa';
        ctx.shadowColor = '#44ffaa'; ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(-8, 2); ctx.lineTo(0, 10); ctx.lineTo(8, 2);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        // Eyes
        ctx.fillStyle = '#88ff44';
        ctx.shadowColor = '#88ff44'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(-12, -22, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(12, -22, 5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Arms
        ctx.fillStyle = '#445533';
        ctx.save();
        ctx.translate(35, -5);
        ctx.rotate(Math.sin(this.time * 2) * 0.2);
        ctx.fillRect(-5, 0, 12, 35);
        ctx.fillStyle = '#334422';
        ctx.beginPath(); ctx.arc(4, 35, 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(-35, -5);
        ctx.rotate(-Math.sin(this.time * 2 + 1) * 0.2);
        ctx.fillRect(-7, 0, 12, 35);
        ctx.fillStyle = '#334422';
        ctx.beginPath(); ctx.arc(-2, 35, 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawCosmicGuardian(ctx, boss) {
        const pulse = 1 + Math.sin(this.time * 2) * 0.05;
        ctx.scale(pulse, pulse);
        // Cosmic body - translucent with stars
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 45);
        grad.addColorStop(0, '#aaccff');
        grad.addColorStop(0.3, '#4466cc');
        grad.addColorStop(0.7, '#223388');
        grad.addColorStop(1, '#110044');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
        // Inner stars
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 12; i++) {
            const a = this.time * 0.5 + i * 0.52;
            const r = 10 + Math.sin(this.time + i) * 15;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + Math.sin(this.time * 3 + i) * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        // Energy rings
        ctx.strokeStyle = '#66aaff';
        ctx.shadowColor = '#66aaff'; ctx.shadowBlur = 15;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 45, this.time, this.time + Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 50, this.time + Math.PI, this.time + Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
        // Face
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#aaddff'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(-10, -8, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -8, 5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#112266';
        ctx.beginPath(); ctx.arc(-9, -7, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(11, -7, 2.5, 0, Math.PI * 2); ctx.fill();
    },

    _drawInfernoLord(ctx, boss) {
        const fireFlicker = Math.sin(this.time * 8) * 0.03;
        ctx.scale(1 + fireFlicker, 1 - fireFlicker);
        // Massive dark body
        ctx.fillStyle = '#331111';
        ctx.beginPath();
        ctx.moveTo(-40, 45); ctx.lineTo(-45, -10); ctx.lineTo(-30, -40);
        ctx.lineTo(30, -40); ctx.lineTo(45, -10); ctx.lineTo(40, 45);
        ctx.closePath();
        ctx.fill();
        // Lava veins
        ctx.strokeStyle = '#ff6600';
        ctx.shadowColor = '#ff6600'; ctx.shadowBlur = 8;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-20, -35); ctx.lineTo(-25, 0); ctx.lineTo(-15, 35); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(15, -30); ctx.lineTo(20, 5); ctx.lineTo(10, 40); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(5, 20); ctx.stroke();
        ctx.shadowBlur = 0;
        // Horns
        ctx.fillStyle = '#221100';
        ctx.beginPath(); ctx.moveTo(-25, -35); ctx.lineTo(-35, -60); ctx.lineTo(-15, -35); ctx.fill();
        ctx.beginPath(); ctx.moveTo(25, -35); ctx.lineTo(35, -60); ctx.lineTo(15, -35); ctx.fill();
        // Fire crown
        ctx.fillStyle = '#ff8800';
        for (let i = -3; i <= 3; i++) {
            const fh = 15 + Math.sin(this.time * 10 + i * 1.5) * 5;
            ctx.beginPath();
            ctx.moveTo(i * 6 - 3, -42);
            ctx.quadraticCurveTo(i * 6, -42 - fh, i * 6 + 3, -42);
            ctx.fill();
        }
        // Eyes
        ctx.fillStyle = '#ffcc00';
        ctx.shadowColor = '#ff8800'; ctx.shadowBlur = 15;
        ctx.beginPath(); ctx.arc(-14, -25, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(14, -25, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff0000';
        ctx.beginPath(); ctx.arc(-13, -24, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(15, -24, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Arms
        ctx.fillStyle = '#442211';
        ctx.save();
        ctx.translate(40, -5);
        ctx.rotate(Math.sin(this.time * 1.5) * 0.3);
        ctx.fillRect(-6, 0, 14, 40);
        // Fist
        ctx.fillStyle = '#331100';
        ctx.beginPath(); ctx.arc(4, 42, 10, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawArcaneSovereign(ctx, boss) {
        const phase = boss.phase || 0;
        const aura = 0.5 + Math.sin(this.time * 3) * 0.2;
        // Magical aura
        Utils.drawGlow(ctx, 0, 0, 60 + phase * 10, { r: 150, g: 80, b: 255 }, aura);
        // Body - ethereal robed figure
        const grad = ctx.createLinearGradient(0, -50, 0, 50);
        grad.addColorStop(0, '#4422aa');
        grad.addColorStop(0.5, '#220066');
        grad.addColorStop(1, 'rgba(34,0,102,0.3)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-35, 50); ctx.lineTo(-30, -20); ctx.lineTo(-15, -45);
        ctx.lineTo(15, -45); ctx.lineTo(30, -20); ctx.lineTo(35, 50);
        ctx.closePath();
        ctx.fill();
        // Rune patterns
        ctx.strokeStyle = '#bb88ff';
        ctx.shadowColor = '#bb88ff'; ctx.shadowBlur = 10;
        ctx.lineWidth = 1.5;
        // Rune circle
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
        // Rune symbols
        for (let i = 0; i < 6; i++) {
            const a = this.time * 0.5 + i * Math.PI / 3;
            const rx = Math.cos(a) * 20;
            const ry = Math.sin(a) * 20;
            ctx.beginPath(); ctx.arc(rx, ry, 3, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.shadowBlur = 0;
        // Crown
        ctx.fillStyle = '#9966ff';
        ctx.beginPath();
        ctx.moveTo(-15, -45); ctx.lineTo(-18, -55); ctx.lineTo(-10, -48);
        ctx.lineTo(0, -58); ctx.lineTo(10, -48); ctx.lineTo(18, -55);
        ctx.lineTo(15, -45);
        ctx.closePath();
        ctx.fill();
        // Crown jewel
        ctx.fillStyle = '#ff66ff';
        ctx.shadowColor = '#ff66ff'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(0, -52, 4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Eyes
        ctx.fillStyle = '#ff88ff';
        ctx.shadowColor = '#ff88ff'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(-10, -32, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -32, 4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Floating orbs (phase dependent)
        const orbCount = 2 + phase * 2;
        for (let i = 0; i < orbCount; i++) {
            const a = this.time + i * (Math.PI * 2 / orbCount);
            const r = 40 + phase * 8;
            const ox = Math.cos(a) * r;
            const oy = Math.sin(a) * r * 0.6 - 10;
            ctx.fillStyle = Utils.hsl(270 + i * 30, 70, 60);
            ctx.shadowColor = Utils.hsl(270 + i * 30, 70, 60); ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(ox, oy, 4 + phase, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
        }
    },

    // ===== PORTAL =====
    drawPortal(ctx, portal) {
        const { x, y, w, h, active, color } = portal;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);

        if (!active) {
            // Inactive portal
            ctx.fillStyle = 'rgba(100,100,100,0.3)';
            ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#555';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
        } else {
            // Active swirling portal
            const c = color || { r: 100, g: 150, b: 255 };
            // Glow
            Utils.drawGlow(ctx, 0, 0, 50, c, 0.5 + Math.sin(this.time * 3) * 0.2);
            // Swirl
            for (let i = 0; i < 3; i++) {
                const a = this.time * (2 + i * 0.5) + i * 2;
                ctx.strokeStyle = Utils.rgba(c.r, c.g, c.b, 0.5);
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, 0, 20 + i * 5, a, a + Math.PI * 1.2);
                ctx.stroke();
            }
            // Center
            const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
            grad.addColorStop(0, Utils.rgba(c.r, c.g, c.b, 0.8));
            grad.addColorStop(0.5, Utils.rgba(c.r, c.g, c.b, 0.3));
            grad.addColorStop(1, Utils.rgba(c.r, c.g, c.b, 0));
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
            // Frame
            ctx.strokeStyle = Utils.rgba(c.r, c.g, c.b, 0.8);
            ctx.shadowColor = Utils.rgba(c.r, c.g, c.b, 1);
            ctx.shadowBlur = 15;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
            ctx.shadowBlur = 0;
        }

        ctx.restore();
    },

    // Helper
    _parseColor(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return { r, g, b };
    }
};
