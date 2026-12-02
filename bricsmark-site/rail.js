/* Album rail for the Work section: coverflow fan of case sleeves, each with a record inside */
(function(){
  var ITEMS=[
    {src:"img/ascott-parc.png",alt:"Ascott Parc",title:"Ascott Parc",sub:"SEO & Performance Marketing \u00b7 Canada",href:"case-ascott-parc.html",flag:"Canada"},
    {src:"img/jhaal-chakiyan.png",alt:"Jhaal Chakiyan",title:"Jhaal Chakiyan",sub:"Restaurant Marketing \u00b7 Pakistan",href:"case-jhaal-chakiyan.html",flag:"Pakistan"},
    {src:"img/fida-elite.png",alt:"Fida Elite",title:"Fida Elite",sub:"Branding & Web Development \u00b7 Saudi Arabia",href:"case-fida-elite.html",flag:"Saudi Arabia"},
    {src:"img/comfystop.png",alt:"ComfyStop",title:"ComfyStop",sub:"E-commerce & Performance Ads \u00b7 UK",href:"case-comfystop.html",flag:"UK"},
    {src:"img/berkshire.png",alt:"Berkshire Cars",title:"Berkshire Cars",sub:"Automotive Website \u00b7 UK",href:"work.html#berkshire-cars",flag:"UK"},
    {src:"img/elysium.png",alt:"Elysium Coach Hire",title:"Elysium Coach Hire",sub:"Coach Hire SEO \u00b7 UK",href:"work.html#elysium-coach-hire",flag:"UK",bg:"#111114"},
    {src:"img/green-home.png",alt:"Green Home Group",title:"Green Home Group",sub:"Branding & Web \u00b7 Australia",href:"work.html#green-homes",flag:"Australia"},
    {src:"img/travelion.png",alt:"Travelion",title:"Travelion",sub:"Performance Marketing \u00b7 Pakistan",href:"work.html#travelion",flag:"Pakistan"},
    {src:"img/carbinite.svg",alt:"Carbinite",title:"Carbinite",sub:"Also worked with \u00b7 Australia",href:"work.html",flag:"Australia",bg:"#111114"},
    {src:"img/sofresh.png",alt:"So Fresh Wet Towels",title:"So Fresh Wet Towels",sub:"Also worked with \u00b7 Australia",href:"work.html",flag:"Australia"},
    {src:"img/vtrax.png",alt:"VTRAX Projects",title:"VTRAX Projects",sub:"Also worked with \u00b7 Australia",href:"work.html",flag:"Australia"},
    {src:"img/northern-mountains.png",alt:"Northern Mountains Contracting",title:"Northern Mountains",sub:"Contracting \u00b7 Saudi Arabia",href:"work.html",flag:"Saudi Arabia"}
  ];
  var CFG={spread:.58,stack:.5,fan:6,turn:22,depth:.5,visible:3,dim:.45,interval:4000};
  var n=ITEMS.length,cur=0,playing=-1,hover=false,el={},moved=0;

  function build(host){
    var root=document.createElement("div");
    root.className="rail";root.setAttribute("role","region");root.setAttribute("aria-label","Case studies");
    root.innerHTML='<div class="rail__stage" tabindex="0"></div>'+
      '<div class="rail__cap" aria-live="polite"><h3></h3><p></p><a href="#">View case study <span aria-hidden="true">\u2192</span></a></div>'+
      '<div class="rail__nav"><button class="rail__btn" type="button" aria-label="Previous case">\u2190</button><div class="rail__dots"></div><button class="rail__btn" type="button" aria-label="Next case">\u2192</button></div>';
    var st=root.querySelector(".rail__stage"),dots=root.querySelector(".rail__dots");
    ITEMS.forEach(function(it,i){
      var d=document.createElement("div");d.className="rail__i";
      d.innerHTML='<div class="rail__rec"></div><div class="rail__sleeve"'+(it.bg?' style="background:'+it.bg+'"':'')+'><span class="rail__flag">'+it.flag+'</span><img src="'+it.src+'" alt="'+it.alt+'" draggable="false"></div><button class="rail__play" type="button" aria-label="Play record"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button>';
      d.addEventListener("click",function(){
        if(moved>6)return;
        if(i!==cur){go(i);return;}
        playing=playing===i?-1:i;render();
      });
      d.querySelector(".rail__play").addEventListener("click",function(e){e.stopPropagation();playing=playing===i?-1:i;render();});
      st.appendChild(d);
      var dot=document.createElement("i");dot.addEventListener("click",function(){go(i);});dots.appendChild(dot);
    });
    host.parentNode.insertBefore(root,host.nextSibling);
    el={root:root,st:st,items:[].slice.call(st.querySelectorAll(".rail__i")),dots:[].slice.call(dots.children),h:root.querySelector("h3"),p:root.querySelector(".rail__cap p"),a:root.querySelector(".rail__cap a")};
    var btns=root.querySelectorAll(".rail__btn");
    btns[0].addEventListener("click",function(){go(cur-1);});
    btns[1].addEventListener("click",function(){go(cur+1);});
    root.addEventListener("pointerenter",function(){hover=true;});
    root.addEventListener("pointerleave",function(){hover=false;});
    st.addEventListener("keydown",function(e){if(e.key==="ArrowLeft")go(cur-1);if(e.key==="ArrowRight")go(cur+1);});
    drag(st);size();render();
    addEventListener("resize",function(){size();render();});
    setInterval(function(){if(!hover&&playing<0&&!document.hidden)go(cur+1);},CFG.interval);
  }

  function drag(st){
    var sx=0,active=false;
    st.addEventListener("pointerdown",function(e){if(e.target.closest(".rail__play"))return;active=true;sx=e.clientX;moved=0;});
    addEventListener("pointermove",function(e){
      if(!active)return;
      var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));
      if(moved>6)st.classList.add("drag");
      if(Math.abs(dx)>60){go(cur+(dx<0?1:-1));sx=e.clientX;}
    });
    addEventListener("pointerup",function(){active=false;st.classList.remove("drag");setTimeout(function(){moved=0;},0);});
  }

  function size(){
    var w=el.root.clientWidth,H=Math.round(Math.min(440,Math.max(300,w*.78)));
    el.root.style.setProperty("--rh",H+"px");
    var W=Math.min(w*.62,H*.72);
    el.root.style.setProperty("--w",Math.round(W)+"px");el.W=W;
  }

  function go(i){cur=((i%n)+n)%n;if(playing>=0&&playing!==cur)playing=-1;render();}

  function render(){
    var W=el.W||260;
    el.items.forEach(function(d,i){
      var o=i-cur;if(o>n/2)o-=n;if(o<-n/2)o+=n;
      var a=Math.abs(o),s=o<0?-1:o>0?1:0;
      var hidden=a>CFG.visible;
      var x=a?s*W*CFG.spread*(1+(a-1)*(1-CFG.stack*.55)):0;
      var sc=1-CFG.depth*.1*a,z=-a*CFG.depth*110;
      var ry=a?-s*CFG.turn:0,rz=s*CFG.fan*Math.min(a,2)/2;
      d.style.transform="translate3d("+x+"px,0,"+z+"px) rotateY("+ry+"deg) rotateZ("+rz+"deg) scale("+sc+")";
      d.style.opacity=hidden?0:1-CFG.dim*Math.min(1,a/CFG.visible);
      d.style.zIndex=100-a;
      d.style.pointerEvents=hidden?"none":"auto";
      d.classList.toggle("is-focus",a===0);
      d.classList.toggle("is-play",i===playing);
    });
    el.dots.forEach(function(d,i){d.classList.toggle("on",i===cur);});
    var it=ITEMS[cur];el.h.textContent=it.title;el.p.textContent=it.sub;el.a.href=it.href;
  }

  var tries=0;
  (function wait(){
    var sec=document.getElementById("work"),c=sec&&sec.querySelector(".cases");
    if(!c){if(tries++<80)setTimeout(wait,100);return;}
    if(sec.querySelector(".rail"))return;
    build(c);
  })();
})();
