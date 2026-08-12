// ============================================================
// REALM WALKER — Visual Effects
// ============================================================

const Effects = {
    hitStop: 0,
    slowMo: 1,
    slowMoTarget: 1,

    update(dt) {
        if (this.hitStop > 0) {
            this.hitStop -= dt;
        }
        this.slowMo += (this.slowMoTarget - this.slowMo) * 0.1;
        if (Math.abs(this.slowMo - this.slowMoTarget) < 0.01) this.slowMo = this.slowMoTarget;
    },

    triggerHitStop(duration = 0.05) {
        this.hitStop = duration;
    },

    triggerSlowMo(factor, duration) {
        this.slowMoTarget = factor;
        setTimeout(() => { this.slowMoTarget = 1; }, duration * 1000);
    },

    get timeScale() {
        if (this.hitStop > 0) return 0;
        return this.slowMo;
    },

    // Draw weapon trail
    drawWeaponTrail(ctx, points, color, width = 3) {
        if (points.length < 2) return;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < points.length; i++) {
            const t = i / points.length;
            ctx.strokeStyle = Utils.rgba(color.r, color.g, color.b, t * 0.6);
            ctx.lineWidth = width * t;
            ctx.beginPath();
            ctx.moveTo(points[i - 1].x, points[i - 1].y);
            ctx.lineTo(points[i].x, points[i].y);
            ctx.stroke();
        }
        ctx.restore();
    },

    // Draw damage number
    damageNumbers: [],
    spawnDamageNumber(x, y, amount, color = '#ff4444') {
        this.damageNumbers.push({
            x, y, amount: Math.round(amount),
            vy: -80, life: 0.8, maxLife: 0.8,
            color, scale: 1.5
        });
    },

    updateDamageNumbers(dt) {
        for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
            const d = this.damageNumbers[i];
            d.life -= dt;
            d.y += d.vy * dt;
            d.vy += 100 * dt;
            d.scale = Utils.lerp(1.5, 0.8, 1 - d.life / d.maxLife);
            if (d.life <= 0) this.damageNumbers.splice(i, 1);
        }
    },

    drawDamageNumbers(ctx) {
        for (const d of this.damageNumbers) {
            const alpha = Utils.clamp(d.life / d.maxLife * 2, 0, 1);
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.scale(d.scale, d.scale);
            ctx.globalAlpha = alpha;
            ctx.font = 'bold 16px Outfit';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#000';
            ctx.fillText(d.amount, 1, 1);
            ctx.fillStyle = d.color;
            ctx.fillText(d.amount, 0, 0);
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    },
};
