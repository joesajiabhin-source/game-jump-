// ============================================================
// REALM WALKER — World 4: Arcane Realm
// ============================================================

const WorldArcane = {
    generate(world) {
        const totalWidth = 10000;
        world.worldWidth = totalWidth;
        world.worldHeight = 800;

        world.sections = [
            { name: 'Crystal Gardens', startX: 0, endX: 2200 },
            { name: 'Arcane Library', startX: 2200, endX: 4200 },
            { name: 'Floating Temples', startX: 4200, endX: 6200 },
            { name: "Sovereign's Bridge", startX: 6200, endX: 8000 },
            { name: 'Arcane Throne', startX: 8000, endX: totalWidth },
        ];

        // Section 1: Crystal Gardens
        world.addPlatform(0, 550, 400, 170);
        world.addPlatform(200, 440, 120, 20);
        world.addPlatform(450, 380, 100, 20);
        world.addPlatform(500, 550, 300, 170);
        world.addPlatform(650, 460, 130, 20);
        world.addPlatform(880, 520, 200, 25);
        world.addPlatform(900, 380, 100, 20);
        world.addPlatform(1150, 460, 160, 25);
        world.addPlatform(1100, 320, 80, 20);
        world.addPlatform(1380, 540, 200, 180);
        world.addPlatform(1400, 400, 120, 20);
        world.addPlatform(1650, 480, 150, 25);
        world.addPlatform(1800, 550, 400, 170);
        world.addPlatform(1850, 380, 100, 20);
        world.addPlatform(2050, 300, 80, 20);

        // Section 2: Arcane Library
        world.addPlatform(2200, 530, 300, 190);
        world.addPlatform(2300, 420, 150, 20);
        world.addPlatform(2500, 350, 120, 20);
        world.addPlatform(2600, 530, 250, 190);
        world.addPlatform(2700, 440, 130, 20);
        world.addPlatform(2920, 500, 180, 25);
        world.addPlatform(2950, 370, 100, 20);
        world.addPlatform(3180, 450, 150, 25);
        world.addPlatform(3150, 300, 120, 20);
        world.addPlatform(3400, 540, 250, 180);
        world.addPlatform(3450, 400, 100, 20);
        world.addPlatform(3700, 470, 160, 25);
        world.addPlatform(3900, 540, 300, 180);
        world.addPlatform(3950, 380, 120, 20);

        // Section 3: Floating Temples
        world.addPlatform(4200, 500, 180, 25);
        world.addPlatform(4450, 430, 140, 25);
        world.addPlatform(4650, 350, 120, 25);
        world.addPlatform(4850, 480, 160, 25);
        world.addPlatform(5050, 400, 130, 25);
        world.addPlatform(5250, 320, 100, 25);
        world.addPlatform(5400, 460, 180, 25);
        world.addPlatform(5650, 380, 140, 25);
        world.addPlatform(5850, 500, 200, 25);
        world.addPlatform(6050, 420, 150, 25);

        // Section 4: Sovereign's Bridge
        world.addPlatform(6200, 520, 250, 200);
        world.addPlatform(6350, 420, 120, 20);
        world.addPlatform(6550, 480, 180, 25);
        world.addPlatform(6520, 350, 100, 20);
        world.addPlatform(6800, 440, 150, 25);
        world.addPlatform(7000, 520, 200, 200);
        world.addPlatform(7050, 360, 120, 20);
        world.addPlatform(7300, 480, 180, 25);
        world.addPlatform(7500, 400, 120, 25);
        world.addPlatform(7700, 540, 300, 180);
        world.addPlatform(7750, 380, 100, 20);

        // Section 5: Arcane Throne (Boss)
        world.addPlatform(8000, 550, 2000, 170);
        world.addPlatform(8100, 420, 160, 20);
        world.addPlatform(8400, 420, 160, 20);
        world.addPlatform(8700, 420, 160, 20);
        world.addPlatform(9000, 420, 160, 20);
        world.addPlatform(9300, 420, 160, 20);
        world.addPlatform(8250, 300, 120, 20);
        world.addPlatform(8600, 300, 120, 20);
        world.addPlatform(8950, 300, 120, 20);

        // Hazards: spell circles (timed damage)
        world.addHazard(4750, 460, 40, 20, 'spike', 18);
        world.addHazard(5350, 440, 40, 20, 'spike', 18);
        world.addHazard(6700, 460, 40, 20, 'spike', 18);

        // === ENEMIES ===
        // Section 1
        EnemySystem.spawn('magic_sprite', 400, 350, 3);
        EnemySystem.spawn('magic_sprite', 750, 400, 3);
        EnemySystem.spawn('crystal_beast', 1100, 420, 3);
        EnemySystem.spawn('magic_sprite', 1500, 360, 3);
        EnemySystem.spawn('shadow_mage', 1900, 500, 3);

        // Section 2
        EnemySystem.spawn('shadow_mage', 2400, 480, 3);
        EnemySystem.spawn('crystal_beast', 2800, 460, 3);
        EnemySystem.spawn('magic_sprite', 3100, 390, 3);
        EnemySystem.spawn('arcane_golem', 3500, 480, 3);
        EnemySystem.spawn('shadow_mage', 3800, 490, 3);

        // Section 3
        EnemySystem.spawn('magic_sprite', 4400, 370, 3);
        EnemySystem.spawn('crystal_beast', 4700, 420, 3);
        EnemySystem.spawn('shadow_mage', 5100, 340, 3);
        EnemySystem.spawn('arcane_golem', 5500, 400, 3);
        EnemySystem.spawn('magic_sprite', 5800, 440, 3);

        // Section 4
        EnemySystem.spawn('arcane_golem', 6400, 460, 3);
        EnemySystem.spawn('shadow_mage', 6700, 380, 3);
        EnemySystem.spawn('crystal_beast', 7100, 440, 3);
        EnemySystem.spawn('arcane_golem', 7400, 450, 3);
        EnemySystem.spawn('shadow_mage', 7800, 490, 3);

        // Collectibles
        for (let i = 0; i < 40; i++) {
            const cx = 200 + i * 240;
            const cy = Utils.rand(260, 470);
            world.addCollectible(cx, cy, 'coin');
        }
        world.addCollectible(600, 320, 'health');
        world.addCollectible(2600, 300, 'health');
        world.addCollectible(4900, 290, 'health');
        world.addCollectible(6600, 310, 'health');
        world.addCollectible(7900, 330, 'health');
        world.addCollectible(8500, 370, 'health');
        world.addCollectible(1300, 280, 'mana');
        world.addCollectible(3300, 260, 'mana');
        world.addCollectible(5600, 330, 'mana');
        world.addCollectible(7600, 340, 'mana');
        world.addCollectible(1800, 330, 'essence');
        world.addCollectible(3600, 330, 'essence');
        world.addCollectible(5200, 280, 'essence');
        world.addCollectible(7200, 350, 'essence');

        // Exit portal
        world.addPortal(9600, 450, false, { r: 180, g: 100, b: 255 });
    },

    drawDecorations(ctx, cameraX) {
        const t = Sprites.time;

        // Floating crystals
        for (let i = 0; i < 15; i++) {
            const cx = i * 650 + 200;
            if (cx < cameraX - 100 || cx > cameraX + 1400) continue;

            const cy = 300 + Math.sin(t * 1.2 + i * 1.5) * 20;
            const hue = 260 + (i * 37) % 60;
            const rot = t * 0.5 + i;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.fillStyle = Utils.hsl(hue, 60, 55, 0.6);
            ctx.shadowColor = Utils.hsl(hue, 60, 55); ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(0, -12); ctx.lineTo(-6, 0); ctx.lineTo(0, 12); ctx.lineTo(6, 0);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();
        }

        // Rune circles on ground
        for (let i = 0; i < 8; i++) {
            const rx = i * 1200 + 500;
            if (rx < cameraX - 200 || rx > cameraX + 1500) continue;

            ctx.save();
            ctx.translate(rx, 540);
            ctx.strokeStyle = Utils.hsl(280, 60, 50, 0.2 + Math.sin(t * 2 + i) * 0.1);
            ctx.lineWidth = 1.5;
            // Outer ring
            ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
            // Inner ring
            ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
            // Cross
            ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 30); ctx.stroke();
            // Rotating symbols
            for (let s = 0; s < 4; s++) {
                const a = t * 0.3 + s * Math.PI / 2;
                const sx = Math.cos(a) * 24;
                const sy = Math.sin(a) * 24;
                ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
        }

        // Floating books
        for (let i = 0; i < 5; i++) {
            const bx = i * 1900 + 800;
            if (bx < cameraX - 100 || bx > cameraX + 1400) continue;

            const by = 280 + Math.sin(t * 0.8 + i * 2) * 25;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(Math.sin(t * 0.5 + i) * 0.15);
            // Book
            ctx.fillStyle = '#4a3060';
            ctx.fillRect(-8, -6, 16, 12);
            ctx.fillStyle = '#6a4080';
            ctx.fillRect(-7, -5, 7, 10);
            // Spine
            ctx.fillStyle = '#8a5090';
            ctx.fillRect(-8, -6, 2, 12);
            // Glow
            ctx.fillStyle = 'rgba(180,120,255,0.15)';
            ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }

        // Magic energy streams
        ctx.strokeStyle = 'rgba(180,100,255,0.12)';
        ctx.lineWidth = 2;
        for (let s = 0; s < 3; s++) {
            ctx.beginPath();
            const sy = 150 + s * 120;
            for (let x = cameraX - 50; x < cameraX + 1400; x += 15) {
                const y = sy + Math.sin(x * 0.004 + t * 0.7 + s * 2) * 50;
                if (x === cameraX - 50) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Magical fireflies
        for (let i = 0; i < 12; i++) {
            const fx = ((i * 311 + t * 12) % 1400) + cameraX - 100;
            const fy = 200 + Math.sin(t * 1.5 + i * 1.7) * 150;
            const hue = 270 + (i * 31) % 50;
            ctx.fillStyle = Utils.hsl(hue, 80, 70, 0.4 + Math.sin(t * 3 + i * 2) * 0.3);
            ctx.beginPath();
            ctx.arc(fx, fy, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
};
