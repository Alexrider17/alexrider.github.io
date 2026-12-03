
(function(){
  "use strict";

  /* ==========================================================
     REAL countdown. Set this to the date printed on your offer.
     When it passes, the bar shows the capacity line instead.
     ========================================================== */
  var OFFER_DEADLINE = "";  /* set e.g. "2026-12-31T23:59:59+05:00" for a live countdown */
  var SPOTS_LINE     = "Taking on new clients this month. Book your free audit.";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- countdown ---- */
  var bar = document.getElementById("bar"),
      barText = document.getElementById("barText"),
      barClock = document.getElementById("barClock");
  if (bar && barClock) {
    var end = new Date(OFFER_DEADLINE).getTime();
    var pad = function(n){ return n < 10 ? "0" + n : "" + n; };
    var tick = function(){
      var left = end - Date.now();
      if (isNaN(end) || left <= 0) {
        barText.textContent = SPOTS_LINE;
        barClock.style.display = "none";
        return;
      }
      var d = Math.floor(left / 864e5),
          h = Math.floor(left % 864e5 / 36e5),
          m = Math.floor(left % 36e5 / 6e4),
          s = Math.floor(left % 6e4 / 1000);
      barText.textContent = d > 0 ? "Offer closes in" : "Offer closes today";
      barClock.textContent = (d > 0 ? d + "d " : "") + pad(h) + ":" + pad(m) + ":" + pad(s);
      /* one bloom per second \u2014 restart the animation by reflowing the class */
      if (!reduce) {
        barClock.classList.remove("tick");
        void barClock.offsetWidth;
        barClock.classList.add("tick");
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---- scroll reveal ---- */
  var rv = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    rv.forEach(function(el){ el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        var el = e.target;
        var sibs = Array.prototype.slice.call(el.parentNode.children).filter(function(n){
          return n.classList && n.classList.contains("rv");
        });
        var i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i * 65, 260) + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.06 });
    rv.forEach(function(el){ io.observe(el); });

    /* Safety net: nothing may stay invisible. */
    window.setTimeout(function(){
      document.querySelectorAll(".rv:not(.in)").forEach(function(el){
        el.style.transitionDelay = "0ms";
        el.classList.add("in");
      });
    }, 4000);
  }
  window.addEventListener("beforeprint", function(){
    document.querySelectorAll(".rv:not(.in)").forEach(function(el){ el.classList.add("in"); });
  });

  /* ---- auto-layout word swap ---- */
  var swap = document.getElementById("swap"), swapT = document.getElementById("swapT");
  if (swap && swapT && !reduce) {
    var words = ["30 video ads", "One shoot day", "Nothing upfront", "Six months of feed"];
    var ghost = document.createElement("span");
    ghost.className = "swap__ghost";
    swap.appendChild(ghost);
    var widthOf = function(t){ ghost.textContent = t; return Math.ceil(ghost.getBoundingClientRect().width); };
    swap.style.width = widthOf(words[0]) + "px";
    var i = 0;
    setInterval(function(){
      swap.classList.add("is-out");
      window.setTimeout(function(){
        i = (i + 1) % words.length;
        swapT.textContent = words[i];
        swap.style.width = widthOf(words[i]) + "px";
        swap.classList.remove("is-out");
      }, 230);
    }, 2600);
    window.addEventListener("resize", function(){ swap.style.width = widthOf(words[i]) + "px"; });
  }

  /* ==========================================================
     REVIEWS \u2014 every entry below is a PLACEHOLDER.
     Replace with real client reviews. Delete nothing else.
     Each entry:
       name     string   the person, as they want to be credited
       biz      string   business name + suburb
       stars    number   1 to 5
       text     string   the review itself, 2 to 4 lines reads best
       initials string   fallback avatar, used when img is absent
       img      string   optional path to a photo, overrides initials
       tint     string   avatar background when no photo
     ========================================================== */
  var TINTS = ["#1F1F1F","#4AAE3C","#363636","#2F6FD0","#B8410A","#7A3FBF","#0E8C8C","#C2185B","#5B6B21","#111111"];

  /* ----------------------------------------------------------
     SAMPLE REVIEWS \u2014 not real customers. Structure and tone are
     correct, so treat this as the shape to collect against, not
     as content to publish. Replace with real reviews from named
     people who have seen their quote and agreed to it being
     published. Add img:"path.jpg" to any entry to use a photo
     instead of the initials avatar.
     ---------------------------------------------------------- */
  var RAW = [];  /* add real, approved client reviews here */

  var REVIEWS = RAW.map(function(r, i){
    var parts = r[0].split(" ");
    return {
      name: r[0],
      biz: r[1],
      suburb: r[2],
      stars: r[3],
      date: r[4],
      text: r[5],
      initials: (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase(),
      tint: TINTS[i % TINTS.length]
    };
  });

  function starSvg(filled){
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.47l-5.9 3.1 1.13-6.57L2.45 9.34l6.6-.96z" fill="' +
      (filled ? "var(--star)" : "#DDD8D1") + '"/></svg>';
  }
  function starRow(n, cls){
    var out = "";
    for (var s = 1; s <= 5; s++) out += starSvg(s <= n);
    return '<div class="stars ' + (cls || "") + '">' + out + "</div>";
  }

  /* header stars */
  var bigStars = document.getElementById("bigStars");
  if (bigStars) bigStars.innerHTML = Array.apply(null, Array(5)).map(function(){ return starSvg(true); }).join("");

  /* avatar cluster */
  var avatars = document.getElementById("avatars");
  if (avatars) {
    var shown = REVIEWS.slice(0, 9);
    avatars.innerHTML = shown.map(function(r){
      return r.img
        ? '<img class="avatar" src="' + r.img + '" alt="">'
        : '<span class="avatar" style="background:' + (r.tint || "#363636") + '">' + (r.initials || "") + "</span>";
    }).join("") + (REVIEWS.length > 9
        ? '<span class="avatar avatar--more">+' + (REVIEWS.length - 9) + "</span>" : "");
  }

  var revTotal = document.getElementById("revTotal");
  if (revTotal) revTotal.textContent = REVIEWS.length;

  /* white review cards, first four shown, rest behind the button */
  var VISIBLE = 4;
  var revList = document.getElementById("revList");
  if (revList) {
    var tick = '<svg viewBox="0 0 12 12" fill="none"><path d="M1.5 6.2 4.4 9 10.5 2.8" stroke="#141414" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    revList.innerHTML = REVIEWS.map(function(r, i){
      var av = r.img
        ? '<img class="revcard__a" src="' + r.img + '" alt="">'
        : '<span class="revcard__a" style="background:' + (r.tint || "#363636") + '">' + (r.initials || "") + "</span>";
      return '<article class="revcard' + (i >= VISIBLE ? " revhidden" : "") + '">' +
        '<div class="revcard__top">' +
          '<span class="revcard__q" aria-hidden="true">&ldquo;</span>' +
          '<span class="revcard__meta">' +
            starRow(r.stars, "stars--sm") +
            '<span class="revcard__sub">' +
              '<span class="revcard__date">' + (r.date || "") + "</span>" +
            "</span>" +
          "</span></div>" +
        (r.head ? '<p class="revcard__h">' + r.head + "</p>" : "") +
        '<p class="revcard__t clamp">' + r.text + "</p>" +
        '<button class="readmore" type="button">Read the full review</button>' +
        '<div class="revcard__f">' + av +
          '<div><div class="revcard__n">' + r.name + "</div>" +
          '<div class="revcard__b">' + r.biz + (r.suburb ? " \u00b7 " + r.suburb : "") + "</div>" +
          '<span class="verified">' + tick + "Verified client</span></div>" +
        "</div></article>";
    }).join("");

    /* per-card Show more / Show less, and hide the control when the
       text already fits inside the clamp */
    revList.querySelectorAll(".revcard").forEach(function(card){
      var t = card.querySelector(".revcard__t");
      var b = card.querySelector(".readmore");
      if (!t || !b) return;
      if (t.scrollHeight <= t.clientHeight + 2) { b.style.display = "none"; return; }
      b.addEventListener("click", function(){
        var open = !t.classList.contains("clamp");
        t.classList.toggle("clamp", open);
        b.textContent = open ? "Read the full review" : "Show less";
      });
    });

    var revMore = document.getElementById("revMore");
    if (revMore) {
      revMore.addEventListener("click", function(){
        var hidden = revList.querySelectorAll(".revhidden");
        if (hidden.length) {
          hidden.forEach(function(c){ c.classList.remove("revhidden"); });
          revMore.textContent = "Show fewer";
        } else {
          Array.prototype.slice.call(revList.children).forEach(function(c, i){
            if (i >= VISIBLE) c.classList.add("revhidden");
          });
          revMore.textContent = "Show all " + REVIEWS.length + " reviews";
          document.getElementById("reviews").scrollIntoView({ block: "start" });
        }
      });
    }
  }

  /* ---- cascade: brighten the line nearest the middle of the screen ---- */
  var cLines = document.querySelectorAll(".cascade__l");
  if (cLines.length) {
    if (reduce) {
      cLines.forEach(function(l){ l.style.opacity = "1"; });
    } else {
      var cRaf = null;
      var focusLines = function(){
        var vh = window.innerHeight, mid = vh / 2;
        cLines.forEach(function(l){
          var r = l.getBoundingClientRect();
          var d = Math.abs((r.top + r.height / 2) - mid) / (vh * 0.42);
          var t = Math.max(0, Math.min(1, 1 - d));
          t = t * t * (3 - 2 * t);                    /* smoothstep */
          l.style.opacity = (0.18 + 0.82 * t).toFixed(3);
        });
        cRaf = null;
      };
      var onCascade = function(){
        if (cRaf) return;
        cRaf = requestAnimationFrame(focusLines);
      };
      focusLines();
      window.addEventListener("scroll", onCascade, { passive: true });
      window.addEventListener("resize", onCascade);
      window.addEventListener("load", focusLines);
    }
  }

  /* ---- FAQ ---- */
  var faq = document.getElementById("faq");
  if (faq) {
    faq.addEventListener("click", function(e){
      var btn = e.target.closest(".q__b");
      if (!btn) return;
      var q = btn.parentNode, a = q.querySelector(".q__a"), open = q.classList.contains("open");
      faq.querySelectorAll(".q.open").forEach(function(o){
        o.classList.remove("open"); o.querySelector(".q__a").style.maxHeight = null;
      });
      if (!open) { q.classList.add("open"); a.style.maxHeight = a.scrollHeight + "px"; }
    });
  }

  /* ---- going rate: cracking cards ---- */
  var stage = document.getElementById("crkstage");
  if (stage) {
    var crks = [].slice.call(stage.querySelectorAll(".crk"));
    var timers = [];
    var CRACK_SEQ = { popHold: 760, shake: 500, split: 820 };
    var TOTAL = (CRACK_SEQ.popHold + CRACK_SEQ.shake + CRACK_SEQ.split) * 3 + 1600;   /* per agency card */

    var reset = function(){
      timers.forEach(clearTimeout); timers = [];
      stage.classList.remove("won");
      crks.forEach(function(c){ c.className = c.classList.contains("crk--win") ? "crk crk--win" : "crk"; });
    };

    var run = function(){
      reset();
      var t = 0;
      crks.forEach(function(c, i){
        var win = c.classList.contains("crk--win");
        timers.push(setTimeout(function(){ c.classList.add("show","pop"); }, t));
        if (win) {
          timers.push(setTimeout(function(){ stage.classList.add("won"); }, t + 80));
          return;
        }
        t += CRACK_SEQ.popHold;
        timers.push(setTimeout(function(){ c.classList.add("shake"); }, t));
        t += CRACK_SEQ.shake;
        timers.push(setTimeout(function(){ c.classList.add("split"); }, t));
        t += CRACK_SEQ.split;
      });
    };

    if (reduce) {
      /* no motion: show the winner only */
      crks[crks.length - 1].classList.add("show");
    } else if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function(es){
        es.forEach(function(e){ if (e.isIntersecting) {
          busy = true; run();
          timers.push(setTimeout(function(){ busy = false; }, TOTAL));
          io.disconnect();
        } });
      }, { threshold: 0.45 });
      io.observe(stage);
    } else { run(); }

    /* once the sequence has finished, hovering or tapping the stage runs it again */
    var busy = false;
    var armed = function(){ return !busy && !reduce; };
    var guardedRun = function(){
      if (!armed()) return;
      busy = true;
      run();
      timers.push(setTimeout(function(){ busy = false; }, TOTAL));
    };
    ["mouseenter","touchstart"].forEach(function(ev){
      stage.addEventListener(ev, guardedRun, { passive: true });
    });
  }

  /* ---- lead audit quiz ---- */
  var laForm = document.getElementById("audit");
  if (laForm) {
    var laSteps = Array.prototype.slice.call(laForm.querySelectorAll(".la__q"));
    var laProg  = document.getElementById("laProg"),
        laStep  = document.getElementById("laStep"),
        laBack  = document.getElementById("laBack");
    var answers = {}, at = 0;

    function laShow(n){
      at = n;
      laSteps.forEach(function(s, k){ s.classList.toggle("on", k === n); });
      laProg.style.width = ((n + 1) / laSteps.length * 100) + "%";
      laStep.textContent = "Step " + (n + 1) + " of " + laSteps.length;
      laBack.hidden = n === 0;
    }
    laSteps.forEach(function(s, k){
      s.querySelectorAll(".la__opt").forEach(function(b){
        b.addEventListener("click", function(){
          answers[s.dataset.key] = b.textContent.trim();
          laShow(k + 1);
          var first = laSteps[k + 1] && laSteps[k + 1].querySelector(".la__opt, input");
          if (first) first.focus({ preventScroll: true });
        });
      });
    });
    laBack.addEventListener("click", function(){ laShow(Math.max(0, at - 1)); });

    laForm.addEventListener("submit", function(e){
      e.preventDefault();
      if (!laForm.reportValidity()) return;
      new FormData(laForm).forEach(function(v, k){ answers[k] = v; });
      var done = function(){ laForm.innerHTML = '<div class="la__done"><b>Got it. Your audit is on the way.</b>' +
        '<p>We will go through your ads, page and website and come back to you on WhatsApp or email within one working day. ' +
        'If ads are not the right move yet, we will tell you that too.</p></div>'; };
      bricsSend(laForm, Object.assign({form:"audit"}, answers), done, laForm.querySelector("button[type=submit],.btn"));
    });
    laShow(0);
  }

  /* ---- result screenshots: tap to enlarge ---- */
  var lbox = document.getElementById("lbox");
  if (lbox) {
    var lboxImg = lbox.querySelector("img");
    document.addEventListener("click", function(e){
      var img = e.target.closest(".shot__f img");
      if (!img) return;
      lboxImg.src = img.currentSrc || img.src;
      lboxImg.alt = img.alt || "";
      lbox.classList.add("on");
      document.body.style.overflow = "hidden";
    });
    var closeBox = function(){ lbox.classList.remove("on"); document.body.style.overflow = ""; };
    lbox.addEventListener("click", closeBox);
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeBox(); });
  }
})();

