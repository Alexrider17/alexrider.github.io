/* Homepage scroll scenes: pinned horizontal Work deck + scroll-linked reveals */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  var reveals=[],work=null,panels=[],ticking=false;

  function setupReveals(){
    var map=[[".bento__a","up"]];
    map.forEach(function(m){
      document.querySelectorAll(m[0]).forEach(function(el,i){if(m[1]==="none"||el.dataset.sc)return;el.dataset.sc="1";reveals.push({el:el,dir:m[1],i:i});});
    });
    /* panels now handled by stack.js */
  }

  function setupWork(){
    var sec=document.getElementById("work");
    if(!sec||work||sec.dataset.scene)return;
    var cases=sec.querySelector(".cases");
    if(!cases||innerHeight<620)return;
    sec.classList.remove("sheet","sheet--round");sec.style.top="";sec.style.zIndex="";sec.style.transform="";sec.style.backgroundColor="";sec.style.removeProperty("--dim");
    var wrap=document.createElement("div");wrap.className="scene-h";
    sec.parentNode.insertBefore(wrap,sec);wrap.appendChild(sec);
    sec.classList.add("scene-h__pin");cases.classList.add("scene-h__track");
    var undo=function(){sec.classList.remove("scene-h__pin");cases.classList.remove("scene-h__track");cases.style.transform="";wrap.parentNode.insertBefore(sec,wrap);wrap.remove();};
    var m=measure(sec,cases);
    if(m.dist<60||sec.scrollHeight>innerHeight+4){undo();sec.dataset.scene="no";return;}
    sec.dataset.scene="yes";
    work={wrap:wrap,sec:sec,cases:cases,dist:m.dist,undo:undo};
    wrap.style.height=(innerHeight+m.dist)+"px";
    if("ResizeObserver" in window)new ResizeObserver(function(){relayout();}).observe(cases);
  }
  function measure(sec,cases){
    cases.style.transform="none";
    var left=cases.getBoundingClientRect().left;
    var dist=left+cases.scrollWidth-sec.clientWidth+24;
    return{dist:dist};
  }
  function relayout(){
    if(!work)return;
    var m=measure(work.sec,work.cases);
    if(work.sec.scrollHeight>innerHeight+4||innerHeight<620||m.dist<60){work.undo();work.sec.dataset.scene="no";work=null;return;}
    work.dist=m.dist;work.wrap.style.height=(innerHeight+m.dist)+"px";
    update();
  }

  function update(){
    ticking=false;
    var vh=innerHeight,i,n=reveals.length;
    var wt=work?work.wrap.getBoundingClientRect().top:0;
    var tops=new Array(n);
    for(i=0;i<n;i++)tops[i]=reveals[i].el.getBoundingClientRect().top;
    if(work){
      var p=clamp(-wt/work.dist,0,1);
      work.cases.style.transform="translate3d("+(-p*work.dist)+"px,0,0)";
    }
    for(i=0;i<n;i++){
      var r=reveals[i];
      if(tops[i]<-vh*.5||tops[i]>vh*1.2){ if(r.done===(tops[i]<0)){continue;} }
      var t=clamp((vh*.96-tops[i])/(vh*.34),0,1);
      var e=1-Math.pow(1-t,3);
      var dx=0,dy=0;
      if(r.dir==="up")dy=(1-e)*40;
      if(r.dir==="left")dx=(1-e)*-50;
      if(r.dir==="right")dx=(1-e)*50;
      r.el.style.opacity=e>=.999?"":(.2+.8*e).toFixed(3);
      r.el.style.transform=e>=.999?"":"translate3d("+dx+"px,"+dy+"px,0)";
      r.done=tops[i]<0&&e>=.999;
    }
  }
  function req(){update();}

  var tries=0;
  (function boot(){
    if(!document.querySelector(".bento__a")&&tries++<80){return setTimeout(boot,100);}
    setupReveals();
    // wait until hero text settled so measurements are stable
    setupWork();
    update();
  })();
  addEventListener("scroll",req,{passive:true});
  addEventListener("resize",function(){relayout();req();});
  addEventListener("load",function(){setTimeout(function(){setupWork();relayout();update();},400);});
})();
