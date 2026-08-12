// ============================================================
// REALM WALKER — Cinematics System
// ============================================================

const Cinematics = {
    active: false,
    type: null, // 'world_complete', 'final'
    timer: 0,
    duration: 8,
    worldIndex: 0,
    phase: 0,
    callback: null,

    start(type, worldIndex, callback) {
        this.active = true;
        this.type = type;
        this.timer = 0;
        this.worldIndex = worldIndex;
        this.phase = 0;
        this.callback = callback;
        HUD.show = false;
    },

    update(dt) {
        if (!this.active) return;
        this.timer += dt;

        if (this.type === 'world_complete') {
            this.duration = 8;
        } else if (this.type === 'final') {
            this.duration = 14;
        }

        // Phase tracking
        if (this.type === 'world_complete') {
            if (this.timer < 2) this.phase = 0;       // Boss defeated, calm
            else if (this.timer < 4) this.phase = 1;   // Minimap appears
            else if (this.timer < 6) this.phase = 2;   // Path animation
            else if (this.timer < 7) this.phase = 3;   // "WORLD X COMPLETE"
            else this.phase = 4;                         // Next world title
        } else if (this.type === 'final') {
            if (this.timer < 3) this.phase = 0;       // Walk toward door
            else if (this.timer < 7) this.phase = 1;   // World flashbacks
            else if (this.timer < 10) this.phase = 2;  // "JOURNEY COMPLETE"
            else if (this.timer < 12) this.phase = 3;  // "THE END"
            else this.phase = 4;                         // Buttons
        }

        if (this.timer >= this.duration) {
            this.active = false;
            HUD.show = true;
            if (this.callback) this.callback();
        }

        // Skip
        if (Input.wasPressed('Enter') || Input.wasPressed('Space')) {
            if (this.timer > 2) {
                this.timer = this.duration - 0.1;
            }
        }
    },

    draw(ctx, w, h) {
        if (!this.active) return;

        if (this.type === 'world_complete') {
            this._drawWorldComplete(ctx, w, h);
        } else if (this.type === 'final') {
            this._drawFinal(ctx, w, h);
        }
    },

    _drawWorldComplete(ctx, w, h) {
        const worldNames = ['VERDANT WILDS', 'BLUE GALAXY', 'INFERNO', 'ARCANE REALM'];
        const nextNames = ['BLUE GALAXY', 'INFERNO', 'ARCANE REALM', null];
        const worldColors = ['#44bb66', '#4488ff', '#ff6633', '#9944ff'];
        const nextColors = ['#4488ff', '#ff6633', '#9944ff', '#ffcc44'];

        // Overlay
        const overlayAlpha = Utils.clamp(this.timer * 0.5, 0, 0.8);
        ctx.fillStyle = `rgba(0,0,0,${overlayAlpha})`;
        ctx.fillRect(0, 0, w, h);

        ctx.textAlign = 'center';

        if (this.phase === 0) {
            // "Boss Defeated" text
            const fadeIn = Utils.clamp(this.timer / 1, 0, 1);
            ctx.globalAlpha = fadeIn;
            ctx.font = 'bold 28px Outfit';
            ctx.fillStyle = '#ffcc44';
            ctx.fillText('GUARDIAN DEFEATED', w / 2, h / 2 - 20);
            ctx.font = '16px Outfit';
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.fillText('The portal awakens...', w / 2, h / 2 + 15);
            ctx.globalAlpha = 1;
        }

        if (this.phase === 1 || this.phase === 2) {
            // Minimap view
            this._drawCinematicMinimap(ctx, w, h);
        }

        if (this.phase === 3) {
            // "WORLD X COMPLETE"
            const fadeIn = Utils.clamp((this.timer - 6) * 2, 0, 1);
            ctx.globalAlpha = fadeIn;

            // Glow
            Utils.drawGlow(ctx, w / 2, h / 2 - 20, 150, this._parseColor(worldColors[this.worldIndex]), 0.3);

            ctx.font = 'bold 20px Outfit';
            ctx.fillStyle = worldColors[this.worldIndex];
            ctx.fillText(`WORLD ${this.worldIndex + 1} COMPLETE`, w / 2, h / 2 - 30);

            ctx.font = 'bold 36px Outfit';
            ctx.fillStyle = '#fff';
            ctx.fillText('✓ ' + worldNames[this.worldIndex], w / 2, h / 2 + 15);

            ctx.globalAlpha = 1;
        }

        if (this.phase === 4) {
            // Next world title
            const fadeIn = Utils.clamp((this.timer - 7) * 2, 0, 1);
            ctx.globalAlpha = fadeIn;

            if (nextNames[this.worldIndex]) {
                ctx.font = '16px Outfit';
                ctx.fillStyle = 'rgba(255,255,255,0.5)';
                ctx.fillText('NEXT DESTINATION', w / 2, h / 2 - 40);

                ctx.font = 'bold 40px Outfit';
                ctx.fillStyle = nextColors[this.worldIndex];
                ctx.fillText(nextNames[this.worldIndex], w / 2, h / 2 + 10);

                ctx.font = '14px Outfit';
                ctx.fillStyle = 'rgba(255,255,255,0.4)';
                ctx.fillText(`World ${this.worldIndex + 2}`, w / 2, h / 2 + 35);
            }

            ctx.globalAlpha = 1;
        }

        // Skip hint
        ctx.font = '10px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillText('Press ENTER to skip', w / 2, h - 20);
    },

    _drawCinematicMinimap(ctx, w, h) {
        const mapW = 500, mapH = 200;
        const mx = (w - mapW) / 2;
        const my = (h - mapH) / 2 - 20;

        // Animated appearance
        const appearT = Utils.clamp((this.timer - 2) * 1.5, 0, 1);
        const scale = Utils.ease.outBack(appearT);

        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(scale, scale);
        ctx.translate(-w / 2, -h / 2);

        // Map background
        ctx.fillStyle = 'rgba(10,10,20,0.9)';
        Utils.drawRoundRect(ctx, mx - 10, my - 30, mapW + 20, mapH + 60, 12);
        ctx.fill();

        const worldColors = ['#44bb66', '#4488ff', '#ff6633', '#9944ff'];
        ctx.strokeStyle = worldColors[this.worldIndex] + '44';
        ctx.lineWidth = 2;
        Utils.drawRoundRect(ctx, mx - 10, my - 30, mapW + 20, mapH + 60, 12);
        ctx.stroke();

        // Title
        const worldNames = ['VERDANT WILDS', 'BLUE GALAXY', 'INFERNO', 'ARCANE REALM'];
        ctx.textAlign = 'center';
        ctx.font = 'bold 14px Outfit';
        ctx.fillStyle = worldColors[this.worldIndex];
        ctx.fillText(worldNames[this.worldIndex] + ' — JOURNEY MAP', w / 2, my - 10);

        // Draw platforms as map features
        const scaleX = mapW / WorldSystem.worldWidth;
        const scaleY = mapH / WorldSystem.worldHeight;

        // Platform blocks
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        for (const plat of WorldSystem.platforms) {
            const px = mx + plat.x * scaleX;
            const py = my + plat.y * scaleY;
            const pw = Math.max(2, plat.w * scaleX);
            const ph = Math.max(1, plat.h * scaleY);
            ctx.fillRect(px, py, pw, ph);
        }

        // Section labels
        ctx.font = '8px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        for (const sec of WorldSystem.sections) {
            const sx = mx + (sec.startX + sec.endX) / 2 * scaleX;
            ctx.fillText(sec.name, sx, my + mapH + 15);
        }

        // Animated path
        if (this.phase >= 2) {
            const pathProgress = Utils.clamp((this.timer - 4) / 2, 0, 1);
            const pathEndX = mx + WorldSystem.worldWidth * scaleX * pathProgress;

            ctx.strokeStyle = worldColors[this.worldIndex];
            ctx.shadowColor = worldColors[this.worldIndex];
            ctx.shadowBlur = 6;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(mx + 10, my + mapH * 0.7);

            // Wavy path following platforms
            for (let x = mx + 10; x < pathEndX; x += 5) {
                const worldX = (x - mx) / scaleX;
                // Find nearest platform Y
                let nearY = my + mapH * 0.7;
                for (const plat of WorldSystem.platforms) {
                    if (worldX >= plat.x && worldX <= plat.x + plat.w) {
                        nearY = my + plat.y * scaleY - 3;
                        break;
                    }
                }
                ctx.lineTo(x, nearY);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Player dot on path
            const dotX = pathEndX;
            let dotY = my + mapH * 0.7;
            const dotWorldX = (dotX - mx) / scaleX;
            for (const plat of WorldSystem.platforms) {
                if (dotWorldX >= plat.x && dotWorldX <= plat.x + plat.w) {
                    dotY = my + plat.y * scaleY - 3;
                    break;
                }
            }
            ctx.fillStyle = '#44eeff';
            ctx.shadowColor = '#44eeff'; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(dotX, dotY, 4, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
        }

        // Boss marker
        ctx.fillStyle = '#ff4444';
        const bossX = mx + (WorldSystem.worldWidth - 800) * scaleX;
        ctx.font = '10px Outfit';
        ctx.fillText('☠', bossX, my + mapH * 0.5);

        // Portal marker
        ctx.fillStyle = '#66ff66';
        const portalX = mx + (WorldSystem.worldWidth - 200) * scaleX;
        ctx.font = '10px Outfit';
        ctx.fillText('◎', portalX, my + mapH * 0.6);

        ctx.restore();
    },

    _drawFinal(ctx, w, h) {
        // Full screen dark
        ctx.fillStyle = '#050510';
        ctx.fillRect(0, 0, w, h);

        ctx.textAlign = 'center';

        if (this.phase === 0) {
            // Character walking
            const fadeIn = Utils.clamp(this.timer / 1, 0, 1);
            ctx.globalAlpha = fadeIn;
            ctx.font = '18px Outfit';
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.fillText('The Realm Walker approaches the final gateway...', w / 2, h / 2);
            ctx.globalAlpha = 1;
        }

        if (this.phase === 1) {
            // World flashbacks
            const worldNames = ['VERDANT WILDS', 'BLUE GALAXY', 'INFERNO', 'ARCANE REALM'];
            const worldColors = ['#44bb66', '#4488ff', '#ff6633', '#9944ff'];

            const flashDuration = 4;
            const perFlash = flashDuration / 4;
            const flashIndex = Math.min(3, Math.floor((this.timer - 3) / perFlash));
            const flashProgress = ((this.timer - 3) % perFlash) / perFlash;

            // Show current world flash
            const fadeIn = Utils.clamp(flashProgress * 3, 0, 1);
            const fadeOut = flashProgress > 0.7 ? Utils.clamp((flashProgress - 0.7) / 0.3, 0, 1) : 0;

            ctx.globalAlpha = fadeIn * (1 - fadeOut);

            // World-colored glow
            Utils.drawGlow(ctx, w / 2, h / 2, 200, this._parseColor(worldColors[flashIndex]), 0.3);

            ctx.font = 'bold 36px Outfit';
            ctx.fillStyle = worldColors[flashIndex];
            ctx.fillText(worldNames[flashIndex], w / 2, h / 2 - 10);

            ctx.font = '14px Outfit';
            ctx.fillStyle = '#fff';
            ctx.fillText(`World ${flashIndex + 1} — Conquered ✓`, w / 2, h / 2 + 25);

            ctx.globalAlpha = 1;
        }

        if (this.phase === 2) {
            // "JOURNEY COMPLETE"
            const fadeIn = Utils.clamp((this.timer - 7) * 1.5, 0, 1);
            ctx.globalAlpha = fadeIn;

            // Rainbow glow
            const hue = (Sprites.time * 60) % 360;
            Utils.drawGlow(ctx, w / 2, h / 2 - 20, 200, this._parseColor(Utils.hsl(hue, 70, 50)), 0.3);

            ctx.font = 'bold 48px Outfit';
            const titleGrad = ctx.createLinearGradient(w / 2 - 200, h / 2, w / 2 + 200, h / 2);
            titleGrad.addColorStop(0, '#88ccff');
            titleGrad.addColorStop(0.3, '#ffffff');
            titleGrad.addColorStop(0.7, '#ffcc88');
            titleGrad.addColorStop(1, '#ff88cc');
            ctx.fillStyle = titleGrad;
            ctx.fillText('JOURNEY COMPLETE', w / 2, h / 2 - 20);

            ctx.font = '18px Outfit';
            ctx.fillStyle = 'rgba(255,215,0,0.8)';
            ctx.fillText('THE FOUR WORLDS HAVE BEEN CONQUERED', w / 2, h / 2 + 20);

            // Completed worlds
            const worldColors = ['#44bb66', '#4488ff', '#ff6633', '#9944ff'];
            const worldNames = ['Earth ✓', 'Galaxy ✓', 'Inferno ✓', 'Arcane ✓'];
            for (let i = 0; i < 4; i++) {
                ctx.fillStyle = worldColors[i];
                ctx.font = '12px Outfit';
                const ix = w / 2 - 135 + i * 90;
                ctx.fillText(worldNames[i], ix, h / 2 + 60);
            }

            ctx.globalAlpha = 1;
        }

        if (this.phase === 3) {
            // "THE END"
            const fadeIn = Utils.clamp((this.timer - 10) * 1.5, 0, 1);
            ctx.globalAlpha = fadeIn;

            ctx.font = 'bold 60px Outfit';
            ctx.fillStyle = '#fff';
            ctx.fillText('THE END', w / 2, h / 2);

            // Stats
            ctx.font = '14px Outfit';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText(`Level ${Progression.level}  •  ${Progression.totalKills} enemies defeated  •  ${Progression.coins} coins collected`, w / 2, h / 2 + 40);

            ctx.globalAlpha = 1;
        }

        if (this.phase === 4) {
            // Buttons
            ctx.font = 'bold 60px Outfit';
            ctx.fillStyle = '#fff';
            ctx.fillText('THE END', w / 2, h * 0.35);

            ctx.font = '14px Outfit';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText(`Level ${Progression.level}  •  ${Progression.totalKills} enemies defeated  •  ${Progression.coins} coins collected`, w / 2, h * 0.43);

            // Buttons
            const buttons = ['PLAY AGAIN', 'WORLD MAP'];
            for (let i = 0; i < buttons.length; i++) {
                const bx = w / 2 - 75 + i * 160 - 80;
                const by = h * 0.6;
                const bw = 150, bh = 40;

                ctx.fillStyle = 'rgba(255,255,255,0.1)';
                Utils.drawRoundRect(ctx, bx, by, bw, bh, 8);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.lineWidth = 1;
                Utils.drawRoundRect(ctx, bx, by, bw, bh, 8);
                ctx.stroke();

                ctx.font = 'bold 14px Outfit';
                ctx.fillStyle = '#fff';
                ctx.fillText(buttons[i], bx + bw / 2, by + 26);
            }

            // Check click/keyboard
            if (Input.wasPressed('KeyR') || Input.wasPressed('Digit1')) {
                this.active = false;
                HUD.show = true;
                if (this.callback) this.callback();
            }
        }
    },

    _parseColor(colorStr) {
        if (typeof colorStr === 'object') return colorStr;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = colorStr;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return { r: d[0], g: d[1], b: d[2] };
    }
};
