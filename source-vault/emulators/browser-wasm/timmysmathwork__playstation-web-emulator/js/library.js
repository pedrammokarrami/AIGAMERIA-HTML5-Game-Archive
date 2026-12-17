// Renders game cards and handles interactions (play, favorite, more).
(function(){
  function createCard(system, game){
    const el = document.createElement('div');
    el.className='card glass';
    el.innerHTML=`
      <div class="cover"><img src="${game.cover || 'assets/icons/placeholder.svg'}" alt="${game.title}" style="max-width:100%;max-height:100%"/></div>
      <h3>${game.title}</h3>
      <p>${system} • ${game.year || '----'}</p>
      <p class="muted">${game.genre || ''}</p>
      <div class="actions">
        <button class="action-btn primary play-btn">▶ PLAY</button>
        <button class="action-btn fav-btn">${storage.favorites().includes(game.id)?'★':'☆'}</button>
        <button class="action-btn more-btn">⋯</button>
      </div>
    `;
    el.querySelector('.play-btn').addEventListener('click',()=>{ launchGame(system,game); });
    el.querySelector('.fav-btn').addEventListener('click',(e)=>{
      if(storage.favorites().includes(game.id)){ storage.removeFavorite(game.id); e.target.textContent='☆'; } else { storage.addFavorite(game.id); e.target.textContent='★'; }
    });
    return el;
  }

  function renderLibrary(filter){
    const grid = document.getElementById('library-grid') || document.getElementById('library-list');
    if(!grid) return;
    grid.innerHTML='';
    const all = [];
    Object.keys(games).forEach(sys=>{
      games[sys].forEach(g=>all.push({system:sys,game:g}));
    });

    const filtered = all.filter(item=>{
      if(!filter) return true;
      const q=filter.toLowerCase();
      return (item.game.title||'').toLowerCase().includes(q) || (item.game.genre||'').toLowerCase().includes(q) || (item.system||'').toLowerCase().includes(q) || String(item.game.year||'').includes(q);
    });

    filtered.forEach(item=>{
      const card = createCard(item.system, item.game);
      grid.appendChild(card);
    });
  }

  // Expose
  window.renderLibrary = renderLibrary;

  // initial render for home suggested
  document.addEventListener('DOMContentLoaded',()=>{
    renderLibrary();
    const recentList = document.getElementById('recent-list');
    if(recentList){
      storage.recent().forEach(entry=>{
        const d=document.createElement('div'); d.className='card glass'; d.innerHTML=`<div style="padding:12px"><strong>${entry.title}</strong><div style="color:var(--muted)">${entry.console} • ${new Date(entry.timestamp).toLocaleString()}</div></div>`;
        recentList.appendChild(d);
      });
    }
  });
})();
