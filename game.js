(() => {
  const WORLD_WIDTH = 2200;
  const WORLD_HEIGHT = 720;
  const PLAYER_SPEED = 245;
  const JUMP_SPEED = 700;
  const MAX_JUMPS = 2;

  class ArenaScene extends Phaser.Scene {
    constructor() { super("ArenaScene"); }
    create() {
      this.touch = touch;
      this.createTextures();
      this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.setBackgroundColor("#8bd5ed");

      this.add.rectangle(WORLD_WIDTH / 2, 360, WORLD_WIDTH, 720, 0x8bd5ed).setDepth(-10);
      this.add.circle(1800, 105, 48, 0xffe28a).setDepth(-9);
      this.createScenery();

      this.platforms = this.physics.add.staticGroup();
      this.addPlatform(0, 660, WORLD_WIDTH, 60);
      // Lower, reachable stepping platforms with a few higher challenge ledges.
      this.addPlatform(310, 550, 250, 24);
      this.addPlatform(690, 465, 240, 24);
      this.addPlatform(1040, 555, 270, 24);
      this.addPlatform(1430, 455, 250, 24);
      this.addPlatform(1810, 545, 260, 24);
      this.addPlatform(520, 365, 150, 20);
      this.addPlatform(1250, 345, 160, 20);
      this.addPlatform(1690, 330, 150, 20);

      this.player = this.physics.add.sprite(150, 570, "hero");
      this.player.setCollideWorldBounds(true);
      this.player.setBounce(0.02);
      this.player.setDragX(900);
      this.player.setMaxVelocity(PLAYER_SPEED, 850);
      this.physics.add.collider(this.player, this.platforms);
      this.player.body.setSize(28, 48).setOffset(10, 8);

      this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
      this.cameras.main.setDeadzone(150, 70);

      this.keys = this.input.keyboard.addKeys({
        left: Phaser.Input.Keyboard.KeyCodes.LEFT,
        right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
        a: Phaser.Input.Keyboard.KeyCodes.A,
        d: Phaser.Input.Keyboard.KeyCodes.D,
        jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
        up: Phaser.Input.Keyboard.KeyCodes.UP,
        w: Phaser.Input.Keyboard.KeyCodes.W
      });
      this.jumpQueued = false;
      this.jumpBufferMs = 0;
      this.coyoteMs = 0;
      this.jumpsUsed = 0;
      this.health = 100;
      this.updateHealth();
      this.add.text(24, 118, "WILDERNESS SURVIVAL", { fontFamily: "Arial", fontSize: "13px", fontStyle: "bold", color: "#17324a", letterSpacing: 2 }).setScrollFactor(0).setDepth(5);
      this.add.text(24, 139, "Reach higher ledges • Explore the wild", { fontFamily: "Arial", fontSize: "11px", color: "#31536a" }).setScrollFactor(0).setDepth(5);
    }
    createTextures() {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x27364b); g.fillRoundedRect(0, 0, 48, 58, 12);
      g.fillStyle(0xffd2a6); g.fillCircle(24, 15, 13);
      g.fillStyle(0x24243a); g.fillRoundedRect(10, 2, 29, 10, 5);
      g.fillStyle(0xffffff); g.fillCircle(19, 16, 2.5); g.fillCircle(29, 16, 2.5);
      g.fillStyle(0x172033); g.fillRect(20, 37, 4, 10);
      g.fillStyle(0xffcc4d); g.fillRoundedRect(13, 28, 22, 7, 3);
      g.generateTexture("hero", 48, 58); g.clear();

      g.fillStyle(0x476b49); g.fillRoundedRect(0, 0, 100, 30, 8);
      g.fillStyle(0x7fa66b); g.fillRoundedRect(0, 0, 100, 8, 5);
      g.generateTexture("platform", 100, 30); g.destroy();
    }
    createScenery() {
      const bg = this.add.graphics().setDepth(-5);
      for (let i = 0; i < 18; i++) {
        const x = i * 145 + 30;
        bg.fillStyle(i % 2 ? 0x6eaa87 : 0x579477, 0.55);
        bg.fillCircle(x, 570, 75 + (i % 3) * 12);
        bg.fillStyle(0x477b66, 0.8);
        bg.fillRect(x - 9, 570, 18, 90);
      }
      const far = this.add.graphics().setDepth(-6);
      far.fillStyle(0x72b6a0, 0.45);
      far.fillEllipse(600, 610, 900, 210);
      far.fillEllipse(1550, 620, 1100, 240);
    }
    addPlatform(x, y, width, height) {
      const p = this.add.tileSprite(x + width / 2, y + height / 2, width, height, "platform");
      this.physics.add.existing(p, true);
      this.platforms.add(p);
    }
    update(time, delta) {
      if (!this.player || !this.player.body) return;
      const body = this.player.body;
      const left = this.keys.left.isDown || this.keys.a.isDown || this.touch.left;
      const right = this.keys.right.isDown || this.keys.d.isDown || this.touch.right;
      const keyboardJump = Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
        Phaser.Input.Keyboard.JustDown(this.keys.up) ||
        Phaser.Input.Keyboard.JustDown(this.keys.w);
      if (keyboardJump || this.jumpQueued) this.jumpBufferMs = 160;
      this.jumpQueued = false;
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - delta);
      const grounded = body.onFloor() || body.blocked.down || body.touching.down;
      if (grounded) {
        this.coyoteMs = 140;
        this.jumpsUsed = 0;
      } else {
        this.coyoteMs = Math.max(0, this.coyoteMs - delta);
      }
      if (left && !right) { this.player.setVelocityX(-PLAYER_SPEED); this.player.setFlipX(true); }
      else if (right && !left) { this.player.setVelocityX(PLAYER_SPEED); this.player.setFlipX(false); }
      // First jump works from any platform edge; the second jump is available in mid-air.
      if (this.jumpBufferMs > 0 && (grounded || this.coyoteMs > 0 || this.jumpsUsed < MAX_JUMPS)) {
        this.player.setVelocityY(-JUMP_SPEED);
        this.jumpsUsed = grounded || this.coyoteMs > 0 ? 1 : this.jumpsUsed + 1;
        this.jumpBufferMs = 0;
        this.coyoteMs = 0;
      }
    }
    updateHealth() {
      const value = document.getElementById("health-value");
      const fill = document.getElementById("health-fill");
      if (value) value.textContent = String(this.health);
      if (fill) fill.style.width = this.health + "%";
    }
  }

  const touch = { left: false, right: false, jump: false };
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game-container",
    backgroundColor: "#8bd5ed",
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: 960, height: 620 },
    physics: { default: "arcade", arcade: { gravity: { y: 1250 }, debug: false } },
    render: { antialias: true, pixelArt: false },
    scene: [ArenaScene]
  });

  document.querySelectorAll("[data-control]").forEach(button => {
    const key = button.dataset.control;
    const down = event => { event.preventDefault(); if (key === "jump") game.scene.getScene("ArenaScene").jumpQueued = true; else touch[key] = true; button.classList.add("active"); };
    const up = event => { event.preventDefault(); if (key !== "jump") touch[key] = false; button.classList.remove("active"); };
    button.addEventListener("pointerdown", down);
    ["pointerup", "pointercancel", "pointerleave"].forEach(name => button.addEventListener(name, up));
  });

  const overlay = document.getElementById("pause-overlay");
  document.getElementById("pause-button").addEventListener("click", () => {
    overlay.classList.remove("hidden"); game.scene.pause("ArenaScene");
  });
  document.getElementById("resume-button").addEventListener("click", () => {
    overlay.classList.add("hidden"); game.scene.resume("ArenaScene");
  });
  document.getElementById("restart-button").addEventListener("click", () => {
    overlay.classList.add("hidden"); game.scene.stop("ArenaScene"); game.scene.start("ArenaScene");
  });
  window.addEventListener("contextmenu", event => event.preventDefault());
})();