/* Two pinned, scroll-scrubbed scenes for the homepage:
   A) a media frame that opens from a card to full screen while three lines appear
   B) service chapters: text and photo change as you scroll through a pinned stage */
(function(){
  if(!document.querySelector('script[src*="assets/index-"]'))return;
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  var lerp=function(a,b,t){return a+(b-a)*t;};
  var ease=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
  var A={},B={};

  /* ---------- Scene A: frame opens ---------- */
  function buildA(main,before){
    if(document.getElementById("frameScene"))return;
    var s=document.createElement("section");s.id="frameScene";s.className="fs";
    s.innerHTML='<div class="fs__pin"><div class="fs__frame"><img class="fs__img" src="img/frame-cafe.jpg" alt=""><div class="fs__shade"></div><div class="fs__lines"><p>We make the ad creative.</p><p>We run the campaigns.</p><p>We fix the page they land on.</p></div></div></div>';
    main.insertBefore(s,before);
    A.s=s;A.frame=s.querySelector(".fs__frame");A.video=s.querySelector(".fs__img");A.lines=[].slice.call(s.querySelectorAll(".fs__lines p"));A.k=null;
    sizeA();
  }
  function sizeA(){if(A.s)A.s.style.height=Math.round(innerHeight*(innerWidth<700?2.6:2.9))+"px";}
  function updateA(){
    if(!A.s)return;
    var r=A.s.getBoundingClientRect(),span=A.s.offsetHeight-innerHeight;
    var p=reduce?1:clamp(-r.top/span,0,1);
    var open=ease(clamp(p/.5,0,1));
    var narrow=innerWidth<700;
    var t=lerp(narrow?14:20,0,open),lr=lerp(narrow?6:13,0,open),rad=lerp(narrow?20:30,0,open);
    A.frame.style.clipPath="inset("+t+"% "+lr+"% "+t+"% "+lr+"% round "+rad+"px)";
    A.video.style.transform="scale("+lerp(1.22,1,open).toFixed(3)+")";
    
    var seg=1/A.lines.length;
    A.lines.forEach(function(l,i){
      var a=.42+i*.19,b=a+.1,c=a+.19,d=c+.04; // fade in, hold, fade out (last stays)
      var inP=clamp((p-a)/(b-a),0,1),out=i<A.lines.length-1?clamp((p-c)/(d-c),0,1):0;
      var o=inP*(1-out);
      l.style.opacity=o.toFixed(3);
      l.style.transform="translate3d(0,"+((1-inP)*40-out*30).toFixed(1)+"px,0)";
    });
  }

  /* ---------- Scene B: service chapters ---------- */
  function readServices(){
    return [].slice.call(document.querySelectorAll("#services .bento__a")).map(function(a,i){
      return {href:a.getAttribute("href"),title:(a.querySelector("h3")||{}).textContent||"",text:(a.querySelector("p")||{}).textContent||"",img:"img/svc-"+(i+1)+".jpg?v=3"};
    });
  }
  function buildB(){
    var sec=document.getElementById("services");
    if(!sec||document.getElementById("chapters"))return;
    var items=readServices();if(items.length<2)return;
    var host=sec.querySelector(".tcar")||sec.querySelector(".bento");
    if(!host)return;
    host.style.display="none";
    var s=document.createElement("div");s.id="chapters";s.className="ch";
    var txt=items.map(function(it,i){return '<article class="ch__t" data-i="'+i+'"><h3>'+it.title+'</h3><p>'+it.text+'</p><a class="ch__a" href="'+it.href+'">See how it works <span aria-hidden="true">\u2192</span></a></article>';}).join("");
    var img=items.map(function(it,i){return '<figure class="ch__i" data-i="'+i+'"><img src="'+it.img+'" alt="" loading="lazy" decoding="async"></figure>';}).join("");
    var dots=items.map(function(it,i){return '<i data-i="'+i+'"></i>';}).join("");
    s.innerHTML='<div class="ch__pin"><div class="ch__grid"><div class="ch__left"><p class="ch__n"><b>01</b> / 0'+items.length+'</p><div class="ch__texts">'+txt+'</div><div class="ch__dots">'+dots+'</div></div><div class="ch__right">'+img+'</div></div></div>';
    host.parentNode.insertBefore(s,host.nextSibling);
    B.s=s;B.items=items;B.t=[].slice.call(s.querySelectorAll(".ch__t"));B.i=[].slice.call(s.querySelectorAll(".ch__i"));B.d=[].slice.call(s.querySelectorAll(".ch__dots i"));B.n=s.querySelector(".ch__n b");B.cur=-1;
    sizeB();
  }
  function sizeB(){if(B.s)B.s.style.height=Math.round(innerHeight*(B.items.length*.9+1))+"px";}
  function updateB(){
    if(!B.s)return;
    var r=B.s.getBoundingClientRect(),span=B.s.offsetHeight-innerHeight;
    var p=reduce?0:clamp(-r.top/span,0,.9999);
    var n=B.items.length,idx=Math.floor(p*n),local=p*n-idx;
    if(idx!==B.cur){
      B.cur=idx;
      B.t.forEach(function(e,k){e.classList.toggle("on",k===idx);e.classList.toggle("past",k<idx);});
      B.i.forEach(function(e,k){e.classList.toggle("on",k===idx);e.classList.toggle("past",k<idx);});
      B.d.forEach(function(e,k){e.classList.toggle("on",k<=idx);});
      B.n.textContent="0"+(idx+1);
    }
    var cur=B.i[idx];if(cur){var im=cur.firstChild;im.style.transform="scale("+lerp(1.14,1.08,local).toFixed(3)+") translateY("+lerp(18,-18,local).toFixed(1)+"px)";}
  }

  function update(){updateA();updateB();}
  var tries=0;
  (function wait(){
    var main=document.querySelector("main"),svc=document.getElementById("services");
    var ready=main&&svc&&svc.querySelector(".bento__a")&&(svc.querySelector(".tcar")||tries>40);
    if(!ready){if(tries++<100)setTimeout(wait,100);return;}
    buildA(main,svc);buildB();update();
    addEventListener("scroll",update,{passive:true});
    addEventListener("resize",function(){sizeA();sizeB();update();});
    addEventListener("load",update);
  })();
})();
