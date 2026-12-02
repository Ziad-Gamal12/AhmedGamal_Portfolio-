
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
  /* brief form: composes the brief for email or copy; this prototype sends nothing */
  var form=$('#brief-form');
  if(form){
    var out=$('#brief-out'),btext=$('#brief-text'),bmail=$('#brief-mail'),bstat=$('#brief-stat');
    var h=location.hash.replace('#','');
    var fmtBox=$('#fmt'),fmtIn=$('#f-format'),fmtV=$('#fmt-v'),names={};try{names=JSON.parse(fmtBox.getAttribute('data-names'))}catch(e){}
    function showFmt(k){if(!fmtBox)return;if(k&&names[k]){fmtIn.value=k;fmtV.textContent=names[k][agLang()==='ar'?0:1];fmtBox.hidden=false}else{fmtIn.value='';fmtBox.hidden=true}}
    var pre={};try{pre=JSON.parse(sessionStorage.getItem('ag-brief')||'{}')}catch(e){}
    showFmt(names[h]?h:pre.format);
    if(fmtBox){$('#fmt-x').addEventListener('click',function(){showFmt('');try{sessionStorage.removeItem('ag-brief')}catch(e){}});
      document.addEventListener('ag:lang',function(){showFmt(fmtIn.value)})}
    var val=function(n){var el=form.elements.namedItem(n);return el&&el.value?el.value.trim():''};
    var pick=function(n){return $$('input[name="'+n+'"]:checked',form).map(function(r){return r.parentNode.querySelector('.'+agLang()).textContent}).join(agLang()==='ar'?'، ':', ')};
    var flag=function(n,bad){var e=$('#e-'+n);if(e)e.hidden=!bad;
      $$('[name="'+n+'"]',form).forEach(function(el){if(el.type!=='radio'&&el.type!=='checkbox'){if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')}});return bad};
    form.addEventListener('submit',function(e){
      e.preventDefault();var first=null;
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
      bstat.textContent='';form.hidden=true;out.hidden=false;out.scrollIntoView();out.focus({preventScroll:true});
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
