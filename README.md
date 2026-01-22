# Neon City Open-World Demo

A browser-based open-world driving and on-foot prototype inspired by classic crime-sandbox gameplay. Explore a large procedural city, take on missions, evade police, and collect pickups.

## Run locally

```bash
python -m http.server 8000
```

Then open: `http://127.0.0.1:8000/index.html`

## Controls

### Keyboard + Mouse
- **WASD / Arrow keys**: Drive or walk
- **Space**: Brake (driving)
- **Shift**: Boost (driving) / Run (on foot)
- **T**: Enter/exit vehicle (when close)
- **R**: Change radio channel
- **Left click**: Shoot (on foot)

### Gamepad
- **Left stick**: Move/steer
- **A**: Accelerate / Run
- **B**: Brake
- **Y**: Enter/exit vehicle

## Gameplay highlights
- **Missions**: Checkpoints, speed runs, escape, collect pickups, timed rush.
- **Wanted system**: Police respond to collisions and gunfire.
- **Pickups**: Collect green drops for cash and ammo.
- **Safehouse**: Heal and reduce wanted level.

## Notes
- The radio uses a lightweight synthesized tone to avoid large audio assets.
- All visuals are procedural and self-contained for easy hosting.
