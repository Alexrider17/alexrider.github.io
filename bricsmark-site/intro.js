/* Logo intro: click the logo, the BRICSMARK wordmark is wiped out by the favicon mark, which drives off to the right while the page is revealed */
(function(){
  var h=document.documentElement;
  if(!document.querySelector('script[src*="assets/index-"]'))return;
  /* Play on every fresh open of the link. Skip only on refresh/back, when arriving from another page of this site, or with a #section link. */
  function skip(){
    try{
      var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
      if(nav&&(nav.type==="reload"||nav.type==="back_forward"))return true;
    }catch(e){}
    try{
      if(document.referrer){var u=new URL(document.referrer);if(u.origin===location.origin)return true;}
    }catch(e){}
    if(location.hash&&location.hash.length>1)return true;
    return false;
  }
  /* Once per browser session: remember in sessionStorage (window.name as a fallback where storage is blocked). */
  var KEY="bm-intro-seen";
  function seen(){
    try{if(sessionStorage.getItem(KEY))return true;}catch(e){}
    return (window.name||"").indexOf(KEY)>-1;
  }
  function mark(){
    try{sessionStorage.setItem(KEY,"1");}catch(e){}
    if((window.name||"").indexOf(KEY)<0)window.name=(window.name?window.name+" ":"")+KEY;
  }
  if(seen()||skip())return;
  mark();
  h.classList.add("bm-intro-on");
  var logo=(document.currentScript&&document.currentScript.src||"").replace(/intro\.js.*$/,"img/logo.png");
  var el=document.createElement("div");
  el.className="bm-intro";el.setAttribute("role","dialog");el.setAttribute("aria-label","Welcome to Bricsmark");
  el.innerHTML='<div class="bm-intro__c"><button class="bm-intro__plane" type="button" aria-label="Enter Bricsmark"><span class="bm-intro__box"><img class="bm-intro__word" src="'+logo+'" alt="Bricsmark" draggable="false"><img class="bm-intro__mk" src="'+logo+'" alt="" aria-hidden="true" draggable="false"></span></button><p class="bm-intro__hint">Click the logo to enter</p></div>';
  h.appendChild(el);
  var box=el.querySelector(".bm-intro__box"),word=el.querySelector(".bm-intro__word"),mk=el.querySelector(".bm-intro__mk");
  var SPLIT=0.235,MARK_R=126/624;   /* where the mark ends and the wordmark starts inside the logo image */
  function setWord(Lpx){word.style.clipPath="inset(0 0 0 "+Lpx+"px)";}
  function setMark(){var W=box.offsetWidth;mk.style.clipPath="inset(0 "+((1-SPLIT)*100)+"% 0 0)";setWord(W*SPLIT);}
  setMark();addEventListener("resize",function(){if(!done)setMark();});
  var done=false;
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function enter(){
    if(done)return;done=true;
    mark();
    el.classList.add("out");
    var W=box.offsetWidth,vw=innerWidth,left=box.getBoundingClientRect().left;
    var D=vw-left+W*0.1;                  /* distance the mark travels: off the right edge */
    var delay=250,dur=1500,t0=null;
    function frame(ts){
      if(t0===null)t0=ts;
      var t=Math.min(1,Math.max(0,(ts-t0-delay)/dur)),p=ease(t),x=p*D;
      mk.style.transform="translateX("+x.toFixed(1)+"px)";
      /* the mark erases the wordmark as it passes over it */
      setWord(Math.min(W,Math.max(W*SPLIT,W*MARK_R+x)));
      /* the dark intro screen is wiped away to the right, revealing the page */
      el.style.clipPath="inset(0 0 0 "+(p*vw).toFixed(1)+"px)";
      if(t<1)requestAnimationFrame(frame);
      else{el.remove();h.classList.remove("bm-intro-on");window.dispatchEvent(new Event("bm-enter"));window.scrollTo(0,0);}
    }
    requestAnimationFrame(frame);
  }
  el.querySelector(".bm-intro__plane").addEventListener("click",function(e){e.stopPropagation();enter();});
  el.addEventListener("click",function(){if(!done){el.classList.add("nudge");setTimeout(function(){el.classList.remove("nudge");},500);}});
  addEventListener("keydown",function(e){if(!done&&(e.key==="Enter"||e.key===" ")){e.preventDefault();enter();}});
  el.querySelector(".bm-intro__plane").focus({preventScroll:true});
})();
