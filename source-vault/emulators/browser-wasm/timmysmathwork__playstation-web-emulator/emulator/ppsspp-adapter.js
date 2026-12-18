// Template adapter for PPSSPP (PSP) web builds.
// This is NOT the PPSSPP core itself. It shows the adapter shape and how to register a real PPSSPP web build.
// A real PPSSPP web build bundles JS + WASM and should call registerCore('PSP', adapter)
// after exposing an API similar to the one below.

// Example adapter shape (stub):
export const ppssppAdapter = {
  name: 'PPSSPP (stub)',
  // init receives {canvas, file} where file may be a Blob or URL
  async init({canvas, file}){
    console.warn('PPSSPP adapter stub initialized. This file is only a template and does not emulate.');

    // A real adapter would:
    // 1. Initialize the WASM module (load .wasm and glue JS or use the host's exported init)
    // 2. Attach the renderer to `canvas` (WebGL context or ImageData upload)
    // 3. Handle audio output and input mapping
    // 4. Return an object with control methods used by the launcher:
    return {
      pause(){ console.warn('ppsspp.pause (stub)'); },
      reset(){ console.warn('ppsspp.reset (stub)'); },
      saveState(){ alert('Save state not implemented in stub'); },
      loadState(){ alert('Load state not implemented in stub'); },
      destroy(){ console.warn('ppsspp.destroy (stub)'); },
      sendInput(){},
      sendGamepad(){}
    };
  }
};

// To register a real core (example):
// registerCore('PSP', ppssppAdapter);

// If you build PPSSPP web yourself (or obtain a JS/WASM bundle that exposes the proper API),
// the bundle should either call registerCore itself or you can write a small wrapper that imports
// the PPSSPP runtime and then calls registerCore('PSP', adapter) with an adapter that forwards
// to the PPSSPP API.
