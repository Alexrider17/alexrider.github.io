/* Three more scroll-scrubbed scenes: reported numbers, three stages, closing card grows */
(function(){
  if(!document.querySelector('script[src*="assets/index-"]'))return;
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  var ease=function(t){return 1-Math.pow(1-t,3);};
  var S={},P={},Z={};

  /* ---------- G: reported numbers count up ---------- */
  var STATS=[
    {pre:"+",val:198,suf:"%",lab:"Ads click-through rate",who:"Ascott Parc \u00b7 Canada"},
    {pre:"+",val:86,suf:"K",lab:"Additional impressions",who:"Ascott Parc \u00b7 Canada"},
    {pre:"",val:1,suf:"M+",lab:"Organic reach",who:"Jhaal Chakiyan \u00b7 Pakistan"},
    {pre:"PKR ",val:2,suf:"M+",lab:"Reported sales",who:"Jhaal Chakiyan \u00b7 Pakistan"}
  ];
  function buildStats(){
    var host=document.getElementById("workStrip")||document.querySelector("#work .rail");
    if(!host||document.getElementById("statScene"))return;
    var s=document.createElement("div");s.id="statScene";s.className="st";
    var cells=STATS.map(function(x,i){return '<div class="st__c"><b class="st__v" data-i="'+i+'">'+x.pre+'0'+x.suf+'</b><span class="st__l">'+x.lab+'</span><span class="st__w">'+x.who+'</span></div>';}).join("");
    s.innerHTML='<div class="st__pin"><p class="st__k">Numbers our clients reported</p><div class="st__grid">'+cells+'</div><p class="st__f">Previously reported by our clients</p></div>';
    host.parentNode.insertBefore(s,host.nextSibling);
    S.s=s;S.v=[].slice.call(s.querySelectorAll(".st__v"));S.c=[].slice.call(s.querySelectorAll(".st__c"));
    sizeS();
  }
  function sizeS(){if(S.s)S.s.style.height=Math.round(innerHeight*2.2)+"px";}
  function updateS(){
    if(!S.s)return;
    var r=S.s.getBoundingClientRect(),span=S.s.offsetHeight-innerHeight;
    var p=reduce?1:clamp(-r.top/span,0,1);
    STATS.forEach(function(x,i){
      var a=i*.18,t=ease(clamp((p-a)/.4,0,1));
      S.v[i].textContent=x.pre+Math.round(x.val*t)+x.suf;
      S.c[i].style.opacity=(.15+.85*clamp((p-a)/.12,0,1)).toFixed(2);
      S.c[i].style.transform="translateY("+((1-clamp((p-a)/.2,0,1))*50).toFixed(1)+"px)";
    });
  }

  /* ---------- F: three stages ---------- */
  function buildProcess(){
    var st=[].slice.call(document.querySelectorAll("main .stage"));
    if(st.length<2||document.getElementById("procScene"))return;
    var data=st.map(function(e){return{n:(e.querySelector(".stage__n")||{}).textContent||"",t:(e.querySelector("h3")||{}).textContent||"",p:(e.querySelector("p")||{}).textContent||""};});
    var stack=st[0].closest(".stack")||st[0].parentElement;
    var host=stack;while(host.parentElement&&host.parentElement.tagName!=="SECTION")host=host.parentElement;
    host.style.display="none";
    var s=document.createElement("div");s.id="procScene";s.className="pr";s.dataset.i="0";
    var steps=data.map(function(d,i){return '<article class="pr__s" data-i="'+i+'"><h3>'+d.t+'</h3><p>'+d.p+'</p></article>';}).join("");
    var line=data.map(function(d,i){return '<i data-i="'+i+'"><em></em><span>'+d.t+'</span></i>';}).join("");
    s.innerHTML='<div class="pr__pin"><div class="pr__ferro" aria-hidden="true"></div><div class="pr__num" aria-hidden="true"><span>01</span></div><div class="pr__body">'+steps+'</div><div class="pr__line">'+line+'</div></div>';
    host.parentNode.insertBefore(s,host.nextSibling);
    P.s=s;P.data=data;P.num=s.querySelector(".pr__num span");P.st=[].slice.call(s.querySelectorAll(".pr__s"));P.l=[].slice.call(s.querySelectorAll(".pr__line i"));P.cur=-1;
    var fh=s.querySelector(".pr__ferro");
    function mf(){if(!window.BMFerro||P.f)return;P.f=window.BMFerro.mount(fh,{colors:["#ffffff","#96ff3c","#3cff9a"],spikeHeight:.6,sharpness:2.1,tilt:48,magnetism:.3,brightness:1.05,mouseStrength:1.3,clickPulse:false,opacity:.35,scale:1.6});}
    if(window.BMFerro)mf();else{var sc=document.createElement("script");sc.src="bmferro.js";sc.onload=mf;document.head.appendChild(sc);}
    sizeP();
  }
  function sizeP(){if(P.s)P.s.style.height=Math.round(innerHeight*(P.data.length*.9+1))+"px";}
  function updateP(){
    if(!P.s)return;
    var r=P.s.getBoundingClientRect(),span=P.s.offsetHeight-innerHeight;
    var p=reduce?0:clamp(-r.top/span,0,.9999);
    var n=P.data.length,idx=Math.floor(p*n),loc=p*n-idx;
    var au=Math.min(1,p*1.12);
    P.s.style.setProperty("--au",au.toFixed(3));
    if(P.f)P.f.set({magnetism:.55+au*.85,spikeHeight:.8+au*1.05,opacity:.6+au*.4});
    if(idx!==P.cur){
      P.cur=idx;P.s.dataset.i=idx;
      P.num.textContent="0"+(idx+1);
      P.num.classList.remove("flip");void P.num.offsetWidth;P.num.classList.add("flip");
      P.st.forEach(function(e,k){e.classList.toggle("on",k===idx);e.classList.toggle("past",k<idx);});
    }
    P.l.forEach(function(e,k){var f=k<idx?1:k===idx?loc:0;e.firstChild.style.setProperty("--f",f.toFixed(3));e.classList.toggle("on",k<=idx);});
  }

  /* ---------- I: closing card pops piece by piece, then a lime burst ---------- */
  function buildZ(){
    var sec=document.querySelector("main > .closing"),card=sec&&sec.querySelector(".closing__card");
    if(!card||Z.card)return;
    Z.card=card;
    if(reduce)return;
    card.classList.add("zk","zk-pre");
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        io.disconnect();
        card.classList.remove("zk-pre");card.classList.add("zk-go");
        setTimeout(function(){burst(card);},1250);
        setTimeout(function(){card.classList.add("zk-pulse");},1900);
      });
    },{threshold:.3});
    io.observe(sec);
  }
  function burst(card){
    var btn=card.querySelector(".btn");if(!btn)return;
    var cr=card.getBoundingClientRect(),br=btn.getBoundingClientRect();
    var cx=br.left-cr.left+br.width/2,cy=br.top-cr.top+br.height/2;
    var holder=document.createElement("span");holder.className="zk-burst";holder.setAttribute("aria-hidden","true");
    card.appendChild(holder);
    for(var i=0;i<18;i++){
      var d=document.createElement("i"),ang=Math.PI*2*i/18+(Math.random()*.3),dist=90+Math.random()*120;
      d.style.left=cx+"px";d.style.top=cy+"px";
      d.style.setProperty("--dx",Math.cos(ang)*dist+"px");d.style.setProperty("--dy",Math.sin(ang)*dist+"px");
      d.style.animationDelay=(Math.random()*.15)+"s";
      holder.appendChild(d);
    }
    setTimeout(function(){holder.remove();},1600);
  }
  function sizeZ(){}
  function updateZ(){}

  function update(){updateS();updateP();updateZ();}
  var tries=0;
  (function wait(){
    var ok=document.querySelector("#work .rail")&&document.querySelector("main .stage")&&document.querySelector("main > .closing .closing__card");
    if(!ok){if(tries++<150)setTimeout(wait,100);return;}
    setTimeout(function(){
      buildStats();buildProcess();buildZ();
      sizeS();sizeP();sizeZ();update();
    },600);
    addEventListener("scroll",update,{passive:true});
    addEventListener("resize",function(){sizeS();sizeP();sizeZ();update();});
  })();
})();
