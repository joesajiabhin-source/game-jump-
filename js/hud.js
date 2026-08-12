// ============================================================
// REALM WALKER — HUD System
// ============================================================

const HUD = {
    show: true,

    draw(ctx, w, h, player) {
        if (!this.show) return;

        ctx.save();

        // ===== TOP LEFT: Character Info =====
        this._drawCharacterPanel(ctx, player);

        // ===== TOP CENTER: World Info =====
        this._drawWorldInfo(ctx, w);

        // ===== TOP RIGHT: Resources =====
        this._drawResources(ctx, w);

        // ===== BOTTOM: Controls =====
        this._drawControls(ctx, w, h);

        // ===== MINIMAP =====
        this._drawMinimap(ctx, w, h, player);

        // ===== LEVEL UP NOTIFICATION =====
        // (handled by effects)

        ctx.restore();
    },

    _drawCharacterPanel(ctx, player) {
        const px = 15, py = 15;
        const panelW = 200, panelH = 70;

        // Panel background
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        Utils.drawRoundRect(ctx, px, py, panelW, panelH, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 1;
        Utils.drawRoundRect(ctx, px, py, panelW, panelH, 8);
        ctx.stroke();

        // Portrait
        const portSize = 40;
        ctx.fillStyle = '#2a2a3f';
        Utils.drawRoundRect(ctx, px + 8, py + 8, portSize, portSize, 6);
        ctx.fill();
        // Mini character face
        ctx.fillStyle = '#e8ddd0';
        ctx.beginPath(); ctx.arc(px + 28, py + 24, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2a2a3a';
        ctx.beginPath(); ctx.arc(px + 28, py + 22, 10, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#44eeff';
        ctx.beginPath(); ctx.arc(px + 31, py + 22, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(px + 31, py + 22, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#44eeff';
        ctx.beginPath(); ctx.arc(px + 32, py + 22, 1.5, 0, Math.PI * 2); ctx.fill();

        // Level badge
        ctx.fillStyle = '#ffcc44';
        ctx.font = 'bold 11px Outfit';
        ctx.textAlign = 'center';
        ctx.fillText(`Lv.${Progression.level}`, px + 28, py + 56);

        // Health bar
        const barX = px + 55, barY = py + 12;
        const barW = 135, barH = 12;
        // Background
        ctx.fillStyle = '#1a0a0a';
        Utils.drawRoundRect(ctx, barX, barY, barW, barH, 3);
        ctx.fill();
        // Fill
        const hpPct = player.hp / Progression.maxHp;
        const hpGrad = ctx.createLinearGradient(barX, barY, barX + barW * hpPct, barY);
        hpGrad.addColorStop(0, '#ff3333');
        hpGrad.addColorStop(1, '#ff6644');
        ctx.fillStyle = hpGrad;
        Utils.drawRoundRect(ctx, barX, barY, barW * hpPct, barH, 3);
        ctx.fill();
        // Text
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px Outfit';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.ceil(player.hp)}/${Progression.maxHp}`, barX + barW / 2, barY + 9);

        // Mana bar
        const mBarY = barY + 16;
        ctx.fillStyle = '#0a0a1a';
        Utils.drawRoundRect(ctx, barX, mBarY, barW, barH, 3);
        ctx.fill();
        const manaPct = player.mana / Progression.maxMana;
        const manaGrad = ctx.createLinearGradient(barX, mBarY, barX + barW * manaPct, mBarY);
        manaGrad.addColorStop(0, '#3344ff');
        manaGrad.addColorStop(1, '#5588ff');
        ctx.fillStyle = manaGrad;
        Utils.drawRoundRect(ctx, barX, mBarY, barW * manaPct, barH, 3);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText(`${Math.ceil(player.mana)}/${Progression.maxMana}`, barX + barW / 2, mBarY + 9);

        // XP bar (thin, under mana)
        const xpY = mBarY + 15;
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(barX, xpY, barW, 4);
        ctx.fillStyle = '#ffcc44';
        ctx.fillRect(barX, xpY, barW * Progression.getXPProgress(), 4);
    },

    _drawWorldInfo(ctx, w) {
        const centerX = w / 2;
        const py = 15;

        // World name
        ctx.font = 'bold 14px Outfit';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffcc44';
        ctx.fillText(WorldSystem.getWorldName(), centerX, py + 14);

        // Section name
        ctx.font = '11px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText(WorldSystem.getCurrentSectionName(), centerX, py + 30);

        // Enemy count
        const aliveCount = EnemySystem.getAliveCount();
        if (aliveCount > 0) {
            ctx.font = '10px Outfit';
            ctx.fillStyle = 'rgba(255,200,200,0.6)';
            ctx.fillText(`☠ ${aliveCount} enemies`, centerX, py + 44);
        }

        // Boss name
        if (BossSystem.active && !BossSystem.defeated && BossSystem.boss && BossSystem.boss.entranceTimer <= 0) {
            ctx.font = 'bold 12px Outfit';
            ctx.fillStyle = '#ff4444';
            ctx.fillText(`⚔ ${BossSystem.boss.name}`, centerX, py + 58);
        }
    },

    _drawResources(ctx, w) {
        const rx = w - 15, ry = 15;

        // Panel
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        Utils.drawRoundRect(ctx, rx - 140, ry, 140, 45, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 1;
        Utils.drawRoundRect(ctx, rx - 140, ry, 140, 45, 8);
        ctx.stroke();

        // Coins
        ctx.font = 'bold 12px Outfit';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffcc00';
        ctx.fillText('⬥', rx - 80, ry + 18);
        ctx.fillStyle = '#fff';
        ctx.fillText(Progression.coins, rx - 55, ry + 18);

        // Essence
        ctx.fillStyle = '#cc66ff';
        ctx.fillText('◆', rx - 80, ry + 36);
        ctx.fillStyle = '#fff';
        ctx.fillText(Progression.essence, rx - 55, ry + 36);

        // Pause hint
        ctx.font = '10px Outfit';
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillText('ESC = Pause', rx - 10, ry + 18);
    },

    _drawControls(ctx, w, h) {
        const cy = h - 40;
        ctx.font = '10px Outfit';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';

        const controls = [
            'A/D: Move', 'SPACE: Jump', 'J: Attack', 'K: Special', 'L: Dash', 'E: Interact'
        ];
        const totalW = controls.length * 95;
        const startX = (w - totalW) / 2;

        for (let i = 0; i < controls.length; i++) {
            const cx = startX + i * 95 + 47;
            // Key box
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            Utils.drawRoundRect(ctx, cx - 40, cy - 10, 80, 20, 4);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillText(controls[i], cx, cy + 4);
        }
    },

    _drawMinimap(ctx, w, h, player) {
        const mapW = 150, mapH = 80;
        const mx = w - mapW - 15;
        const my = h - mapH - 55;

        // Background
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        Utils.drawRoundRect(ctx, mx, my, mapW, mapH, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        Utils.drawRoundRect(ctx, mx, my, mapW, mapH, 6);
        ctx.stroke();

        // Section name
        ctx.font = '8px Outfit';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText(WorldSystem.getCurrentSectionName(), mx + mapW / 2, my + 10);

        // Draw platforms as dots
        const scaleX = mapW / WorldSystem.worldWidth;
        const scaleY = (mapH - 20) / WorldSystem.worldHeight;
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        for (const plat of WorldSystem.platforms) {
            const px = mx + plat.x * scaleX;
            const py = my + 15 + plat.y * scaleY;
            const pw = Math.max(2, plat.w * scaleX);
            const ph = Math.max(1, plat.h * scaleY);
            ctx.fillRect(px, py, pw, ph);
        }

        // Draw player position
        const ppx = mx + player.x * scaleX;
        const ppy = my + 15 + player.y * scaleY;
        ctx.fillStyle = '#44eeff';
        ctx.shadowColor = '#44eeff'; ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.arc(ppx, ppy, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        // Draw enemies
        ctx.fillStyle = '#ff4444';
        for (const e of EnemySystem.enemies) {
            if (e.hp <= 0) continue;
            const ex = mx + e.x * scaleX;
            const ey = my + 15 + e.y * scaleY;
            ctx.fillRect(ex - 1, ey - 1, 2, 2);
        }

        // Draw boss
        if (BossSystem.boss && BossSystem.active && !BossSystem.defeated) {
            const bx = mx + BossSystem.boss.x * scaleX;
            const by = my + 15 + BossSystem.boss.y * scaleY;
            ctx.fillStyle = '#ff6644';
            ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill();
        }

        // Draw portals
        ctx.fillStyle = '#66ff66';
        for (const p of WorldSystem.portals) {
            if (p.active) {
                const px = mx + p.x * scaleX;
                const py = my + 15 + p.y * scaleY;
                ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
            }
        }

        // Section markers
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        for (const sec of WorldSystem.sections) {
            const sx = mx + sec.startX * scaleX;
            ctx.beginPath();
            ctx.moveTo(sx, my + 12);
            ctx.lineTo(sx, my + mapH);
            ctx.stroke();
        }
    }
};
