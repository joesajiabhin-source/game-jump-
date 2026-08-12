// ============================================================
// REALM WALKER — Parallax Background Rendering
// ============================================================

const Backgrounds = {
    time: 0,

    update(dt) {
        this.time += dt;
    },

    draw(ctx, worldIndex, cameraX, cameraY, canvasW, canvasH) {
        switch (worldIndex) {
            case 0: this.drawEarth(ctx, cameraX, cameraY, canvasW, canvasH); break;
            case 1: this.drawGalaxy(ctx, cameraX, cameraY, canvasW, canvasH); break;
            case 2: this.drawInferno(ctx, cameraX, cameraY, canvasW, canvasH); break;
            case 3: this.drawArcane(ctx, cameraX, cameraY, canvasW, canvasH); break;
        }
    },

    // ============ WORLD 1: EARTH ============
    drawEarth(ctx, cx, cy, w, h) {
        // Sky gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#1a3a2a');
        skyGrad.addColorStop(0.3, '#2a5a3a');
        skyGrad.addColorStop(0.6, '#3a7a4a');
        skyGrad.addColorStop(1, '#1a2a1a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Sunbeams
        ctx.save();
        ctx.globalAlpha = 0.08;
        const sunX = w * 0.7 - cx * 0.02;
        for (let i = 0; i < 5; i++) {
            const angle = -0.3 + i * 0.15 + Math.sin(this.time * 0.3 + i) * 0.02;
            ctx.fillStyle = '#ffffaa';
            ctx.beginPath();
            ctx.moveTo(sunX, -20);
            ctx.lineTo(sunX + Math.cos(angle) * 800, h + 100);
            ctx.lineTo(sunX + Math.cos(angle + 0.08) * 800, h + 100);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // Far mountains (0.1x parallax)
        this._drawMountains(ctx, cx * 0.1, h * 0.4, w, h, '#1a3322', '#0d1a11', 5, 120);

        // Mid mountains (0.2x)
        this._drawMountains(ctx, cx * 0.2, h * 0.5, w, h, '#1e3826', '#0f1d13', 4, 100);

        // Far trees (0.3x)
        const farTreeOffset = cx * 0.3;
        for (let i = -1; i < 15; i++) {
            const tx = i * 120 - (farTreeOffset % 120) + 60;
            this._drawDistantTree(ctx, tx, h * 0.5, 0.6, '#1a4422');
        }

        // Mid trees (0.5x)
        const midTreeOffset = cx * 0.5;
        for (let i = -1; i < 10; i++) {
            const tx = i * 180 - (midTreeOffset % 180) + 90;
            this._drawDistantTree(ctx, tx, h * 0.55, 0.9, '#1f5528');
        }

        // Fog layer
        ctx.save();
        ctx.globalAlpha = 0.15 + Math.sin(this.time * 0.5) * 0.05;
        const fogGrad = ctx.createLinearGradient(0, h * 0.4, 0, h * 0.7);
        fogGrad.addColorStop(0, 'rgba(150,200,150,0)');
        fogGrad.addColorStop(0.5, 'rgba(150,200,150,0.5)');
        fogGrad.addColorStop(1, 'rgba(150,200,150,0)');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, h * 0.4, w, h * 0.3);
        ctx.restore();

        // Floating particles (leaves, spores)
        ctx.fillStyle = '#88cc44';
        for (let i = 0; i < 20; i++) {
            const px = ((i * 173.7 + this.time * 15 * (0.5 + (i % 3) * 0.3)) % (w + 40)) - 20;
            const py = ((i * 91.3 + Math.sin(this.time + i * 0.7) * 30) % h);
            ctx.globalAlpha = 0.3 + Math.sin(this.time * 2 + i) * 0.15;
            ctx.beginPath();
            ctx.arc(px, py, 1.5 + Math.sin(this.time + i) * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    },

    _drawMountains(ctx, offset, baseY, w, h, color1, color2, peaks, height) {
        ctx.fillStyle = color1;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = -50; x <= w + 50; x += 10) {
            const n = Utils.noise((x + offset) * 0.003, 42) * height +
                      Utils.noise((x + offset) * 0.008, 17) * height * 0.5;
            ctx.lineTo(x, baseY - n);
        }
        ctx.lineTo(w + 50, h);
        ctx.closePath();
        ctx.fill();
    },

    _drawDistantTree(ctx, x, baseY, scale, color) {
        ctx.save();
        ctx.translate(x, baseY);
        ctx.scale(scale, scale);
        // Trunk
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(-3, -40, 6, 45);
        // Canopy
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, -50, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-10, -40, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(12, -38, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    },

    // ============ WORLD 2: GALAXY ============
    drawGalaxy(ctx, cx, cy, w, h) {
        // Deep space gradient
        const spaceGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w);
        spaceGrad.addColorStop(0, '#0a0a2e');
        spaceGrad.addColorStop(0.5, '#050520');
        spaceGrad.addColorStop(1, '#010112');
        ctx.fillStyle = spaceGrad;
        ctx.fillRect(0, 0, w, h);

        // Stars (far layer)
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 80; i++) {
            const sx = ((i * 197.3) % w + cx * 0.05) % w;
            const sy = ((i * 127.1) % h);
            const blink = 0.3 + Math.sin(this.time * 2 + i * 0.5) * 0.3;
            ctx.globalAlpha = blink;
            const sz = 0.5 + (i % 3) * 0.5;
            ctx.beginPath();
            ctx.arc(sx, sy, sz, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Nebula clouds (0.15x parallax)
        this._drawNebula(ctx, w * 0.3 - cx * 0.15, h * 0.3, 200, '#4422aa', '#2211aa');
        this._drawNebula(ctx, w * 0.7 - cx * 0.1, h * 0.6, 150, '#aa2266', '#661144');

        // Galaxy spiral (0.2x parallax)
        this._drawGalaxySpiral(ctx, w * 0.5 - cx * 0.2, h * 0.35, 120);

        // Planets (0.25x parallax)
        this._drawPlanet(ctx, w * 0.15 - cx * 0.25, h * 0.2, 35, '#664488', '#332266', true);
        this._drawPlanet(ctx, w * 0.8 - cx * 0.15, h * 0.5, 25, '#886644', '#443322', false);

        // Cosmic dust particles
        for (let i = 0; i < 30; i++) {
            const px = ((i * 213.7 + this.time * 8 * (0.3 + (i % 4) * 0.2)) % (w + 60)) - 30;
            const py = ((i * 157.3 + Math.sin(this.time * 0.7 + i) * 40) % h);
            const hue = 220 + (i * 17) % 80;
            ctx.fillStyle = Utils.hsl(hue, 80, 70, 0.4);
            ctx.beginPath();
            ctx.arc(px, py, 1 + Math.sin(this.time + i) * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    _drawNebula(ctx, x, y, size, color1, color2) {
        ctx.save();
        ctx.globalAlpha = 0.25 + Math.sin(this.time * 0.5) * 0.05;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, size);
        grad.addColorStop(0, color1);
        grad.addColorStop(0.6, color2);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, size, size * 0.6, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    },

    _drawGalaxySpiral(ctx, x, y, size) {
        ctx.save();
        ctx.globalAlpha = 0.2;
        ctx.translate(x, y);
        ctx.rotate(this.time * 0.05);
        for (let arm = 0; arm < 2; arm++) {
            for (let i = 0; i < 60; i++) {
                const angle = arm * Math.PI + i * 0.15;
                const r = i * 2;
                const px = Math.cos(angle) * r;
                const py = Math.sin(angle) * r * 0.5;
                const hue = 200 + i * 2;
                ctx.fillStyle = Utils.hsl(hue, 70, 60 + (i % 10) * 2);
                ctx.beginPath();
                ctx.arc(px, py, 1.5 + Math.sin(i * 0.3) * 0.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        // Bright center
        const cGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
        cGrad.addColorStop(0, 'rgba(255,220,180,0.6)');
        cGrad.addColorStop(1, 'rgba(255,220,180,0)');
        ctx.fillStyle = cGrad;
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    _drawPlanet(ctx, x, y, r, color1, color2, hasRing) {
        ctx.save();
        // Planet body
        const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
        grad.addColorStop(0, color1);
        grad.addColorStop(1, color2);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        // Atmosphere glow
        ctx.strokeStyle = Utils.rgba(150, 180, 255, 0.2);
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.stroke();
        // Ring
        if (hasRing) {
            ctx.strokeStyle = Utils.rgba(200, 180, 220, 0.4);
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(x, y, r * 1.8, r * 0.3, 0.2, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    },

    // ============ WORLD 3: INFERNO ============
    drawInferno(ctx, cx, cy, w, h) {
        // Dark fiery sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#1a0505');
        skyGrad.addColorStop(0.3, '#3a0a0a');
        skyGrad.addColorStop(0.5, '#551111');
        skyGrad.addColorStop(0.8, '#331100');
        skyGrad.addColorStop(1, '#110500');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Huge ominous sun/moon
        const sunX = w * 0.65 - cx * 0.05;
        const sunY = h * 0.2;
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 80);
        sunGrad.addColorStop(0, 'rgba(255,100,0,0.4)');
        sunGrad.addColorStop(0.3, 'rgba(255,50,0,0.2)');
        sunGrad.addColorStop(1, 'rgba(255,0,0,0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath(); ctx.arc(sunX, sunY, 80, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cc3300';
        ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.arc(sunX, sunY, 25, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;

        // Volcanic mountains (0.15x)
        this._drawVolcanicMountains(ctx, cx * 0.15, h * 0.35, w, h);

        // Lava glow at bottom
        const lavaGrad = ctx.createLinearGradient(0, h * 0.7, 0, h);
        lavaGrad.addColorStop(0, 'rgba(255,100,0,0)');
        lavaGrad.addColorStop(0.5, 'rgba(255,80,0,0.2)');
        lavaGrad.addColorStop(1, 'rgba(255,50,0,0.4)');
        ctx.fillStyle = lavaGrad;
        ctx.fillRect(0, h * 0.7, w, h * 0.3);

        // Smoke/ash particles
        ctx.fillStyle = '#332222';
        for (let i = 0; i < 25; i++) {
            const px = ((i * 167.3 + this.time * 12) % (w + 40)) - 20;
            const py = ((i * 91.7 - this.time * 20 * (0.5 + (i % 3) * 0.3)) % (h + 40));
            ctx.globalAlpha = 0.15 + Math.sin(this.time + i) * 0.05;
            ctx.beginPath();
            ctx.arc(px, Math.abs(py), 2 + (i % 3), 0, Math.PI * 2);
            ctx.fill();
        }
        // Ember particles
        for (let i = 0; i < 15; i++) {
            const px = ((i * 213.7 + this.time * 20) % (w + 40)) - 20;
            const py = h - ((i * 71.3 + this.time * 40 * (0.5 + (i % 3) * 0.4)) % h);
            ctx.fillStyle = '#ff8800';
            ctx.globalAlpha = 0.5 + Math.sin(this.time * 3 + i) * 0.3;
            ctx.beginPath();
            ctx.arc(px, py, 1 + Math.sin(this.time * 5 + i) * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Distant chains
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        for (let c = 0; c < 3; c++) {
            const chainX = c * 400 + 200 - cx * 0.25;
            ctx.beginPath();
            ctx.moveTo(chainX, 0);
            for (let y = 0; y < h * 0.6; y += 15) {
                ctx.lineTo(chainX + Math.sin(y * 0.1 + this.time * 0.5) * 5, y);
            }
            ctx.stroke();
        }
    },

    _drawVolcanicMountains(ctx, offset, baseY, w, h) {
        ctx.fillStyle = '#1a0808';
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = -50; x <= w + 50; x += 10) {
            const n = Utils.noise((x + offset) * 0.004, 77) * 150 +
                      Utils.noise((x + offset) * 0.01, 33) * 60;
            ctx.lineTo(x, baseY - n);
        }
        ctx.lineTo(w + 50, h);
        ctx.closePath();
        ctx.fill();
        // Lava veins on mountains
        ctx.strokeStyle = '#ff4400';
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const sx = i * 250 + 100 - offset * 0.5;
            if (sx < -50 || sx > w + 50) continue;
            ctx.beginPath();
            ctx.moveTo(sx, baseY - 100);
            ctx.lineTo(sx + 15, baseY - 40);
            ctx.lineTo(sx + 5, baseY + 20);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    },

    // ============ WORLD 4: ARCANE ============
    drawArcane(ctx, cx, cy, w, h) {
        // Deep purple sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#0a0520');
        skyGrad.addColorStop(0.3, '#1a0a40');
        skyGrad.addColorStop(0.6, '#150835');
        skyGrad.addColorStop(1, '#0a0520');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Giant moon
        const moonX = w * 0.7 - cx * 0.08;
        const moonY = h * 0.25;
        const moonGrad = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 70);
        moonGrad.addColorStop(0, 'rgba(220,210,255,0.3)');
        moonGrad.addColorStop(0.4, 'rgba(180,160,220,0.15)');
        moonGrad.addColorStop(1, 'rgba(100,80,150,0)');
        ctx.fillStyle = moonGrad;
        ctx.beginPath(); ctx.arc(moonX, moonY, 70, 0, Math.PI * 2); ctx.fill();
        // Moon surface
        ctx.fillStyle = 'rgba(200,190,230,0.2)';
        ctx.beginPath(); ctx.arc(moonX, moonY, 40, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(180,170,210,0.15)';
        ctx.beginPath(); ctx.arc(moonX - 10, moonY + 5, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(moonX + 15, moonY - 8, 6, 0, Math.PI * 2); ctx.fill();

        // Stars
        ctx.fillStyle = '#ddd';
        for (let i = 0; i < 60; i++) {
            const sx = ((i * 197.3) % w + cx * 0.03) % w;
            const sy = ((i * 127.1) % h);
            ctx.globalAlpha = 0.4 + Math.sin(this.time * 1.5 + i * 0.7) * 0.3;
            ctx.beginPath();
            ctx.arc(sx, sy, 0.5 + (i % 4) * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Magical aurora
        ctx.save();
        ctx.globalAlpha = 0.1;
        for (let i = 0; i < 3; i++) {
            const aGrad = ctx.createLinearGradient(0, h * 0.1 + i * 40, 0, h * 0.3 + i * 40);
            const hue = 260 + i * 30 + Math.sin(this.time * 0.5 + i) * 20;
            aGrad.addColorStop(0, Utils.hsl(hue, 70, 50, 0));
            aGrad.addColorStop(0.5, Utils.hsl(hue, 70, 50, 0.3));
            aGrad.addColorStop(1, Utils.hsl(hue, 70, 50, 0));
            ctx.fillStyle = aGrad;
            // Wavy aurora shape
            ctx.beginPath();
            ctx.moveTo(0, h * 0.2 + i * 30);
            for (let x = 0; x <= w; x += 20) {
                const y = h * 0.2 + i * 30 + Math.sin(x * 0.005 + this.time * 0.3 + i) * 30;
                ctx.lineTo(x, y);
            }
            for (let x = w; x >= 0; x -= 20) {
                const y = h * 0.3 + i * 30 + Math.sin(x * 0.005 + this.time * 0.3 + i + 1) * 20;
                ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // Floating islands (distant, 0.2x parallax)
        this._drawFloatingIsland(ctx, w * 0.2 - cx * 0.2, h * 0.45 + Math.sin(this.time * 0.5) * 8, 0.5);
        this._drawFloatingIsland(ctx, w * 0.6 - cx * 0.15, h * 0.35 + Math.sin(this.time * 0.5 + 2) * 10, 0.7);
        this._drawFloatingIsland(ctx, w * 0.9 - cx * 0.25, h * 0.5 + Math.sin(this.time * 0.5 + 4) * 6, 0.4);

        // Magic particles
        for (let i = 0; i < 25; i++) {
            const px = ((i * 173.7 + this.time * 10 * (0.3 + (i % 5) * 0.15)) % (w + 60)) - 30;
            const py = ((i * 127.3 + Math.sin(this.time * 0.8 + i) * 50) % h);
            const hue = 260 + (i * 23) % 60;
            ctx.fillStyle = Utils.hsl(hue, 80, 70);
            ctx.globalAlpha = 0.3 + Math.sin(this.time * 2 + i * 0.9) * 0.2;
            ctx.beginPath();
            ctx.arc(px, py, 1.5 + Math.sin(this.time * 3 + i) * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    },

    _drawFloatingIsland(ctx, x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        // Bottom (rocky underside)
        ctx.fillStyle = '#3a2a4a';
        ctx.beginPath();
        ctx.moveTo(-50, 0);
        ctx.lineTo(-30, 30);
        ctx.lineTo(0, 40);
        ctx.lineTo(30, 30);
        ctx.lineTo(50, 0);
        ctx.closePath();
        ctx.fill();
        // Top (grassy)
        ctx.fillStyle = '#2a3a4a';
        ctx.beginPath();
        ctx.moveTo(-60, 0);
        ctx.quadraticCurveTo(-40, -15, 0, -12);
        ctx.quadraticCurveTo(40, -15, 60, 0);
        ctx.lineTo(-60, 0);
        ctx.fill();
        // Tiny trees
        ctx.fillStyle = '#443366';
        ctx.beginPath(); ctx.arc(-20, -18, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -16, 10, 0, Math.PI * 2); ctx.fill();
        // Magical glow underneath
        ctx.fillStyle = 'rgba(150,100,255,0.15)';
        ctx.beginPath();
        ctx.moveTo(-30, 5);
        ctx.lineTo(-10, 35);
        ctx.lineTo(10, 35);
        ctx.lineTo(30, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
};
