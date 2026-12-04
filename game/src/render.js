// VOIDFARER: all canvas drawing — starfield, planets, ship, HUD,
// discovery log, minimap and title/end screens.
'use strict';

const Renderer = (function () {
  function drawStarfield(ctx, cam, world) {
    ctx.fillStyle = '#04060f';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    for (const s of world.stars) {
      const sx = s.x - cam.x, sy = s.y - cam.y;
      if (sx < -4 || sx > CONFIG.canvasWidth + 4 || sy < -4 || sy > CONFIG.canvasHeight + 4) continue;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(world.time * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfe0ff';
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawGlow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlanet(ctx, cam, b, world) {
    const x = b.x - cam.x, y = b.y - cam.y;
    if (x < -b.radius - 60 || x > CONFIG.canvasWidth + b.radius + 60 ||
        y < -b.radius - 60 || y > CONFIG.canvasHeight + b.radius + 60) return;
    if (b.ring) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.4);
      ctx.strokeStyle = 'rgba(220,190,255,0.55)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.radius + 34, b.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const g = ctx.createRadialGradient(x - b.radius * 0.3, y - b.radius * 0.3, b.radius * 0.1, x, y, b.radius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.25, b.color);
    g.addColorStop(1, '#0a0a18');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    // surface shading
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(x + b.radius * 0.25, y + b.radius * 0.3, b.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    // label + survey state
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = world.surveyed[b.id] ? '#8dff9e' : '#ffffff';
    ctx.fillText(b.name + (world.surveyed[b.id] ? ' ✓' : ''), x, y - b.radius - 12);
    if (b.kind === 'station') {
      ctx.strokeStyle = '#e8e8e8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 18, y - 8, 36, 16);
      ctx.beginPath();
      ctx.moveTo(x - 18, y); ctx.lineTo(x - 34, y);
      ctx.moveTo(x + 18, y); ctx.lineTo(x + 34, y);
      ctx.stroke();
    }
    if (b.kind === 'beacon') {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, b.radius + 8 + Math.sin(world.time * 3) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // survey ring while surveying
    if (world.surveyTarget === b) {
      const p = world.surveyProgress / CONFIG.surveyTime;
      ctx.strokeStyle = '#8dff9e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, b.radius + 16, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8dff9e';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('SCANNING ' + Math.floor(p * 100) + '%', x, y + b.radius + 30);
    }
  }

  function drawShip(ctx, cam, world) {
    const s = world.ship;
    const x = s.x - cam.x, y = s.y - cam.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(s.angle);
    if (world.thrusting) {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.moveTo(-12, 6);
      ctx.lineTo(-26 - Math.random() * 10, 0);
      ctx.lineTo(-12, -6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#e8f0ff';
    ctx.strokeStyle = '#5a7bd6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, 10);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#59d6ff';
    ctx.beginPath();
    ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // waypoint marker
    if (world.waypoint) {
      const wx = world.waypoint.x - cam.x, wy = world.waypoint.y - cam.y;
      ctx.strokeStyle = 'rgba(89,214,255,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wy, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx - 14, wy); ctx.lineTo(wx + 14, wy);
      ctx.moveTo(wx, wy - 14); ctx.lineTo(wx, wy + 14);
      ctx.stroke();
    }
  }

  function bar(ctx, x, y, w, h, frac, color, label, text) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#1a2233';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(label + ' ' + text, x + 4, y + h - 4);
  }

  function drawHUD(ctx, world) {
    const s = world.ship;
    // top-left resource panel
    ctx.fillStyle = 'rgba(4,8,20,0.72)';
    ctx.fillRect(12, 12, 300, 132);
    ctx.strokeStyle = 'rgba(120,160,255,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, 300, 132);
    bar(ctx, 24, 24, 180, 16, s.fuel / 100, s.fuel < 25 ? '#ff5a4d' : '#ffb347', 'FUEL', Math.round(s.fuel) + '%');
    bar(ctx, 24, 48, 180, 16, s.hull / 100, s.hull < 30 ? '#ff5a4d' : '#59d68a', 'HULL', Math.round(s.hull) + '%');
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ORE ' + world.resources.ore + '    DATA ' + world.resources.data + ' / ' + CONFIG.winDataNeeded, 24, 92);
    ctx.fillStyle = '#8dff9e';
    ctx.fillText('CREDITS ' + world.resources.credits, 24, 116);
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '12px monospace';
    ctx.fillText('Chart all 6 planets — ' + PLANETS.filter(function (p) { return world.surveyed[p.id]; }).length + '/6 surveyed', 24, 136);

    // radiation warning
    if (dist(s.x, s.y, STAR.x, STAR.y) < STAR.radius + CONFIG.radiationRadius) {
      ctx.fillStyle = Math.floor(world.time * 4) % 2 ? '#ff5a4d' : '#ffb347';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ RADIATION — TOO CLOSE TO AURALIS ⚠', CONFIG.canvasWidth / 2, 34);
    }
    if (world.dockedAt && world.dockedAt.kind === 'station') {
      ctx.fillStyle = '#8dff9e';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DOCKED AT ECHO-9 — REFUELLING', CONFIG.canvasWidth / 2, 58);
    }
    // controls hint
    ctx.fillStyle = 'rgba(159,180,216,0.9)';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('WASD / arrows: fly   Click: autopilot waypoint   P: pause   M: mute', 14, CONFIG.canvasHeight - 12);
  }

  function drawLog(ctx, world) {
    const x = CONFIG.canvasWidth - 332, y = 168, w = 320, h = 264;
    ctx.fillStyle = 'rgba(4,8,20,0.72)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(120,160,255,0.5)';
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('▸ DISCOVERY LOG', x + 12, y + 22);
    ctx.font = '12px monospace';
    let ly = y + 44;
    if (world.log.length === 0) {
      ctx.fillStyle = '#9fb4d8';
      ctx.fillText('No discoveries yet. Fly to a', x + 12, ly);
      ctx.fillText('planet and hold still to scan it.', x + 12, ly + 16);
    }
    for (const entry of world.log) {
      if (ly > y + h - 12) break;
      ctx.fillStyle = '#dfe8ff';
      const words = entry.text.split(' ');
      let line = '';
      const lines = [];
      for (const word of words) {
        if ((line + ' ' + word).length > 40) { lines.push(line); line = word; }
        else line = line ? line + ' ' + word : word;
      }
      if (line) lines.push(line);
      for (const ln of lines.slice(0, 3)) {
        if (ly > y + h - 12) break;
        ctx.fillText(ln, x + 12, ly);
        ly += 15;
      }
      ly += 4;
    }
  }

  function drawMinimap(ctx, world) {
    const mw = 200, mh = 150, x = CONFIG.canvasWidth - mw - 12, y = 12;
    ctx.fillStyle = 'rgba(4,8,20,0.72)';
    ctx.fillRect(x, y, mw, mh);
    ctx.strokeStyle = 'rgba(120,160,255,0.5)';
    ctx.strokeRect(x, y, mw, mh);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('STAR MAP', x + 8, y + 15);
    const sx = mw / CONFIG.worldWidth, sy = mh / CONFIG.worldHeight;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(x + STAR.x * sx, y + STAR.y * sy, 5, 0, Math.PI * 2);
    ctx.fill();
    for (const b of allBodies()) {
      ctx.fillStyle = world.surveyed[b.id] ? '#8dff9e' : b.color;
      ctx.beginPath();
      ctx.arc(x + b.x * sx, y + b.y * sy, b.kind === 'planet' ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + world.ship.x * sx, y + world.ship.y * sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + world.ship.x * sx, y + world.ship.y * sy, 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  function overlay(ctx, title, lines, accent) {
    ctx.fillStyle = 'rgba(2,4,12,0.78)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    ctx.fillStyle = accent || '#ffd94d';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, CONFIG.canvasWidth / 2, 250);
    ctx.fillStyle = '#dfe8ff';
    ctx.font = '18px monospace';
    let y = 310;
    for (const ln of lines) { ctx.fillText(ln, CONFIG.canvasWidth / 2, y); y += 30; }
  }

  function render(ctx, world) {
    const cam = {
      x: Math.max(0, Math.min(CONFIG.worldWidth - CONFIG.canvasWidth, world.ship.x - CONFIG.canvasWidth / 2)),
      y: Math.max(0, Math.min(CONFIG.worldHeight - CONFIG.canvasHeight, world.ship.y - CONFIG.canvasHeight / 2)),
    };
    drawStarfield(ctx, cam, world);
    // star
    drawGlow(ctx, STAR.x - cam.x, STAR.y - cam.y, STAR.radius + 120, 'rgba(255,179,71,0.35)');
    ctx.fillStyle = STAR.color;
    ctx.beginPath();
    ctx.arc(STAR.x - cam.x, STAR.y - cam.y, STAR.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff2cf';
    ctx.beginPath();
    ctx.arc(STAR.x - cam.x - 30, STAR.y - cam.y - 30, STAR.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('AURALIS', STAR.x - cam.x, STAR.y - cam.y + STAR.radius + 22);
    // bodies
    for (const b of allBodies()) drawPlanet(ctx, cam, b, world);
    // asteroids
    for (const a of world.asteroids) {
      const x = a.x - cam.x, y = a.y - cam.y;
      if (x < -40 || x > CONFIG.canvasWidth + 40 || y < -40 || y > CONFIG.canvasHeight + 40) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a.rot);
      ctx.fillStyle = '#8a7f72';
      ctx.strokeStyle = '#5d5348';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const rr = a.radius * (0.8 + 0.25 * Math.sin(a.seed * 20 + i * 2.4));
        if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // salvage
    for (const s of world.salvage) {
      if (s.taken) continue;
      const x = s.x - cam.x, y = s.y - cam.y;
      if (x < -20 || x > CONFIG.canvasWidth + 20 || y < -20 || y > CONFIG.canvasHeight + 20) continue;
      ctx.fillStyle = s.kind === 'ore' ? '#ffd94d' : '#59d6ff';
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(world.time * 1.5);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.kind === 'ore' ? 'ORE' : 'FUEL', x, y - 12);
    }
    drawShip(ctx, cam, world);
    if (world.state === 'playing' || world.state === 'paused') {
      drawHUD(ctx, world);
      drawLog(ctx, world);
      drawMinimap(ctx, world);
    }
    if (world.state === 'title') {
      overlay(ctx, 'VOIDFARER', [
        '— The Auralis Survey —',
        '',
        'Chart all 6 planets of the Auralis system and gather 120 DATA.',
        'Dodge the asteroid belts. Mind the star\'s radiation. Watch your fuel.',
        '',
        'WASD / arrows to fly · Click the map to set an autopilot waypoint',
        'Hold still near a planet to scan it · Dock at Echo-9 to refuel',
        '',
        'Press ENTER to launch',
      ], '#ffd94d');
    } else if (world.state === 'paused') {
      overlay(ctx, 'PAUSED', ['Press P to resume', 'M to mute sound'], '#9fb4d8');
    } else if (world.state === 'won') {
      overlay(ctx, 'SURVEY COMPLETE', [
        'The Auralis system is fully charted. The Voidfarer flies home a hero.',
        '',
        'DATA ' + world.resources.data + '   ORE ' + world.resources.ore + '   CREDITS ' + world.resources.credits,
        'Planets surveyed: ' + PLANETS.filter(function (p) { return world.surveyed[p.id]; }).length + '/6',
        '',
        'Press ENTER to fly again',
      ], '#8dff9e');
    } else if (world.state === 'lost') {
      overlay(ctx, 'SHIP LOST', [
        world.loseReason,
        '',
        'DATA ' + world.resources.data + '   ORE ' + world.resources.ore + '   CREDITS ' + world.resources.credits,
        'Planets surveyed: ' + PLANETS.filter(function (p) { return world.surveyed[p.id]; }).length + '/6',
        '',
        'Press ENTER to try again',
      ], '#ff5a4d');
    }
  }

  return { render: render };
})();

if (typeof module !== 'undefined') module.exports = Renderer;
