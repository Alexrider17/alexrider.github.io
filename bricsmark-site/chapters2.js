/* More pinned, scroll-scrubbed scenes: work strip, countries cycle, usual-vs-Bricsmark reveal */
(function(){
  if(!document.querySelector('script[src*="assets/index-"]'))return;
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  var W={},C={},V={};

  /* ---------- C: horizontal work strip ---------- */
  var WORK=[
    ["img/ascott-parc.png","Ascott Parc","SEO & Performance Marketing \u00b7 Canada","case-ascott-parc.html","#fff"],
    ["img/jhaal-chakiyan.png","Jhaal Chakiyan","Restaurant Marketing \u00b7 Pakistan","case-jhaal-chakiyan.html","#fff"],
    ["img/fida-elite.png","Fida Elite","Branding & Web \u00b7 Saudi Arabia","case-fida-elite.html","#fff"],
    ["img/comfystop.png","ComfyStop","E-commerce & Ads \u00b7 UK","case-comfystop.html","#fff"],
    ["img/berkshire.png","Berkshire Cars","Automotive Website \u00b7 UK","work.html#berkshire-cars","#fff"],
    ["img/elysium.png","Elysium Coach Hire","Coach Hire SEO \u00b7 UK","work.html#elysium-coach-hire","#111114"],
    ["img/green-home.png","Green Home Group","Branding & Web \u00b7 Australia","work.html#green-homes","#fff"],
    ["img/travelion.png","Travelion","Performance Marketing \u00b7 Pakistan","work.html#travelion","#fff"],
    ["img/carbinite.svg","Carbinite","Also worked with \u00b7 Australia","work.html","#fff"],
    ["img/sofresh.png","So Fresh Wet Towels","Also worked with \u00b7 Australia","work.html","#fff"],
    ["img/vtrax.png","VTRAX Projects","Also worked with \u00b7 Australia","work.html","#fff"],
    ["img/northern-mountains.png","Northern Mountains","Contracting \u00b7 Saudi Arabia","work.html","#fff"]
  ];
  function buildWork(){
    var sec=document.getElementById("work");
    if(!sec||document.getElementById("workStrip"))return;
    var rail=sec.querySelector(".rail");if(!rail)return;
    rail.style.display="none";
    var s=document.createElement("div");s.id="workStrip";s.className="ws";
    var cards=WORK.map(function(w,i){return '<a class="ws__c" href="'+w[3]+'" data-i="'+i+'"><span class="ws__n">'+(i<9?"0":"")+(i+1)+'</span><span class="ws__v" style="background:'+w[4]+'"><img src="'+w[0]+'" alt="'+w[1]+'" loading="lazy" draggable="false"></span><span class="ws__t">'+w[1]+'</span><span class="ws__s">'+w[2]+'</span></a>';}).join("");
    s.innerHTML='<div class="ws__pin"><div class="ws__track">'+cards+'</div><div class="ws__bar"><i></i></div><p class="ws__cnt"><b>01</b> / '+(WORK.length<10?"0":"")+WORK.length+'</p></div>';
    rail.parentNode.insertBefore(s,rail.nextSibling);
    W.s=s;W.track=s.querySelector(".ws__track");W.cards=[].slice.call(s.querySelectorAll(".ws__c"));W.bar=s.querySelector(".ws__bar i");W.cnt=s.querySelector(".ws__cnt b");
    sizeWork();
  }
  function sizeWork(){
    if(!W.s)return;
    var vw=innerWidth,cw=W.cards[0].offsetWidth+parseFloat(getComputedStyle(W.track).columnGap||24);
    W.d=Math.max(0,W.track.scrollWidth-vw+vw*.12);
    W.s.style.height=Math.round(innerHeight+W.d*1.05)+"px";
  }
  function updateWork(){
    if(!W.s)return;
    var r=W.s.getBoundingClientRect(),span=W.s.offsetHeight-innerHeight;
    var p=reduce?0:clamp(-r.top/span,0,1);
    W.track.style.transform="translate3d("+(-p*W.d).toFixed(1)+"px,0,0)";
    W.bar.style.transform="scaleX("+p.toFixed(3)+")";
    var cx=innerWidth/2,best=0,bd=1e9;
    W.cards.forEach(function(c,i){var b=c.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx);if(d<bd){bd=d;best=i;}c.classList.remove("on");});
    W.cards[best].classList.add("on");
    W.cnt.textContent=(best<9?"0":"")+(best+1);
  }

  /* ---------- D: countries cycle ---------- */
  function buildCountries(){
    var panel=document.querySelector("main > .panel");
    if(!panel||document.getElementById("cScene"))return;
    var list=[].slice.call(panel.querySelectorAll(".countries a"));if(list.length<2)return;
    var items=list.map(function(a){var im=a.querySelector("img.flag,img");return{href:a.getAttribute("href"),flag:im?im.getAttribute("src"):"",name:(a.querySelector("h3")||{}).textContent||"",who:(a.querySelector("p")||{}).textContent||""};});
    var grid=panel.querySelector(".countries");grid.style.display="none";
    var s=document.createElement("div");s.id="cScene";s.className="cs";
    var left=items.map(function(it,i){return '<article class="cs__a" data-i="'+i+'"><h3><img class="cs__f" src="'+it.flag+'" alt="">'+it.name+'</h3><p>'+it.who+'</p><a href="'+it.href+'">See work in '+it.name+' <span aria-hidden="true">\u2192</span></a></article>';}).join("");
    var right=items.map(function(it,i){return '<li data-i="'+i+'"><span>'+(i<9?"0":"")+(i+1)+'</span>'+it.name+'</li>';}).join("");
    var photos=items.map(function(it,i){return '<img class="cs__p" data-i="'+i+'" src="img/country-'+(i+1)+'.jpg" alt="" loading="lazy" decoding="async">';}).join("");
    s.innerHTML='<div class="cs__pin"><div class="cs__photos">'+photos+'<span class="cs__shade"></span></div><div class="cs__globe"><div class="bmglobe" id="csGlobe"></div></div><div class="cs__grid"><div class="cs__left">'+left+'</div></div></div>';
    grid.parentNode.insertBefore(s,grid.nextSibling);
    C.s=s;C.items=items;C.a=[].slice.call(s.querySelectorAll(".cs__a"));C.l=[].slice.call(s.querySelectorAll(".cs__list li"));C.p=[].slice.call(s.querySelectorAll(".cs__p"));C.cur=-1;
    var PLACES=[{name:"Canada",lat:43.65,lon:-79.38},{name:"United Kingdom",lat:51.5,lon:-.12},{name:"Australia",lat:-33.87,lon:151.2},{name:"Saudi Arabia",lat:24.7,lon:46.7},{name:"Pakistan",lat:31.5,lon:74.35}];
    var named=items.map(function(it,i){var m=PLACES.filter(function(p){return it.name.toLowerCase().indexOf(p.name.toLowerCase().split(" ")[0])>-1;})[0];return m||PLACES[i]||PLACES[0];});
    if(window.BMGlobe){C.g=BMGlobe.mount(s.querySelector("#csGlobe"),{places:named,pitch:.25});C.gh=s.querySelector("#csGlobe");}
    sizeC();
  }
  function sizeC(){if(C.s)C.s.style.height=Math.round(innerHeight*(C.items.length*.7+1))+"px";}
  function updateC(){
    if(!C.s)return;
    var r=C.s.getBoundingClientRect(),span=C.s.offsetHeight-innerHeight;
    var p=reduce?0:clamp(-r.top/span,0,.9999);
    var idx=Math.floor(p*C.items.length);
    if(C.g){C.g.setReveal(clamp(p*9,0,1));}
    if(idx!==C.cur){C.cur=idx;if(C.g)C.g.focus(idx);
      C.a.forEach(function(e,k){e.classList.toggle("on",k===idx);e.classList.toggle("past",k<idx);});
      C.l.forEach(function(e,k){e.classList.toggle("on",k===idx);e.classList.toggle("done",k<idx);});
      C.p.forEach(function(e,k){e.classList.toggle("on",k===idx);});
    }
  }

  /* ---------- E: usual way vs Bricsmark way ---------- */
  function buildVs(){
    var vs=document.querySelector(".vs");
    if(!vs||V.vs)return;
    var sec=vs.closest("section");if(!sec)return;
    V.vs=vs;V.sec=sec;
    V.old=[].slice.call(vs.querySelectorAll(".vs__c--old li"));V.nw=[].slice.call(vs.querySelectorAll(".vs__c--new li"));
    V.cOld=vs.querySelector(".vs__c--old");V.cNew=vs.querySelector(".vs__c--new");
    if(!V.old.length||V.old.length!==V.nw.length)return;
    vs.classList.add("vsx");
    sec.classList.add("vsx-sec");
    V.sp=document.createElement("div");V.sp.className="vsx-spacer";V.sp.setAttribute("aria-hidden","true");vs.parentNode.insertBefore(V.sp,vs.nextSibling);
    sizeV();
  }
  function sizeV(){
    if(!V.sec)return;
    V.sec.style.setProperty("--vsx-extra",Math.round(innerHeight*1.5)+"px");if(V.sp)V.sp.style.height=innerWidth<900?"0px":Math.round(innerHeight*1.5)+"px";
  }
  function updateV(){
    if(!V.vs)return;
    var r=V.sec.getBoundingClientRect(),vh=innerHeight;
    var extra=parseFloat(V.sec.style.getPropertyValue("--vsx-extra"))||vh*1.5;
    var mob=innerWidth<900,p;
    if(reduce)p=1;
    else if(mob){var vr=V.vs.getBoundingClientRect();p=clamp((vh*.88-vr.top)/(vr.height+vh*.1),0,1);}
    else p=clamp((-r.top+vh*.1)/extra,0,1);
    var n=V.old.length;
    for(var i=0;i<n;i++){
      var a=i/n*.85,b=(i+1)/n*.85;
      var t=clamp((p-a)/(b-a),0,1);
      V.old[i].style.opacity=(.12+.88*t).toFixed(2);
      V.old[i].style.transform="translateX("+((1-t)*-30).toFixed(1)+"px)";
      V.nw[i].style.opacity=(.12+.88*t).toFixed(2);
      V.nw[i].style.transform="translateX("+((1-t)*30).toFixed(1)+"px)";
    }
    var fin=clamp((p-.8)/.2,0,1);
    V.cOld.style.filter="grayscale("+fin+") brightness("+(1-.35*fin)+")";
    V.cOld.style.transform="scale("+(1-.04*fin)+")";
    V.cNew.style.transform="scale("+(1+.03*fin)+")";
  }

  function update(){updateWork();updateC();updateV();}
  var tries=0;
  (function wait(){
    var ok=document.getElementById("work")&&document.querySelector("#work .rail")&&document.querySelector("main > .panel .countries a")&&document.querySelector(".vs__c--old li");
    if(!ok){if(tries++<120)setTimeout(wait,100);return;}
    buildCountries();buildVs();
    setTimeout(function(){sizeWork();sizeC();sizeV();update();},400);
    update();
    addEventListener("scroll",update,{passive:true});
    addEventListener("resize",function(){sizeWork();sizeC();sizeV();update();});
    addEventListener("load",function(){sizeWork();update();});
  })();
})();
