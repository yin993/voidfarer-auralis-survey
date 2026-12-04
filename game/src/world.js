// VOIDFARER: world state and simulation. No DOM access here — the logic
// harness loads this file in Node and drives it directly.
'use strict';

function dist(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function makeAsteroids() {
  const out = [];
  let seed = 1234567;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  for (const belt of ASTEROID_BELTS) {
    for (let i = 0; i < belt.count; i++) {
      const a = rnd() * Math.PI * 2;
      const r = belt.radius * (0.55 + rnd() * 0.45);
      out.push({
        x: belt.cx + Math.cos(a) * r,
        y: belt.cy + Math.sin(a) * r,
        radius: 14 + rnd() * 18,
        vx: (rnd() - 0.5) * 0.3,
        vy: (rnd() - 0.5) * 0.3,
        rot: rnd() * Math.PI * 2,
        rotSpeed: (rnd() - 0.5) * 0.02,
        seed: rnd(),
      });
    }
  }
  return out;
}

function createWorld() {
  const world = {
    time: 0,
    state: 'title', // title | playing | paused | won | lost
    loseReason: '',
    ship: {
      x: 2400, y: 3200, vx: 0, vy: 0, angle: -Math.PI / 2,
      hull: CONFIG.startHull, fuel: CONFIG.startFuel,
    },
    resources: { ore: 0, data: 0, credits: 0 },
    surveyed: {},       // planet/site id -> true
    surveyTarget: null, // body being surveyed right now
    surveyProgress: 0,  // seconds of continuous survey on target
    dockedAt: null,
    log: [],            // { t, text } discovery log, newest first
    asteroids: makeAsteroids(),
    salvage: SALVAGE.map(function (s) { return { x: s.x, y: s.y, kind: s.kind, amount: s.amount, taken: false }; }),
    stars: [],
    events: [],         // sound/event names emitted this step, drained by main.js
    thrusting: false,
    waypoint: null,     // { x, y } autopilot target from mouse click
    scanned: 0,
  };

  // Background starfield (deterministic, for rendering).
  let seed = 987654;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  for (let i = 0; i < 520; i++) {
    world.stars.push({ x: rnd() * CONFIG.worldWidth, y: rnd() * CONFIG.worldHeight, r: 0.5 + rnd() * 1.6, tw: rnd() * Math.PI * 2 });
  }
  return world;
}

function addLog(world, text) {
  world.log.unshift({ t: world.time, text: text });
  if (world.log.length > 8) world.log.length = 8;
}

function allBodies() {
  return PLANETS.concat(SITES);
}

function nearestBody(world, x, y) {
  let best = null, bestD = Infinity;
  for (const b of allBodies()) {
    const d = dist(x, y, b.x, b.y) - b.radius;
    if (d < bestD) { bestD = d; best = b; }
  }
  return { body: best, edgeDist: bestD };
}

function surveyBody(world, body) {
  world.surveyed[body.id] = true;
  world.resources.data += body.data;
  if (body.ore) world.resources.ore += body.ore;
  world.resources.credits += body.data * 10 + (body.ore || 0) * 5;
  world.scanned++;
  addLog(world, 'Surveyed ' + body.name + ' — +' + body.data + ' DATA' + (body.ore ? ', +' + body.ore + ' ORE' : '') + '. ' + body.blurb);
  world.events.push('survey');
  checkWin(world);
}

function checkWin(world) {
  if (world.state !== 'playing') return;
  const allPlanets = PLANETS.every(function (p) { return world.surveyed[p.id]; });
  if (allPlanets && world.resources.data >= CONFIG.winDataNeeded) {
    world.state = 'won';
    addLog(world, 'SURVEY COMPLETE — the Auralis system is fully charted.');
    world.events.push('win');
  }
}

function stepWorld(world, input, dt) {
  if (world.state !== 'playing') return;
  world.time += dt;
  const ship = world.ship;
  world.thrusting = false;
  world.dockedAt = null;

  // --- steering ---
  if (input.left) ship.angle -= CONFIG.turnSpeed;
  if (input.right) ship.angle += CONFIG.turnSpeed;

  // --- autopilot: click a point on the map and the ship flies there ---
  if (world.waypoint) {
    const d = dist(ship.x, ship.y, world.waypoint.x, world.waypoint.y);
    if (d < 30) { world.waypoint = null; }
    else {
      const want = Math.atan2(world.waypoint.y - ship.y, world.waypoint.x - ship.x);
      let diff = want - ship.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ship.angle += Math.max(-CONFIG.turnSpeed, Math.min(CONFIG.turnSpeed, diff));
      input.up = true;
    }
  }

  // --- thrust ---
  if (input.up && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * CONFIG.thrustAccel;
    ship.vy += Math.sin(ship.angle) * CONFIG.thrustAccel;
    ship.fuel = Math.max(0, ship.fuel - CONFIG.fuelDrainThrust);
    world.thrusting = true;
    if (Math.floor(world.time * 10) % 6 === 0) world.events.push('thrust');
  }
  ship.fuel = Math.max(0, ship.fuel - CONFIG.fuelDrainIdle * dt);

  // --- integrate + drag + world bounds ---
  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (speed > CONFIG.maxSpeed) {
    ship.vx *= CONFIG.maxSpeed / speed;
    ship.vy *= CONFIG.maxSpeed / speed;
  }
  ship.vx *= CONFIG.drag;
  ship.vy *= CONFIG.drag;
  ship.x += ship.vx;
  ship.y += ship.vy;
  ship.x = Math.max(40, Math.min(CONFIG.worldWidth - 40, ship.x));
  ship.y = Math.max(40, Math.min(CONFIG.worldHeight - 40, ship.y));

  // --- star radiation ---
  const starD = dist(ship.x, ship.y, STAR.x, STAR.y);
  if (starD < STAR.radius + CONFIG.radiationRadius) {
    ship.hull -= CONFIG.radiationDrain * dt;
    if (Math.floor(world.time * 2) % 2 === 0) world.events.push('alarm');
  }

  // --- asteroids drift + collide ---
  for (const a of world.asteroids) {
    a.x += a.vx; a.y += a.vy; a.rot += a.rotSpeed;
    if (dist(ship.x, ship.y, a.x, a.y) < a.radius + CONFIG.shipRadius) {
      ship.hull -= CONFIG.asteroidDamage;
      // bounce the ship away
      const d = Math.max(1, dist(ship.x, ship.y, a.x, a.y));
      ship.vx += ((ship.x - a.x) / d) * 3;
      ship.vy += ((ship.y - a.y) / d) * 3;
      // push the asteroid out so it does not hit twice in a row
      a.x -= ((ship.x - a.x) / d) * (a.radius + CONFIG.shipRadius + 4);
      a.y -= ((ship.y - a.y) / d) * (a.radius + CONFIG.shipRadius + 4);
      addLog(world, 'Hull breach! Asteroid impact — hull -' + CONFIG.asteroidDamage + '.');
      world.events.push('alarm');
    }
  }

  // --- salvage pickups ---
  for (const s of world.salvage) {
    if (!s.taken && dist(ship.x, ship.y, s.x, s.y) < 40) {
      s.taken = true;
      if (s.kind === 'ore') {
        world.resources.ore += s.amount;
        world.resources.credits += s.amount * 5;
        addLog(world, 'Salvaged drifting ore cache — +' + s.amount + ' ORE.');
      } else {
        ship.fuel = Math.min(100, ship.fuel + s.amount);
        addLog(world, 'Salvaged a fuel canister — +' + s.amount + ' FUEL.');
      }
      world.events.push('pickup');
    }
  }

  // --- planets / sites: dock, refuel, survey ---
  let surveying = null;
  for (const b of allBodies()) {
    const d = dist(ship.x, ship.y, b.x, b.y);
    if (d < b.radius + CONFIG.dockRadius) {
      world.dockedAt = b;
      if (b.kind === 'station') {
        if (ship.fuel < 100) {
          ship.fuel = Math.min(100, ship.fuel + 0.6);
          if (Math.floor(world.time) % 2 === 0) world.events.push('dock');
        }
      }
    }
    if (!world.surveyed[b.id] && d < b.radius + CONFIG.surveyRadius) surveying = b;
  }
  if (surveying) {
    if (world.surveyTarget !== surveying) { world.surveyTarget = surveying; world.surveyProgress = 0; }
    world.surveyProgress += dt;
    if (world.surveyProgress >= CONFIG.surveyTime) {
      surveyBody(world, surveying);
      world.surveyTarget = null;
      world.surveyProgress = 0;
    }
  } else {
    world.surveyTarget = null;
    world.surveyProgress = 0;
  }

  // --- lose conditions ---
  if (ship.hull <= 0) {
    ship.hull = 0;
    world.state = 'lost';
    world.loseReason = 'Hull destroyed — the Voidfarer broke apart among the stars.';
    addLog(world, 'SHIP LOST — hull integrity zero.');
    world.events.push('lose');
  } else if (ship.fuel <= 0) {
    ship.fuel = 0;
    // Stranded only if nowhere to refuel: no station in dock range.
    const nearStation = SITES.some(function (s) {
      return s.kind === 'station' && dist(ship.x, ship.y, s.x, s.y) < s.radius + CONFIG.dockRadius;
    });
    if (!nearStation) {
      world.state = 'lost';
      world.loseReason = 'Out of fuel — adrift in the dark between worlds.';
      addLog(world, 'SHIP LOST — fuel exhausted, no station in reach.');
      world.events.push('lose');
    }
  }
}

function startGame(world) {
  world.state = 'playing';
  world.time = 0;
  world.log = [];
  addLog(world, 'Voidfarer launched from the Auralis gate. Chart all 6 planets and gather ' + CONFIG.winDataNeeded + ' DATA.');
}

if (typeof module !== 'undefined') {
  module.exports = { createWorld, stepWorld, startGame, addLog, allBodies, nearestBody, dist, CONFIG, STAR, PLANETS, SITES };
}