;

/* Form delivery. Set BRICS_FORM_ENDPOINT to a form/CRM URL (Formspree, Netlify Forms, n8n webhook...).
   Until then nothing is sent, and the site says so instead of showing a fake success. */
var BRICS_FORM_ENDPOINT="";
function bricsSend(form,data,ok,btn){
  var msg=form.querySelector(".fmsg");
  if(!msg){msg=document.createElement("p");msg.className="fmsg";msg.setAttribute("role","status");msg.style.cssText="margin-top:12px;font-weight:600";form.appendChild(msg);}
  var fail=function(){msg.textContent="Sorry, we could not send this online just now. Please message us on WhatsApp or email and we will reply within one working day.";if(btn)btn.disabled=false;};
  if(!BRICS_FORM_ENDPOINT){fail();return;}
  if(btn)btn.disabled=true;
  fetch(BRICS_FORM_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)})
   .then(function(r){if(!r.ok)throw 0;ok();}).catch(fail);
}
(function(){var f=document.getElementById("bookForm");if(f)f.addEventListener("submit",function(e){e.preventDefault();if(!f.reportValidity())return;var d={form:"booking"};new FormData(f).forEach(function(v,k){d[k]=v;});var bt=f.querySelector(".btn");bricsSend(f,d,function(){bt.textContent="Sent. We will be in touch within one working day.";},bt);});})();
;
(function(){var y=document.getElementById("ftyear");if(y)y.textContent=new Date().getFullYear();})();
;

