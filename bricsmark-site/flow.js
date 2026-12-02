(function(){
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis=null;
  if(window.Lenis&&!reduce){
    lenis=new Lenis({lerp:.085,wheelMultiplier:.95,smoothWheel:true,anchors:false});
    window.__lenis=lenis;
    (function raf(t){lenis.raf(t);requestAnimationFrame(raf);})(performance.now());
    if(document.documentElement.classList.contains("bm-intro-on"))lenis.stop();
    addEventListener("bm-enter",function(){lenis.start();});
    document.addEventListener("click",function(e){
      var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented)return;
      var u;try{u=new URL(a.href,location.href);}catch(x){return;}
      if(u.hash.length>1&&u.pathname===location.pathname&&u.origin===location.origin){
        var t=document.getElementById(decodeURIComponent(u.hash.slice(1)));
        if(t){e.preventDefault();lenis.scrollTo(t,{offset:-80,duration:1.3});history.pushState(null,"",u.hash);}
      }
    });
  }
  var bar=document.getElementById("progress");
  if(!bar){bar=document.createElement("div");bar.className="bm-prog";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
    var tick=function(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform="scaleX("+(h>0?Math.min(1,scrollY/h):0)+")";};
    addEventListener("scroll",tick,{passive:true});tick();}

  (function(){
    var mq=matchMedia("(min-width: 900px)");
    function swap(){
      document.querySelectorAll(".nav .nav__logo,.nav .brand img").forEach(function(img){
        if(!img.dataset.full){img.dataset.full=img.getAttribute("src");}
        var full=img.dataset.full||"";
        var base=full.replace(/[^\/]*$/,"");
        img.setAttribute("src",mq.matches?base+"brand-mark.png":full);
      });
    }
    swap();
    if(mq.addEventListener)mq.addEventListener("change",swap);
    new MutationObserver(function(){swap();}).observe(document.body,{childList:true,subtree:true});
  })();
})();
