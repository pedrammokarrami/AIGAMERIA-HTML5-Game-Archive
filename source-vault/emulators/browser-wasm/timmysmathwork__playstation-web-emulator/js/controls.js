// Keyboard mapping and remapping UI (lightweight).
const defaultKeymap = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  cross: "KeyX",
  circle: "KeyC",
  square: "KeyZ",
  triangle: "KeyS",
  l1: "KeyQ",
  r1: "KeyE",
  l2: "KeyA",
  r2: "KeyD",
  start: "Enter",
  select: "ShiftLeft"
};

const Controls = {
  map: Object.assign({}, defaultKeymap),
  load(){ const s = storage.settings(); if(s.keymap) this.map = Object.assign({}, this.map, s.keymap); },
  save(){ storage.setSetting('keymap', this.map); },
  listenToKeyboard(dispatch){
    window.addEventListener('keydown', (e)=>{
      // translate using map
      Object.entries(this.map).forEach(([k,v])=>{
        if(e.code === v){ dispatch({type:'button-down', button:k}); e.preventDefault(); }
      });
    });
    window.addEventListener('keyup', (e)=>{
      Object.entries(this.map).forEach(([k,v])=>{
        if(e.code === v){ dispatch({type:'button-up', button:k}); e.preventDefault(); }
      });
    });
  }
};

Controls.load();
