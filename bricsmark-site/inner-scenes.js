/* Inner pages: pinned scroll scenes, globe, closing pop (same method as the homepage) */
(function(){
  var cs=document.currentScript,base=(cs&&cs.src||"").replace(/inner-scenes\.js.*$/,"");
  var page=(location.pathname.split("/").pop()||"").replace(".html","");
  var LINES={
    about:["We are a small team.","We work in five countries.","We stay until leads come in."],
    services:["Ads people stop for.","Pages that turn visits into leads.","Tracking that proves it."],
    work:["Real brands.","Real budgets.","Real results."],
    pricing:["Clear prices.","Pick only what you need.","Start small, grow when it works."],
    contact:["Tell us what you sell.","Book a short call.","We take it from there."]
  };
  var PLACES=[
    {name:"Canada",lat:43.65,lon:-79.38,flag:"ca",sub:"Ascott Parc"},
    {name:"United Kingdom",lat:51.5,lon:-0.12,flag:"uk",sub:"ComfyStop, Berkshire Cars, Elysium"},
    {name:"Australia",lat:-33.87,lon:151.2,flag:"au",sub:"Green Home Group, Carbinite, VTRAX"},
    {name:"Saudi Arabia",lat:24.7,lon:46.7,flag:"sa",sub:"Fida Elite, Northern Mountains"},
    {name:"Pakistan",lat:31.5,lon:74.35,flag:"pk",sub:"Travelion, Jhaal Chakiyan"}
  ];
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  var scenes=[];
  function wrap(vh,inner){
    var w=document.createElement("div");w.className="isc";w.style.height=vh+"vh";
    var s=document.createElement("div");s.className="isc__in";s.appendChild(inner);w.appendChild(s);return w;
  }
  function progress(w){var r=w.getBoundingClientRect(),span=w.offsetHeight-innerHeight;return clamp(-r.top/Math.max(1,span),0,1);}
  function loadJs(src,cb){var s=document.createElement("script");s.src=src;s.onload=cb;document.head.appendChild(s);}

  function statement(hero){
    var L=LINES[page];if(!L||!hero)return;
    var holder=document.createElement("div");holder.style.cssText="display:contents";
    holder.innerHTML='<div class="isc__bg"><img alt="" src="'+base+'img/frame-bg.jpg"></div><div class="isc__lines">'+
      L.map(function(t){return '<div class="isc__line">'+t+'</div>';}).join("")+'</div><i class="isc__bar"></i>';
    var w=wrap(260,holder);hero.parentNode.insertBefore(w,hero.nextSibling);
    var lines=holder.querySelectorAll(".isc__line"),bar=holder.querySelector(".isc__bar");
    scenes.push(function(){var p=progress(w);bar.style.width=(p*100)+"%";
      for(var i=0;i<lines.length;i++)lines[i].classList.toggle("on",p>(i*.26)+.04);});
  }

  function globeScene(anchor){
    var inner=document.createElement("div");inner.style.cssText="display:contents";
    inner.innerHTML='<div class="isc__bg"></div><div class="igs__grid"><div><p class="igs__eyebrow">Where we have worked</p><h2 class="igs__h">Five countries.<br>One process.</h2><ul class="igs__list">'+
      PLACES.map(function(p){return '<li><img src="'+base+'img/flags/'+p.flag+'.svg" alt=""><span>'+p.name+'<small>'+p.sub+'</small></span></li>';}).join("")+
      '</ul></div><div class="igs__globe"><div class="bmglobe"></div></div></div><i class="isc__bar"></i>';
    var lk=document.createElement("link");lk.rel="stylesheet";lk.href=base+"globe.css";document.head.appendChild(lk);
    var w=wrap(420,inner);
    anchor.parentNode.insertBefore(w,anchor);
    var lis=inner.querySelectorAll(".igs__list li"),host=inner.querySelector(".bmglobe"),bar=inner.querySelector(".isc__bar"),g=null,cur=-1;
    function mount(){if(g||!window.BMGlobe||!window.BM_LAND)return;g=window.BMGlobe.mount(host,{places:PLACES,pitch:.3,cy:.54,rh:.27});g.setReveal(0);}
    loadJs(base+"land-mask.js",function(){loadJs(base+"globe.js",mount);});
    scenes.push(function(){
      var p=progress(w);bar.style.width=(p*100)+"%";mount();if(!g)return;
      var r=w.getBoundingClientRect(),vis=r.bottom>0&&r.top<innerHeight;g.setVisible(vis);
      g.setReveal(clamp(p*8,0,1));
      var idx=clamp(Math.floor(p*PLACES.length*.999),0,PLACES.length-1);
      if(idx!==cur){cur=idx;g.focus(idx);for(var i=0;i<lis.length;i++)lis[i].classList.toggle("on",i===idx);}
    });
  }

  function steps(){
    var st=document.querySelector(".steps");if(!st)return;
    st.classList.add("iscdim");var items=st.querySelectorAll(".step");
    scenes.push(function(){
      var mid=innerHeight*.5,best=-1,bd=1e9;
      for(var i=0;i<items.length;i++){var r=items[i].getBoundingClientRect();var d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=i;}}
      for(var j=0;j<items.length;j++)items[j].classList.toggle("on",j===best);
    });
  }

  function headings(){
    var hs=document.querySelectorAll("section .h2, section .eyebrow");
    var list=[];
    for(var i=0;i<hs.length;i++){if(!hs[i].closest(".phero,.isc")){hs[i].classList.add("ish");list.push(hs[i]);}}
    if(!("IntersectionObserver" in window)){for(var k=0;k<list.length;k++)list[k].classList.add("in");return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.2});
    for(var j=0;j<list.length;j++)io.observe(list[j]);
  }

  function closing(){
    var b=document.querySelector(".ctaband__in");if(!b||!("IntersectionObserver" in window))return;
    b.classList.add("zk-pre");
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){b.classList.remove("zk-pre");b.classList.add("zk-in");io.disconnect();}});},{threshold:.3});
    io.observe(b.parentNode);
  }

  function splitHero(){
    var h=document.querySelector(".phero h1");if(!h||h.dataset.split)return;h.dataset.split="1";
    var n=0;
    (function walk(node){
      var kids=[].slice.call(node.childNodes);
      kids.forEach(function(c){
        if(c.nodeType===3){
          var parts=c.textContent.split(/(\s+)/),frag=document.createDocumentFragment();
          parts.forEach(function(p){
            if(!p)return;
            if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(" "));return;}
            var sp=document.createElement("span");sp.className="hw";sp.textContent=p;sp.style.animationDelay=(.3+n*.09).toFixed(2)+"s";n++;frag.appendChild(sp);
          });
          node.replaceChild(frag,c);
        }else if(c.nodeType===1&&c.tagName!=="BR")walk(c);
      });
    })(h);
  }
  function init(){
    splitHero();
    headings();closing();
    if(!/^(about|services|work|pricing|contact)$/.test(page))return;
    statement(document.querySelector(".phero"));
    if(page==="about"){var intl=document.querySelector(".intl");if(intl)globeScene(intl);}
    if(page==="work"){var cases=document.getElementById("cases");if(cases)globeScene(cases);}
    if(page==="services")steps();
    var tick=false;function run(){tick=false;for(var i=0;i<scenes.length;i++)scenes[i]();}
    function sched(){if(!tick){tick=true;requestAnimationFrame(run);}}
    addEventListener("scroll",sched,{passive:true});addEventListener("resize",sched);
    setTimeout(run,100);setTimeout(run,800);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
