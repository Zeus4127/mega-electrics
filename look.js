// Menu button for the one top bar (supports Escape + Android hardware/gesture Back without trapping).
(function(){
  var b=document.getElementById('mBtn'),s=document.getElementById('mSheet');if(!b||!s)return;
  var menuHeld=false;
  function set(o,opts){
    opts=opts||{};
    var wasOpen=!s.hidden;
    s.hidden=!o;
    b.setAttribute('aria-expanded',o?'true':'false');
    if(o&&!wasOpen){
      try{history.pushState({megaMenu:1},'',location.href);menuHeld=true;}catch(e){}
    }else if(!o&&wasOpen){
      if(opts.navigating||opts.fromPop){
        menuHeld=false;
      }else if(menuHeld){
        menuHeld=false;
        try{history.back();}catch(e){}
      }
    }
  }
  b.addEventListener('click',function(){set(s.hidden)});
  // Close first, so pages measure the closed bar when they scroll.
  document.addEventListener('click',function(e){
    if(s.hidden||b.contains(e.target))return;
    var inside=s.contains(e.target);
    var link=inside&&e.target.closest&&e.target.closest('a[href]');
    var btn=inside&&e.target.closest&&e.target.closest('button');
    if(link){set(false,{navigating:true});return;}
    if(!inside||btn){set(false);}
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!s.hidden){
      e.preventDefault();
      set(false);
      b.focus();
    }
  });
  window.addEventListener('popstate',function(e){
    if(!s.hidden){
      e.stopImmediatePropagation();
      set(false,{fromPop:true});
      try{b.focus({preventScroll:true});}catch(err){}
    }
  });
})();

// Reliable in-page anchor scrolling under pg-on tabs (fixes 'See all projects' -> #projects & #contact jumps).
(function(){
  var TARGETS={projects:1,contact:1,branches:1,ask:1,'rfq-wizard':1};
  function scrollToTarget(id){
    var el=document.getElementById(id);
    if(!el)return false;
    var st=getComputedStyle(el);
    if(st.display==='none'||!el.offsetParent)return false;
    var hdr=document.querySelector('header.top');
    var pad=(hdr?hdr.getBoundingClientRect().height:62)+12;
    var y=Math.max(0,Math.round(el.getBoundingClientRect().top+window.scrollY-pad));
    try{window.scrollTo({top:y,behavior:'instant'});}catch(err){window.scrollTo(0,y);}
    return true;
  }
  function jump(id){
    if(!TARGETS[id])return;
    // Keep correcting while pictures and the form settle, but stop the moment the visitor takes over.
    var tries=[20,100,260,420,700,1100],mine=true;
    ['wheel','touchstart','keydown','pointerdown'].forEach(function(n){window.addEventListener(n,function(){mine=false;},{once:true,passive:true});});
    tries.forEach(function(ms){
      setTimeout(function(){
        if(!mine)return;
        var el=document.getElementById(id);
        if(!el||!el.offsetParent)return;
        var hdr=document.querySelector('header.top');
        var pad=(hdr?hdr.getBoundingClientRect().height:62)+12;
        var top=el.getBoundingClientRect().top;
        if(Math.abs(top-pad)>14)scrollToTarget(id);
      },ms);
    });
  }
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[href^="#"]');
    if(!a)return;
    var id=(a.getAttribute('href')||'').slice(1);
    if(TARGETS[id])jump(id);
  },false);
  window.addEventListener('hashchange',function(){
    var id=(location.hash||'').slice(1);
    if(TARGETS[id])jump(id);
  });
  if(location.hash&&TARGETS[location.hash.slice(1)]){
    window.addEventListener('load',function(){
      var id=location.hash.slice(1),el=document.getElementById(id);
      // The quote form lives on the Contact tab: a direct link opens that tab first.
      if(id==='rfq-wizard'&&(!el||!el.offsetParent)&&document.getElementById('contact')){location.replace('#contact');setTimeout(function(){jump(id);},120);return;}
      jump(id);
    });
  }
})();

// The phone's Back button closes an open photo first, and stays on the page.
(function(){
  var lb=document.getElementById('lb');if(!lb||!window.MutationObserver)return;
  var held=false,shown=function(){return getComputedStyle(lb).display!=='none'&&lb.offsetHeight>0},x=lb.querySelector('.x');
  new MutationObserver(function(){
    if(shown()&&!held){held=true;history.pushState({photo:1},'',location.href)}
    else if(!shown()&&held){held=false;history.back()}
  }).observe(lb,{attributes:true,attributeFilter:['hidden','class','style']});
  addEventListener('popstate',function(e){if(held&&shown()){held=false;e.stopImmediatePropagation();x.click()}},true);
})();


