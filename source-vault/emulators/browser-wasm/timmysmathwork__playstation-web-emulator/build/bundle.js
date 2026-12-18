#!/usr/bin/env node
/**
 * Simple bundler to produce dist/PlayStation-Emulator.html
 * - Reads index.html
 * - Inlines CSS files linked with <link rel="stylesheet">
 * - Inlines local JS files referenced with <script src="...">
 * - Leaves large emulator core files alone by default (they live in emulator/)
 *
 * Usage: node build/bundle.js
 *
 * NOTE: In production you may want a more robust bundler (esbuild/rollup) that supports minification.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_INDEX = path.join(ROOT, 'index.html');
const OUT_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(OUT_DIR, 'PlayStation-Emulator.html');

if(!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, {recursive:true});

let html = fs.readFileSync(SRC_INDEX,'utf8');

// inline CSS links
html = html.replace(/<link rel=["']stylesheet["'] href=["'](.*?)["'].*?>/g, (m, href)=>{
  const p = path.join(ROOT, href);
  if(fs.existsSync(p)){
    const css = fs.readFileSync(p,'utf8');
    return `<style>\n${css}\n</style>`;
  }else{
    return m;
  }
});

// inline small JS files (skip emulator cores by default)
html = html.replace(/<script src=["'](.*?)["']><\/script>/g, (m, src)=>{
  const p = path.join(ROOT, src);
  if(fs.existsSync(p)){
    // Skip inlining massive files in emulator/ by default
    if(src.startsWith('emulator/')) return `<!-- Core file left external: ${src} -->\n<script src="${src}"></script>`;
    const js = fs.readFileSync(p,'utf8');
    return `<script>\n${js}\n</script>`;
  }else{
    return m;
  }
});

fs.writeFileSync(OUT_FILE, html, 'utf8');
console.log('Wrote', OUT_FILE);
