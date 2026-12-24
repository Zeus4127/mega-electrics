// Menu button for the one top bar.
(function(){
  var b=document.getElementById('mBtn'),s=document.getElementById('mSheet');if(!b||!s)return;
  function set(o){s.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false')}
  b.addEventListener('click',function(){set(s.hidden)});
  // Close first, so pages measure the closed bar when they scroll.
  document.addEventListener('click',function(e){if(s.hidden||b.contains(e.target))return;if(!s.contains(e.target)||e.target.closest('a,button'))set(false)},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!s.hidden){set(false);b.focus()}});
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