/* mobile menu + sticky audit button */
(function(){
  var nav=document.querySelector(".nav"),burger=document.getElementById("navBurger");
  if(nav&&burger){
    burger.addEventListener("click",function(){
      var open=nav.classList.toggle("open");
      burger.setAttribute("aria-expanded",open?"true":"false");
      burger.setAttribute("aria-label",open?"Close menu":"Open menu");
    });
    nav.querySelectorAll(".nav__links a").forEach(function(a){
      a.addEventListener("click",function(){nav.classList.remove("open");burger.setAttribute("aria-expanded","false");});
    });
    document.addEventListener("keydown",function(e){if(e.key==="Escape")nav.classList.remove("open");});
  }
  var m=document.getElementById("mcta");
  if(!m||!("IntersectionObserver" in window))return;
  var hero=document.querySelector(".hero,.phero"),blockers=[document.getElementById("audit"),document.getElementById("book"),document.querySelector("footer")];
  var heroGone=false,blocked=0,state={};
  var upd=function(){m.classList.toggle("on",heroGone&&blocked===0);};
  new IntersectionObserver(function(es){es.forEach(function(e){heroGone=!e.isIntersecting;});upd();},{threshold:0}).observe(hero);
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){state[e.target.id||e.target.tagName]=e.isIntersecting;});
    blocked=Object.keys(state).filter(function(k){return state[k];}).length;upd();
  },{threshold:0});
  blockers.forEach(function(b){if(b)io.observe(b);});
})();

