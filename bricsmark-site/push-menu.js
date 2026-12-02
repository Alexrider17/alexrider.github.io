(function(){
  var mq=matchMedia("(max-width:899px)");
  var inM=location.pathname.indexOf("/m/")>-1;
  var items=[
    ["Home",inM?"../index.html":"index.html","M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"],
    ["Services","services.html","M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
    ["Work","work.html","M3 7h18v13H3zM8 7V4h8v3"],
    ["About","about.html","M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"],
    ["Pricing","pricing.html","M20 12l-8 8-9-9V3h8zM7.5 7.5h.01"],
    ["Contact","contact.html","M3 5h18v14H3zM3 6l9 7 9-7"]
  ];
  var card,menu,shield,y=0,busy=false;
  function build(){
    card=document.getElementById("root")||document.querySelector(".page");
    if(!card||menu)return;
    card.classList.add("pm-card");
    var logoSrc=inM?"../img/logo.png":"img/logo.png";
    menu=document.createElement("div");menu.className="pm";menu.setAttribute("role","dialog");menu.setAttribute("aria-label","Menu");menu.setAttribute("aria-hidden","true");
    var li=items.map(function(it,i){return '<li><a style="--i:'+i+'" href="'+it[1]+'"><svg viewBox="0 0 24 24"><path d="'+it[2]+'"/></svg>'+it[0]+'</a></li>';}).join('');
    menu.innerHTML='<div class="pm__top"><img class="pm__logo" src="'+logoSrc+'" alt="Bricsmark"><button class="pm__x" type="button" aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><ul class="pm__list">'+li+'</ul><a class="pm__cta" href="contact.html#audit">Get my free audit</a>';
    document.body.appendChild(menu);
    shield=document.createElement("div");shield.className="pm-shield";shield.setAttribute("aria-hidden","true");document.body.appendChild(shield);
    menu.querySelector(".pm__x").addEventListener("click",close);
    shield.addEventListener("click",close);
    menu.addEventListener("click",function(e){if(e.target.closest("a"))close();});
    addEventListener("keydown",function(e){if(e.key==="Escape")close();});
  }
  function open(){
    if(busy||!mq.matches)return;build();if(!card)return;
    if(document.documentElement.classList.contains("pm-open"))return;
    y=window.scrollY;
    var h=document.documentElement;
    h.classList.add("pm-live");if(window.__lenis)window.__lenis.stop();
    card.scrollTop=y;
    menu.setAttribute("aria-hidden","false");
    void card.offsetWidth;
    h.classList.add("pm-open");
    menu.querySelector(".pm__x").focus({preventScroll:true});
  }
  function close(){
    var h=document.documentElement;
    if(!h.classList.contains("pm-open")||busy)return;
    busy=true;h.classList.remove("pm-open");menu.setAttribute("aria-hidden","true");
    var done=function(){
      card.removeEventListener("transitionend",tick);
      h.classList.remove("pm-live");card.scrollTop=0;
      var s=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior="auto";
      window.scrollTo(0,y);document.documentElement.style.scrollBehavior=s;if(window.__lenis){window.__lenis.scrollTo(y,{immediate:true});window.__lenis.start();}busy=false;
    };
    var tick=function(e){if(e.target===card&&e.propertyName==="transform")done();};
    card.addEventListener("transitionend",tick);
    setTimeout(function(){if(busy)done();},800);
  }
  document.addEventListener("click",function(e){
    var t=e.target.closest&&e.target.closest(".sm-toggle,#navBurger");
    if(!t||!mq.matches)return;
    e.preventDefault();e.stopImmediatePropagation();open();
  },true);
})();
