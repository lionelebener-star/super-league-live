const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
test('installed PWA uses full screen with a light fallback and safe-area viewport',()=>{
 const manifest=JSON.parse(fs.readFileSync('public/manifest.webmanifest','utf8'));
 assert.equal(manifest.display,'fullscreen');
 assert.equal(manifest.display_override[0],'fullscreen');
 assert.equal(manifest.id,'/');
 assert.equal(manifest.theme_color,manifest.background_color);
 const html=fs.readFileSync('public/index.html','utf8');
 assert.match(html,/viewport-fit=cover/);
 assert.ok(html.includes('name="theme-color" content="'+manifest.theme_color+'"'));
});
test('system theme color follows selected club on launch and change',()=>{
 const meta={content:null,setAttribute(name,value){assert.equal(name,'content');this.content=value}};
 const root={dataset:{},style:{setProperty(name,value){this[name]=value}}};
 let ready,change;
 const picker={value:'1',addEventListener(name,fn){change=fn}};
 const ctx={localStorage:{getItem:()=> '1'},document:{documentElement:root,querySelector(s){return s==='#club-select'?picker:meta},addEventListener(name,fn){ready=fn}}};
 vm.runInNewContext(fs.readFileSync('public/club-theme.js','utf8'),ctx);
 assert.equal(meta.content,'#fff9df');
 ready();
 picker.value='2';change();
 assert.equal(meta.content,'#fff4f4');
 assert.equal(meta.content,root.style['--bg']);
});
