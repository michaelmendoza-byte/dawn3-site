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
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add(e.target.classList.contains('laser')?'on':'in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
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
