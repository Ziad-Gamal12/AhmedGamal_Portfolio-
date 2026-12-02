
(function(){
  var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  function rtl(){return root.dir==='rtl'}
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(x){}
  /* the climb to the top (17 Nov) gives way the moment the visitor scrolls, touches or presses a key (8.1, lead 4) */
  var climb=0;
  function stopClimb(){if(climb){cancelAnimationFrame(climb);climb=0}}
  ['wheel','touchstart','keydown','pointerdown'].forEach(function(t){addEventListener(t,stopClimb,{passive:true,capture:true})});
  function toTop(){
    stopClimb();var y0=window.scrollY||root.scrollTop;if(y0<4)return;
    if(reduce){scrollTo(0,0);return}
    var dur=Math.min(600,260+y0*.08),t0=0;
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-k,3);scrollTo(0,Math.round(y0*(1-e)));
      climb=k<1?requestAnimationFrame(f):0}
    climb=requestAnimationFrame(f);
  }
  /* in-page anchors scroll smoothly from script (no html{scroll-behavior:smooth} to fight the climb or the wheel) */
  function glideTo(el){var y=el.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(root).scrollPaddingTop||0);
    if(reduce){scrollTo(0,y);return}stopClimb();var y0=scrollY,d=y-y0,dur=Math.min(700,300+Math.abs(d)*.12),t0=0;
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/dur),e=ease(k);scrollTo(0,Math.round(y0+d*e));climb=k<1?requestAnimationFrame(f):0}
    climb=requestAnimationFrame(f)}
  function arrive(){var h=location.hash.slice(1),tgt=null;try{tgt=h&&document.getElementById(decodeURIComponent(h))}catch(x){}if(!tgt)toTop()}

  /* ── page transition: five treads in reading order, drawn as ONE shape (no seams) ── */
  var pt=$('.pt'),N=5,busy=false;
  function shape(hs,top){
    var cols=[],pts=[],i;for(i=0;i<N;i++)cols.push(hs[rtl()?N-1-i:i]);
    pts.push(top?'0% 0%':'0% 100%');
    for(i=0;i<N;i++){var y=(top?cols[i]*100:100-cols[i]*100).toFixed(3)+'%';pts.push((i*100/N).toFixed(3)+'% '+y,((i+1)*100/N).toFixed(3)+'% '+y)}
    pts.push(top?'100% 0%':'100% 100%');return 'polygon('+pts.join(',')+')';
  }
  function run(from,to,top,dur,stag,done){
    var t0=0;
    function f(ts){if(!t0)t0=ts;var e=ts-t0,hs=[],end=true;
      for(var i=0;i<N;i++){var k=Math.min(1,Math.max(0,(e-i*stag)/dur));if(k<1)end=false;hs.push(from+(to-from)*ease(k))}
      pt.style.clipPath=shape(hs,top);if(!end)requestAnimationFrame(f);else if(done)done()}
    requestAnimationFrame(f);
  }
  if(root.classList.contains('pt-enter')){
    if(reduce){root.classList.remove('pt-enter')}
    else{
      var reveal=function(){if(!root.classList.contains('pt-enter'))return;pt.style.clipPath='none';pt.classList.add('on');root.classList.remove('pt-enter');
        run(1,0,true,520,55,function(){pt.classList.remove('on');pt.style.clipPath=''})};
      var ready=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,450)})]):Promise.resolve();
      ready.then(function(){requestAnimationFrame(reveal)});
    }
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
    var h=a.getAttribute('href');if(!h)return;
    if(h.charAt(0)==='#'&&h.length>1){var t=document.getElementById(decodeURIComponent(h.slice(1)));if(t){e.preventDefault();glideTo(t);history.replaceState(null,'',h);
      if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}return}
    if(h.charAt(0)==='#'||/^[a-z][a-z0-9+.-]*:/i.test(h))return;
    var u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
    var here=u.pathname===location.pathname;
    if(here&&!u.hash){e.preventDefault();toTop();return}
    if(here)return;
    if(reduce)return;
    e.preventDefault();if(busy)return;busy=true;
    try{sessionStorage.setItem('ag-pt','1')}catch(x){}
    pt.classList.add('on');run(0,1,false,430,55,function(){location.href=a.href});
  });
  addEventListener('pageshow',function(e){if(e.persisted){busy=false;pt.classList.remove('on');pt.style.clipPath='';root.classList.remove('pt-enter')}
    setTimeout(arrive,e.persisted?40:0)});

  /* ── header: the ground beneath it, and the scroll rule ── */
  var hd=$('.hd'),grounds=$$('[data-g]'),menu=$('#menu');
  function paint(){
    var y=hd.offsetHeight/2,m='md';
    for(var i=0;i<grounds.length;i++){var r=grounds[i].getBoundingClientRect();if(r.top<=y&&r.bottom>y){m=grounds[i].getAttribute('data-g');break}}
    if(!hd.classList.contains(m)){hd.classList.remove('md','ed','an');hd.classList.add(m);if(menu){menu.classList.remove('md','ed','an');menu.classList.add(m)}}
    var max=root.scrollHeight-innerHeight;hd.style.setProperty('--p',max>0?Math.min(1,scrollY/max).toFixed(4):0);
  }
  var tk=false;addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){tk=false;paint()})}},{passive:true});
  addEventListener('resize',paint);

  /* the four services beside the name, one at a time */
  var disc=$('.disc>span');
  if(disc&&!reduce){var dl=JSON.parse(disc.getAttribute('data-list')),di=0;
    setInterval(function(){if(document.hidden)return;di=(di+1)%dl.length;disc.classList.add('up');
      setTimeout(function(){disc.innerHTML=dl[di];disc.classList.remove('up');disc.classList.add('dn');void disc.offsetWidth;disc.classList.remove('dn')},340)},3400)}

  /* reveal once */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
    $$('.rv').forEach(function(el){io.observe(el)});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('go');io2.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    $$('.stair,.arc').forEach(function(el){io2.observe(el)});
  }else{$$('.rv').forEach(function(el){el.classList.add('in')});$$('.stair,.arc').forEach(function(el){el.classList.add('go')})}

  /* ── the Brass button that follows the pointer over work ── */
  var cur=$('.cur');
  if(cur&&fine){
    var lab=$('span',cur),x=0,y=0,tx=0,ty=0,on=false,raf=0,tgt=null;
    function loop(){x+=(tx-x)*.3;y+=(ty-y)*.3;cur.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      if(on||Math.abs(tx-x)+Math.abs(ty-y)>.6)raf=requestAnimationFrame(loop);else raf=0}
    function label(t){var d=t.closest('.drag');lab.innerHTML=d?(agLang()==='ar'?'<span class="ar">اسحب</span>':'Drag'):(agLang()==='ar'?'<span class="ar">'+t.getAttribute('data-cur-ar')+'</span>':t.getAttribute('data-cur-en'))}
    document.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;
      var t=e.target.closest&&e.target.closest('[data-cur]');if(t&&!on){x=tx;y=ty}
      if(t)label(t);on=!!t;cur.classList.toggle('on',on);if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
    document.addEventListener('pointerdown',function(){cur.classList.add('down')});
    addEventListener('pointerup',function(){cur.classList.remove('down')});
    document.documentElement.addEventListener('mouseleave',function(){on=false;cur.classList.remove('on')});
  }

  /* ── ticker: always moving; hover or keyboard focus holds it, a hold or a drag moves it, letting go lets it run again ── */
  $$('.tick').forEach(function(t){
    var v=$('.tick-v',t),r=$('.tick-r',t),g=$('[data-g1]',r);
    if(reduce||!g)return;
    var x=0,W=0,speed=0,target=38,hover=false,focus=false,drag=null,last=0,vis=true,moved=false,resume=0,held=false;
    function meas(){W=g.getBoundingClientRect().width}
    function aim(){target=(hover||focus||drag||held)?0:38}
    var sb=$('.tick-stop',t);
    if(sb)sb.addEventListener('click',function(){held=!held;sb.setAttribute('aria-pressed',held?'true':'false');aim()});
    function frame(ts){
      var dt=last?Math.min(64,ts-last)/1000:0;last=ts;
      if(!drag){speed+=(target-speed)*Math.min(1,dt*5);if(target===0&&speed<.8)speed=0;x+=speed*dt}
      if(W>0){x=((x%W)+W)%W}
      r.style.transform='translate3d('+((rtl()?1:-1)*x).toFixed(2)+'px,0,0)';
      if(vis)requestAnimationFrame(frame);else last=0;
    }
    meas();addEventListener('resize',meas);document.addEventListener('ag:lang',function(){setTimeout(meas,30)});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(meas);
    t.addEventListener('mouseenter',function(){hover=true;aim()});t.addEventListener('mouseleave',function(){hover=false;aim()});
    t.addEventListener('focusin',function(e){var fv=true;try{fv=e.target.matches(':focus-visible')}catch(x){}if(fv){focus=true;aim()}});t.addEventListener('focusout',function(){focus=false;aim()});
    v.addEventListener('pointerdown',function(e){if(e.button!==0)return;drag={sx:e.clientX,x0:x,id:e.pointerId};moved=false;clearTimeout(resume);aim()});
    v.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){up();return}var dx=e.clientX-drag.sx;
      if(!moved&&Math.abs(dx)>5){moved=true;v.classList.add('drag');try{v.setPointerCapture(e.pointerId)}catch(x){}}
      if(moved)x=drag.x0+(rtl()?dx:-dx)});
    function up(e){if(!drag)return;drag=null;v.classList.remove('drag');resume=setTimeout(aim,700)}
    v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);v.addEventListener('lostpointercapture',up);
    v.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
    v.addEventListener('dragstart',function(e){e.preventDefault()});
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){var was=vis;vis=es[0].isIntersecting;if(vis&&!was)requestAnimationFrame(frame)}).observe(t)}
    aim();requestAnimationFrame(frame);
  });

  /* ── strips and galleries (v0.8): free scrolling. A mouse drag carries on with momentum and settles wherever it stops;
        the arrows bring the next or previous card to the start edge; the counter names the card nearest that edge ── */
  /* a mouse drag on a strip: the strip holds the pointer (capture), so a release anywhere, even outside the window,
     ends the drag; a move without the button held never drags (8.1, lead 3) */
  function dragScroll(el){
    var id=null,sx=0,sl=0,moved=false,vx=0,lx=0,lt=0,raf=0;
    function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
    function end(glide){if(id===null)return;var was=id;id=null;try{if(el.hasPointerCapture&&el.hasPointerCapture(was))el.releasePointerCapture(was)}catch(x){}
      if(glide&&moved&&!reduce&&performance.now()-lt<80&&Math.abs(vx)>.05){
        var v=-vx*16,last=0;
        (function f(ts){var dt=last?Math.min(40,ts-last):16;last=ts;var before=el.scrollLeft;el.scrollLeft=before+v*dt/16;v*=Math.pow(.95,dt/16);
          raf=(Math.abs(v)>.3&&Math.abs(el.scrollLeft-before)>.01)?requestAnimationFrame(f):0})(performance.now());
      }
      setTimeout(function(){el.classList.remove('drag')},0)}
    el.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;stop();id=e.pointerId;moved=false;sx=lx=e.clientX;lt=performance.now();vx=0;sl=el.scrollLeft});
    el.addEventListener('pointermove',function(e){if(id===null||e.pointerId!==id)return;
      if(!(e.buttons&1)){end(false);return}
      var dx=e.clientX-sx;
      if(!moved&&Math.abs(dx)>5){moved=true;el.classList.add('drag');try{el.setPointerCapture(id)}catch(x){}}
      if(moved){el.scrollLeft=sl-dx;var now=performance.now(),dt=now-lt;if(dt>0){vx=vx*.5+((e.clientX-lx)/dt)*.5;lx=e.clientX;lt=now}}});
    el.addEventListener('pointerup',function(e){if(e.pointerId===id)end(true)});
    el.addEventListener('pointercancel',function(){end(false)});
    el.addEventListener('lostpointercapture',function(){end(false)});
    addEventListener('pointerup',function(e){if(e.pointerId===id)end(true)});
    addEventListener('blur',function(){end(false);stop()});
    document.addEventListener('visibilitychange',function(){if(document.hidden){end(false);stop()}});
    el.addEventListener('wheel',stop,{passive:true});el.addEventListener('touchstart',stop,{passive:true});
    el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
    el.addEventListener('dragstart',function(e){e.preventDefault()});
    el._stopGlide=stop;
  }
  /* a horizontal scroller passes mostly-vertical wheel gestures to the page (8.1, lead 2). The browser latches a whole
     gesture to the first scroller that can take any of its delta, so a touchpad swipe with a little sideways drift would
     move the strip by a pixel and freeze the page. The gesture's first event decides: mostly vertical with some drift →
     the page scrolls by exactly the gesture's own deltas; mostly horizontal → the strip, natively. A plain mouse wheel
     (no sideways delta) is never touched: the strip cannot scroll vertically, so the browser gives it to the page. */
  function wheelRoute(el){
    var own=null,last=0;
    el.addEventListener('wheel',function(e){
      if(e.ctrlKey)return;
      var now=e.timeStamp||performance.now();if(now-last>200)own=null;last=now;
      var dx=e.deltaX,dy=e.deltaY;
      if(own===null)own=(dx!==0&&Math.abs(dy)>Math.abs(dx))?'v':'n';
      if(own!=='v'||!e.cancelable)return;
      e.preventDefault();
      var k=e.deltaMode===1?40:e.deltaMode===2?innerHeight:1;
      window.scrollBy(0,dy*k);
    },{passive:false});
  }
  $$('[data-scroller]').forEach(function(box){
    var sc=$('.strip,.gal',box),items=[].slice.call(sc.children),cnt=$('.cnt-n',box),pv=$('.arw-p',box),nx=$('.arw-n',box);
    var total=items.filter(function(c){return !c.classList.contains('pc-all')}).length;
    dragScroll(sc);wheelRoute(sc);
    function pad(){return parseFloat(getComputedStyle(sc).paddingInlineStart)||0}
    function starts(){var sr=sc.getBoundingClientRect(),p=pad();return items.map(function(c){var r=c.getBoundingClientRect();return rtl()?(sr.right-p)-r.right:r.left-(sr.left+p)})}
    function atEnd(){var max=sc.scrollWidth-sc.clientWidth;return Math.abs(sc.scrollLeft)>=max-2}
    function idx(){if(atEnd())return items.length-1;var s=starts(),best=0,bd=1e9;s.forEach(function(d,i){if(Math.abs(d)<bd){bd=Math.abs(d);best=i}});return best}
    var arws=$('.arrows',box);
    function upd(){var i=idx();if(cnt)cnt.textContent=('0'+Math.min(i+1,total)).slice(-2);if(pv)pv.setAttribute('aria-disabled',Math.abs(sc.scrollLeft)<2);if(nx)nx.setAttribute('aria-disabled',atEnd());
      if(arws&&!cnt)arws.hidden=sc.scrollWidth<=sc.clientWidth+2}
    function go(d){if(sc._stopGlide)sc._stopGlide();var s=starts(),i,tgt=-1;
      if(d>0){for(i=0;i<s.length;i++)if(s[i]>2){tgt=i;break}}else{for(i=s.length-1;i>=0;i--)if(s[i]<-2){tgt=i;break}}
      if(tgt<0)return;sc.scrollBy({left:rtl()?-s[tgt]:s[tgt],behavior:reduce?'auto':'smooth'})}
    if(pv)pv.addEventListener('click',function(){if(pv.getAttribute('aria-disabled')!=='true')go(-1)});
    if(nx)nx.addEventListener('click',function(){if(nx.getAttribute('aria-disabled')!=='true')go(1)});
    sc.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd();
  });
  /* the project pages' five-stage rows scroll sideways on narrow screens; the reduced-motion ticker scrolls by hand */
  $$('.arc5').forEach(function(el){wheelRoute(el)});
  if(reduce)$$('.tick-v').forEach(function(el){wheelRoute(el)});

  /* ── campaign arc (v0.9 · 1ب): tabs on the stair; the brass step climbs to the stage in view. Autoplay from 01 once the
        image is in view, one stage every 4.5 s, resting on the trophy, with no progress bar. Keyboard focus in the arc holds
        it; any choice of the visitor's (a step, a key, a swipe) ends it for good. Leaving the arc without having chosen sends
        it back to 01, so it plays again on the way back. No autoplay for a visitor who asks for less motion. ── */
  var ax=$('.arcx'),tabs=$$('.arc-s'),cur5=0,stair=$('.arc'),msw=$('.arc-ms');
  var auto={off:reduce||!('IntersectionObserver' in window),user:false,end:false,vis:false,hold:false,el:0,last:0,raf:0},DWELL=4500;
  function sel(i,focus,animate){
    cur5=Math.max(0,Math.min(tabs.length-1,i));
    tabs.forEach(function(tb,k){var on=(k===cur5);tb.setAttribute('aria-selected',on?'true':'false');tb.tabIndex=on?0:-1;
      tb.getAttribute('aria-controls').split(' ').forEach(function(id){var el=document.getElementById(id);el.hidden=!on;el.classList.remove('in');if(on&&animate){void el.offsetWidth;el.classList.add('in')}})});
    if(stair){stair.style.setProperty('--j5',cur5);stair.style.setProperty('--k5',cur5+1)}
    if(focus)tabs[cur5].focus();
  }
  function playing(){return !auto.off&&!auto.user&&!auto.end}
  function halt(){if(auto.raf){cancelAnimationFrame(auto.raf);auto.raf=0}}
  function choose(i,focus){auto.user=true;halt();sel(i,focus,true)}
  function tick5(ts){auto.raf=0;if(!playing())return;var dt=auto.last?Math.min(64,ts-auto.last):0;auto.last=ts;
    if(auto.vis&&!auto.hold&&!document.hidden){auto.el+=dt;
      if(auto.el>=DWELL){auto.el=0;sel(cur5+1,false,true);if(cur5>=tabs.length-1){auto.end=true;return}}}
    auto.raf=requestAnimationFrame(tick5)}
  function wake(){if(playing()&&!auto.raf){auto.last=0;auto.raf=requestAnimationFrame(tick5)}}
  if(tabs.length){
    tabs.forEach(function(tb,k){tb.addEventListener('click',function(){choose(k,false)});
      tb.addEventListener('keydown',function(e){var d=0;if(e.key==='ArrowRight')d=rtl()?-1:1;else if(e.key==='ArrowLeft')d=rtl()?1:-1;
        else if(e.key==='Home'){e.preventDefault();choose(0,true);return}else if(e.key==='End'){e.preventDefault();choose(tabs.length-1,true);return}
        if(d){e.preventDefault();choose(cur5+d,true)}})});
    if(msw){var sx=0,sy=0,tr=false;
      msw.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;sx=e.clientX;sy=e.clientY;tr=true});
      msw.addEventListener('pointerup',function(e){if(!tr)return;tr=false;var dx=e.clientX-sx,dy=e.clientY-sy;
        if(Math.abs(dx)>40&&Math.abs(dx)>1.5*Math.abs(dy)){var fwd=rtl()?dx>0:dx<0;choose(cur5+(fwd?1:-1),false)}});
      msw.addEventListener('pointercancel',function(){tr=false});
    }
    sel(0,false,false);
    if(ax){ax.addEventListener('focusin',function(e){var fv=true;try{fv=e.target.matches(':focus-visible')}catch(x){}if(fv)auto.hold=true});
      ax.addEventListener('focusout',function(){auto.hold=false})}
    if(ax&&'IntersectionObserver' in window){
      /* it plays while the image is mostly in view */
      new IntersectionObserver(function(es){es.forEach(function(e){auto.vis=e.intersectionRatio>=.6});if(auto.vis)wake()},{threshold:[0,.6,1]}).observe(msw||ax);
      /* gone from view before the visitor chose: back to 01, ready to play again */
      new IntersectionObserver(function(es){es.forEach(function(e){
        if(!e.isIntersecting&&!auto.off&&!auto.user&&(cur5>0||auto.end||auto.el>0)){halt();auto.end=false;auto.el=0;sel(0,false,false)}})}).observe(ax.closest('section')||ax);
      var io3=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){$$('.arc-m img').forEach(function(im){im.loading='eager'});io3.disconnect()}},{rootMargin:'900px 0px'});io3.observe(ax)}
    /* one screen: the image takes the screen's height (whole, 4:5) up to 46% of the width, and keeps it. The text column fits
       beside it: the risers drop from 48 to 24 first, then the stage name steps down. On a screen too short even for that,
       the section grows rather than the image shrinking. */
    var fitMQ=window.matchMedia?matchMedia('(min-width:701px) and (orientation:landscape),(min-width:1101px)'):{matches:true},ft=null,bd=$('.arc-bd');
    function fitArc(){if(!ax||!bd||!msw)return;ax.classList.remove('tight','tighter');ax.style.removeProperty('--rs');ax.style.removeProperty('--mw');if(!fitMQ.matches)return;
      var sec=ax.closest('section'),cs=getComputedStyle(sec),pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
      function size(){var cap=bd.clientWidth*.46,k,lab,mw;
        for(k=0;k<2;k++){lab=bd.getBoundingClientRect().bottom-msw.getBoundingClientRect().bottom;
          mw=Math.max(240,Math.min(cap,(innerHeight-pad-lab)*.8));ax.style.setProperty('--mw',mw.toFixed(1)+'px')}
        return ax.getBoundingClientRect().height+pad-innerHeight}
      ax.style.setProperty('--rs','48px');var o=size();
      if(o>.5){ax.style.setProperty('--rs','24px');o=size()}
      if(o>.5){ax.classList.add('tight');o=size()}
      if(o>.5){ax.classList.add('tighter');size()}}
    function fitLater(){clearTimeout(ft);ft=setTimeout(fitArc,120)}
    fitArc();addEventListener('resize',fitLater);document.addEventListener('ag:lang',function(){setTimeout(fitArc,40)});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitArc);
  }

  /* ── closing: the last word rolls through the stages, lands on the approved line, holds, rolls again ── */
  $$('.roll').forEach(function(rl){
    var ws=[].slice.call(rl.children),n=ws.length,i=0,timer=null,vis=false;
    function show(k){var a=ws[i],b=ws[k];if(a===b)return;a.classList.remove('on');a.classList.add('out');b.classList.remove('out','notr');b.classList.add('on');
      setTimeout(function(){a.classList.add('notr');a.classList.remove('out');void a.offsetWidth;a.classList.remove('notr')},760);i=k}
    function step(){clearTimeout(timer);if(!vis||!rl.offsetParent)return;var k=(i+1)%n;show(k);timer=setTimeout(step,k===0?3000:1500)}
    function reset(){ws.forEach(function(w,k){w.classList.add('notr');w.classList.remove('out');w.classList.toggle('on',k===0);void w.offsetWidth;w.classList.remove('notr')});i=0}
    if(reduce||!('IntersectionObserver' in window))return;
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;clearTimeout(timer);if(vis){timer=setTimeout(step,900)}else reset()},{threshold:.5}).observe(rl);
    document.addEventListener('ag:lang',function(){clearTimeout(timer);reset();if(vis)timer=setTimeout(step,900)});
  });

  /* ── the signature fills the width, edge to edge ── */
  var sig=$('.sig');
  function fit(){if(!sig)return;sig.style.fontSize='';var w=sig.parentNode.clientWidth,s=sig.scrollWidth;if(s>0&&w>0){var fs=parseFloat(getComputedStyle(sig).fontSize);sig.style.fontSize=Math.min(fs*w/s*.995,260)+'px'}}
  fit();addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);

  /* ── the closing keeps each line on one line: the size comes from the CSS, and if a font sets wider than the formula
     expects (a fallback, a missing weight), the display steps down until the widest line fits (v0.10) ── */
  var cd=$('.close .disp');
  function fitClose(){if(!cd)return;cd.style.fontSize='';var w=cd.clientWidth,m=0;
    $$('.ln',cd).forEach(function(l){if(l.offsetParent)m=Math.max(m,l.scrollWidth)});
    if(w>0&&m>w){var fs=parseFloat(getComputedStyle(cd).fontSize);cd.style.fontSize=(fs*w/m*.99).toFixed(1)+'px'}}
  fitClose();addEventListener('resize',fitClose);document.addEventListener('ag:lang',function(){setTimeout(fitClose,40)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitClose);

  /* ── services page: the service chosen on the home page is marked; the page still opens at its top ── */
  var key=location.hash.slice(1),sv=key&&$('.svd[data-key="'+key+'"]');
  if(sv){sv.classList.add('hl');setTimeout(function(){sv.classList.remove('hl')},2600)}

  /* ── method: all open on wide screens, one at a time on phones ── */
  var det=$$('.mt details'),wide=window.matchMedia?matchMedia('(min-width:901px)'):{matches:true};
  function syncDet(){det.forEach(function(d,k){d.open=wide.matches||k===0;d.firstElementChild.tabIndex=wide.matches?-1:0})}
  det.forEach(function(d){d.firstElementChild.addEventListener('click',function(e){if(wide.matches)e.preventDefault()})});
  if(det.length){syncDet();if(wide.addEventListener)wide.addEventListener('change',syncDet)}

  paint();
})();