;

/* premium interactions */
(function(){
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine=window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  /* scroll progress + nav state */
  var bar=document.getElementById("progress"),nav=document.querySelector(".nav"),ticking=false;
  var onScroll=function(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var h=document.documentElement.scrollHeight-innerHeight;
      if(bar)bar.style.transform="scaleX("+(h>0?scrollY/h:0)+")";
      if(nav)nav.classList.toggle("scrolled",scrollY>20);
      ticking=false;
    });
  };
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  /* hero headline: word-by-word reveal */
  var h1=document.querySelector(".hero h1,.phero h1");
  if(h1&&!reduce){
    var out=document.createDocumentFragment();
    Array.prototype.slice.call(h1.childNodes).forEach(function(n){
      if(n.nodeType===3){
        n.textContent.split(/(\s+)/).forEach(function(w){
          if(!w)return;
          if(/^\s+$/.test(w)){out.appendChild(document.createTextNode(" "));return;}
          var o=document.createElement("span");o.className="wr";var i=document.createElement("span");i.textContent=w;o.appendChild(i);out.appendChild(o);
        });
      }else{
        var o2=document.createElement("span");o2.className="wr hlw";var i2=document.createElement("span");i2.appendChild(n.cloneNode(true));o2.appendChild(i2);out.appendChild(o2);
      }
    });
    h1.innerHTML="";h1.appendChild(out);
    h1.querySelectorAll(".wr > span").forEach(function(s,k){s.style.transitionDelay=(120+k*70)+"ms";});
    h1.classList.add("in");
    requestAnimationFrame(function(){requestAnimationFrame(function(){h1.classList.add("words-in");});});
  }
  /* spotlight on cards */
  var cards=document.querySelectorAll(".pcard,.tier,.bento__i,.cards3 .card,.step");
  cards.forEach(function(c){
    c.classList.add("spot");
    if(!fine)return;
    c.addEventListener("pointermove",function(e){
      var r=c.getBoundingClientRect();
      c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px");
    });
  });
  /* magnetic buttons */
  if(fine&&!reduce){
    document.querySelectorAll(".btn:not(.btn--wide), .hero .btn, .ctaband .btn").forEach(function(b){
      b.addEventListener("pointermove",function(e){
        var r=b.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
        b.style.transform="translate("+x*.18+"px,"+y*.28+"px)";
      });
      b.addEventListener("pointerleave",function(){b.style.transform="";});
    });
  }
})();

