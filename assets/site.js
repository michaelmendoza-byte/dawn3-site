function mkIO(fn,o){try{return new IntersectionObserver(fn,Object.assign({root:document},o))}catch(e){return new IntersectionObserver(fn,o)}}
document.documentElement.classList.add('js');
(function(){
  'use strict';
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hdr=document.querySelector('.hdr');
  if(hdr){var s=function(){hdr.classList.toggle('solid',scrollY>30)};addEventListener('scroll',s,{passive:true});s();}

  /* laser text: split into letters, burn in when seen */
  document.querySelectorAll('.laser').forEach(function(el){
    var i=0;el.setAttribute('aria-label',el.textContent.trim());
    el.innerHTML=el.textContent.split(/(\s+)/).map(function(w){
      if(/^\s+$/.test(w))return w;
      return '<span style="white-space:nowrap" aria-hidden="true">'+w.split('').map(function(c){return '<span class="ch" style="--i:'+(i++)+'">'+c.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>'}).join('')+'</span>';
    }).join('');
  });

  var els=document.querySelectorAll('.rv,.laser');
  if('IntersectionObserver' in window&&!reduced){
    var io=mkIO(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add(e.target.classList.contains('laser')?'on':'in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in','on')});

  /* scroll-linked parallax: elements with data-speed drift as you scroll */
  var par=[].slice.call(document.querySelectorAll('[data-speed]'));
  if(par.length&&!reduced){
    var tick=false;
    var run=function(){par.forEach(function(el){var r=el.getBoundingClientRect(),c=r.top+r.height/2-innerHeight/2;el.style.transform='translate3d(0,'+(c*parseFloat(el.dataset.speed)).toFixed(1)+'px,0)'});tick=false};
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(run)}},{passive:true});run();
  }

  /* footer year */
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();

/* ---------- liquid glass background ----------
   A slow, dark, flowing surface (domain-warped noise) with lilac light and a thin lime caustic.
   The cursor (or a finger) pushes ripples through it. CSS fallback when WebGL or motion is off. */
(function(){
  'use strict';
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv=document.createElement('canvas');cv.id='liquid';cv.setAttribute('aria-hidden','true');
  var gl=null;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})}catch(e){}
  if(!gl||reduced){var d=document.createElement('div');d.className='liquid-css';d.setAttribute('aria-hidden','true');document.body.prepend(d);return}
  document.body.prepend(cv);
  var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs=[
  'precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float mv;uniform float sc;',
  'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
  'float fb(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}',
  'float field(vec2 p){vec2 q=vec2(fb(p+vec2(0.,t*.05)),fb(p+vec2(5.2,1.3)-t*.04));return fb(p+2.2*q+vec2(t*.02,-t*.015));}',
  'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv;p.x*=r.x/r.y;',
  ' vec2 mm=m;mm.x*=r.x/r.y;vec2 d=p-mm;float dl=length(d);',
  ' p+=normalize(d+1e-4)*mv*.06*exp(-dl*6.)*sin(dl*30.-t*4.);',
  ' p*=.9;p.y-=sc*.35;',
  ' float e=.006;float f=field(p);float fx=field(p+vec2(e,0.))-f;float fy=field(p+vec2(0.,e))-f;',
  ' vec3 N=normalize(vec3(-fx/e*.55,-fy/e*.55,1.));vec3 L=normalize(vec3(-.4,.6,.7));',
  ' float spec=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),28.);float diff=max(dot(N,L),0.);',
  ' vec3 base=mix(vec3(.025,.023,.038),vec3(.20,.17,.33),smoothstep(.3,.85,f));',
  ' vec3 col=base*(.6+.7*diff);',
  ' col+=vec3(.835,.78,1.)*spec*.7;',
  ' col+=vec3(.81,.88,1.)*pow(1.-N.z,2.)*.45;',
  ' float c=smoothstep(.014,.0,abs(f-.62));col+=vec3(.78,1.,.24)*c*.18;',
  ' col+=vec3(.835,.78,1.)*mv*.12*exp(-dl*5.);',
  ' float v=smoothstep(1.25,.2,length(uv-.5));col*=.7+.3*v;',
  ' gl_FragColor=vec4(col,1.);}'].join('\n');
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o}
  var a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);
  if(!a||!b){cv.remove();var d2=document.createElement('div');d2.className='liquid-css';document.body.prepend(d2);return}
  var pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
  var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var U={};['r','t','m','mv','sc'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k)});
  var q=Math.min(devicePixelRatio||1,1.5)*(innerWidth<720?.3:.5); /* render at reduced resolution: it's soft anyway */
  function size(){cv.width=Math.round(innerWidth*q);cv.height=Math.round(innerHeight*q);gl.viewport(0,0,cv.width,cv.height)}
  size();addEventListener('resize',size);
  var mx=.5,my=.5,tx=.5,ty=.5,mv=0;
  function move(x,y){var nx=x/innerWidth,ny=1-y/innerHeight;mv=Math.min(1,mv+Math.hypot(nx-tx,ny-ty)*6);tx=nx;ty=ny}
  addEventListener('pointermove',function(e){move(e.clientX,e.clientY)},{passive:true});
  addEventListener('touchmove',function(e){var t0=e.touches[0];if(t0)move(t0.clientX,t0.clientY)},{passive:true});
  var t0=performance.now(),vis=true;document.addEventListener('visibilitychange',function(){vis=!document.hidden;if(vis)requestAnimationFrame(f)});
  function f(now){if(!vis)return;mx+=(tx-mx)*.08;my+=(ty-my)*.08;mv*=.965;
    var sc=scrollY/Math.max(1,innerHeight);
    gl.uniform2f(U.r,cv.width,cv.height);gl.uniform1f(U.t,(now-t0)/1000);gl.uniform2f(U.m,mx,my);gl.uniform1f(U.mv,mv);gl.uniform1f(U.sc,sc);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);requestAnimationFrame(f)}
  requestAnimationFrame(f);
})();

/* ---------- pages: the one in view comes into focus, dots track it ---------- */
(function(){
  var pages=[].slice.call(document.querySelectorAll('.page:not([hidden])'));if(!pages.length)return;
  var nav=null;
  if(pages.length>2){nav=document.createElement('nav');nav.className='dots';nav.setAttribute('aria-label','Pages');
    pages.forEach(function(p,i){if(!p.id)p.id='p'+i;var a=document.createElement('a');a.href='#'+p.id;a.textContent=p.dataset.name||'';var ii=document.createElement('i');a.append(ii);nav.append(a)});
    document.body.append(nav)}
  var io=mkIO(function(es){es.forEach(function(e){
    e.target.classList.toggle('here',e.isIntersecting);e.target.classList.toggle('away',!e.isIntersecting);
    if(e.isIntersecting&&nav){var i=pages.indexOf(e.target);[].forEach.call(nav.children,function(a,j){a.classList.toggle('on',i===j)})}
  })},{rootMargin:'-35% 0px -35% 0px',threshold:0});
  pages.forEach(function(p){io.observe(p)});
  if(!('IntersectionObserver' in window))pages.forEach(function(p){p.classList.add('here')});
})();

/* mobile CTA appears after the first screen */
(function(){var m=document.querySelector('.mcta');if(!m)return;var f=function(){var on=scrollY>innerHeight*.6;m.classList.toggle('show',on);document.body.classList.toggle('mcta-on',on)};addEventListener('scroll',f,{passive:true});f()})();
