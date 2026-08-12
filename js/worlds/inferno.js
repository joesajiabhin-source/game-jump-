// ============================================================
// REALM WALKER — World 3: Inferno
// ============================================================

const WorldInferno = {
    generate(world) {
        const totalWidth = 9500;
        world.worldWidth = totalWidth;
        world.worldHeight = 750;

        world.sections = [
            { name: 'Scorched Wastes', startX: 0, endX: 2000 },
            { name: 'Lava Rivers', startX: 2000, endX: 4000 },
            { name: 'Burning Fortress', startX: 4000, endX: 6000 },
            { name: 'Volcanic Core', startX: 6000, endX: 7800 },
            { name: 'Inferno Throne', startX: 7800, endX: totalWidth },
        ];

        // Section 1: Scorched Wastes
        world.addPlatform(0, 580, 500, 140);
        world.addPlatform(600, 560, 350, 160);
        world.addPlatform(300, 460, 120, 20);
        world.addPlatform(550, 380, 100, 20);
        world.addPlatform(800, 440, 150, 20);
        world.addPlatform(1050, 570, 300, 150);
        world.addPlatform(1150, 400, 120, 20);
        world.addPlatform(1400, 500, 200, 20);
        world.addPlatform(1650, 560, 350, 160);
        world.addPlatform(1700, 420, 100, 20);
        world.addPlatform(1900, 340, 80, 20);

        // Section 2: Lava Rivers
        world.addPlatform(2050, 500, 200, 25);
        world.addPlatform(2350, 460, 150, 25);
        world.addPlatform(2600, 520, 180, 25);
        world.addPlatform(2850, 440, 130, 25);
        world.addPlatform(3050, 500, 160, 25);
        world.addPlatform(3300, 420, 120, 25);
        world.addPlatform(3500, 500, 200, 25);
        world.addPlatform(3750, 440, 150, 25);

        // Lava hazards
        world.addHazard(2000, 630, 2000, 90, 'lava', 25);

        // Section 3: Burning Fortress
        world.addPlatform(4000, 560, 400, 160);
        world.addPlatform(4200, 430, 150, 20);
        world.addPlatform(4450, 360, 120, 20);
        world.addPlatform(4500, 560, 300, 160);
        world.addPlatform(4650, 440, 130, 20);
        world.addPlatform(4850, 500, 180, 20);
        world.addPlatform(4900, 560, 400, 160);
        world.addPlatform(5100, 380, 120, 20);
        world.addPlatform(5300, 300, 100, 20);
        world.addPlatform(5500, 420, 200, 20);
        world.addPlatform(5400, 560, 600, 160);
        world.addPlatform(5750, 460, 150, 20);

        // Fire geysers
        world.addHazard(4350, 540, 30, 20, 'geyser', 20);
        world.addHazard(5200, 540, 30, 20, 'geyser', 20);
        world.addHazard(5600, 540, 30, 20, 'geyser', 20);

        // Section 4: Volcanic Core
        world.addPlatform(6000, 540, 300, 180);
        world.addPlatform(6150, 420, 120, 20);
        world.addPlatform(6350, 500, 180, 25);
        world.addPlatform(6600, 440, 140, 25);
        world.addPlatform(6800, 520, 200, 25);
        world.addPlatform(7000, 400, 120, 25);
        world.addPlatform(7200, 480, 160, 25);
        world.addPlatform(7400, 540, 200, 180);
        world.addPlatform(7500, 380, 100, 25);
        world.addPlatform(7650, 460, 150, 25);

        // More lava
        world.addHazard(6300, 640, 1200, 80, 'lava', 25);

        // Spikes
        world.addHazard(6500, 530, 80, 10, 'spike', 20);
        world.addHazard(7100, 530, 60, 10, 'spike', 20);

        // Section 5: Inferno Throne (Boss)
        world.addPlatform(7800, 560, 1700, 160);
        world.addPlatform(7900, 430, 150, 20);
        world.addPlatform(8200, 430, 150, 20);
        world.addPlatform(8500, 430, 150, 20);
        world.addPlatform(8800, 430, 150, 20);
        world.addPlatform(8050, 310, 120, 20);
        world.addPlatform(8400, 310, 120, 20);

        // === ENEMIES ===
        // Section 1
        EnemySystem.spawn('fire_imp', 400, 530, 2);
        EnemySystem.spawn('lava_slime', 800, 520, 2);
        EnemySystem.spawn('fire_imp', 1200, 530, 2);
        EnemySystem.spawn('flame_skull', 1500, 380, 2);
        EnemySystem.spawn('fire_imp', 1800, 520, 2);

        // Section 2
        EnemySystem.spawn('lava_slime', 2200, 420, 2);
        EnemySystem.spawn('flame_skull', 2500, 370, 2);
        EnemySystem.spawn('fire_imp', 2900, 400, 2);
        EnemySystem.spawn('magma_beast', 3400, 450, 2);
        EnemySystem.spawn('flame_skull', 3700, 370, 2);

        // Section 3
        EnemySystem.spawn('fire_imp', 4300, 520, 2);
        EnemySystem.spawn('lava_slime', 4700, 520, 2);
        EnemySystem.spawn('magma_beast', 5000, 510, 2);
        EnemySystem.spawn('flame_skull', 5400, 360, 2);
        EnemySystem.spawn('fire_imp', 5700, 520, 2);

        // Section 4
        EnemySystem.spawn('magma_beast', 6400, 480, 2);
        EnemySystem.spawn('flame_skull', 6700, 370, 2);
        EnemySystem.spawn('fire_imp', 7000, 510, 2);
        EnemySystem.spawn('lava_slime', 7300, 500, 2);
        EnemySystem.spawn('magma_beast', 7600, 490, 2);

        // Collectibles
        for (let i = 0; i < 35; i++) {
            const cx = 200 + i * 260;
            const cy = Utils.rand(280, 500);
            world.addCollectible(cx, cy, 'coin');
        }
        world.addCollectible(900, 360, 'health');
        world.addCollectible(2800, 380, 'health');
        world.addCollectible(5100, 340, 'health');
        world.addCollectible(7300, 340, 'health');
        world.addCollectible(7700, 340, 'health');
        world.addCollectible(1600, 380, 'mana');
        world.addCollectible(3600, 380, 'mana');
        world.addCollectible(5800, 380, 'mana');
        world.addCollectible(3200, 360, 'essence');
        world.addCollectible(5500, 360, 'essence');
        world.addCollectible(7500, 340, 'essence');

        // Exit portal
        world.addPortal(9100, 460, false, { r: 255, g: 100, b: 50 });
    },

    drawDecorations(ctx, cameraX) {
        const t = Sprites.time;

        // Chains hanging from top
        for (let i = 0; i < 8; i++) {
            const cx = i * 1200 + 300;
            if (cx < cameraX - 100 || cx > cameraX + 1400) continue;

            ctx.strokeStyle = '#444';
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let y = 0; y < 300; y += 12) {
                const x = cx + Math.sin(y * 0.08 + t * 0.3) * 5;
                if (y === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Fire particles from hazards
        for (let i = 0; i < 6; i++) {
            const fx = ((i * 431 + t * 30) % 1400) + cameraX - 100;
            const fy = 550 - Math.abs(Math.sin(t * 3 + i)) * 50;
            ctx.fillStyle = Utils.rgba(255, 100 + Math.sin(t * 5 + i) * 50, 0, 0.4);
            ctx.beginPath();
            ctx.arc(fx, fy, 2 + Math.sin(t * 6 + i) * 1, 0, Math.PI * 2);
            ctx.fill();
        }

        // Burning structures in background
        for (let i = 0; i < 5; i++) {
            const sx = i * 1800 + 400;
            if (sx < cameraX - 300 || sx > cameraX + 1600) continue;

            ctx.save();
            ctx.translate(sx, 560);
            ctx.fillStyle = '#221100';
            // Ruined tower
            ctx.fillRect(-15, -80, 30, 80);
            ctx.fillRect(-20, -90, 10, 15);
            ctx.fillRect(10, -85, 10, 10);
            // Window glow
            ctx.fillStyle = '#ff660088';
            ctx.fillRect(-8, -60, 6, 8);
            ctx.fillRect(2, -60, 6, 8);
            ctx.fillRect(-8, -40, 6, 8);
            ctx.fillRect(2, -40, 6, 8);
            // Fire on top
            ctx.fillStyle = '#ff6600';
            for (let f = 0; f < 3; f++) {
                const fh = 10 + Math.sin(t * 8 + f + i) * 5;
                ctx.beginPath();
                ctx.moveTo(-10 + f * 8, -90);
                ctx.quadraticCurveTo(-10 + f * 8 + 3, -90 - fh, -10 + f * 8 + 6, -90);
                ctx.fill();
            }
            ctx.restore();
        }
    }
};
