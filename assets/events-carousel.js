(function(){
  var root=document.querySelector('[data-ub-carousel]'); if(!root) return;
  var track=root.querySelector('.ub-carousel-track');
  var slides=Array.prototype.slice.call(root.querySelectorAll('.ub-slide'));
  var dots=Array.prototype.slice.call(root.querySelectorAll('.ub-dot'));
  var status=root.querySelector('[data-ub-status]');
  var pauseBtn=root.querySelector('[data-ub-pause]');
  var counter=root.querySelector('[data-ub-counter]');
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var index=0,timer=null,playing=false,userPaused=reduced;
  function render(prev){
    slides.forEach(function(s,i){
      var leaving=(i===prev&&prev!==index);
      s.classList.toggle('is-active',i===index);
      s.classList.toggle('is-leaving',leaving);
      if(leaving)setTimeout(function(){s.classList.remove('is-leaving');},60);
      s.setAttribute('aria-hidden',i===index?'false':'true');
      var a=s.querySelector('a');if(a)a.tabIndex=i===index?0:-1;
    });
    dots.forEach(function(d,i){d.setAttribute('aria-current',i===index?'true':'false');});
    root.dataset.index=index;
    if(counter)counter.textContent=(index+1)+' / '+slides.length;
    if(status)status.textContent='Slide '+(index+1)+' of '+slides.length+': '+slides[index].getAttribute('data-title');
    var bar=root.querySelector('.ub-progress span');
    if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';}
  }
  function stop(){if(timer)clearInterval(timer);timer=null;playing=false;root.classList.remove('is-playing');if(pauseBtn){pauseBtn.textContent='▶';pauseBtn.setAttribute('aria-label','Play showcase');}}
  function start(){
    stop(); if(userPaused||document.hidden)return;
    playing=true;root.classList.add('is-playing');
    if(pauseBtn){pauseBtn.textContent='❚❚';pauseBtn.setAttribute('aria-label','Pause showcase');}
    timer=setInterval(function(){go(index+1);},8000);
  }
  function go(i){var prev=index;index=(i+slides.length)%slides.length;render(prev);if(playing)start();}
  root.querySelector('[data-ub-prev]').addEventListener('click',function(){go(index-1);});
  root.querySelector('[data-ub-next]').addEventListener('click',function(){go(index+1);});
  dots.forEach(function(d,i){d.addEventListener('click',function(){go(i);});});
  if(pauseBtn)pauseBtn.addEventListener('click',function(){if(playing){userPaused=true;stop();}else{userPaused=false;start();}});
  root.addEventListener('mouseenter',function(){if(playing)stop();});
  root.addEventListener('mouseleave',function(){if(!userPaused)start();});
  root.addEventListener('focusin',function(){if(playing)stop();});
  root.addEventListener('focusout',function(){if(!userPaused&&!root.contains(document.activeElement))start();});
  document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else if(!userPaused)start();});
  root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')go(index-1);if(e.key==='ArrowRight')go(index+1);});
  var startX=null;
  root.addEventListener('pointerdown',function(e){startX=e.clientX;});
  root.addEventListener('pointerup',function(e){if(startX===null)return;var dx=e.clientX-startX;startX=null;if(Math.abs(dx)>40)go(index+(dx<0?1:-1));});
  root.addEventListener('pointercancel',function(){startX=null;});
  render(-1); start();
})();
