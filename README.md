# SURVIVE X

A mobile-first 2D side-view survival arena prototype.

## v0.1 — Offline movement prototype

Included:
- Phaser 3 browser game
- Landscape-friendly responsive layout
- Side-view player with left/right movement, jumping and gravity
- Static platforms and a scrolling camera
- Touch controls for Android and keyboard controls for desktop
- Health HUD placeholder and pause/restart menu

Not included yet:
- Multiplayer, matchmaking or rooms
- Weapons, damage, pickups or survival rounds
- Accounts, database or progression

## Run

Open `index.html` in a modern browser with an internet connection (Phaser is loaded from jsDelivr CDN). For local development, serve this folder with any static HTTP server.

## Controls

- Move: A / D or Left / Right
- Jump: W / Up / Space
- Mobile: on-screen left, right and jump buttons

## Project direction

The next milestone is a small online test with two players using a server-authoritative Node.js + Socket.IO backend. Do not present offline prototype behavior as multiplayer.
