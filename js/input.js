// ============================================================
// REALM WALKER — Input Handler
// ============================================================

const Input = {
    keys: {},
    justPressed: {},
    justReleased: {},
    mouse: { x: 0, y: 0, down: false, clicked: false },
    _prevKeys: {},

    init(canvas) {
        this.canvas = canvas;

        window.addEventListener('keydown', e => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', e => {
            this.keys[e.code] = false;
        });

        canvas.addEventListener('mousemove', e => {
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
            this.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
        });

        canvas.addEventListener('mousedown', e => {
            this.mouse.down = true;
            this.mouse.clicked = true;
        });

        canvas.addEventListener('mouseup', e => {
            this.mouse.down = false;
        });

        // Touch support
        canvas.addEventListener('touchstart', e => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = (touch.clientX - rect.left) * (canvas.width / rect.width);
            this.mouse.y = (touch.clientY - rect.top) * (canvas.height / rect.height);
            this.mouse.down = true;
            this.mouse.clicked = true;
        }, { passive: false });

        canvas.addEventListener('touchmove', e => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = (touch.clientX - rect.left) * (canvas.width / rect.width);
            this.mouse.y = (touch.clientY - rect.top) * (canvas.height / rect.height);
        }, { passive: false });

        canvas.addEventListener('touchend', e => {
            this.mouse.down = false;
        });

        // Prevent context menu
        canvas.addEventListener('contextmenu', e => e.preventDefault());
    },

    update() {
        this.justPressed = {};
        this.justReleased = {};
        for (const key in this.keys) {
            if (this.keys[key] && !this._prevKeys[key]) this.justPressed[key] = true;
            if (!this.keys[key] && this._prevKeys[key]) this.justReleased[key] = true;
        }
        this._prevKeys = { ...this.keys };
        this.mouse.clicked = false;
    },

    // Helpers
    isDown(code) { return !!this.keys[code]; },
    wasPressed(code) { return !!this.justPressed[code]; },
    wasReleased(code) { return !!this.justReleased[code]; },

    // Game actions
    get left() { return this.isDown('ArrowLeft') || this.isDown('KeyA'); },
    get right() { return this.isDown('ArrowRight') || this.isDown('KeyD'); },
    get up() { return this.isDown('ArrowUp') || this.isDown('KeyW'); },
    get down() { return this.isDown('ArrowDown') || this.isDown('KeyS'); },
    get jump() { return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW'); },
    get jumpHeld() { return this.isDown('Space') || this.isDown('ArrowUp') || this.isDown('KeyW'); },
    get attack() { return this.wasPressed('KeyJ') || this.wasPressed('KeyZ'); },
    get special() { return this.wasPressed('KeyK') || this.wasPressed('KeyX'); },
    get dash() { return this.wasPressed('KeyL') || this.wasPressed('KeyC') || this.wasPressed('ShiftLeft'); },
    get interact() { return this.wasPressed('KeyE'); },
    get pause() { return this.wasPressed('Escape') || this.wasPressed('KeyP'); },
};
