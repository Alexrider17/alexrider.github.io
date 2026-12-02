/* Replaces the original hero with the one from bricsmark.vercel.app, isolated in a frame so the two stylesheets cannot clash. */
(function(){
  function mount(){
    var old=document.querySelector("#root section.hero");
    if(!old)return false;
    var box=document.createElement("div");box.className="vhero";
    var f=document.createElement("iframe");f.title="Ads that bring you enquiries, not just likes";f.scrolling="no";
    f.addEventListener("load",function(){
      var doc=f.contentDocument,sec=doc&&doc.querySelector("[data-hero]");
      if(!sec)return;
      function fit(){f.style.height=Math.ceil(sec.getBoundingClientRect().height)+"px";box.classList.add("ready");}
      new ResizeObserver(fit).observe(sec);fit();
    });
    box.appendChild(f);old.parentNode.insertBefore(box,old);
    /* wait for the logo intro to finish, so the entrance animation is seen */
    function start(){f.src="hero/index.html";}
    if(document.documentElement.classList.contains("bm-intro-on"))addEventListener("bm-enter",start,{once:true});else start();
    return true;
  }
  if(!mount()){
    var mo=new MutationObserver(function(){if(mount())mo.disconnect();});
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }
})();
