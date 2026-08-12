// ============================================================
// REALM WALKER — Progression System
// ============================================================

const Progression = {
    level: 1,
    xp: 0,
    xpToNext: 100,
    coins: 0,
    essence: 0,
    totalKills: 0,

    // Base stats (modified by level)
    baseMaxHp: 100,
    baseMaxMana: 50,
    baseAttack: 15,
    baseDefense: 5,

    // Current computed stats
    maxHp: 100,
    maxMana: 50,
    attack: 15,
    defense: 5,

    // Ability unlocks
    abilities: {
        dash: true,
        special: true,
        heavyAttack: false,  // Level 4
        doubleJump: false,   // Level 6
        manaRegen: false,    // Level 8
        criticalHit: false,  // Level 10
    },

    worldsCompleted: [false, false, false, false],
    currentWorld: 0,

    init() {
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;
        this.coins = 0;
        this.essence = 0;
        this.totalKills = 0;
        this.worldsCompleted = [false, false, false, false];
        this.currentWorld = 0;
        this.recalcStats();
    },

    addXP(amount) {
        this.xp += amount;
        while (this.xp >= this.xpToNext && this.level < 15) {
            this.xp -= this.xpToNext;
            this.level++;
            this.xpToNext = Math.floor(this.xpToNext * 1.4);
            this.onLevelUp();
        }
    },

    onLevelUp() {
        this.recalcStats();
        // Unlock abilities
        if (this.level >= 4) this.abilities.heavyAttack = true;
        if (this.level >= 6) this.abilities.doubleJump = true;
        if (this.level >= 8) this.abilities.manaRegen = true;
        if (this.level >= 10) this.abilities.criticalHit = true;

        // Visual feedback
        Camera.flash('#ffff44', 0.3);
        Camera.shake(5, 0.2);

        // Heal on level up
        if (Game && Game.player) {
            Game.player.hp = this.maxHp;
            Game.player.mana = this.maxMana;
        }
    },

    recalcStats() {
        const lvl = this.level;
        this.maxHp = this.baseMaxHp + (lvl - 1) * 15;
        this.maxMana = this.baseMaxMana + (lvl - 1) * 8;
        this.attack = this.baseAttack + (lvl - 1) * 4;
        this.defense = this.baseDefense + (lvl - 1) * 2;
    },

    addCoins(amount) {
        this.coins += amount;
    },

    addEssence(amount) {
        this.essence += amount;
    },

    completeWorld(index) {
        this.worldsCompleted[index] = true;
    },

    getXPProgress() {
        return this.xp / this.xpToNext;
    },

    // Get damage dealt factoring in level
    getDamage(baseDamage) {
        let dmg = baseDamage + this.attack * 0.5;
        if (this.abilities.criticalHit && Math.random() < 0.15) {
            dmg *= 2;
        }
        return Math.floor(dmg);
    },

    // Get damage received factoring in defense
    getDefendedDamage(rawDamage) {
        const reduction = this.defense / (this.defense + 20);
        return Math.max(1, Math.floor(rawDamage * (1 - reduction)));
    },
};