;

;
/* case-study dialog */
(function(){
  var d=document.getElementById("caseDialog"),body=document.getElementById("caseBody");
  if(!d||!body)return;
  var openCase=function(id){
    var art=document.getElementById(id);if(!art)return;
    var t=art.querySelector("template");if(!t)return;
    body.innerHTML="";body.appendChild(t.content.cloneNode(true));
    if(typeof d.showModal==="function"){d.showModal();}else{d.setAttribute("open","");}
    try{history.replaceState(null,"","#"+id);}catch(e){}
  };
  document.querySelectorAll(".case__open").forEach(function(b){b.addEventListener("click",function(){openCase(b.dataset.case);});});
  var close=function(){if(d.open)d.close();try{history.replaceState(null,"",location.pathname);}catch(e){}};
  d.querySelector(".csd__x").addEventListener("click",close);
  d.addEventListener("click",function(e){if(e.target===d)close();});
  if(location.hash&&document.getElementById(location.hash.slice(1))&&document.getElementById(location.hash.slice(1)).classList.contains("case")){
    setTimeout(function(){openCase(location.hash.slice(1));},300);
  }
})();
/* services sub-nav highlight */
(function(){
  var links=document.querySelectorAll(".subnav a");if(!links.length||!("IntersectionObserver" in window))return;
  var map={};links.forEach(function(a){var el=document.querySelector(a.getAttribute("href"));if(el)map[a.getAttribute("href").slice(1)]=a;});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.remove("on");});var a=map[e.target.id];if(a)a.classList.add("on");}});},{rootMargin:"-40% 0px -55% 0px"});
  Object.keys(map).forEach(function(id){io.observe(document.getElementById(id));});
})();

