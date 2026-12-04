// VOIDFARER — The Auralis Survey: configuration and world data.
// All names, planets, sites and numbers are original to this game.
'use strict';

const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  worldWidth: 4800,
  worldHeight: 3600,
  shipRadius: 14,
  thrustAccel: 0.14,
  turnSpeed: 0.075,
  maxSpeed: 5.2,
  drag: 0.995,
  fuelDrainThrust: 0.045,
  fuelDrainIdle: 0.004,
  surveyRadius: 170,
  surveyTime: 2.0,
  dockRadius: 120,
  radiationRadius: 520,
  radiationDrain: 0.35,
  asteroidDamage: 12,
  winDataNeeded: 120,
  startFuel: 100,
  startHull: 100,
};

// The star at the heart of the system.
const STAR = { name: 'Auralis', x: 2400, y: 1800, radius: 190, color: '#ffb347' };

// Planets and sites worth reaching. Each planet can be surveyed once;
// surveying yields data, and most planets also yield ore.
const PLANETS = [
  { id: 'virelle', name: 'Virelle', kind: 'planet', x: 900,  y: 800,  radius: 78, color: '#3fae6a', ring: false, ore: 20, data: 15, blurb: 'Verdant world — breathable air, rich topsoil.' },
  { id: 'kethra',  name: 'Kethra',  kind: 'planet', x: 3900, y: 700,  radius: 66, color: '#d9a05b', ring: false, ore: 30, data: 15, blurb: 'Desert world — buried alloy veins under the dunes.' },
  { id: 'glaciem', name: 'Glaciem', kind: 'planet', x: 700,  y: 2900, radius: 72, color: '#9fd8ef', ring: false, ore: 10, data: 20, blurb: 'Ice world — frozen oceans hide old signals.' },
  { id: 'pyralis', name: 'Pyralis', kind: 'planet', x: 3100, y: 2400, radius: 60, color: '#e05a3a', ring: false, ore: 25, data: 15, blurb: 'Volcanic world — lava flows, rare minerals.' },
  { id: 'nymara',  name: 'Nymara',  kind: 'planet', x: 1500, y: 2000, radius: 84, color: '#3f8fd2', ring: false, ore: 10, data: 25, blurb: 'Ocean world — deep trenches, strange currents.' },
  { id: 'theros',  name: 'Theros',  kind: 'planet', x: 4200, y: 2900, radius: 96, color: '#c98bd6', ring: true,  ore: 15, data: 30, blurb: 'Ringed gas giant — storms the size of moons.' },
];

const SITES = [
  { id: 'echo9',   name: 'Echo-9 Station', kind: 'station', x: 2400, y: 900,  radius: 46, color: '#e8e8e8', data: 10, blurb: 'Derelict refuelling station — tanks still hold fuel.' },
  { id: 'beacon',  name: 'Ancient Beacon', kind: 'beacon',  x: 3600, y: 1800, radius: 34, color: '#ffd94d', data: 20, blurb: 'A beacon older than any chart — it answers in prime numbers.' },
];

// Drifting hazards: two asteroid belts.
const ASTEROID_BELTS = [
  { cx: 1800, cy: 1300, radius: 420, count: 14 },
  { cx: 3300, cy: 2600, radius: 380, count: 12 },
];

// Floating salvage pickups scattered through the system.
const SALVAGE = [
  { x: 1200, y: 1500, kind: 'ore', amount: 12 },
  { x: 2000, y: 600,  kind: 'fuel', amount: 25 },
  { x: 2800, y: 1400, kind: 'ore', amount: 12 },
  { x: 3400, y: 1100, kind: 'fuel', amount: 25 },
  { x: 1100, y: 2400, kind: 'ore', amount: 12 },
  { x: 2600, y: 3000, kind: 'fuel', amount: 25 },
  { x: 4000, y: 2000, kind: 'ore', amount: 12 },
  { x: 1800, y: 3200, kind: 'fuel', amount: 25 },
];

if (typeof module !== 'undefined') {
  module.exports = { CONFIG, STAR, PLANETS, SITES, ASTEROID_BELTS, SALVAGE };
}
