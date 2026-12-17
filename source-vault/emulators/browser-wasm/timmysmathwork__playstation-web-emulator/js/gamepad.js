// Basic Gamepad API polling and mapping.
// This module dispatches a simple event bus for connected gamepads.
const GamepadManager = (function(){
  let raf = null;
  let handlers = [];

  function onFrame(){
    const gps = navigator.getGamepads ? navigator.getGamepads() : [];
    for(const gp of gps){
      if(!gp) continue;
      handlers.forEach(h=>h(gp));
    }
    raf = requestAnimationFrame(onFrame);
  }

  window.addEventListener('gamepadconnected', (e)=>{
    console.info('Gamepad connected', e.gamepad);
    if(!raf) onFrame();
  });

  window.addEventListener('gamepaddisconnected', (e)=>{
    console.info('Gamepad disconnected', e.gamepad);
  });

  return {
    start(){ if(!raf) onFrame(); },
    stop(){ if(raf){ cancelAnimationFrame(raf); raf=null; } },
    onUpdate(fn){ handlers.push(fn); }
  };
})();
