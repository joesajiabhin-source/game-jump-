// ============================================================
// REALM WALKER — World 2: Blue Galaxy
// ============================================================

const WorldGalaxy = {
    generate(world) {
        const totalWidth = 9000;
        world.worldWidth = totalWidth;
        world.worldHeight = 800;

        world.sections = [
            { name: 'Nebula Outskirts', startX: 0, endX: 2000 },
            { name: 'Asteroid Belt', startX: 2000, endX: 4000 },
            { name: 'Stardust Fields', startX: 4000, endX: 6000 },
            { name: 'Void Crossing', startX: 6000, endX: 7500 },
            { name: 'Cosmic Sanctum', startX: 7500, endX: totalWidth },
        ];

        // Floating platforms - no solid ground!
        // Section 1: Nebula Outskirts
        world.addPlatform(100, 500, 200, 25);
        world.addPlatform(380, 450, 150, 25);
        world.addPlatform(600, 400, 120, 25);
        world.addPlatform(800, 480, 180, 25);
        world.addPlatform(500, 300, 100, 25);
        world.addPlatform(1050, 380, 150, 25);
        world.addPlatform(1250, 320, 120, 25);
        world.addPlatform(1450, 450, 160, 25);
        world.addPlatform(1700, 380, 140, 25);
        world.addPlatform(1850, 500, 150, 25);
        world.addPlatform(1600, 260, 100, 25);

        // Section 2: Asteroid Belt
        world.addPlatform(2050, 420, 130, 25);
        world.addPlatform(2250, 350, 110, 25);
        world.addPlatform(2450, 480, 150, 25);
        world.addPlatform(2650, 380, 100, 25);
        world.addPlatform(2800, 300, 120, 25);
        world.addPlatform(2550, 250, 80, 25);
        world.addPlatform(3000, 440, 160, 25);
        world.addPlatform(3200, 360, 120, 25);
        world.addPlatform(3400, 500, 140, 25);
        world.addPlatform(3600, 420, 130, 25);
        world.addPlatform(3800, 340, 110, 25);

        // Section 3: Stardust Fields
        world.addPlatform(4000, 460, 200, 25);
        world.addPlatform(4250, 380, 120, 25);
        world.addPlatform(4450, 300, 100, 25);
        world.addPlatform(4600, 440, 180, 25);
        world.addPlatform(4850, 360, 130, 25);
        world.addPlatform(5050, 280, 100, 25);
        world.addPlatform(5200, 460, 160, 25);
        world.addPlatform(5400, 380, 140, 25);
        world.addPlatform(5600, 500, 150, 25);
        world.addPlatform(5800, 400, 120, 25);

        // Section 4: Void Crossing
        world.addPlatform(6000, 450, 140, 25);
        world.addPlatform(6200, 350, 100, 25);
        world.addPlatform(6400, 480, 160, 25);
        world.addPlatform(6600, 380, 120, 25);
        world.addPlatform(6800, 300, 100, 25);
        world.addPlatform(7000, 440, 180, 25);
        world.addPlatform(7200, 360, 140, 25);

        // Section 5: Cosmic Sanctum (Boss)
        world.addPlatform(7500, 480, 250, 30);
        world.addPlatform(7800, 480, 200, 30);
        world.addPlatform(8100, 480, 200, 30);
        world.addPlatform(8400, 480, 200, 30);
        world.addPlatform(7650, 350, 120, 25);
        world.addPlatform(7950, 350, 120, 25);
        world.addPlatform(8250, 350, 120, 25);
        world.addPlatform(8550, 350, 120, 25);

        // === ENEMIES ===
        // Section 1
        EnemySystem.spawn('cosmic_slime', 500, 350, 1);
        EnemySystem.spawn('cosmic_slime', 900, 420, 1);
        EnemySystem.spawn('alien_drone', 1300, 280, 1);
        EnemySystem.spawn('cosmic_slime', 1700, 330, 1);

        // Section 2
        EnemySystem.spawn('void_orb', 2300, 300, 1);
        EnemySystem.spawn('alien_drone', 2700, 320, 1);
        EnemySystem.spawn('cosmic_slime', 3100, 390, 1);
        EnemySystem.spawn('nebula_beast', 3500, 360, 1);
        EnemySystem.spawn('void_orb', 3800, 280, 1);

        // Section 3
        EnemySystem.spawn('cosmic_slime', 4300, 330, 1);
        EnemySystem.spawn('alien_drone', 4700, 380, 1);
        EnemySystem.spawn('void_orb', 5100, 320, 1);
        EnemySystem.spawn('nebula_beast', 5500, 430, 1);

        // Section 4
        EnemySystem.spawn('alien_drone', 6300, 300, 1);
        EnemySystem.spawn('nebula_beast', 6700, 320, 1);
        EnemySystem.spawn('void_orb', 7100, 300, 1);

        // Collectibles
        for (let i = 0; i < 35; i++) {
            const cx = 250 + i * 250;
            const cy = Utils.rand(250, 420);
            world.addCollectible(cx, cy, 'coin');
        }
        world.addCollectible(1200, 260, 'health');
        world.addCollectible(3400, 280, 'health');
        world.addCollectible(5500, 320, 'health');
        world.addCollectible(7100, 280, 'health');
        world.addCollectible(800, 260, 'mana');
        world.addCollectible(2900, 250, 'mana');
        world.addCollectible(4800, 240, 'mana');
        world.addCollectible(2500, 210, 'essence');
        world.addCollectible(5000, 240, 'essence');
        world.addCollectible(7000, 260, 'essence');

        // Exit portal
        world.addPortal(8600, 390, false, { r: 80, g: 120, b: 255 });
    },

    drawDecorations(ctx, cameraX) {
        const t = Sprites.time;

        // Cosmic crystals on platforms
        for (let i = 0; i < 12; i++) {
            const cx = i * 700 + 300;
            if (cx < cameraX - 100 || cx > cameraX + 1400) continue;

            ctx.save();
            ctx.translate(cx, 460);
            // Crystal
            const hue = 220 + Math.sin(t + i) * 20;
            ctx.fillStyle = Utils.hsl(hue, 70, 55);
            ctx.shadowColor = Utils.hsl(hue, 70, 55); ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(0, -15); ctx.lineTo(-5, 0); ctx.lineTo(5, 0);
            ctx.closePath(); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();
        }

        // Floating energy streams
        ctx.strokeStyle = 'rgba(100,150,255,0.15)';
        ctx.lineWidth = 3;
        for (let s = 0; s < 4; s++) {
            ctx.beginPath();
            const sy = 200 + s * 100;
            for (let x = cameraX - 100; x < cameraX + 1400; x += 20) {
                const y = sy + Math.sin(x * 0.005 + t * 0.5 + s) * 40;
                if (x === cameraX - 100) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Twinkling foreground stars
        for (let i = 0; i < 10; i++) {
            const sx = ((i * 271 + t * 5) % 1400) + cameraX - 100;
            const sy = Utils.noise(i * 0.5, 99) * 600 + 50;
            const blink = 0.3 + Math.sin(t * 4 + i * 2.3) * 0.3;
            ctx.fillStyle = Utils.rgba(180, 200, 255, blink);
            ctx.beginPath();
            ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
};
