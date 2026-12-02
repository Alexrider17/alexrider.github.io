(function(){
  var HTML='<i class="aurora__b1"></i><i class="aurora__b2"></i><i class="aurora__rays"></i>';
  var cardSel=".closing__card,.ctaband,section.dark,.sec--night";
  var io="IntersectionObserver" in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("paused",!e.isIntersecting);});}):null;
  function add(host,cls,first){
    if(host.querySelector(":scope > .aurora"))return;
    var a=document.createElement("div");a.className="aurora"+(cls?" "+cls:"");a.setAttribute("aria-hidden","true");a.innerHTML=HTML;
    host.insertBefore(a,host.firstChild);
    if(io)io.observe(a);
  }
  function scan(){
    document.querySelectorAll(".hero,.phero").forEach(function(h){add(h,"");});
    document.querySelectorAll(cardSel+",.ft,.page>footer").forEach(function(c){add(c,"aurora--card");});
  }
  var tries=0;
  (function go(){
    scan();
    if(tries++<30)setTimeout(go,150);
  })();
})();
