// Keep the shelf on screen when the page isn't fullscreen
if(parseFloat(WP.base)<2.0)return;

WP.css('shelf-fix',
 'html.wpcut:root{--vh:var(--wpvis)}'+
 'html.wpcut body{position:fixed;top:0;left:0;width:100%;height:var(--wpvis);transform:translateZ(0)}');

// An invisible layer the size of the page, used to see how much of it is on screen
const root=document.documentElement;
const probe=document.createElement('div');
probe.style.cssText='position:fixed;inset:0;pointer-events:none;visibility:hidden';
root.appendChild(probe);

let seen=Infinity,last=0;
function apply(){
  const full=innerHeight,vv=window.visualViewport;
  let h=Math.min(full,seen);
  if(vv&&Math.abs(vv.scale-1)<.01)h=Math.min(h,vv.offsetTop+vv.height);
  h=Math.floor(h);
  // ignore tiny differences, fullscreen, and cases where almost nothing is visible
  const cut=!document.fullscreenElement&&full-h>2&&h>200?h:0;
  if(cut===last)return;
  last=cut;
  root.classList.toggle('wpcut',!!cut);
  if(cut)root.style.setProperty('--wpvis',cut+'px');
  else root.style.removeProperty('--wpvis');
}

// Works even inside another site's frame
const io=new IntersectionObserver(es=>{
  const e=es[es.length-1];
  seen=e.isIntersecting?e.intersectionRect.bottom:Infinity;
  apply();
});
const check=()=>{io.unobserve(probe);io.observe(probe)};
check();
setInterval(check,500);
addEventListener('resize',check);
document.addEventListener('fullscreenchange',check);
window.visualViewport?.addEventListener('resize',apply);
