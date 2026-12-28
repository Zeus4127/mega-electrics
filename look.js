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
