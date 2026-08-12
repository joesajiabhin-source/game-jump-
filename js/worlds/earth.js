// ============================================================
// REALM WALKER — World 1: Earth / Verdant Wilds
// ============================================================

const WorldEarth = {
    generate(world) {
        const totalWidth = 8000;
        world.worldWidth = totalWidth;
        world.worldHeight = 720;

        world.sections = [
            { name: 'Enchanted Forest', startX: 0, endX: 2000 },
            { name: 'Ancient Ruins', startX: 2000, endX: 4000 },
            { name: 'Waterfall Valley', startX: 4000, endX: 5500 },
            { name: 'Moss Caves', startX: 5500, endX: 6800 },
            { name: 'Earth Temple', startX: 6800, endX: totalWidth },
        ];

        // === GROUND FLOOR ===
        world.addPlatform(0, 580, 800, 140);
        world.addPlatform(850, 580, 600, 140);
        world.addPlatform(1500, 560, 500, 160);

        // Section 1: Enchanted Forest
        world.addPlatform(180, 480, 120, 20);
        world.addPlatform(400, 420, 150, 20);
        world.addPlatform(600, 360, 100, 20);
        world.addPlatform(350, 300, 120, 20);
        world.addPlatform(800, 450, 160, 20);
        world.addPlatform(1050, 380, 130, 20);
        world.addPlatform(1300, 480, 200, 20);
        world.addPlatform(1600, 420, 140, 20);
        world.addPlatform(1800, 350, 100, 20);

        // Section 2: Ancient Ruins
        world.addPlatform(2000, 550, 400, 170);
        world.addPlatform(2500, 520, 300, 200);
        world.addPlatform(2100, 430, 180, 20);
        world.addPlatform(2350, 360, 120, 20);
        world.addPlatform(2550, 300, 150, 20);
        world.addPlatform(2800, 400, 200, 20);
        world.addPlatform(2900, 550, 300, 170);
        world.addPlatform(3100, 480, 120, 20);
        world.addPlatform(3300, 400, 140, 20);
        world.addPlatform(3500, 320, 100, 20);
        world.addPlatform(3650, 450, 200, 20);
        world.addPlatform(3900, 560, 200, 160);

        // Section 3: Waterfall Valley
        world.addPlatform(4000, 580, 300, 140);
        world.addPlatform(4150, 470, 100, 20);
        world.addPlatform(4350, 500, 150, 20);
        world.addPlatform(4550, 430, 120, 20);
        world.addPlatform(4400, 340, 100, 20);
        world.addPlatform(4700, 520, 200, 20);
        world.addPlatform(4950, 450, 140, 20);
        world.addPlatform(5100, 560, 400, 160);
        world.addPlatform(5200, 380, 100, 20);

        // Section 4: Moss Caves
        world.addPlatform(5500, 570, 350, 150);
        world.addPlatform(5600, 460, 120, 20);
        world.addPlatform(5800, 400, 150, 20);
        world.addPlatform(5950, 500, 100, 20);
        world.addPlatform(6100, 560, 250, 160);
        world.addPlatform(6200, 430, 120, 20);
        world.addPlatform(6400, 350, 160, 20);
        world.addPlatform(6550, 480, 200, 20);

        // Section 5: Earth Temple (Boss)
        world.addPlatform(6800, 570, 1200, 150);
        world.addPlatform(6900, 440, 150, 20);
        world.addPlatform(7200, 440, 150, 20);
        world.addPlatform(7500, 440, 150, 20);
        world.addPlatform(7050, 320, 120, 20);
        world.addPlatform(7350, 320, 120, 20);

        // === HAZARDS ===
        world.addHazard(1450, 570, 50, 10, 'spike', 15);
        world.addHazard(3200, 570, 100, 10, 'spike', 15);
        world.addHazard(4800, 570, 60, 10, 'spike', 15);

        // === ENEMIES ===
        // Section 1
        EnemySystem.spawn('slime', 500, 380, 0);
        EnemySystem.spawn('slime', 900, 540, 0);
        EnemySystem.spawn('moss_creature', 1200, 520, 0);
        EnemySystem.spawn('slime', 1700, 520, 0);

        // Section 2
        EnemySystem.spawn('moss_creature', 2200, 500, 0);
        EnemySystem.spawn('vine_monster', 2600, 470, 0);
        EnemySystem.spawn('slime', 2950, 510, 0);
        EnemySystem.spawn('stone_beast', 3400, 510, 0);
        EnemySystem.spawn('moss_creature', 3700, 510, 0);

        // Section 3
        EnemySystem.spawn('slime', 4200, 540, 0);
        EnemySystem.spawn('vine_monster', 4600, 480, 0);
        EnemySystem.spawn('moss_creature', 4800, 480, 0);
        EnemySystem.spawn('stone_beast', 5150, 520, 0);

        // Section 4
        EnemySystem.spawn('vine_monster', 5700, 520, 0);
        EnemySystem.spawn('stone_beast', 5950, 520, 0);
        EnemySystem.spawn('moss_creature', 6300, 520, 0);
        EnemySystem.spawn('slime', 6500, 520, 0);

        // === COLLECTIBLES ===
        // Coins scattered throughout
        for (let i = 0; i < 30; i++) {
            const cx = 300 + i * 250 + Utils.rand(-40, 40);
            const cy = Utils.rand(300, 520);
            world.addCollectible(cx, cy, 'coin');
        }
        // Health pickups
        world.addCollectible(1000, 340, 'health');
        world.addCollectible(3000, 360, 'health');
        world.addCollectible(5000, 400, 'health');
        world.addCollectible(6600, 300, 'health');
        // Mana pickups
        world.addCollectible(1500, 380, 'mana');
        world.addCollectible(3500, 280, 'mana');
        world.addCollectible(5300, 340, 'mana');
        // Essence
        world.addCollectible(2400, 320, 'essence');
        world.addCollectible(4500, 290, 'essence');
        world.addCollectible(6400, 310, 'essence');

        // === EXIT PORTAL (inactive until boss defeated) ===
        world.addPortal(7700, 470, false, { r: 80, g: 200, b: 100 });
    },

    // Draw Earth-specific foreground decorations
    drawDecorations(ctx, cameraX) {
        const t = Sprites.time;

        // Trees in foreground
        for (let i = 0; i < 20; i++) {
            const tx = i * 450 + 100;
            if (tx < cameraX - 200 || tx > cameraX + 1500) continue;

            ctx.save();
            ctx.translate(tx, 575);

            // Trunk
            const trunkH = 80 + (i % 3) * 30;
            ctx.fillStyle = '#3a2a15';
            ctx.fillRect(-5, -trunkH, 10, trunkH);
            // Branches
            ctx.strokeStyle = '#3a2a15';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, -trunkH * 0.6);
            ctx.quadraticCurveTo(20 + Math.sin(t + i) * 2, -trunkH * 0.7, 30, -trunkH * 0.5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, -trunkH * 0.8);
            ctx.quadraticCurveTo(-15 + Math.sin(t + i + 1) * 2, -trunkH * 0.9, -25, -trunkH * 0.7);
            ctx.stroke();

            // Canopy layers
            const colors = ['#2a5522', '#337733', '#2a6622'];
            for (let c = 0; c < 3; c++) {
                ctx.fillStyle = colors[c];
                const cSize = 30 - c * 3 + Math.sin(t * 0.5 + i + c) * 2;
                ctx.beginPath();
                ctx.arc((c - 1) * 12, -trunkH - 10 + c * 8, cSize, 0, Math.PI * 2);
                ctx.fill();
            }

            // Hanging vines
            if (i % 2 === 0) {
                ctx.strokeStyle = '#44882266';
                ctx.lineWidth = 2;
                for (let v = 0; v < 2; v++) {
                    const vx = (v - 0.5) * 20;
                    ctx.beginPath();
                    ctx.moveTo(vx, -trunkH + 20);
                    ctx.quadraticCurveTo(vx + Math.sin(t * 1.5 + v + i) * 8, -trunkH + 50, vx, -trunkH + 70);
                    ctx.stroke();
                }
            }

            ctx.restore();
        }

        // Glowing mushrooms
        for (let i = 0; i < 15; i++) {
            const mx = i * 550 + 200;
            if (mx < cameraX - 100 || mx > cameraX + 1400) continue;
            const my = 565;
            const pulse = 0.3 + Math.sin(t * 2 + i * 1.3) * 0.2;

            ctx.save();
            ctx.translate(mx, my);
            // Stem
            ctx.fillStyle = '#888866';
            ctx.fillRect(-2, -8, 4, 12);
            // Cap
            ctx.fillStyle = Utils.hsl(120 + i * 20, 60, 45);
            ctx.beginPath();
            ctx.ellipse(0, -10, 8, 6, 0, Math.PI, Math.PI * 2);
            ctx.fill();
            // Glow
            ctx.fillStyle = Utils.hsl(120 + i * 20, 60, 50, pulse);
            ctx.beginPath();
            ctx.arc(0, -10, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Floating leaves
        ctx.fillStyle = '#88cc44';
        for (let i = 0; i < 8; i++) {
            const lx = ((i * 337 + t * 20) % 1400) + cameraX - 100;
            const ly = 200 + Math.sin(t * 0.8 + i * 1.7) * 100;
            const rot = t * 0.5 + i;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(rot);
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, 4, 2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }
};
