/* Depth card: 3D tilt with layered parallax on Work cards (own implementation) */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var MAX=9;
  function init(card){
    if(card.dataset.dp)return;card.dataset.dp="1";card.classList.add("depth");
    var g=document.createElement("span");g.className="depth__glare";g.setAttribute("aria-hidden","true");card.appendChild(g);
    var raf=0,ev=null;
    function apply(){
      raf=0;if(!ev)return;
      var r=card.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
      x=Math.max(0,Math.min(1,x));y=Math.max(0,Math.min(1,y));
      card.style.transform="perspective(900px) rotateX("+((.5-y)*MAX*2).toFixed(2)+"deg) rotateY("+((x-.5)*MAX*2).toFixed(2)+"deg) translateZ(0)";
      g.style.setProperty("--gx",(x*100)+"%");g.style.setProperty("--gy",(y*100)+"%");
    }
    card.addEventListener("pointerenter",function(e){if(e.pointerType==="touch")return;card.classList.add("on");});
    card.addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;ev=e;if(!raf)raf=requestAnimationFrame(apply);});
    card.addEventListener("pointerleave",function(){ev=null;card.classList.remove("on");card.style.transform="";});
  }
  var tries=0;
  (function go(){document.querySelectorAll(".case").forEach(init);if(tries++<60)setTimeout(go,200);})();
})();
