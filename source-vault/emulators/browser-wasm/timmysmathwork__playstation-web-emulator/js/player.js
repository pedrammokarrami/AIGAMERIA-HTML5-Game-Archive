// Player logic: launchGame(system, game) will try to find a core and set up canvas.
// Does not include any emulator core itself. Provides UI and adapters for user-provided cores.
let currentSession = null;

async function launchGame(system, game){
  // Save to recent
  storage.pushRecent({id:game.id, title:game.title, console:system, timestamp:Date.now()});

  // Update UI
  UI.show('player');
  UI.setPlayerTitle(game.title, system);
  document.getElementById('stat-core').textContent = emulatorCores[system] ? 'Installed' : 'NOT INSTALLED';
  document.getElementById('stat-fps').textContent = '--';

  const canvas = document.getElementById('emulator-canvas');
  const overlay = document.getElementById('emulator-overlay');
  overlay.classList.add('hidden');

  if(!emulatorCores[system]){
    overlay.classList.remove('hidden');
    overlay.innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted)"><h3>EMULATOR CORE NOT INSTALLED</h3><p>A compatible emulator core is required to play this game.</p><p><button id="btn-load-core">Load core</button></p></div>`;
    document.getElementById('btn-load-core').addEventListener('click', async ()=>{
      try{
        await requestLoadCore(system);
        alert('Core load attempted. If the core registered correctly, try playing again.');
      }catch(e){
        alert('Failed to load core: '+e.message);
      }
    });
    return;
  }

  // Core exists: initialize
  try{
    const core = emulatorCores[system];
    // The adapter should expose: init({canvas, file}) and provide status callbacks.
    document.getElementById('stat-core').textContent = core.name || system;
    // Ask user to select a file if game.file is null
    let fileHandleOrBlob = null;
    if(!game.file){
      // Prompt for game file (user-owned)
      const pick = confirm("No game file configured for this entry. Would you like to pick a local file now?");
      if(!pick){ return; }
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = ".iso,.bin,.pbp,.img,.iso,.cue,.elf,.ecm";
      await new Promise(res=>{ input.onchange = ()=>{ fileHandleOrBlob = input.files[0]; res(); }; input.click(); });
    }else{
      // If a path is provided, browsers may not have access. Inform user
      alert("This launcher cannot access arbitrary local paths in all browsers. If the game file is not accessible please use the file picker.");
    }

    // Init core
    document.getElementById('stat-audio').textContent = 'init';
    const session = await core.init({canvas, file: fileHandleOrBlob});
    currentSession = session;

    // Hook controls
    Controls.listenToKeyboard(event=>{
      if(currentSession && currentSession.sendInput){
        currentSession.sendInput(event);
      }
    });

    GamepadManager.onUpdate(gp=>{
      // Basic mapping example: map gp.buttons[0] => cross
      if(currentSession && currentSession.sendGamepad){
        currentSession.sendGamepad(gp);
      }
    });
    GamepadManager.start();

    // UI buttons
    document.getElementById('btn-pause').onclick = ()=>currentSession && currentSession.pause && currentSession.pause();
    document.getElementById('btn-reset').onclick = ()=>currentSession && currentSession.reset && currentSession.reset();
    document.getElementById('btn-save').onclick = ()=>currentSession && currentSession.saveState && currentSession.saveState();
    document.getElementById('btn-load').onclick = ()=>currentSession && currentSession.loadState && currentSession.loadState();
    document.getElementById('btn-full').onclick = ()=>toggleFullscreen(document.getElementById('emulator-container'));
    document.getElementById('btn-exit').onclick = ()=>{ if(currentSession && currentSession.destroy) currentSession.destroy(); currentSession=null; UI.show('home'); };

  }catch(e){
    overlay.classList.remove('hidden');
    overlay.innerHTML = `<div style="padding:20px;color:var(--muted)"><h3>EMULATOR INITIALIZATION FAILURE</h3><pre style="color:#faa">${e.message}</pre></div>`;
    console.error(e);
  }
}

function toggleFullscreen(el){
  if(!document.fullscreenElement){
    el.requestFullscreen().catch(()=>{ alert('Fullscreen API unavailable'); });
  }else{
    document.exitFullscreen();
  }
}

// Player back button
document.getElementById('player-back').addEventListener('click', ()=>{
  if(currentSession && currentSession.destroy) currentSession.destroy();
  currentSession = null;
  UI.show('home');
});
