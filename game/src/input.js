// VOIDFARER: keyboard + mouse input (WASD/arrows to fly, click to set a
// waypoint, Enter to start, P/Esc to pause, M to mute).
'use strict';

const Input = (function () {
  const keys = { up: false, left: false, right: false };
  let waypointWorld = null; // set by click, consumed by main.js
  let onStart = null, onPause = null, onMute = null;

  function keyDown(e) {
    if (e.repeat) return;
    switch (e.key) {
      case 'ArrowUp': case 'w': case 'W': keys.up = true; break;
      case 'ArrowLeft': case 'a': case 'A': keys.left = true; break;
      case 'ArrowRight': case 'd': case 'D': keys.right = true; break;
      case 'Enter': if (onStart) onStart(); break;
      case 'p': case 'P': case 'Escape': if (onPause) onPause(); break;
      case 'm': case 'M': if (onMute) onMute(); break;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) >= 0) e.preventDefault();
  }

  function keyUp(e) {
    switch (e.key) {
      case 'ArrowUp': case 'w': case 'W': keys.up = false; break;
      case 'ArrowLeft': case 'a': case 'A': keys.left = false; break;
      case 'ArrowRight': case 'd': case 'D': keys.right = false; break;
    }
  }

  return {
    keys: keys,
    attach: function (canvas, callbacks) {
      onStart = callbacks.onStart;
      onPause = callbacks.onPause;
      onMute = callbacks.onMute;
      window.addEventListener('keydown', keyDown);
      window.addEventListener('keyup', keyUp);
      canvas.addEventListener('mousedown', function (e) {
        const rect = canvas.getBoundingClientRect();
        const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
        const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
        waypointWorld = { screenX: sx, screenY: sy };
        if (callbacks.onClick) callbacks.onClick(sx, sy);
      });
    },
    takeWaypoint: function () {
      const w = waypointWorld;
      waypointWorld = null;
      return w;
    },
  };
})();

if (typeof module !== 'undefined') module.exports = Input;
