/* Keeps the wide pinned scenes exactly edge to edge, whatever the section padding is */
(function(){
  function fix(){
    var cw=document.documentElement.clientWidth;
    var els=document.querySelectorAll(".ws,.st,.pr");
    for(var i=0;i<els.length;i++){
      var el=els[i];
      el.style.width=cw+"px";      /* set the width first: centring depends on it */
      el.style.marginLeft="0px";
    }
    for(var j=0;j<els.length;j++){
      var l=els[j].getBoundingClientRect().left+(window.scrollX||0);
      els[j].style.marginLeft=(-l)+"px";
    }
  }
  var n=0;
  (function loop(){fix();if(n++<40)setTimeout(loop,300);})();
  var raf=0;
  function sched(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){fix();setTimeout(fix,120);});}
  addEventListener("resize",sched);
  addEventListener("orientationchange",sched);
  addEventListener("load",fix);
})();
