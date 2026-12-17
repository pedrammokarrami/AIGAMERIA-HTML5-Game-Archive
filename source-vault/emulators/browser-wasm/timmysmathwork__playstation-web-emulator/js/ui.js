// UI helpers: show/hide screens, render basic elements, search wiring.
const UI = (function(){
  const screens = {
    home: document.getElementById('home-screen'),
    library: document.getElementById('library-screen'),
    player: document.getElementById('player-screen'),
    settings: document.getElementById('settings-screen')
  };

  function show(screen){
    Object.values(screens).forEach(s=>s.classList.add('hidden'));
    screens[screen].classList.remove('hidden');
  }

  function setLibraryTitle(title){
    const el=document.getElementById('library-title');
    el.textContent=title;
  }

  function setPlayerTitle(title, sub){
    document.getElementById('player-title').textContent=title;
    document.getElementById('player-sub').textContent=sub || "";
  }

  return {show,setLibraryTitle,setPlayerTitle};
})();
