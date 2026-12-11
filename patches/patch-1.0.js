// Runs on every start, after the OS is built, and once right after it's installed.
// Skip if the base index.html is too old for this patch:
if(parseFloat(WP.base)<2.0)return;

// Add or replace a style block (safe to run many times):
// WP.css('my-tweaks','.win{border-radius:10px}');

// Add or replace an app:
// WP.app('hello',{name:'Hello',w:420,h:300,render:function(body){
//   body.innerHTML='<div style="padding:24px">Hello from patch '+WP.ver+'</div>';
// }});

console.log('[patch] '+WP.ver+' loaded');
