(()=>{
 // Android WebAPKs can retain their original manifest display mode until Chrome updates them.
 // A trusted tab selection supplies the gesture required for the native fullscreen fallback.
 // Never force fullscreen in a browser tab or on desktop; respect exiting it for this launch.
 if(!/Android/i.test(navigator.userAgent)||!matchMedia('(display-mode: standalone)').matches||
    !document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=='function')return;
 let attempted=false;
 document.addEventListener('click',event=>{
  if(attempted||!event.isTrusted||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||
     !event.target?.closest?.('.floating-nav a[data-tab]')||document.fullscreenElement||
     !matchMedia('(display-mode: standalone)').matches)return;
  attempted=true;
  try{document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{});}catch{}
 },true);
})();
