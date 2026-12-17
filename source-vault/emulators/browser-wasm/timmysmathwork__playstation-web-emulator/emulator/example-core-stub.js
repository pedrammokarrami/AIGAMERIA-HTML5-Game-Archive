// This is an example core adapter stub that a third-party core could register.
// It demonstrates how an adapter should expose init() and register itself.
// Do NOT ship a real core with this repo (licensing/binary issues).
export const exampleCoreAdapter = {
  name: "ExampleCore (stub)",
  async init({canvas, file}){
    // This is a stub. A real core would initialize WASM and attach a renderer to the canvas.
    console.warn("ExampleCore.init called - this is a stub and does not emulate.");
    return {
      pause(){ console.warn('pause stub'); },
      reset(){ console.warn('reset stub'); },
      saveState(){ alert('Save state not implemented in stub'); },
      loadState(){ alert('Load state not implemented in stub'); },
      destroy(){ console.warn('destroy stub'); },
      sendInput(){},
      sendGamepad(){}
    };
  }
};

// A real core would call registerCore('PSP', adapter) during module init:
// registerCore('PSP', exampleCoreAdapter);
