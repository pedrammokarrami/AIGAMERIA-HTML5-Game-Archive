// App entry: wiring UI interactions, search, sidebar, navigation.
// Enhanced settings UI includes PPSSPP load controls (URL or file picker).
document.addEventListener('DOMContentLoaded', ()=>{
  // Sidebar collapse
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('sidebar-toggle');
  toggle.onclick = ()=>{ if(sidebar.hasAttribute('collapsed')) sidebar.removeAttribute('collapsed'); else sidebar.setAttribute('collapsed',''); };

  // Console top buttons
  document.querySelectorAll('.console-btn, .console-item').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const sys = btn.dataset.console;
      document.querySelectorAll('.console-btn').forEach(n=>n.classList.remove('selected'));
      document.querySelectorAll('.console-item').forEach(n=>n.classList.remove('selected'));
      document.querySelectorAll(`[data-console="${sys}"]`).forEach(n=>n.classList.add('selected'));
      UI.show('library'); UI.setLibraryTitle(sys + ' Library');
      renderLibrary(sys);
    });
  });

  // Search
  const search = document.getElementById('search');
  search.addEventListener('input', (e)=>renderLibrary(e.target.value));

  // Nav items
  document.querySelectorAll('[data-nav]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const nav = btn.dataset.nav;
      if(nav==='home') UI.show('home');
      if(nav==='library') { UI.show('library'); renderLibrary(); }
      if(nav==='recent') { UI.show('home'); }
      if(nav==='favorites'){ UI.show('library'); UI.setLibraryTitle('Favorites'); renderFavourites(); }
      if(nav==='settings'){ UI.show('settings'); }
    });
  });

  function renderFavourites(){
    const favs = storage.favorites();
    const grid = document.getElementById('library-grid');
    grid.innerHTML='';
    Object.keys(games).forEach(sys=>{
      games[sys].forEach(g=>{
        if(favs.includes(g.id)){
          const card = document.createElement('div'); card.className='card glass'; card.innerHTML=`<div class="cover"><img src="${g.cover||'assets/icons/placeholder.svg'}" style="max-width:100%;max-height:100%"></div><h3>${g.title}</h3><p>${sys} • ${g.year||'----'}</p>`;
          grid.appendChild(card);
        }
      });
    });
  }

  // Enhanced settings content with PPSSPP load UI
  const settingsEl = document.getElementById('settings-content');
  settingsEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px">
      <div>
        <h3>Emulator Cores</h3>
        <pre id="core-list" style="color:var(--muted)"></pre>
      </div>

      <div>
        <h3>PPSSPP (PSP) core</h3>
        <p style="color:var(--muted)">You can load a PPSSPP web build (JS+WASM) from a URL or local file. The web build must register itself or export a compatible adapter.</p>
        <div style="display:flex;gap:8px;align-items:center">
          <input id="ppsspp-url" placeholder="https://example.com/ppsspp-web.js" style="flex:1;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text)" />
          <button id="btn-load-ppsspp-url">Load from URL</button>
          <button id="btn-load-ppsspp-file">Load from file</button>
        </div>
        <div id="ppsspp-status" style="color:var(--muted);margin-top:8px"></div>
      </div>

    </div>
  `;

  const coreListEl = document.getElementById('core-list');
  function updateCoreList(){ coreListEl.textContent = JSON.stringify(detectInstalledCores(),null,2); }
  updateCoreList();

  document.getElementById('btn-load-ppsspp-file').addEventListener('click', async ()=>{
    try{
      await requestLoadCore('PSP');
      document.getElementById('ppsspp-status').textContent = 'Load attempted. If the core registered, it will appear above.';
      updateCoreList();
    }catch(e){
      document.getElementById('ppsspp-status').textContent = 'Failed to load file: ' + e.message;
    }
  });

  document.getElementById('btn-load-ppsspp-url').addEventListener('click', async ()=>{
    const url = document.getElementById('ppsspp-url').value.trim();
    if(!url){ document.getElementById('ppsspp-status').textContent = 'Please enter a URL.'; return; }
    try{
      await loadCoreFromUrl(url);
      document.getElementById('ppsspp-status').textContent = 'Loaded module from URL. If it calls registerCore, PPSSPP should be available.';
      updateCoreList();
    }catch(e){
      document.getElementById('ppsspp-status').textContent = 'Failed to load URL: ' + e.message + '. Make sure CORS is allowed and the file is a JS module.';
    }
  });

  // Initial library render
  renderLibrary();
});