;
/* two-axis work filters (service x country) */
(function(){
  var sv="all",co="all",cards=document.querySelectorAll(".case[data-country]"),empty=document.getElementById("casesEmpty");
  if(!cards.length)return;
  var sChips=document.querySelectorAll(".chip[data-f]"),cChips=document.querySelectorAll(".chip[data-c]");
  var apply=function(){var n=0;cards.forEach(function(k){var ok=(sv==="all"||k.dataset.cat.split(" ").indexOf(sv)>=0)&&(co==="all"||k.dataset.country===co);k.classList.toggle("is-hidden",!ok);if(ok)n++;});if(empty)empty.hidden=n>0;};
  var set=function(list,el){list.forEach(function(x){x.classList.toggle("on",x===el);x.setAttribute("aria-pressed",x===el?"true":"false");});};
  sChips.forEach(function(c){c.onclick=function(){sv=c.dataset.f;set(sChips,c);apply();};});
  cChips.forEach(function(c){c.onclick=function(){co=c.dataset.c;set(cChips,c);apply();};});
  var q=(location.search.match(/[?&]c=([a-z]{2})/)||[])[1];
  if(q){var el=document.querySelector('.chip[data-c="'+q+'"]');if(el){co=q;set(cChips,el);apply();}}
})();

/* keep highlighted headline boxes on one line: shrink the text only as much as needed */
(function(){
  function fit(){
    document.querySelectorAll("h1 .hl,h2 .hl,.h2 .hl").forEach(function(e){
      e.style.fontSize="";
      var h=e.closest("h1,h2,.h2"),cs=getComputedStyle(h),pe=h.parentElement,pcs=getComputedStyle(pe),avail=Math.min(document.documentElement.clientWidth-2*(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pad"))||22)-4,h.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),pe.clientWidth-parseFloat(pcs.paddingLeft)-parseFloat(pcs.paddingRight));
      var w=e.scrollWidth||e.offsetWidth;
      if(w>avail&&avail>0){var f=parseFloat(getComputedStyle(e).fontSize);e.style.fontSize=Math.max(13,Math.floor(f*avail/w*0.98*10)/10)+"px";}
    });
  }
  var t;function later(){clearTimeout(t);t=setTimeout(fit,60);}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  window.addEventListener("load",fit);window.addEventListener("resize",later);fit();
})();

/* mark white boxes/buttons so they get the cyan-lime shine */
(function(){
  function mark(){
    document.querySelectorAll(".hl,.btn").forEach(function(e){
      var cs=getComputedStyle(e),bg=cs.backgroundColor,bi=cs.backgroundImage;
      var white=/rgb\(255, 255, 255\)/.test(bg)||(bi!=="none"&&/^linear-gradient\([^)]*?rgb\(2(5[0-5]|4\d), 2(5[0-5]|4\d), 2(5[0-5]|4\d)\)/.test(bi));
      if(white)e.classList.add("shn");
    });
  }
  window.addEventListener("load",mark);if(document.readyState!=="loading")mark();
})();
