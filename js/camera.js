// ============================================================
// REALM WALKER — Camera System
// ============================================================

const Camera = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    width: 1280,
    height: 720,
    smoothing: 0.08,
    deadzone: { x: 80, y: 40 },
    bounds: { minX: 0, minY: 0, maxX: 5000, maxY: 720 },

    // Shake
    shakeIntensity: 0,
    shakeDuration: 0,
    shakeTimer: 0,
    shakeX: 0,
    shakeY: 0,

    // Cinematic
    cinematicMode: false,
    cinematicTarget: null,
    cinematicZoom: 1,
    zoom: 1,

    // Flash
    flashColor: null,
    flashAlpha: 0,
    flashDuration: 0,
    flashTimer: 0,

    // Fade
    fadeAlpha: 0,
    fadeTarget: 0,
    fadeSpeed: 1,
    fadeColor: '#000000',

    init(width, height) {
        this.width = width;
        this.height = height;
    },

    follow(target, immediate = false) {
        this.targetX = target.x + target.w / 2 - this.width / 2;
        this.targetY = target.y + target.h / 2 - this.height / 2 + 50;

        if (immediate) {
            this.x = this.targetX;
            this.y = this.targetY;
        }
    },

    update(dt, target) {
        if (!this.cinematicMode && target) {
            this.follow(target);
        }

        // Smooth follow with deadzone
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;

        if (Math.abs(dx) > this.deadzone.x) {
            this.x += dx * this.smoothing;
        }
        if (Math.abs(dy) > this.deadzone.y) {
            this.y += dy * this.smoothing;
        }

        // Clamp to bounds
        this.x = Utils.clamp(this.x, this.bounds.minX, this.bounds.maxX - this.width);
        this.y = Utils.clamp(this.y, this.bounds.minY, this.bounds.maxY - this.height);

        // Update shake
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            const progress = this.shakeTimer / this.shakeDuration;
            const intensity = this.shakeIntensity * progress;
            this.shakeX = Utils.rand(-intensity, intensity);
            this.shakeY = Utils.rand(-intensity, intensity);
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
        }

        // Update flash
        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.flashAlpha = (this.flashTimer / this.flashDuration) * 0.5;
        } else {
            this.flashAlpha = 0;
        }

        // Update fade
        if (Math.abs(this.fadeAlpha - this.fadeTarget) > 0.01) {
            this.fadeAlpha += (this.fadeTarget - this.fadeAlpha) * this.fadeSpeed * dt * 3;
        } else {
            this.fadeAlpha = this.fadeTarget;
        }

        // Zoom
        this.zoom += (this.cinematicZoom - this.zoom) * 0.05;
    },

    shake(intensity, duration) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
        this.shakeTimer = duration;
    },

    flash(color, duration) {
        this.flashColor = color;
        this.flashDuration = duration;
        this.flashTimer = duration;
    },

    fadeIn(duration = 1, color = '#000000') {
        this.fadeColor = color;
        this.fadeAlpha = 1;
        this.fadeTarget = 0;
        this.fadeSpeed = 1 / duration;
    },

    fadeOut(duration = 1, color = '#000000') {
        this.fadeColor = color;
        this.fadeTarget = 1;
        this.fadeSpeed = 1 / duration;
    },

    startCinematic(targetX, targetY, zoom = 1) {
        this.cinematicMode = true;
        this.targetX = targetX - this.width / 2;
        this.targetY = targetY - this.height / 2;
        this.cinematicZoom = zoom;
    },

    endCinematic() {
        this.cinematicMode = false;
        this.cinematicZoom = 1;
    },

    // Apply camera transform to context
    applyTransform(ctx) {
        ctx.save();
        ctx.translate(this.width / 2, this.height / 2);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.width / 2, -this.height / 2);
        ctx.translate(-Math.round(this.x + this.shakeX), -Math.round(this.y + this.shakeY));
    },

    restoreTransform(ctx) {
        ctx.restore();
    },

    // Draw post-effects (flash, fade, vignette)
    drawEffects(ctx) {
        // Flash
        if (this.flashAlpha > 0 && this.flashColor) {
            ctx.fillStyle = this.flashColor;
            ctx.globalAlpha = this.flashAlpha;
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.globalAlpha = 1;
        }

        // Fade
        if (this.fadeAlpha > 0.01) {
            ctx.fillStyle = this.fadeColor;
            ctx.globalAlpha = this.fadeAlpha;
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.globalAlpha = 1;
        }

        // Vignette
        this.drawVignette(ctx);
    },

    drawVignette(ctx) {
        const w = this.width, h = this.height;
        const grad = ctx.createRadialGradient(w/2, h/2, w * 0.3, w/2, h/2, w * 0.8);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
    },

    // Get screen coordinates
    worldToScreen(wx, wy) {
        return { x: wx - this.x - this.shakeX, y: wy - this.y - this.shakeY };
    },

    screenToWorld(sx, sy) {
        return { x: sx + this.x + this.shakeX, y: sy + this.y + this.shakeY };
    },

    // Get parallax offset for a layer
    parallaxOffset(factor) {
        return { x: this.x * factor, y: this.y * factor };
    }
};
