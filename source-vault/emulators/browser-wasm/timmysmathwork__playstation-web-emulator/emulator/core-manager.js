// Core adapter manager. Keeps references to installed cores and exposes loader API.
// Emulator cores should call registerCore(system, adapter) when loaded.
window.emulatorCores = {
  PS1: null,
  PS2: null,
  PSP: null,
  PS3: null
};

function registerCore(system, adapter){
  if(!window.emulatorCores[system]) window.emulatorCores[system] = adapter;
  console.info('Core registered:', system);
}

function detectInstalledCores(){
  return Object.keys(window.emulatorCores).reduce((acc,k)=>{
    acc[k] = !!window.emulatorCores[k];
    return acc;
  },{});
}

// Attempt to dynamically load a core JS/WASM file via file picker (user must provide)
// This will NOT fetch remote files automatically for security reasons.
async function requestLoadCore(system){
  try{
    // Use <input type="file"> to choose a JS/WASM bundle that exports a registerCore call or adapter.
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = ".js,.mjs,.wasm";
    return new Promise((resolve,reject)=>{
      input.onchange = async ()=>{
        const file = input.files[0];
        if(!file) return reject(new Error('No file selected'));
        const text = await file.text();
        // Create blob URL and import
        const blob = new Blob([text], {type:'application/javascript'});
        const url = URL.createObjectURL(blob);
        try{
          await import(url);
          URL.revokeObjectURL(url);
          resolve(true);
        }catch(e){
          reject(e);
        }
      };
      input.click();
    });
  }catch(e){ throw e; }
}

// Load a core directly from a URL (CORS required). Returns promise.
async function loadCoreFromUrl(url){
  // This function uses dynamic import; the server must serve a JS module with correct CORS headers.
  try{
    await import(url);
    return true;
  }catch(e){
    throw e;
  }
}
