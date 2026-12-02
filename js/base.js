
(function(){
  var root=document.documentElement,KEY='ag-site-lang';
  window.$=function(s,c){return (c||document).querySelector(s)};
  window.$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  window.agLang=function(){return root.lang==='en'?'en':'ar'};
  function setLang(l,save){
    root.lang=l;root.dir=(l==='ar'?'rtl':'ltr');
    $$('[data-i18n]').forEach(function(el){el.getAttribute('data-i18n').split(' ').forEach(function(a){el.setAttribute(a,el.getAttribute('data-'+l))})});
    var tt=document.querySelector('meta[name=ag-title]');if(tt&&tt.getAttribute('data-'+l))document.title=tt.getAttribute('data-'+l);
    if(save){try{localStorage.setItem(KEY,l)}catch(e){}}
    document.dispatchEvent(new CustomEvent('ag:lang',{detail:l}));
  }
  var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
  setLang(saved==='en'?'en':'ar',false);
  var lb=$('#lang');if(lb)lb.addEventListener('click',function(){setLang(agLang()==='ar'?'en':'ar',true)});
  /* phone menu */
  var menu=$('#menu'),mb=$('#menu-btn');
  function closeMenu(){if(!menu||menu.hidden)return;menu.hidden=true;mb.setAttribute('aria-expanded','false');root.style.overflow=''}
  if(mb){mb.addEventListener('click',function(){if(menu.hidden){menu.hidden=false;mb.setAttribute('aria-expanded','true');root.style.overflow='hidden'}else closeMenu()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){closeMenu();mb.focus()}});
    if(window.matchMedia){var mq=matchMedia('(min-width:901px)');if(mq.addEventListener)mq.addEventListener('change',closeMenu)}}
  /* brief form: sends the brief through EmailJS (REST API, no library); email and copy stay as a fallback.
     The public key is meant to be public; lock it to the site's domain in EmailJS → Account → Security. */
  var EJS={url:'https://api.emailjs.com/api/v1.0/email/send',service:'service_y85rtrj',template:'template_0579f6j',key:'YMYai-_RE3aT5XxxJ'};
  var form=$('#brief-form');
  if(form){
    var out=$('#brief-out'),btext=$('#brief-text'),bmail=$('#brief-mail'),bstat=$('#brief-stat'),sendBtn=$('#brief-send'),retry=$('#brief-retry'),params=null,sending=false;
    var h=location.hash.replace('#','');
    var fmtBox=$('#fmt'),fmtIn=$('#f-format'),fmtV=$('#fmt-v'),names={};try{names=JSON.parse(fmtBox.getAttribute('data-names'))}catch(e){}
    function showFmt(k){if(!fmtBox)return;if(k&&names[k]){fmtIn.value=k;fmtV.textContent=names[k][agLang()==='ar'?0:1];fmtBox.hidden=false}else{fmtIn.value='';fmtBox.hidden=true}}
    var pre={};try{pre=JSON.parse(sessionStorage.getItem('ag-brief')||'{}')}catch(e){}
    showFmt(names[h]?h:pre.format);
    if(fmtBox){$('#fmt-x').addEventListener('click',function(){showFmt('');try{sessionStorage.removeItem('ag-brief')}catch(e){}});
      document.addEventListener('ag:lang',function(){showFmt(fmtIn.value)})}
    var val=function(n){var el=form.elements.namedItem(n);return el&&el.value?el.value.trim():''};
    var pick=function(n,l){l=l||agLang();return $$('input[name="'+n+'"]:checked',form).map(function(r){return r.parentNode.querySelector('.'+l).textContent}).join(l==='ar'?'، ':', ')};
    /* button shows "Sending…" and can't be pressed twice */
    var busy=function(b,on){if(!b)return;b.disabled=on;b.setAttribute('aria-busy',on?'true':'false');$$('[data-busy]',b).forEach(function(s){s.hidden=(s.getAttribute('data-busy')==='1')!==on})};
    /* not sent: the panel offers try again, email and copy */
    var showErr=function(){form.hidden=true;out.hidden=false;out.scrollIntoView();out.focus({preventScroll:true})};
    /* the line beside the button: "sent" (fades out) or a limit notice (stays until the next try).
       note() takes the Arabic and English parts; a {mail:'text'} part becomes a mailto link with the composed brief. */
    var sent=$('#brief-sent'),sentT=0;
    var clearSent=function(){clearTimeout(sentT);sent.textContent='';sent.classList.remove('is-gone')};
    var note=function(arParts,enParts){clearSent();
      [['ar',arParts],['en',enParts]].forEach(function(x){var s=document.createElement('span');s.className=x[0];
        x[1].forEach(function(p){if(typeof p==='string'){s.appendChild(document.createTextNode(p));return}
          var a=document.createElement('a');a.className='lnk';a.href=bmail.href;a.textContent=p.mail;s.appendChild(a)});
        sent.appendChild(s)});
      sent.scrollIntoView({block:'nearest'})};
    /* sent: a fresh form and a short message that fades out after a few seconds */
    var showSent=function(){
      form.reset();showFmt('');try{sessionStorage.removeItem('ag-brief')}catch(e){}
      out.hidden=true;form.hidden=false;
      note(['تم إرسال موجزك، وسأرد عليك قريبًا.'],['Your brief has been sent. I’ll reply soon.']);sendBtn.focus({preventScroll:true});
      sentT=setTimeout(function(){sent.classList.add('is-gone');sentT=setTimeout(clearSent,400)},8000)};
    /* per-browser limit: 10 sent briefs in any 24 hours, and a minute between two; only successful sends count.
       It lives in this browser's storage, so it stops repeats and casual spam, not someone calling EmailJS directly.
       If storage is blocked, sending stays allowed so a real client is never locked out. */
    var LIM={max:10,win:864e5,gap:6e4,key:'ag-brief-log'};
    var readLog=function(){try{var n=Date.now(),a=JSON.parse(localStorage.getItem(LIM.key)||'[]');
      return (Array.isArray(a)?a:[]).filter(function(t){return typeof t==='number'&&n-t>=0&&n-t<LIM.win}).sort(function(x,y){return x-y})}catch(e){return null}};
    var record=function(){var a=readLog();if(!a)return;a.push(Date.now());try{localStorage.setItem(LIM.key,JSON.stringify(a))}catch(e){}};
    var blocked=function(){var a=readLog();if(!a||!a.length)return null;
      if(a.length>=LIM.max)return {kind:'max',until:a[a.length-LIM.max]+LIM.win};
      if(Date.now()-a[a.length-1]<LIM.gap)return {kind:'gap'};
      return null};
    var when=function(t,l){var d=new Date(t),o={hour:'numeric',minute:'2-digit'};if(d.toDateString()!==new Date().toDateString())o.weekday='long';
      try{return d.toLocaleString(l==='ar'?'ar-EG-u-nu-latn':'en-US',o)}catch(e){return d.toTimeString().slice(0,5)}};
    var stamp=function(){var d=new Date();try{return d.toLocaleString('ar-EG-u-nu-latn',{year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})}catch(e){return d.toISOString()}};
    var send=function(p){
      var ctl=window.AbortController?new AbortController():null,t=ctl?setTimeout(function(){ctl.abort()},15000):0;
      return fetch(EJS.url,{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl?ctl.signal:undefined,
        body:JSON.stringify({service_id:EJS.service,template_id:EJS.template,user_id:EJS.key,template_params:p})})
        .then(function(r){clearTimeout(t);if(!r.ok)return r.text().then(function(m){throw new Error('EmailJS '+r.status+': '+m)})},function(e){clearTimeout(t);throw e});
    };
    var deliver=function(b){
      if(sending||!params)return;sending=true;busy(b,true);bstat.textContent='';
      var fail=function(e){if(window.console)console.warn('Brief not sent:',e);sending=false;busy(b,false);showErr()};
      try{send(params).then(function(){record();sending=false;busy(b,false);showSent()},fail)}catch(e){fail(e)}
    };
    if(retry)retry.addEventListener('click',function(){deliver(retry)});
    var flag=function(n,bad){var e=$('#e-'+n);if(e)e.hidden=!bad;
      $$('[name="'+n+'"]',form).forEach(function(el){if(el.type!=='radio'&&el.type!=='checkbox'){if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')}});return bad};
    form.addEventListener('submit',function(e){
      e.preventDefault();if(sending)return;clearSent();var first=null;
      [['from',!pick('from')],['name',!val('name')],['org',!val('org')],['email',!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))],['goal',!val('goal')]]
        .forEach(function(c){if(flag(c[0],c[1])&&!first)first=c[0]});
      if(first){form.querySelector('[name="'+first+'"]').focus();return}
      var ar=(agLang()==='ar');
      var rows=[[ar?'الاسم':'Name',val('name')],[ar?'الجهة والمنصب':'Organization and role',val('org')],[ar?'نوع الجهة':'Organization type',pick('from')],
        [ar?'البريد الإلكتروني':'Email',val('email')],[ar?'صيغة التعاون':'Engagement format',fmtIn&&names[fmtIn.value]?names[fmtIn.value][ar?0:1]:''],
        [ar?'هدف الحملة وجمهورها والمواعيد الأساسية':'The goals, the audience and the key dates',val('goal')]];
      var text=rows.filter(function(r){return r[1]}).map(function(r){return r[0]+': '+r[1]}).join('\n');
      btext.textContent=text;
      bmail.href='mailto:ahmedgeemmii@gmail.com?subject='+encodeURIComponent((ar?'موجز مشروع: ':'Project brief: ')+val('org'))+'&body='+encodeURIComponent(text);
      bstat.textContent='';
      /* honeypot: a bot filled the hidden field, so show success and send nothing */
      if(val('website')){showSent();return}
      var lim=blocked();
      if(lim&&lim.kind==='gap'){note(['أرسلت موجزًا قبل لحظات. انتظر دقيقة ثم أرسل الموجز التالي.'],['You just sent a brief. Wait a minute, then send the next one.']);return}
      if(lim){note(['وصلت للحد الأقصى من الرسائل اليوم. يمكنك الإرسال مجددًا ابتداءً من '+when(lim.until,'ar')+'، أو ',{mail:'راسلني مباشرة بالبريد'},'.'],
        ['You’ve reached today’s message limit. You can send again from '+when(lim.until,'en')+', or ',{mail:'email me directly'},'.']);return}
      /* the email to Ahmed is always in Arabic, whatever the page language */
      params={from_name:val('name'),from_email:val('email'),org:val('org'),org_type:pick('from','ar'),
        format:fmtIn&&names[fmtIn.value]?names[fmtIn.value][0]:'لم تُحدَّد',goal:val('goal'),lang:ar?'العربية':'English',time:stamp()};
      deliver(sendBtn);
    });
    $('#brief-edit').addEventListener('click',function(){out.hidden=true;form.hidden=false;form.elements.namedItem('name').focus()});
    $('#brief-copy').addEventListener('click',function(){
      var ar=(agLang()==='ar'),ok=ar?'نُسخ الموجز.':'Brief copied.',no=ar?'تعذّر النسخ. حدّد النص وانسخه يدويًا.':'Copy failed. Select the text and copy it manually.';
      try{navigator.clipboard.writeText(btext.textContent).then(function(){bstat.textContent=ok},function(){bstat.textContent=no})}catch(e){bstat.textContent=no}
    });
  }
  /* remember a chosen format or stages for the brief page */
  $$('[data-brief]').forEach(function(a){a.addEventListener('click',function(){
    try{sessionStorage.setItem('ag-brief',a.getAttribute('data-brief'))}catch(e){}
  })});
})();
