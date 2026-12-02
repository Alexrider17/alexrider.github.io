(function(){
  var b=document.createElement("button");
  b.className="to-top";b.type="button";b.setAttribute("aria-label","Back to top");b.textContent="\u2191";
  b.addEventListener("click",function(){window.__lenis?window.__lenis.scrollTo(0,{duration:1.4}):window.scrollTo({top:0})});
  function add(){document.body.appendChild(b)}
  document.body?add():addEventListener("DOMContentLoaded",add);
  var t=false;
  addEventListener("scroll",function(){if(t)return;t=true;requestAnimationFrame(function(){t=false;b.classList.toggle("on",scrollY>900)})},{passive:true});
})();
