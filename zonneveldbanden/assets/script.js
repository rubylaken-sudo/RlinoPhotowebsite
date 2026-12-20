(function(){
  var h=document.querySelector('.site-header'),t=document.querySelector('.totop');
  function onScroll(){
    var y=window.scrollY;
    h.classList.toggle('scrolled',y>10||h.dataset.solid==='1');
    if(t)t.classList.toggle('show',y>300);
  }
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  var b=document.querySelector('.burger'),n=document.querySelector('.nav');
  b.addEventListener('click',function(){
    var o=n.classList.toggle('open');
    document.body.classList.toggle('menu-open',o);
    b.setAttribute('aria-expanded',o);
  });
  n.addEventListener('click',function(e){if(e.target.closest('a')){n.classList.remove('open');document.body.classList.remove('menu-open');b.setAttribute('aria-expanded',false)}});
  if(t)t.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in')});
  document.querySelectorAll('form[data-ajax]').forEach(function(f){
    var msg=f.querySelector('.notice');
    var d=f.querySelector('input[name=datum]');if(d)d.min=new Date().toISOString().slice(0,10);
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=f.querySelector('button[type=submit]');btn.disabled=true;
      fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
        .then(function(r){return r.json()})
        .then(function(j){
          if(j.ok){msg.className='notice ok';msg.textContent='Bedankt! Uw bericht is verzonden. We nemen zo spoedig mogelijk contact met u op.';f.reset()}
          else throw 0;
        })
        .catch(function(){msg.className='notice err';msg.innerHTML='Verzenden is niet gelukt. Bel ons op <a href="tel:0174221331"><strong>0174 22 13 31</strong></a> of mail naar info@zonneveldbanden.nl.'})
        .then(function(){btn.disabled=false;msg.scrollIntoView({block:'nearest',behavior:'smooth'})});
    });
  });
})();
