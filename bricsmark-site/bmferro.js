/* Ferrofluid (port of the React Bits component to plain JS). window.BMFerro.mount(container, opts) -> {set(opts)} */
(function(){
  var CELL=1/3,BOUND_CELL=1,INTRO_SECONDS=2.4,FOV=38*Math.PI/180;
  var FLOW={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0],none:[0,0]};
  var VERTEX="#version 300 es\nin vec2 aPosition;\nvoid main(){gl_Position=vec4(aPosition,0.0,1.0);}";

  var SIM_FRAGMENT=`#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uGridOrigin;
uniform float uCell;
uniform float uDt;
uniform float uTime;
uniform vec2 uFlow;
uniform float uTurbulence;
uniform float uMagnetism;
uniform float uFieldScale;
uniform vec2 uSeed;
uniform vec4 uCursor;
uniform vec4 uPulse;
uniform float uPulseSpeed;
uniform float uPulseWidth;
uniform vec3 uIntro;
uniform float uSpikeHeight;
uniform float uMound;
uniform float uStiffness;
uniform float uDamping;
uniform float uSettle;
out vec4 outState;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float flowField(vec2 p) {
  vec2 q = p / uFieldScale + uSeed;
  vec2 drift = uFlow * uTime * 0.55;
  vec2 warp = vec2(noise(q * 0.6 + vec2(uTime * 0.07, 3.1)), noise(q * 0.6 - vec2(7.3, uTime * 0.06))) - 0.5;
  vec2 r = q + warp * 1.8 * uTurbulence - drift;
  float n = noise(r) * 0.65 + noise(r * 2.03 + 11.7 - drift * 0.5) * 0.35;
  return smoothstep(0.44, 0.86, n);
}

void main() {
  vec2 texel = floor(gl_FragCoord.xy);
  vec2 p = uGridOrigin + (texel + 0.5) * uCell;
  vec4 prev = texelFetch(uState, ivec2(texel), 0);
  float swell = flowField(p);
  float field = uMagnetism * (0.03 + 1.0 * swell * swell);
  vec2 dc = p - uCursor.xy;
  float falloff = dot(dc, dc) / (uCursor.w * uCursor.w);
  field += uCursor.z * exp(-falloff);
  float mound = uCursor.z * exp(-falloff / 2.2);
  if (uPulse.w > 0.0) {
    float ring = length(p - uPulse.xy) - uPulse.z * uPulseSpeed;
    float envelope = smoothstep(0.0, 0.08, uPulse.z) * exp(-uPulse.z * 1.1);
    field += uPulse.w * envelope * exp(-ring * ring / (uPulseWidth * uPulseWidth));
  }
  float front = clamp((uIntro.z - length(p - uIntro.xy)) / 3.0, 0.0, 1.0);
  front = front * front * (3.0 - 2.0 * front);
  float target = uSpikeHeight * min(pow(max(field * front - 0.04, 0.0), 1.6), 1.0);
  float height = prev.x;
  float velocity = prev.y;
  if (uSettle > 0.5) {
    height = target;
    velocity = 0.0;
  } else {
    float steps = ceil(uDt / 0.008);
    float h = uDt / steps;
    for (int k = 0; k < 8; k++) {
      if (float(k) >= steps) break;
      velocity += (uStiffness * (target - height) - uDamping * velocity) * h;
      height += velocity * h;
    }
    if (height < 0.0) {
      height = 0.0;
      velocity = max(velocity, 0.0);
    }
  }
  outState = vec4(height, velocity, mound * front * uMound, 1.0);
}`;

  var BOUND_FRAGMENT=`#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uGridOrigin;
uniform float uCell;
uniform vec2 uStateSize;
uniform float uBoundCell;
out vec4 outBound;

void main() {
  vec2 center = uGridOrigin + (floor(gl_FragCoord.xy) + 0.5) * uBoundCell;
  vec2 base = floor((center - uGridOrigin) / uCell);
  float top = 0.0;
  float peak = 0.0;
  for (int y = -4; y <= 4; y++) {
    for (int x = -4; x <= 4; x++) {
      vec2 texel = clamp(base + vec2(float(x), float(y)), vec2(0.0), uStateSize - 1.0);
      vec4 s = texelFetch(uState, ivec2(texel), 0);
      top = max(top, max(s.x, 0.0) * 1.05 + s.z);
      peak = max(peak, s.x);
    }
  }
  outBound = vec4(top, peak, 0.0, 1.0);
}`;

  var RENDER_FRAGMENT=`#version 300 es
precision highp float;
uniform sampler2D uField;
uniform sampler2D uBound;
uniform vec2 uGridOrigin;
uniform vec2 uGridSpan;
uniform vec2 uBoundSpan;
uniform float uCellSize;
uniform vec2 uResolution;
uniform vec3 uCamera;
uniform vec3 uForward;
uniform vec3 uUpward;
uniform float uTanHalf;
uniform float uPixelAngle;
uniform float uFar;
uniform float uFogStart;
uniform float uTop;
uniform float uBottom;
uniform float uTime;
uniform vec4 uCursor;
uniform float uMound;
uniform float uRound;
uniform float uSpan;
uniform float uExponent;
uniform float uWarp;
uniform vec3 uKey;
uniform vec3 uStrip;
uniform vec3 uFill;
uniform float uExposure;
uniform float uLight;
uniform float uOpaque;
uniform vec3 uBase;
uniform float uOpacity;
out vec4 outColor;

const float G = 7.2551975;
const vec2 E1 = vec2(0.8660254, 0.5);
const vec2 E2 = vec2(-0.8660254, 0.5);
const vec2 E3 = vec2(0.0, -1.0);
const mat2 TURN = mat2(0.9902681, 0.1391731, -0.1391731, 0.9902681);
const float F0 = 0.06;

vec3 mound(vec2 p) {
  vec2 d = p - uCursor.xy;
  float inv = 1.0 / (uCursor.w * uCursor.w * 2.2);
  float e = uCursor.z * exp(-dot(d, d) * inv);
  return vec3(e, -2.0 * inv * e * d) * uMound;
}

vec2 lattice(vec2 p) {
  vec2 q = TURN * p;
  float t = uTime * 0.35;
  return q + uWarp * vec2(sin(q.y * 0.9 + t), cos(q.x * 0.8 - t * 0.8));
}

float detail(float t) {
  return smoothstep(3.0, 8.0, 1.0 / max(t * uPixelAngle, 1e-5)) * (1.0 - smoothstep(uFogStart, mix(uFogStart, uFar, 0.7), t));
}

float profile(float u, out float rate) {
  float root = sqrt(max(1.0 - u, 0.0) + uRound * uRound);
  rate = 0.5 / (uSpan * root);
  return clamp(1.0 - (root - uRound) / uSpan, 0.0, 1.0);
}

float spikes(vec2 p, float a, float rise, out float clearance) {
  clearance = 10.0;
  if (a < 0.002) return 0.0;
  vec2 q = lattice(p);
  float u = (cos(G * dot(E1, q)) + cos(G * dot(E2, q)) + cos(G * dot(E3, q)) + 1.5) / 4.5;
  if (a > 0.05) {
    float root = uRound + (1.0 - pow(clamp(rise / a, 0.0, 1.0), 1.0 / uExponent)) * uSpan;
    clearance = sqrt(max(1.0 - u, 0.0) / 8.77) - sqrt(max(root * root - uRound * uRound, 0.0) / 8.77);
  }
  float rate;
  return a * pow(profile(u, rate), uExponent);
}

vec2 spikesSlope(vec2 p, float a, vec2 aSlope) {
  if (a < 0.002) return vec2(0.0);
  vec2 q = lattice(p);
  float c1 = G * dot(E1, q);
  float c2 = G * dot(E2, q);
  float c3 = G * dot(E3, q);
  float u = (cos(c1) + cos(c2) + cos(c3) + 1.5) / 4.5;
  vec2 du = -(G / 4.5) * (sin(c1) * E1 + sin(c2) * E2 + sin(c3) * E3) * TURN;
  float rate;
  float s = max(profile(u, rate), 1e-4);
  float shape = pow(s, uExponent);
  return a * uExponent * shape / s * rate * du + aSlope * shape;
}

float surface(vec2 p, float z, float t, out float clearance) {
  vec4 f = texture(uField, (p - uGridOrigin) / uGridSpan);
  return f.z + spikes(p, f.x * detail(t), z - f.z, clearance);
}

vec2 bound(vec2 p) {
  return texture(uBound, (p - uGridOrigin) / uBoundSpan).rg;
}

float panel(vec3 r, vec3 dir, vec3 up, vec2 extent, float soft) {
  vec3 side = normalize(cross(dir, up));
  vec3 top = cross(side, dir);
  float facing = dot(r, dir);
  if (facing <= 0.0) return 0.0;
  vec2 q = vec2(dot(r, side), dot(r, top)) / facing;
  vec2 e = smoothstep(extent + soft, extent - soft, abs(q));
  return e.x * e.y;
}

vec3 studio(vec3 r, vec3 rd, float soft) {
  vec3 z = vec3(0.0, 0.0, 1.0);
  vec3 col = uKey * 4.2 * panel(r, normalize(vec3(-0.3, -0.5, 0.81)), z, vec2(0.36, 0.22), 0.08 + soft);
  col += uStrip * 1.5 * panel(r, normalize(vec3(-0.9, -0.2, 0.38)), z, vec2(0.12, 0.7), 0.07 + soft);
  col += uStrip * 1.5 * panel(r, normalize(vec3(0.9, -0.1, 0.42)), z, vec2(0.12, 0.7), 0.07 + soft);
  float lift = asin(clamp(r.z, -1.0, 1.0)) - asin(clamp(-rd.z, -1.0, 1.0));
  col += uFill * 0.45 * smoothstep(0.08 - soft, 0.7 + soft, lift) * smoothstep(1.6, 1.0, lift);
  return col;
}

vec4 finish(vec3 light, vec3 paper, float alpha) {
  if (uLight > 0.5) {
    if (uOpaque > 0.5) return vec4(mix(uBase, paper, alpha) * uOpacity, uOpacity);
    vec3 shade = mix(vec3(1.0), paper, alpha * uOpacity);
    float cover = 1.0 - min(shade.r, min(shade.g, shade.b));
    return vec4(shade - (1.0 - cover), cover);
  }
  vec3 glow = light * alpha * uOpacity;
  if (uOpaque > 0.5) return vec4(uBase + glow, 1.0);
  return vec4(glow, max(glow.r, max(glow.g, glow.b)));
}

void main() {
  vec2 ndc = (gl_FragCoord.xy - 0.5 * uResolution) / (0.5 * uResolution.y);
  vec3 side = normalize(cross(uForward, uUpward));
  vec3 rd = normalize(uForward + (ndc.x * side + ndc.y * uUpward) * uTanHalf);
  if (rd.z > -0.004) {
    outColor = finish(vec3(0.0), vec3(1.0), 0.0);
    return;
  }
  float tTop = max((uTop - uCamera.z) / rd.z, 0.0);
  float tEnd = min((uBottom - uCamera.z) / rd.z, uFar);
  if (tTop >= tEnd) {
    outColor = finish(vec3(0.0), vec3(1.0), 0.0);
    return;
  }
  float sink = max(-rd.z, 0.2);
  float glide = max(length(rd.xy), 0.05);
  float chunk = 0.9 / glide;
  float t = tEnd;
  float tPrev = tEnd;
  bool found = false;
  bool smoothHit = false;
  float t0 = tTop;
  vec2 b0 = bound(uCamera.xy + rd.xy * t0);
  for (int c = 0; c < 64; c++) {
    if (t0 >= tEnd) break;
    float t1 = min(t0 + chunk, tEnd);
    vec2 b1 = bound(uCamera.xy + rd.xy * t1);
    float b = max(b0.x, b1.x) + 0.03;
    float z1 = uCamera.z + rd.z * t1;
    if (z1 > b) {
      t0 = t1;
      b0 = b1;
      continue;
    }
    float tt = max(t0, (b - uCamera.z) / rd.z);
    if (max(b0.y, b1.y) < 0.002) {
      for (int k = 0; k < 3; k++) {
        vec3 probe = uCamera + rd * tt;
        tt += (probe.z - mound(probe.xy).x) / sink * 0.95;
      }
      if (tt <= t1 + 0.02 || t1 >= tEnd) {
        t = tt;
        smoothHit = true;
        break;
      }
      t0 = t1;
      b0 = b1;
      continue;
    }
    float tp = tt;
    for (int k = 0; k < 48; k++) {
      vec3 pos = uCamera + rd * tt;
      float clearance;
      float gap = pos.z - surface(pos.xy, pos.z, tt, clearance);
      if (gap < 0.0) {
        found = true;
        break;
      }
      tp = tt;
      float pixel = tt * uPixelAngle;
      float limit = pos.z > bound(pos.xy).x + 0.02 ? 0.6 / glide : max(clearance * 0.9, pixel) / glide;
      tt += max(min(gap * 0.75 / sink, limit), pixel);
      if (tt > t1) break;
    }
    if (found) {
      t = tt;
      tPrev = tp;
      break;
    }
    t0 = t1;
    b0 = b1;
  }

  vec3 pos;
  vec2 slope;
  if (smoothHit || !found) {
    pos = uCamera + rd * t;
    slope = mound(pos.xy).yz;
  } else {
    float lo = tPrev;
    float hi = t;
    for (int k = 0; k < 4; k++) {
      float mid = 0.5 * (lo + hi);
      vec3 probe = uCamera + rd * mid;
      float clearance;
      if (probe.z - surface(probe.xy, probe.z, mid, clearance) < 0.0) hi = mid;
      else lo = mid;
    }
    t = hi;
    pos = uCamera + rd * t;
    vec2 uv = (pos.xy - uGridOrigin) / uGridSpan;
    vec2 step = uCellSize / uGridSpan;
    float fade = detail(t);
    float a = texture(uField, uv).x * fade;
    vec2 aSlope = vec2(
      texture(uField, uv + vec2(step.x, 0.0)).x - texture(uField, uv - vec2(step.x, 0.0)).x,
      texture(uField, uv + vec2(0.0, step.y)).x - texture(uField, uv - vec2(0.0, step.y)).x
    ) * fade / (2.0 * uCellSize);
    slope = mound(pos.xy).yz + spikesSlope(pos.xy, a, aSlope);
  }

  vec3 n = normalize(vec3(-slope, 1.0));
  vec3 r = reflect(rd, n);
  float soft = length(fwidth(r)) * 0.6;
  float facing = max(dot(n, -rd), 0.0);
  float fresnel = F0 + (1.0 - F0) * pow(1.0 - facing, 5.0);
  float rim = pow(1.0 - clamp(abs(dot(rd, n)), 0.0, 1.0), 3.0) * smoothstep(0.85, 0.4, n.z);
  float distance = 1.0 - smoothstep(uFogStart, uFar, t);

  if (uLight > 0.5) {
    vec3 key = normalize(vec3(-0.45, -0.55, 0.7));
    float lambert = clamp(dot(n, key) / key.z, 0.0, 1.0);
    float diffuse = mix(0.62, 1.0, lambert);
    float room = mix(0.3, 1.0, smoothstep(-0.25, 0.3, r.z));
    room -= 0.3 * rim;
    float lum = mix(diffuse, room, fresnel);
    lum = 1.0 - (1.0 - lum) * clamp(uExposure / 3.0, 0.0, 1.5);
    vec3 shadow = mix(vec3(0.0), uStrip, 0.45);
    vec3 paper = mix(shadow, vec3(1.0), clamp(lum, 0.0, 1.0));
    outColor = finish(vec3(0.0), paper, distance);
    return;
  }

  vec3 shine = 1.0 - exp(-(studio(r, rd, soft) * fresnel + uFill * rim * 0.35) * uExposure);
  outColor = finish(shine, vec3(1.0), distance);
}`;

  function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
  function shapeOf(sharpness){
    var edge=clamp((sharpness-1)/4,0,1),round=1-edge*.7,exponent=1.05+edge*1.2,span=Math.sqrt(1+round*round)-round;
    return{round:round,exponent:exponent,span:span};
  }
  function compile(gl,type,src){var s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,src);gl.compileShader(s);if(gl.getShaderParameter(s,gl.COMPILE_STATUS))return s;gl.deleteShader(s);return null;}
  function link(gl,frag){
    var v=compile(gl,gl.VERTEX_SHADER,VERTEX),f=compile(gl,gl.FRAGMENT_SHADER,frag),p=gl.createProgram();
    if(!v||!f||!p)return null;
    gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,"aPosition");gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl.deleteProgram(p);return null;}
    var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(var i=0;i<n;i++){var info=gl.getActiveUniform(p,i);if(info)u[info.name.replace("[0]","")]=gl.getUniformLocation(p,info.name);}
    return{program:p,uniforms:u};
  }

  var DEFAULTS={colors:["#ffffff","#ffffff","#ffffff"],speed:.5,scale:1.6,spikeHeight:1,sharpness:2.5,turbulence:1,fluidity:.5,tilt:48,magnetism:1,variation:0,flowDirection:"down",brightness:1,mouseInteraction:true,mouseStrength:1,mouseRadius:.22,mouseDampening:.15,clickPulse:false,intro:true,lightMode:false,transparent:true,color:"#120f17",opacity:1,paused:false};

  function mount(container,opts){
    var s={};for(var k in DEFAULTS)s[k]=DEFAULTS[k];for(var k2 in (opts||{}))s[k2]=opts[k2];
    var canvas=document.createElement("canvas");canvas.setAttribute("aria-hidden","true");
    canvas.style.cssText="position:absolute;inset:0;display:block;width:100%;height:100%";
    container.appendChild(canvas);
    var gl=canvas.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
    if(!gl)return{set:function(){}};
    var floatTargets=!!gl.getExtension("EXT_color_buffer_float");
    var sim=link(gl,SIM_FRAGMENT),bounds=link(gl,BOUND_FRAGMENT),render=link(gl,RENDER_FRAGMENT);
    if(!sim||!bounds||!render)return{set:function(){}};
    var buffer=gl.createBuffer(),vao=gl.createVertexArray();
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

    function makeTarget(w,h,filter){
      var tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      if(floatTargets)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
      else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      var fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      return{texture:tex,framebuffer:fb};
    }
    function dropTarget(t){if(!t)return;gl.deleteTexture(t.texture);gl.deleteFramebuffer(t.framebuffer);}

    var probe=document.createElement("canvas").getContext("2d",{willReadFrequently:true}),cache={};
    function parse(value,fb){
      if(!value)return fb;var key=String(value);if(cache[key])return cache[key];
      var rgb=fb;
      if(probe){probe.clearRect(0,0,1,1);probe.fillStyle="#000000";probe.fillStyle=key;probe.fillRect(0,0,1,1);var d=probe.getImageData(0,0,1,1).data;rgb=[d[0]/255,d[1]/255,d[2]/255];}
      cache[key]=rgb;return rgb;
    }
    var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tanHalf=Math.tan(FOV/2);
    var view={width:1,height:1,worldHeight:10,scale:0,tilt:-1,reach:1};
    var camera={x:0,y:0,z:1,forward:[0,1,0],upward:[0,0,1],far:10,distance:4};
    var grid={width:0,height:0,originX:0,originY:0,boundWidth:0,boundHeight:0};
    var states=[],boundTarget=null,current=0,settle=true;
    var pointer={x:0,y:0,inside:false},cursor={x:0,y:0,strength:0},pulse={x:0,y:0,age:10};
    var wander=0,presence=s.intro&&!reduce?0:1,shape=shapeOf(s.sharpness),shapeKey=s.sharpness,raf=0,last=0,visible=true;

    function castRay(x,y){
      var aspect=view.width/view.height,sx=x*aspect*tanHalf,sy=y*tanHalf,f=camera.forward,u=camera.upward;
      var dx=f[0]+sx,dy=f[1]+sy*u[1],dz=f[2]+sy*u[2],len=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
      return[dx/len,dy/len,dz/len];
    }
    function groundAt(x,y){var r=castRay(x,y),t=r[2]<-.004?Math.min(-camera.z/r[2],camera.far):camera.far;return[camera.x+r[0]*t,camera.y+r[1]*t];}
    function layout(){
      var w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight),ratio=Math.min(s.dpr||window.devicePixelRatio||1,1.5);
      canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
      view.width=canvas.width;view.height=canvas.height;view.worldHeight=22/s.scale;view.scale=s.scale;view.tilt=s.tilt;
      var pitch=(90-s.tilt)*Math.PI/180,distance=view.worldHeight/(2*tanHalf);
      camera.forward=[0,Math.cos(pitch),-Math.sin(pitch)];camera.upward=[0,Math.sin(pitch),Math.cos(pitch)];
      camera.x=0;camera.y=-distance*Math.cos(pitch);camera.z=distance*Math.sin(pitch);camera.far=distance*2.5;camera.distance=distance;
      var corners=[groundAt(-1,-1),groundAt(1,-1),groundAt(-1,1),groundAt(1,1),groundAt(0,1)];
      var xs=corners.map(function(c){return c[0];}),ys=corners.map(function(c){return c[1];});
      var minX=Math.min.apply(null,xs)-3,maxX=Math.max.apply(null,xs)+3,minY=Math.min.apply(null,ys)-3,maxY=Math.max.apply(null,ys)+3;
      view.reach=Math.max.apply(null,corners.map(function(c){return Math.hypot(c[0],c[1]);}))+4;
      var gw=Math.ceil((maxX-minX)/CELL)+2,gh=Math.ceil((maxY-minY)/CELL)+2;
      grid.originX=minX;grid.originY=minY;
      if(gw!==grid.width||gh!==grid.height){
        states.forEach(dropTarget);dropTarget(boundTarget);
        states=[makeTarget(gw,gh,gl.LINEAR),makeTarget(gw,gh,gl.LINEAR)];
        grid.width=gw;grid.height=gh;grid.boundWidth=Math.ceil(gw*CELL/BOUND_CELL);grid.boundHeight=Math.ceil(gh*CELL/BOUND_CELL);
        boundTarget=makeTarget(grid.boundWidth,grid.boundHeight,gl.NEAREST);current=0;
      }
      settle=true;
    }
    function toWorld(cx,cy){var r=container.getBoundingClientRect(),x=(cx-r.left)/Math.max(1,r.width)*2-1,y=1-(cy-r.top)/Math.max(1,r.height)*2;return groundAt(x,y);}
    function step(dt){
      if(s.scale!==view.scale||s.tilt!==view.tilt)layout();
      var motion=s.paused?0:1;
      wander+=dt*motion*(reduce?0:s.speed);
      presence=s.intro&&!reduce?Math.min(1,presence+dt*motion/INTRO_SECONDS):1;
      pulse.age+=dt*motion;
      var engaged=s.mouseInteraction&&pointer.inside,follow=s.mouseDampening>0?1-Math.exp(-dt/s.mouseDampening):1;
      if(engaged){cursor.x+=(pointer.x-cursor.x)*follow;cursor.y+=(pointer.y-cursor.y)*follow;}
      var ts=engaged?s.mouseStrength*1.4:0;
      cursor.strength+=(ts-cursor.strength)*(1-Math.exp(-dt/.35));
      if(Math.abs(ts-cursor.strength)<.001)cursor.strength=ts;
    }
    function draw(dt){
      if(!boundTarget||states.length<2)return;
      var worldUnit=view.worldHeight,radius=s.mouseRadius*worldUnit,fullHeight=1.2*s.spikeHeight;
      if(s.sharpness!==shapeKey){shapeKey=s.sharpness;shape=shapeOf(s.sharpness);}
      var reveal=presence*presence*(3-2*presence);
      gl.bindVertexArray(vao);gl.activeTexture(gl.TEXTURE0);
      var read=states[current],write=states[1-current];
      gl.bindFramebuffer(gl.FRAMEBUFFER,write.framebuffer);gl.viewport(0,0,grid.width,grid.height);gl.useProgram(sim.program);
      var su=sim.uniforms;
      gl.bindTexture(gl.TEXTURE_2D,read.texture);gl.uniform1i(su.uState,0);
      gl.uniform2f(su.uGridOrigin,grid.originX,grid.originY);gl.uniform1f(su.uCell,CELL);gl.uniform1f(su.uDt,Math.max(dt,.001));
      gl.uniform1f(su.uTime,wander);
      var flow=FLOW[s.flowDirection]||FLOW.down;
      gl.uniform2f(su.uFlow,flow[0],flow[1]);gl.uniform1f(su.uTurbulence,s.turbulence);gl.uniform1f(su.uMagnetism,s.magnetism);
      gl.uniform1f(su.uFieldScale,5.5);gl.uniform2f(su.uSeed,s.variation*17.31,s.variation*9.73);
      gl.uniform4f(su.uCursor,cursor.x,cursor.y,cursor.strength,radius);
      gl.uniform4f(su.uPulse,pulse.x,pulse.y,pulse.age,pulse.age<4?1.1:0);
      gl.uniform1f(su.uPulseSpeed,worldUnit*.45);gl.uniform1f(su.uPulseWidth,1.4);
      gl.uniform3f(su.uIntro,0,0,reveal*(view.reach+3));
      gl.uniform1f(su.uSpikeHeight,fullHeight);gl.uniform1f(su.uMound,.6);gl.uniform1f(su.uStiffness,150);gl.uniform1f(su.uDamping,22-s.fluidity*15);
      gl.uniform1f(su.uSettle,settle||!floatTargets||reduce?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3);settle=false;current=1-current;

      gl.bindFramebuffer(gl.FRAMEBUFFER,boundTarget.framebuffer);gl.viewport(0,0,grid.boundWidth,grid.boundHeight);gl.useProgram(bounds.program);
      var bu=bounds.uniforms;
      gl.bindTexture(gl.TEXTURE_2D,write.texture);gl.uniform1i(bu.uState,0);
      gl.uniform2f(bu.uGridOrigin,grid.originX,grid.originY);gl.uniform1f(bu.uCell,CELL);gl.uniform2f(bu.uStateSize,grid.width,grid.height);gl.uniform1f(bu.uBoundCell,BOUND_CELL);
      gl.drawArrays(gl.TRIANGLES,0,3);

      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,view.width,view.height);gl.useProgram(render.program);
      var ru=render.uniforms;
      gl.bindTexture(gl.TEXTURE_2D,write.texture);gl.uniform1i(ru.uField,0);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,boundTarget.texture);gl.uniform1i(ru.uBound,1);gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(ru.uGridOrigin,grid.originX,grid.originY);gl.uniform2f(ru.uGridSpan,grid.width*CELL,grid.height*CELL);
      gl.uniform2f(ru.uBoundSpan,grid.boundWidth*BOUND_CELL,grid.boundHeight*BOUND_CELL);gl.uniform1f(ru.uCellSize,CELL);
      gl.uniform2f(ru.uResolution,view.width,view.height);gl.uniform3f(ru.uCamera,camera.x,camera.y,camera.z);
      gl.uniform3fv(ru.uForward,camera.forward);gl.uniform3fv(ru.uUpward,camera.upward);gl.uniform1f(ru.uTanHalf,tanHalf);
      gl.uniform1f(ru.uPixelAngle,2*tanHalf/view.height);gl.uniform1f(ru.uFar,camera.far);gl.uniform1f(ru.uFogStart,camera.distance*.95);
      gl.uniform1f(ru.uTop,fullHeight*1.6+.6*3+.1);gl.uniform1f(ru.uBottom,-.05);gl.uniform1f(ru.uTime,wander*2);
      gl.uniform4f(ru.uCursor,cursor.x,cursor.y,cursor.strength,radius);gl.uniform1f(ru.uMound,.6);
      gl.uniform1f(ru.uRound,shape.round);gl.uniform1f(ru.uSpan,shape.span);gl.uniform1f(ru.uExponent,shape.exponent);gl.uniform1f(ru.uWarp,.06*s.turbulence);
      var lights=s.colors.map(function(v){return parse(v,[1,1,1]);}),key=lights[0],strip=lights[1]||key,fill=lights[2]||strip;
      gl.uniform3fv(ru.uKey,key);gl.uniform3fv(ru.uStrip,strip);gl.uniform3fv(ru.uFill,fill);
      gl.uniform1f(ru.uExposure,3*s.brightness);gl.uniform1f(ru.uLight,s.lightMode?1:0);gl.uniform1f(ru.uOpaque,s.transparent?0:1);
      gl.uniform3fv(ru.uBase,parse(s.color,s.lightMode?[1,1,1]:[.0706,.0588,.0902]));gl.uniform1f(ru.uOpacity,s.opacity);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function frame(now){
      raf=0;if(!visible||document.hidden)return;
      var dt=last?clamp((now-last)/1000,.0005,.05):1/60;last=now;
      step(dt);draw(dt);raf=requestAnimationFrame(frame);
    }
    function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame);}
    function resize(){layout();draw(0);wake();}
    function locate(e){
      var r=container.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      pointer.inside=x>=0&&y>=0&&x<=r.width&&y<=r.height;
      var w=toWorld(e.clientX,e.clientY);pointer.x=w[0];pointer.y=w[1];
    }
    function onMove(e){
      var was=pointer.inside;locate(e);
      if(pointer.inside&&!was&&cursor.strength<.05){cursor.x=pointer.x;cursor.y=pointer.y;}
      wake();
    }
    function onUp(e){if(e.pointerType!=="mouse")pointer.inside=false;}
    function onLeave(){pointer.inside=false;}
    var ro=new ResizeObserver(resize);ro.observe(container);
    var io=new IntersectionObserver(function(es){visible=es.some(function(x){return x.isIntersecting;});if(visible){last=0;wake();}});io.observe(container);
    window.addEventListener("pointermove",onMove,{passive:true});
    window.addEventListener("pointerup",onUp,{passive:true});window.addEventListener("pointercancel",onUp,{passive:true});
    document.documentElement.addEventListener("pointerleave",onLeave);
    document.addEventListener("visibilitychange",function(){last=0;wake();});
    resize();
    return{set:function(o){for(var k3 in o)s[k3]=o[k3];wake();}};
  }
  window.BMFerro={mount:mount};
})();
