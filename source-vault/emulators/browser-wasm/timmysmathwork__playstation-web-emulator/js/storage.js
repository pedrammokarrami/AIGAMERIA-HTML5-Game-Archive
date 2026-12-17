// Lightweight storage wrapper for favorites, recent, settings.
// Uses localStorage for small items; fall back patterns ready for IndexedDB later.
const PWE_STORAGE_KEY = "pwe_v1";

const storage = {
  _data: {
    favorites: [],
    recent: [],
    settings: {}
  },

  load(){
    try{
      const raw = localStorage.getItem(PWE_STORAGE_KEY);
      if(raw) this._data = JSON.parse(raw);
    }catch(e){
      console.warn("Storage load failed", e);
    }
  },

  save(){
    try{
      localStorage.setItem(PWE_STORAGE_KEY, JSON.stringify(this._data));
    }catch(e){
      console.warn("Storage save failed", e);
    }
  },

  favorites(){ return this._data.favorites || [] },
  addFavorite(id){
    if(!this._data.favorites.includes(id)) this._data.favorites.push(id), this.save();
  },
  removeFavorite(id){
    this._data.favorites = (this._data.favorites || []).filter(x=>x!==id), this.save();
  },

  recent(){ return this._data.recent || [] },
  pushRecent(entry){
    // entry: {id, title, console, timestamp}
    this._data.recent = this._data.recent || [];
    this._data.recent = [entry].concat(this._data.recent.filter(e=>e.id!==entry.id)).slice(0,20);
    this.save();
  },

  settings(){ return this._data.settings || {} },
  setSetting(key,val){ this._data.settings = this._data.settings || {}; this._data.settings[key]=val; this.save(); }
};

storage.load();