// Hero poster, subpage hero/body & Recent Work card defensive fallback: never show a browser broken-image icon offline.
(function(){
  var imgs=document.querySelectorAll('main img,.hero img');
  if(!imgs.length)return;
  imgs.forEach(function(img){
    var card=img.closest&&img.closest('.rw-c');
    function hide(){img.classList.add('poster-off');if(card)card.classList.add('rw-off');}
    function show(){if(img.naturalWidth>0){img.classList.remove('poster-off');if(card)card.classList.remove('rw-off');}}
    img.addEventListener('error',hide);
    if(img.complete&&img.naturalWidth===0)hide();
    img.addEventListener('load',show);
  });
})();

// Honest offline notice when an unvisited subpage falls back to cached home page.
(function(){
  if(!document.querySelector('section.hero'))return;
  var path=(location.pathname||'').split('/').pop()||'';
  if(!path||/^(index|qld|nsw|vic)\.html$/i.test(path))return;
  if(document.querySelector('.off-note'))return;
  var bar=document.createElement('div');
  bar.className='off-note';
  bar.setAttribute('role','status');
  bar.innerHTML='<div class="wrap"><p><b>You\u2019re offline.</b> That page isn\u2019t saved on this device yet, so you\u2019re viewing the cached home page. 24/7 breakdowns: <a href="tel:1300090797">1300 090 797</a>.</p><button type="button" aria-label="Dismiss offline notice">Dismiss</button></div>';
  var hdr=document.querySelector('header.top');
  if(hdr&&hdr.parentNode)hdr.parentNode.insertBefore(bar,hdr.nextSibling);
  else document.body.insertBefore(bar,document.body.firstChild);
  bar.querySelector('button').addEventListener('click',function(){bar.remove();});
})();

// Phone-only 14 sectors toggle (<=640px): shows first 6 with one "Show all 14 sectors" button.
// All 14 remain in the DOM and display automatically without scripts, above 640px, when printed, or on section anchor jump.
(function(){
  var sec=document.querySelector('#hub .hb-sec');
  if(!sec)return;
  var grid=sec.querySelector('.sb-grid');
  if(!grid)return;
  var tiles=grid.querySelectorAll(':scope > a.sb-tile');
  if(tiles.length<=6)return;
  if(!grid.id)grid.id='hbSecGrid';
  grid.classList.add('sec-trim');
  var total=tiles.length;
  var btn=document.createElement('button');
  btn.type='button';
  btn.className='sec-more';
  btn.setAttribute('aria-controls',grid.id);
  btn.setAttribute('aria-expanded','false');
  btn.textContent='Show all '+total+' sectors';
  grid.parentNode.insertBefore(btn,grid.nextSibling);

  function setExpanded(open){
    grid.classList.toggle('sec-trim',!open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    btn.textContent=open?'Show fewer sectors':'Show all '+total+' sectors';
  }
  btn.addEventListener('click',function(){
    setExpanded(btn.getAttribute('aria-expanded')!=='true');
  });

  var wasOpen=false;
  window.addEventListener('beforeprint',function(){
    wasOpen=btn.getAttribute('aria-expanded')==='true';
    if(!wasOpen)setExpanded(true);
  });
  window.addEventListener('afterprint',function(){
    if(!wasOpen)setExpanded(false);
  });

  function checkHash(id){
    if(!id)return;
    var el=document.getElementById(id);
    if(el&&(el===sec||sec.contains(el)))setExpanded(true);
  }
  window.addEventListener('hashchange',function(){checkHash((location.hash||'').slice(1));});
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[href^="#"]');
    if(a)checkHash((a.getAttribute('href')||'').slice(1));
  });
  if(location.hash)checkHash(location.hash.slice(1));
})();

