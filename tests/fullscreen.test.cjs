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

const immersiveSource=fs.readFileSync('public/immersive.js','utf8');
function immersive({android=true,standalone=true,enabled=true,reject=false}={}){
 let listener,calls=0,options;
 const document={fullscreenEnabled:enabled,fullscreenElement:null,documentElement:{
  requestFullscreen(opts){calls++;options=opts;return reject?Promise.reject(new Error('denied')):Promise.resolve();}
 },addEventListener(type,fn){assert.equal(type,'click');listener=fn;}};
 vm.runInNewContext(immersiveSource,{document,navigator:{userAgent:android?'Android':'Windows'},matchMedia:()=>({matches:standalone})});
 return {click({trusted=true,nav=true,button=0}={}){listener?.({isTrusted:trusted,button,target:{closest:()=>nav?{}:null}})},calls:()=>calls,options:()=>options,document};
}
test('Android standalone fallback enters fullscreen once on trusted navigation, not on load',()=>{
 const s=immersive();assert.equal(s.calls(),0);
 s.click({trusted:false});s.click({nav:false});s.click({button:2});assert.equal(s.calls(),0);
 s.click();assert.equal(s.calls(),1);assert.equal(s.options().navigationUI,'hide');
 s.click();assert.equal(s.calls(),1);
});
test('fallback respects other modes, unavailable API and denied permissions',async()=>{
 for(const cfg of [{android:false},{standalone:false},{enabled:false}]){
  const s=immersive(cfg);s.click();assert.equal(s.calls(),0);
 }
 const s=immersive({reject:true});s.click();await Promise.resolve();s.click();assert.equal(s.calls(),1);
});
