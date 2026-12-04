// VOIDFARER: game loop, state machine and screenshot presets.
// Loads the world, wires input/audio/render, runs at 60fps.
'use strict';

(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const world = createWorld();
  let last = performance.now();

  function drainEvents() {
    for (const ev of world.events) {
      if (ev === 'survey') AudioFX.survey();
      else if (ev === 'pickup') AudioFX.pickup();
      else if (ev === 'alarm') AudioFX.alarm();
      else if (ev === 'dock') AudioFX.dock();
      else if (ev === 'win') AudioFX.win();
      else if (ev === 'lose') AudioFX.lose();
      else if (ev === 'thrust') AudioFX.thrust();
    }
    world.events.length = 0;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const wp = Input.takeWaypoint();
    if (wp && world.state === 'playing') {
      // Convert screen click to world coordinates using the camera.
      const camX = Math.max(0, Math.min(CONFIG.worldWidth - CONFIG.canvasWidth, world.ship.x - CONFIG.canvasWidth / 2));
      const camY = Math.max(0, Math.min(CONFIG.worldHeight - CONFIG.canvasHeight, world.ship.y - CONFIG.canvasHeight / 2));
      world.waypoint = { x: camX + wp.screenX, y: camY + wp.screenY };
      AudioFX.scan();
    }
    stepWorld(world, Input.keys, dt);
    drainEvents();
    Renderer.render(ctx, world);
    requestAnimationFrame(frame);
  }

  function onStart() {
    AudioFX.unlock();
    if (world.state === 'title' || world.state === 'won' || world.state === 'lost') {
      const fresh = createWorld();
      // keep the same object identity for the probe handle
      Object.keys(world).forEach(function (k) { delete world[k]; });
      Object.assign(world, fresh);
      startGame(world);
    }
  }

  function onPause() {
    if (world.state === 'playing') world.state = 'paused';
    else if (world.state === 'paused') world.state = 'playing';
  }

  Input.attach(canvas, {
    onStart: onStart,
    onPause: onPause,
    onMute: function () { AudioFX.toggleMute(); },
    onClick: function () { AudioFX.unlock(); },
  });

  // ---- screenshot presets (?shot=start|play|survey|win) ----
  // Each preset puts the game's own state into a representative frame;
  // every pixel is a real render of this code.
  function applyShot(shot) {
    if (shot === 'start') {
      world.state = 'title';
      return;
    }
    startGame(world);
    if (shot === 'play') {
      // Mid-flight near Virelle, one planet surveyed, some resources banked.
      world.ship.x = 1050; world.ship.y = 950;
      world.ship.angle = -0.6;
      world.ship.fuel = 82; world.ship.hull = 94;
      world.resources.ore = 20; world.resources.data = 15; world.resources.credits = 250;
      world.surveyed.virelle = true;
      world.scanned = 1;
      addLog(world, 'Surveyed Virelle — +15 DATA, +20 ORE. Verdant world — breathable air, rich topsoil.');
    } else if (shot === 'survey') {
      // Deep in the survey: 4 planets charted, scanning Pyralis beside the
      // asteroid belt — ship, planet, scan ring, asteroids, log in one frame.
      world.ship.x = 3150; world.ship.y = 2450;
      world.ship.angle = 0.4;
      world.ship.fuel = 61; world.ship.hull = 88;
      world.resources.ore = 65; world.resources.data = 65; world.resources.credits = 975;
      world.surveyed.virelle = true; world.surveyed.kethra = true;
      world.surveyed.glaciem = true; world.surveyed.nymara = true;
      world.scanned = 4;
      world.surveyTarget = PLANETS[3];
      world.surveyProgress = 0.5;
      addLog(world, 'Surveyed Virelle — +15 DATA, +20 ORE. Verdant world — breathable air, rich topsoil.');
      addLog(world, 'Surveyed Kethra — +15 DATA, +30 ORE. Desert world — buried alloy veins under the dunes.');
      addLog(world, 'Salvaged a fuel canister — +25 FUEL.');
      addLog(world, 'Surveyed Glaciem — +20 DATA, +10 ORE. Ice world — frozen oceans hide old signals.');
      addLog(world, 'Surveyed Nymara — +25 DATA, +10 ORE. Ocean world — deep trenches, strange currents.');
    } else if (shot === 'win') {
      // Victory frame: all planets surveyed, full log.
      for (const p of PLANETS) world.surveyed[p.id] = true;
      world.surveyed.echo9 = true; world.surveyed.beacon = true;
      world.resources.ore = 110; world.resources.data = 135; world.resources.credits = 1900;
      world.scanned = 8;
      world.ship.x = 2400; world.ship.y = 3200;
      world.state = 'won';
      addLog(world, 'Surveyed Nymara — +25 DATA, +10 ORE. Ocean world — deep trenches, strange currents.');
      addLog(world, 'Surveyed Glaciem — +20 DATA, +10 ORE. Ice world — frozen oceans hide old signals.');
      addLog(world, 'Surveyed the Ancient Beacon — +20 DATA. A beacon older than any chart.');
      addLog(world, 'Surveyed Theros — +30 DATA, +15 ORE. Ringed gas giant — storms the size of moons.');
      addLog(world, 'SURVEY COMPLETE — the Auralis system is fully charted.');
    }
  }

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) applyShot(shot);

  // Probe handle for automated play-testing.
  window.__game = { world: world, startGame: startGame, CONFIG: CONFIG };

  requestAnimationFrame(frame);
})();
