/* Tilt carousel for the Services section (own implementation).
   baseWidth 300, aspect 1.25, effect tilt, dots, frame, no arrows, no loop, no autoplay, dark theme. */
(function(){
  var BASE=300,ASPECT=1.25,GAP=22,TILT=24;
  var idx=0,cards=[],track,wrap,dots=[],moved=0,W=BASE,H=BASE*ASPECT;

  function read(){
    return [].slice.call(document.querySelectorAll("#services .bento__a")).map(function(a,i){
      var ic=a.querySelector(".svc__ic");
      return {href:a.getAttribute("href"),title:(a.querySelector("h3")||{}).textContent||"",text:(a.querySelector("p")||{}).textContent||"",icon:ic?ic.innerHTML:"",n:"0"+(i+1)};
    });
  }

  function build(host,items){
    var root=document.createElement("div");
    root.className="tcar";root.setAttribute("role","region");root.setAttribute("aria-label","Services");
    root.innerHTML='<div class="tcar__view" tabindex="0"><div class="tcar__track"></div></div><div class="tcar__dots" role="tablist"></div>';
    track=root.querySelector(".tcar__track");wrap=root.querySelector(".tcar__view");
    var dwrap=root.querySelector(".tcar__dots");
    items.forEach(function(it,i){
      var c=document.createElement("a");c.className="tcar__card";c.href=it.href;
      c.innerHTML='<span class="tcar__frame"><span class="tcar__art"><img src="img/svc-'+(i+1)+'.jpg" alt="" draggable="false"></span><span class="tcar__n">'+it.n+'</span><span class="tcar__body"><h3>'+it.title+'</h3><p>'+it.text+'</p><span class="tcar__more">See how it works <span aria-hidden="true">\u2192</span></span></span></span>';
      c.addEventListener("click",function(e){
        if(moved>6){e.preventDefault();return;}
        if(i!==idx){e.preventDefault();go(i);}
      });
      track.appendChild(c);cards.push(c);
      var d=document.createElement("button");d.type="button";d.setAttribute("aria-label","Show "+it.title);
      d.addEventListener("click",function(){go(i);});dwrap.appendChild(d);dots.push(d);
    });
    host.parentNode.insertBefore(root,host.nextSibling);
    wrap.addEventListener("keydown",function(e){if(e.key==="ArrowRight")go(idx+1);if(e.key==="ArrowLeft")go(idx-1);});
    drag(wrap);
    size();render();
    addEventListener("resize",function(){size();render();});
  }

  function size(){
    var avail=wrap.clientWidth;
    W=Math.min(BASE,Math.max(220,avail*.72));H=W*ASPECT;
    wrap.style.height=(H+40)+"px";
    cards.forEach(function(c){c.style.width=W+"px";c.style.height=H+"px";});
  }

  function go(i){idx=Math.max(0,Math.min(cards.length-1,i));render();}

  function render(){
    var vw=wrap.clientWidth;
    cards.forEach(function(c,i){
      var o=i-idx,a=Math.abs(o),s=o<0?-1:o>0?1:0;
      var x=vw/2-W/2+o*(W*.74);
      var ry=a?-s*TILT:0,sc=1-Math.min(a,2)*.1,z=-Math.min(a,3)*60;
      c.style.transform="translate3d("+x+"px,0,"+z+"px) rotateY("+ry+"deg) scale("+sc+")";
      c.style.zIndex=10-a;
      c.style.opacity=a>2?0:1-a*.28;
      c.style.pointerEvents=a>2?"none":"auto";
      c.classList.toggle("is-on",a===0);
      c.tabIndex=a===0?0:-1;
    });
    dots.forEach(function(d,i){d.classList.toggle("on",i===idx);d.setAttribute("aria-selected",i===idx?"true":"false");});
  }

  function drag(el){
    var sx=0,active=false;
    el.addEventListener("pointerdown",function(e){active=true;sx=e.clientX;moved=0;});
    addEventListener("pointermove",function(e){
      if(!active)return;
      var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));
      if(Math.abs(dx)>50){go(idx+(dx<0?1:-1));sx=e.clientX;}
    });
    addEventListener("pointerup",function(){active=false;setTimeout(function(){moved=0;},0);});
  }

  var tries=0;
  (function wait(){
    var sec=document.getElementById("services"),b=sec&&sec.querySelector(".bento");
    if(!b||!b.querySelector(".bento__a")){if(tries++<80)setTimeout(wait,100);return;}
    if(sec.querySelector(".tcar"))return;
    build(b,read());
  })();
})();
