/* Draggable realistic 3D globe (canvas, no libraries): lit land, golden city lights, atmosphere, stars, network arcs */
(function(){
  var RAD=Math.PI/180;
  function ll(lat,lon){var la=lat*RAD,lo=lon*RAD;return[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)];}
  function rot(v,yaw,pitch){
    var x=v[0],y=v[1],z=v[2];
    var cy=Math.cos(yaw),sy=Math.sin(yaw),x1=x*cy-z*sy,z1=x*sy+z*cy;
    var cp=Math.cos(pitch),sp=Math.sin(pitch),y1=y*cp-z1*sp,z2=y*sp+z1*cp;
    return[x1,y1,z2];
  }
  function slerp(a,b,t){var d=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),om=Math.acos(d);if(om<1e-4)return a;var s=Math.sin(om),k1=Math.sin((1-t)*om)/s,k2=Math.sin(t*om)/s;return[a[0]*k1+b[0]*k2,a[1]*k1+b[1]*k2,a[2]*k1+b[2]*k2];}
  function hash(a,b){var h=Math.sin(a*127.1+b*311.7)*43758.5453;return h-Math.floor(h);}
  var LX=-.55,LY=.38,LZ=.74,LN=Math.sqrt(LX*LX+LY*LY+LZ*LZ);LX/=LN;LY/=LN;LZ/=LN;

  function Globe(host,opts){
    opts=opts||{};
    var self=this,cv=document.createElement("canvas");cv.className="bmglobe__cv";cv.setAttribute("role","img");cv.setAttribute("aria-label","Interactive globe of the countries Bricsmark works in");
    host.appendChild(cv);
    var ctx=cv.getContext("2d"),dpr=Math.min(2,devicePixelRatio||1),W=0,H=0,R=0,CY=0;
    var land=window.BM_LAND,pts=[],lights=[];
    if(land){
      for(var j=0;j<land.h;j++){
        var lat=90-land.step*(j+.5),stride=Math.max(1,Math.round(1/Math.max(.08,Math.cos(lat*RAD))));
        for(var i=0;i<land.w;i++){
          if(land.rows[j].charAt(i)!=="1"||i%stride)continue;
          var lon=-180+land.step*(i+.5),v=ll(lat,lon);
          pts.push(v);
          lights.push(hash(i,j)<(.05+.06*Math.cos(lat*RAD))&&Math.abs(lat)<68?1:0);
        }
      }
    }
    var stars=[];for(var s=0;s<260;s++)stars.push({x:hash(s,1),y:hash(s,2),r:.4+hash(s,3)*1.1,p:hash(s,4)*6.28,a:.25+hash(s,5)*.6});
    var places=(opts.places||[]).map(function(p){return{name:p.name,v:ll(p.lat,p.lon),lat:p.lat,lon:p.lon};});
    var yaw=opts.yaw||0,pitch=opts.pitch||.3,vy=0,vp=0,dragging=false,lx=0,ly=0,target=null,active=0,t0=performance.now();
    var reveal=1,visible=true,idle=0;

    function size(){
      var r=host.getBoundingClientRect();
      W=Math.max(120,Math.round(r.width));H=Math.max(120,Math.round(r.height));
      cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";
      R=Math.min(W*.4,H*(opts.rh||.26));CY=H*(opts.cy||.41);
    }
    self.focus=function(i,instant){
      if(i<0||i>=places.length)return;
      active=i;var p=places[i];
      var ty=p.lon*RAD,tp=Math.max(-.9,Math.min(.9,p.lat*RAD));
      target={yaw:ty,pitch:tp};
      if(instant){yaw=ty;pitch=tp;}
    };
    self.setReveal=function(r){reveal=Math.max(0,Math.min(1,r));};
    self.setVisible=function(v){visible=v;};

    function down(e){dragging=true;lx=e.clientX;ly=e.clientY;vy=0;vp=0;target=null;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);cv.classList.add("grab");}
    function move(e){
      if(!dragging)return;
      var dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;
      var k=1.15/R;
      yaw-=dx*k;pitch+=dy*k;pitch=Math.max(-1.25,Math.min(1.25,pitch));
      vy=-dx*k;vp=dy*k;
    }
    function up(){dragging=false;cv.classList.remove("grab");idle=performance.now();}
    cv.addEventListener("pointerdown",down);addEventListener("pointermove",move);addEventListener("pointerup",up);addEventListener("pointercancel",up);
    cv.style.touchAction="pan-y";

    function draw(now){
      requestAnimationFrame(draw);
      if(!visible)return;
      var dt=Math.min(.05,(now-t0)/1000);t0=now;
      if(!dragging){
        if(Math.abs(vy)>1e-4||Math.abs(vp)>1e-4){yaw+=vy;pitch+=vp;vy*=.94;vp*=.94;pitch=Math.max(-1.25,Math.min(1.25,pitch));}
        else if(target){
          var dy=target.yaw-yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
          yaw+=dy*Math.min(1,dt*3.2);pitch+=(target.pitch-pitch)*Math.min(1,dt*3.2);
        }else if(now-idle>1800){yaw+=dt*.1;}
      }
      var tt=now/1000;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,W,H);
      // stars
      for(var q=0;q<stars.length;q++){var st=stars[q];ctx.globalAlpha=reveal*st.a*(.65+.35*Math.sin(tt*1.3+st.p));ctx.fillStyle="#cfe4ff";ctx.beginPath();ctx.arc(st.x*W,st.y*H,st.r,0,7);ctx.fill();}
      var cx=W/2,cy=CY,Rr=R*(.8+.2*reveal);
      ctx.globalAlpha=reveal;
      // atmosphere
      var g=ctx.createRadialGradient(cx,cy,Rr*.96,cx,cy,Rr*1.32);
      g.addColorStop(0,"rgba(90,170,255,.55)");g.addColorStop(.25,"rgba(70,140,255,.22)");g.addColorStop(1,"rgba(20,60,160,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,Rr*1.32,0,7);ctx.fill();
      // ocean sphere, lit from the upper left
      var lxp=cx+LX*Rr*.55,lyp=cy-LY*Rr*.55;
      var b=ctx.createRadialGradient(lxp,lyp,Rr*.05,cx,cy,Rr*1.02);
      b.addColorStop(0,"#2a6fc4");b.addColorStop(.35,"#123e84");b.addColorStop(.75,"#071a43");b.addColorStop(1,"#02081c");
      ctx.fillStyle=b;ctx.beginPath();ctx.arc(cx,cy,Rr,0,7);ctx.fill();
      // graticule
      ctx.lineWidth=.6;ctx.strokeStyle="rgba(140,190,255,.10)";
      for(var m=0;m<12;m++){ctx.beginPath();var on=false;for(var u=-90;u<=90;u+=6){var pv=rot(ll(u,m*30),yaw,pitch);if(pv[2]>0){var X=cx+pv[0]*Rr,Y=cy-pv[1]*Rr;if(on)ctx.lineTo(X,Y);else{ctx.moveTo(X,Y);on=true;}}else on=false;}ctx.stroke();}
      for(var pl=-60;pl<=60;pl+=30){ctx.beginPath();var on2=false;for(var w2=0;w2<=360;w2+=6){var pw=rot(ll(pl,w2),yaw,pitch);if(pw[2]>0){var X2=cx+pw[0]*Rr,Y2=cy-pw[1]*Rr;if(on2)ctx.lineTo(X2,Y2);else{ctx.moveTo(X2,Y2);on2=true;}}else on2=false;}ctx.stroke();}
      // land dots (day side blue-white, night side dim) plus golden city lights
      var rd=Math.max(1.1,Rr/150);
      for(var i2=0;i2<pts.length;i2++){
        var p=rot(pts[i2],yaw,pitch);
        if(p[2]<=0.02)continue;
        var diff=Math.max(0,p[0]*LX+p[1]*LY+p[2]*LZ),edge=Math.pow(p[2],.5);
        var X3=cx+p[0]*Rr,Y3=cy-p[1]*Rr;
        if(lights[i2]&&diff<.5){
          var la=(1-diff*2)*edge;
          ctx.fillStyle="rgba(255,200,90,"+(.35+.6*la).toFixed(2)+")";
          ctx.fillRect(X3-rd*.7,Y3-rd*.7,rd*1.5,rd*1.5);
        }else{
          var r2=Math.round(60+150*diff),g2=Math.round(110+120*diff),b2=Math.round(170+80*diff),a=(.25+.65*diff)*edge+.1;
          ctx.fillStyle="rgba("+r2+","+g2+","+b2+","+a.toFixed(2)+")";
          ctx.fillRect(X3-rd/2,Y3-rd/2,rd,rd);
        }
      }
      // night shade toward the dark limb
      var sh=ctx.createRadialGradient(lxp,lyp,Rr*.5,cx,cy,Rr*1.05);
      sh.addColorStop(0,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(2,6,20,.55)");
      ctx.fillStyle=sh;ctx.beginPath();ctx.arc(cx,cy,Rr,0,7);ctx.fill();
      // rim light
      var rg=ctx.createRadialGradient(cx,cy,Rr*.9,cx,cy,Rr);rg.addColorStop(0,"rgba(110,190,255,0)");rg.addColorStop(1,"rgba(130,200,255,.5)");
      ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,Rr,0,7);ctx.fill();
      ctx.lineWidth=1.5;ctx.strokeStyle="rgba(140,205,255,.6)";ctx.beginPath();ctx.arc(cx,cy,Rr,0,7);ctx.stroke();
      // network arcs with travelling pulses
      var rp=places.map(function(pl2){return rot(pl2.v,yaw,pitch);});
      var n=0;
      for(var a1=0;a1<places.length;a1++){
        for(var b1=a1+1;b1<places.length;b1++){
          n++;var prev=null,pulse=(tt*.22+n*.17)%1,pp=null;
          for(var s2=0;s2<=28;s2++){
            var mm=slerp(places[a1].v,places[b1].v,s2/28),lift=1+.2*Math.sin(Math.PI*s2/28);
            var qv=rot([mm[0]*lift,mm[1]*lift,mm[2]*lift],yaw,pitch),vis=qv[2]>0;
            if(prev&&prev.vis&&vis){
              ctx.lineWidth=1.1;ctx.strokeStyle="rgba(150,255,60,"+(.10+.3*Math.min(prev.z,qv[2])).toFixed(2)+")";
              ctx.beginPath();ctx.moveTo(cx+prev.x*Rr,cy-prev.y*Rr);ctx.lineTo(cx+qv[0]*Rr,cy-qv[1]*Rr);ctx.stroke();
            }
            if(Math.abs(s2/28-pulse)<.018&&vis)pp=qv;
            prev={x:qv[0],y:qv[1],z:qv[2],vis:vis};
          }
          if(pp){ctx.fillStyle="rgba(210,255,150,.95)";ctx.shadowColor="rgba(150,255,60,1)";ctx.shadowBlur=12;ctx.beginPath();ctx.arc(cx+pp[0]*Rr,cy-pp[1]*Rr,2.4,0,7);ctx.fill();ctx.shadowBlur=0;}
        }
      }
      // green markers
      for(var k2=0;k2<places.length;k2++){
        var q2=rp[k2];
        if(q2[2]<=.02)continue;
        var x=cx+q2[0]*Rr,y=cy-q2[1]*Rr,isA=k2===active;
        var ps=(tt*(isA?1.1:.6)+k2*.37)%1;
        ctx.strokeStyle="rgba(150,255,60,"+((1-ps)*(isA?.8:.45)).toFixed(2)+")";
        ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,4+ps*(isA?26:16),0,7);ctx.stroke();
        ctx.fillStyle="rgba(150,255,60,.98)";ctx.shadowColor="rgba(150,255,60,.95)";ctx.shadowBlur=isA?20:10;
        ctx.beginPath();ctx.arc(x,y,isA?5.4:3.8,0,7);ctx.fill();ctx.shadowBlur=0;
        if(q2[2]>.3){
          ctx.font="700 "+(isA?13:11)+"px 'Plus Jakarta Sans',Inter,sans-serif";
          var label=places[k2].name,tw=ctx.measureText(label).width;
          ctx.fillStyle="rgba(8,12,24,.75)";
          var bx=x+10,by=y-12;
          ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx-6,by-11,tw+12,20,10);else ctx.rect(bx-6,by-11,tw+12,20);ctx.fill();
          ctx.fillStyle=isA?"#96ff3c":"#e8ffd0";ctx.fillText(label,bx,by+4);
        }
      }
      ctx.globalAlpha=1;
    }
    size();addEventListener("resize",size);
    if("ResizeObserver" in window)new ResizeObserver(size).observe(host);
    requestAnimationFrame(draw);
    if(places.length)self.focus(0,true);
  }
  window.BMGlobe={mount:function(host,opts){return new Globe(host,opts);}};
})();