// Hero film: the page, words and buttons come first; the film joins once everything else has loaded.
// On a slow connection it waits behind the "Play" button, so nobody pays for a download they did not ask for.
(function(){
  var v=document.getElementById('heroVid'),b=document.getElementById('heroPlay');
  if(!v||!v.dataset||!v.dataset.go)return;
  var c=navigator.connection||{},slow=/(^|-)2g$|^3g$/.test(c.effectiveType||'');
  function start(){
    if(!v.getAttribute('src'))v.src=v.dataset.go;
    var p=v.play&&v.play();
    if(p&&p.catch)p.catch(function(){if(b&&v.paused)b.hidden=false;});
  }
  if(b)b.addEventListener('click',function(){if(!v.getAttribute('src'))v.src=v.dataset.go;},true);
  function ready(){
    if(slow){if(b)b.hidden=false;return;}
    if(v.offsetParent!==null||getComputedStyle(v).display!=='none'&&v.offsetWidth)start();
    else window.addEventListener('hashchange',function go(){setTimeout(function(){if(v.offsetWidth){window.removeEventListener('hashchange',go);start();}},60);});
  }
  if(document.readyState==='complete')setTimeout(ready,150);
  else window.addEventListener('load',function(){setTimeout(ready,150);});
})();

// Each tab of the home page has its own main heading for screen readers, because the hero heading is hidden there.
(function(){
  var main=document.getElementById('top'),hero=document.querySelector('section.hero');
  if(!main||!hero)return;
  var names={services:'Services',work:'Our work','get-in-touch':'Contact',jobs:'Careers',
    projects:'Our work',contact:'Contact',branches:'Contact',ask:'Contact','rfq-wizard':'Contact',flagship:'Our work',careers:'Careers',capability:'Services',sectors:'Services'};
  var h=document.createElement('h1');h.className='pg-h1';h.hidden=true;main.insertBefore(h,main.firstChild);
  function set(){
    var away=!hero.offsetHeight;
    h.hidden=!away;
    if(away){
      var t=document.querySelector('nav.links a[aria-current=page]');
      h.textContent='Mega Electrics: '+(names[(location.hash||'').slice(1)]||(t&&t.textContent.trim())||'electrical contractors');
    }
  }
  set();
  window.addEventListener('load',set);
  window.addEventListener('hashchange',function(){setTimeout(set,40);});
  document.addEventListener('click',function(){setTimeout(set,60);});
})();

// "Swipe for more" counts only the cards a visitor can really reach.
(function(){
  function fix(){
    document.querySelectorAll('.swipehint').forEach(function(p){
      var row=p.nextElementSibling;if(!row)return;
      var n=[].filter.call(row.children,function(c){return !c.hidden&&getComputedStyle(c).display!=='none';}).length;
      var t=p.textContent.replace(/\(\d+\)/,'('+n+')');
      if(t!==p.textContent)p.textContent=t;
      if(n<2)p.style.display='none';
    });
  }
  window.addEventListener('load',function(){setTimeout(fix,0);});
})();

// Printing: fetch the pictures further down the page first, so none print as empty boxes.
window.addEventListener('beforeprint',function(){
  document.querySelectorAll('main img[loading=lazy]').forEach(function(i){i.loading='eager';});
});

// Printing: every answer opens and every project in the list is there on paper; the screen goes back to how it was afterwards.
(function(){
  var shut=[],had=0;
  window.addEventListener('beforeprint',function(){
    document.querySelectorAll('#askOut details:not([open])').forEach(function(d){d.open=true;shut.push(d);});
    var out=document.getElementById('listOut'),more=document.getElementById('listMore');
    if(!out||!more||more.hidden)return;
    if(!had)had=out.children.length;
    for(var i=0;i<20&&!more.hidden;i++)more.click();
  });
  window.addEventListener('afterprint',function(){
    shut.forEach(function(d){d.open=false;});shut=[];
    if(!had)return;
    var n=had,out=document.getElementById('listOut'),more=document.getElementById('listMore'),q=document.getElementById('listQ');
    had=0;if(!q)return;
    q.dispatchEvent(new Event('input',{bubbles:true}));           // the list redraws from its first nine
    setTimeout(function(){for(var i=0;i<20&&!more.hidden&&out.children.length<n;i++)more.click();},260);
  });
})();

// Job videos: fetch their cover pictures only when the visitor gets near them.
(function(){
  var vs=document.querySelectorAll('video[data-poster]');if(!vs.length)return;
  function put(v){if(v.dataset.poster){v.poster=v.dataset.poster;v.removeAttribute('data-poster');}}
  if(!window.IntersectionObserver){vs.forEach(put);return;}
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){o.unobserve(e.target);put(e.target);}});},{rootMargin:'1200px'});
  vs.forEach(function(v){o.observe(v);});
  window.addEventListener('beforeprint',function(){vs.forEach(put);});
})();
