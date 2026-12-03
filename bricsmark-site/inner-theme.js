/* Match inner-page header and top bar to the homepage */
(function(){
  var nav=document.querySelector(".nav");
  if(!nav)return;
  var inM=location.pathname.indexOf("/m/")>-1;
  var logo=(inM?"../":"")+"img/logo.png";
  var brand=nav.querySelector(".brand");
  if(brand&&!brand.querySelector(".nav__logo")){
    brand.innerHTML='<img class="nav__logo" src="'+logo+'" alt="Bricsmark" height="32">';
    brand.setAttribute("aria-label","Bricsmark home");
  }
  var burger=document.getElementById("navBurger");
  if(burger&&!burger.dataset.themed){
    burger.dataset.themed="1";
    burger.innerHTML='<span class="mt">Menu</span><svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>';
  }
  var clock=document.getElementById("barClock");
  if(clock)clock.remove();
  var dot=document.querySelector(".bar__dot");
  if(dot)dot.remove();
})();
