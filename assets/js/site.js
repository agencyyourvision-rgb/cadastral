/* Cadastral · site.js (partilhado por todas as páginas) */
{
/* ============ CONTACTOS: preencher antes de publicar ============ */
const CONTACTO = {
  telefone: '[TELEFONE]',      // ex.: '+351 912 345 678'
  email:    '[EMAIL]',         // ex.: 'geral@cadastral.pt'
  local:    '[LOCALIZAÇÃO]',   // ex.: 'Viseu · Todo o país'
  whatsapp: ''                 // só números, com indicativo. ex.: '351912345678'
                               // (vazio: o WhatsApp abre e a pessoa escolhe o contacto, útil para testar)
};
const waUrl = t => 'https://wa.me/'+CONTACTO.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(t);
const WA_HELLO = 'Olá Jacinta! Vim do site da Cadastral e gostava de falar sobre a situação do meu terreno.';
/* ================================================================ */

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const store = {
  get(k){ try{ return sessionStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ sessionStorage.setItem(k,v); }catch(e){} },
  del(k){ try{ sessionStorage.removeItem(k); }catch(e){} }
};
document.documentElement.classList.add('js');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const anim = hasGsap && !reduced;
if(!anim) document.documentElement.classList.add('reduced');
const page = document.body.dataset.page || '';

/* ---------- bloqueio de scroll com contador ---------- */
let lockN=0, lockY=0;
function lockScroll(){ if(lockN++===0){ lockY=window.scrollY; Object.assign(document.body.style,{position:'fixed',top:-lockY+'px',width:'100%'}); } }
function unlockScroll(){ if(--lockN<=0){ lockN=0; Object.assign(document.body.style,{position:'',top:'',width:''}); window.scrollTo(0,lockY); } }

/* ---------- contactos ---------- */
const telOk = !CONTACTO.telefone.startsWith('['), mailOk = !CONTACTO.email.startsWith('[');
$$('[data-c="telefone"]').forEach(e=>e.textContent=CONTACTO.telefone);
$$('[data-c="email"]').forEach(e=>e.textContent=CONTACTO.email);
$$('[data-c="local"]').forEach(e=>e.textContent=CONTACTO.local);
$$('[data-c="tel"]').forEach(e=>{ e.href = telOk ? 'tel:'+CONTACTO.telefone.replace(/[^\d+]/g,'') : 'contactos.html'; });
$$('[data-c="mailto"]').forEach(e=>{ e.href = mailOk ? 'mailto:'+CONTACTO.email : 'contactos.html'; });
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
$$('[data-c="wa"]').forEach(e=>{ e.href=waUrl(WA_HELLO); e.target='_blank'; e.rel='noopener'; });

/* ---------- âncoras internas com scroll suave (sem CSS smooth, que baralha o ScrollTrigger) ---------- */
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]'); if(!a) return;
  const t=document.querySelector(a.getAttribute('href')); if(!t) return;
  e.preventDefault(); t.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
});
/* ---------- transições entre páginas ---------- */
document.addEventListener('click',e=>{
  const a=e.target.closest('a'); if(!a) return;
  const href=a.getAttribute('href')||'';
  if(!href || href.startsWith('#') || a.target==='_blank' || /^(mailto|tel|https?):/.test(href) || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if(!/\.html(#.*)?$/.test(href)) return;
  e.preventDefault(); document.body.classList.add('leaving');
  setTimeout(()=>{ window.location.href=href; }, reduced?0:220);
});
window.addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* ---------- menu mobile ---------- */
const menuBtn=$('#menuBtn'), mmenu=$('#mmenu');
function setMenu(open){
  if(open===document.body.classList.contains('menu-open')) return;
  document.body.classList.toggle('menu-open',open);
  menuBtn.setAttribute('aria-expanded',open); menuBtn.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
  mmenu.setAttribute('aria-hidden',!open);
  $$('.ml',mmenu).forEach((a,i)=>a.style.transitionDelay = open ? (0.05+i*0.04)+'s' : '0s');
  open ? lockScroll() : unlockScroll();
}
if(menuBtn){
  menuBtn.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
  $$('a',mmenu).forEach(a=>a.addEventListener('click',()=>setMenu(false),true));
}

/* ---------- folha (sheet) ---------- */
const sheetBg=$('#sheetBg'); let openSheet=null, lastFocus=null;
function showSheet(s){ lastFocus=document.activeElement; openSheet=s; s.classList.add('open'); sheetBg.classList.add('open'); s.setAttribute('aria-hidden','false'); lockScroll(); setTimeout(()=>$('.x',s).focus(),300); }
function hideSheet(){ if(!openSheet) return; const s=openSheet; openSheet=null; s.classList.remove('open'); sheetBg.classList.remove('open'); s.setAttribute('aria-hidden','true'); unlockScroll(); if(lastFocus) lastFocus.focus({preventScroll:true}); }
$$('[data-sheet]').forEach(b=>b.addEventListener('click',()=>showSheet(document.getElementById(b.dataset.sheet))));
if(sheetBg) sheetBg.addEventListener('click',hideSheet);
$$('.sheet [data-close]').forEach(b=>b.addEventListener('click',hideSheet));
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(openSheet) hideSheet(); else if(document.body.classList.contains('menu-open')) setMenu(false); } });

/* ---------- FAQ ---------- */
$$('.qa button').forEach(b=>b.addEventListener('click',()=>{
  const qa=b.parentElement, open=!qa.classList.contains('open');
  $$('.qa.open',qa.parentElement).forEach(o=>{ if(o!==qa){ o.classList.remove('open'); $('button',o).setAttribute('aria-expanded','false'); }});
  qa.classList.toggle('open',open); b.setAttribute('aria-expanded',open);
}));

/* ---------- três registos (segmented) ---------- */
const seg=$('#seg');
if(seg){
  const tabs=$$('[role=tab]',seg), thumb=$('.thumb',seg), vis=[0,1,2].map(i=>document.getElementById('rv'+i));
  const place=b=>{ thumb.style.width=b.offsetWidth+'px'; thumb.style.transform='translateX('+(b.offsetLeft-4)+'px)'; };
  const select=(i,focus)=>{
    tabs.forEach((t,j)=>{ const on=i===j; t.setAttribute('aria-selected',on); t.tabIndex=on?0:-1; document.getElementById('rp'+j).classList.toggle('on',on); });
    place(tabs[i]); if(focus) tabs[i].focus();
    vis.forEach((v,j)=>{ if(anim) gsap.to(v,{opacity:j===i?1:0,scale:j===i?1:.92,transformOrigin:'50% 50%',duration:.5,ease:'power3.out'}); else v.setAttribute('opacity',j===i?1:0); });
    if(anim) gsap.fromTo('#rp'+i+' > *',{opacity:0,y:14},{opacity:1,y:0,stagger:.06,duration:.5,ease:'power3.out'});
  };
  tabs.forEach((t,i)=>{ t.addEventListener('click',()=>select(i)); t.addEventListener('keydown',e=>{ if(e.key==='ArrowRight') select((i+1)%3,true); if(e.key==='ArrowLeft') select((i+2)%3,true); }); });
  const cur=()=>tabs.find(t=>t.getAttribute('aria-selected')==='true');
  window.addEventListener('resize',()=>place(cur()));
  requestAnimationFrame(()=>place(tabs[0]));
  if(document.fonts) document.fonts.ready.then(()=>place(cur()));
}

/* ---------- formulário de contacto ---------- */
const form=$('#form');
if(form){
  const msg=$('#formMsg'), done=$('#done'), ta=$('#fMsg');
  const resumo=store.get('cad_resumo');
  if(resumo && ta){ ta.value=resumo; const r=$('#t1'); if(r) r.checked=true; const n=$('#resumoNote'); if(n) n.hidden=false; }
  const tipo=new URLSearchParams(location.search).get('tipo')||store.get('cad_tipo');
  if(tipo==='reuniao'){ const r=$('#t2'); if(r) r.checked=true; }
  store.del('cad_tipo');
  const fWa=$('#formWa');
  const formMsg=()=>{ const d=new FormData(form); let t='Olá Jacinta! Escrevo pelo site da Cadastral.\n\n'; t+=`O que preciso: ${d.get('tipo')}\n`; if(d.get('nome')) t+=`Nome: ${d.get('nome')}\n`; if(d.get('concelho')) t+=`Onde fica o terreno: ${d.get('concelho')}\n`; if(d.get('mensagem')) t+=`\n${d.get('mensagem')}`; return t; };
  if(fWa){ const up=()=>{ fWa.href=waUrl(formMsg()); }; form.addEventListener('input',up); form.addEventListener('change',up); up(); fWa.target='_blank'; fWa.rel='noopener'; }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const d=new FormData(form);
    if(!d.get('nome')||!d.get('email')||!d.get('mensagem')){ msg.textContent='Falta o nome, o email ou a descrição do que se passa.'; msg.style.color='#F29085'; return; }
    msg.style.color=''; msg.textContent='A primeira análise é sem compromisso.';
    const body=`O que precisa: ${d.get('tipo')}\nNome: ${d.get('nome')}\nTelefone: ${d.get('telefone')||'-'}\nEmail: ${d.get('email')}\nOnde fica o terreno: ${d.get('concelho')||'-'}\n\n${d.get('mensagem')}`;
    if(mailOk) window.location.href='mailto:'+CONTACTO.email+'?subject='+encodeURIComponent('Cadastral · '+d.get('tipo'))+'&body='+encodeURIComponent(body);
    store.del('cad_resumo');
    if(anim){ gsap.set(done,{visibility:'visible'}); gsap.timeline().to(done,{opacity:1,duration:.4}).fromTo('#donePin',{y:-90,opacity:0},{y:0,opacity:1,duration:.9,ease:'bounce.out'},'-=.1').fromTo('#done h3, #done p',{opacity:0,y:12},{opacity:1,y:0,stagger:.08,duration:.5},'-=.4'); }
    else { done.style.visibility='visible'; done.style.opacity=1; }
  });
}

/* ---------- vídeos (modal) ---------- */
const vm=$('#vmodal');
if(vm){
  const vf=$('#vFrame'); let vLast=null;
  const openV=id=>{ vLast=document.activeElement; vf.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3" title="Vídeo" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'; vm.classList.add('open'); vm.setAttribute('aria-hidden','false'); lockScroll(); setTimeout(()=>$('#vClose').focus(),200); };
  const closeV=()=>{ if(!vm.classList.contains('open')) return; vm.classList.remove('open'); vm.setAttribute('aria-hidden','true'); setTimeout(()=>{ vf.innerHTML=''; },300); unlockScroll(); if(vLast) vLast.focus({preventScroll:true}); };
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-video]'); if(b){ e.preventDefault(); openV(b.dataset.video); } });
  $('#vClose').addEventListener('click',closeV);
  vm.addEventListener('click',e=>{ if(e.target===vm) closeV(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeV(); });
}

/* ---------- glossário ---------- */
const gIn=$('#glossIn');
if(gIn){
  const terms=$$('.term'), empty=$('.gloss-empty');
  const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  gIn.addEventListener('input',()=>{
    const q=norm(gIn.value.trim()); let n=0;
    terms.forEach(t=>{ const ok=!q||norm(t.textContent).includes(q); t.hidden=!ok; if(ok) n++; });
    empty.style.display=n?'none':'block';
  });
}

/* ---------- mapa de parcelas do hero ---------- */
function buildHeroMap(){
  const svg=$('#heroMap'); if(!svg) return [];
  let s=7; const rnd=()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; };
  const cols=10, rows=7, W=1440, H=900, cw=W/(cols-1), ch=H/(rows-1), P=[];
  for(let r=0;r<rows;r++){ P[r]=[]; for(let c=0;c<cols;c++){ const edge=r===0||c===0||r===rows-1||c===cols-1; P[r][c]=[c*cw+(edge?0:(rnd()-.5)*cw*.55), r*ch+(edge?0:(rnd()-.5)*ch*.55)]; } }
  const f=p=>p.map(n=>n.toFixed(1)).join(','); let html='';
  for(let r=0;r<rows-1;r++) for(let c=0;c<cols-1;c++){
    const a=P[r][c], b=P[r][c+1], d=P[r+1][c+1], e=P[r+1][c];
    if(rnd()<.35){ const t=.3+rnd()*.4, u=.3+rnd()*.4, m1=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], m2=[e[0]+(d[0]-e[0])*u,e[1]+(d[1]-e[1])*u];
      html+=`<polygon pathLength="1" points="${[a,m1,m2,e].map(f).join(' ')}"/><polygon pathLength="1" points="${[m1,b,d,m2].map(f).join(' ')}"/>`; }
    else html+=`<polygon pathLength="1" points="${[a,b,d,e].map(f).join(' ')}"/>`;
  }
  svg.innerHTML=html; return $$('polygon',svg);
}
const mapPolys=buildHeroMap();

/* ---------- luz que segue o cursor nos painéis escuros ---------- */
if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
  $$('.slab').forEach(sl=>{ const sp=$('.slab-bg .spot',sl); if(!sp) return;
    sl.addEventListener('pointermove',e=>{ const r=sl.getBoundingClientRect(); sp.style.setProperty('--mx',(e.clientX-r.left)+'px'); sp.style.setProperty('--my',(e.clientY-r.top)+'px'); }); });
}


/* ---------- micro-interações: brilho e elevação nos cartões ---------- */
const fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
$$('.svc,.tile,.type,.story,.val,.who .card,.fact,.term,.situ-card,.xcard,.exp-card,.meter,.person,.channel,.reg-card').forEach(c=>{
  c.classList.add('glare'); const g=document.createElement('span'); g.className='gx'; g.setAttribute('aria-hidden','true'); c.prepend(g);
  if(!c.matches('.xcard,.reg-card,.exp-card,.meter,.channel,.svc.feat,.tile.big')) c.classList.add('lift');
  if(fine) c.addEventListener('pointermove',e=>{ const r=c.getBoundingClientRect(); c.style.setProperty('--gx',(e.clientX-r.left)+'px'); c.style.setProperty('--gy',(e.clientY-r.top)+'px'); });
});
if(fine && anim){
  $$('.xcard, .svc.feat, .tile.big').forEach(c=>{
    c.addEventListener('pointermove',e=>{ const r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; gsap.to(c,{rotationY:x*6,rotationX:-y*6,y:-6,transformPerspective:900,duration:.5,ease:'power2.out'}); });
    c.addEventListener('pointerleave',()=>gsap.to(c,{rotationY:0,rotationX:0,y:0,duration:.7,ease:'power3.out'}));
  });
}


/* ---------- telemóvel: indicadores dos carrosséis horizontais ---------- */
(function(){
  const mq=window.matchMedia('(max-width:700px)');
  const sel='.situ-grid,.svc-grid,.explore,.stories,.types,.vals,.bento,.facts,.who';
  $$(sel).forEach(sc=>{
    const n=sc.children.length; if(n<2) return;
    const hint=document.createElement('p'); hint.className='hs-hint'; hint.setAttribute('aria-hidden','true');
    hint.innerHTML='Deslize para ver mais <svg viewBox="0 0 24 24"><use href="#i-arrow"/></svg>';
    sc.parentNode.insertBefore(hint,sc);
    const dots=document.createElement('div'); dots.className='hs-dots'; dots.setAttribute('aria-hidden','true');
    dots.innerHTML=Array.from({length:n},(_,i)=>`<i${i?'':' class="on"'}></i>`).join('');
    sc.after(dots);
    const ds=[...dots.children];
    let raf=0;
    sc.addEventListener('scroll',()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{
      const kids=[...sc.children]; const x=sc.scrollLeft+sc.clientWidth*0.35; let k=0;
      kids.forEach((c,i)=>{ if(c.offsetLeft-sc.offsetLeft<=x) k=i; });
      if(sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-4) k=n-1;
      ds.forEach((d,i)=>d.classList.toggle('on',i===k));
      if(sc.scrollLeft>20) hint.style.opacity='0';
    }); },{passive:true});
  });
})();

/* ---------- laboratório: arraste os marcos ---------- */
const lab=$('#labSvg');
const labApi={};
if(lab){
  const REAL=[[200,130],[560,100],[600,400],[230,430]];
  let REG=[[150,80],[640,70],[670,470],[190,480]];
  const START=REG.map(p=>p.slice());
  const regEl=$('#labReg'), hs=$$('.h',lab), SCALE=0.0625; // 1 unidade = 0,25 m
  const area=P=>Math.abs(P.reduce((s,p,i)=>{ const q=P[(i+1)%P.length]; return s+p[0]*q[1]-q[0]*p[1]; },0)/2)*SCALE;
  const fmt=n=>Math.round(n).toLocaleString('pt-PT')+' m²';
  const aReal=area(REAL); $('#mReal').textContent=fmt(aReal);
  const done=$('#labDone');
  function render(){
    regEl.setAttribute('points',REG.map(p=>p.join(',')).join(' '));
    hs.forEach((h,i)=>{ h.setAttribute('transform',`translate(${REG[i][0]},${REG[i][1]})`); h.setAttribute('aria-valuetext',`Marco ${i+1}: ${Math.round(Math.hypot(REG[i][0]-REAL[i][0],REG[i][1]-REAL[i][1])*0.25)} metros do canto real`); });
    const aReg=area(REG), diff=aReg-aReal;
    $('#mReg').textContent=fmt(aReg);
    $('#mDiff').textContent=(diff>0?'+':'')+fmt(diff);
    $('#mBar').style.width=Math.min(100,Math.abs(diff)/aReal*250)+'%';
    const aligned=REG.every((p,i)=>Math.hypot(p[0]-REAL[i][0],p[1]-REAL[i][1])<2);
    done.hidden=!aligned;
  }
  const snap=i=>{ if(Math.hypot(REG[i][0]-REAL[i][0],REG[i][1]-REAL[i][1])<14){ REG[i]=REAL[i].slice(); } };
  let drag=-1;
  const toSvg=e=>{ const pt=lab.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; const m=lab.getScreenCTM().inverse(); const r=pt.matrixTransform(m); return [Math.max(20,Math.min(780,r.x)),Math.max(20,Math.min(500,r.y))]; };
  hs.forEach((h,i)=>{
    h.addEventListener('pointerdown',e=>{ drag=i; h.setPointerCapture(e.pointerId); e.preventDefault(); });
    h.addEventListener('pointermove',e=>{ if(drag!==i) return; REG[i]=toSvg(e); render(); });
    h.addEventListener('pointerup',()=>{ if(drag===i){ snap(i); drag=-1; render(); } });
    h.addEventListener('keydown',e=>{ const k={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key]; if(!k) return; e.preventDefault(); REG[i]=[REG[i][0]+k[0],REG[i][1]+k[1]]; snap(i); render(); });
  });
  const tweenTo=(T)=>{ if(anim){ const o={t:0}, from=REG.map(p=>p.slice()); gsap.to(o,{t:1,duration:1.1,ease:'power3.inOut',onUpdate:()=>{ REG=from.map((p,i)=>[p[0]+(T[i][0]-p[0])*o.t,p[1]+(T[i][1]-p[1])*o.t]); render(); }}); } else { REG=T.map(p=>p.slice()); render(); } };
  $('#labAlign').addEventListener('click',()=>tweenTo(REAL));
  $('#labReset').addEventListener('click',()=>tweenTo(START));
  render();
}

/* ---------- explorador: o que mudou no seu terreno? ---------- */
const exp=$('#explorer');
if(exp){
  const D={
    area:{k:'Correção de áreas',h:'A área registada não é a verdadeira.',p:'Medimos e comparamos com os documentos. Se a área estiver errada, preparamos o processo para a corrigir no cadastro.'},
    estrema:{k:'Retificação de estremas',h:'O limite com o prédio confinante está no sítio errado.',p:'Acertamos a linha que separa os dois terrenos. Quando é preciso, os confinantes participam e dão o seu acordo.'},
    titular:{k:'Atualização de titulares',h:'O prédio mudou de titular.',p:'Depois de uma compra, herança ou doação, a informação cadastral deve refletir o titular atual.'},
    juntar:{k:'Anexação ou emparcelamento',h:'Quer juntar dois prédios num só.',p:'Juntar prédios confinantes num só. Ajuda a simplificar a gestão e os documentos.'},
    dividir:{k:'Fracionamento ou destaque',h:'Quer fracionar (dividir) um prédio.',p:'Seja para vender uma parte, partilhar uma herança ou construir, o terreno é dividido e cada parte fica com os seus limites.'},
    eliminar:{k:'Eliminação de prédio',h:'A propriedade deixou de existir como tal.',p:'Por exemplo, quando foi totalmente integrada noutra. O registo antigo é retirado do cadastro.'}
  };
  const A='120,90 300,70 320,290 140,310', B='300,70 470,85 480,280 320,290';
  const opts=$$('.opt',exp);
  const el={k:$('#exK'),h:$('#exH'),p:$('#exP')};
  function reset(){
    if(!anim) return;
    gsap.killTweensOf(['#exA','#exB','#exCut','#exLbl','#exReg']);
    gsap.set('#exA',{attr:{points:A},opacity:1}); gsap.set('#exB',{attr:{points:B},opacity:1});
    gsap.set('#exCut',{attr:{'stroke-dashoffset':1},opacity:1}); gsap.set('#exReg',{opacity:0,attr:{points:'100,60 340,50 360,320 120,340'}});
    gsap.set('#exLbl',{opacity:0}); gsap.set('#exShared',{opacity:1}); gsap.set('#exA',{fill:'#F4F1EE'}); gsap.set('#exB',{fill:'rgba(244,241,238,.18)',scale:1});
  }
  const play={
    area(){ return gsap.timeline({repeat:-1,repeatDelay:.8}).set('#exReg',{opacity:1,attr:{points:'100,60 340,50 360,320 120,340'}}).to('#exReg',{attr:{points:A},duration:1.4,ease:'power2.inOut',delay:.5}).to('#exReg',{opacity:0,duration:.4,delay:.8}); },
    estrema(){ return gsap.timeline({repeat:-1,yoyo:true,repeatDelay:.6}).to('#exA',{attr:{points:'120,90 330,70 345,290 140,310'},duration:1.2,ease:'power2.inOut'},0).to('#exB',{attr:{points:'330,70 470,85 480,280 345,290'},duration:1.2,ease:'power2.inOut'},0); },
    titular(){ $('#exLbl').textContent='Novo titular'; return gsap.timeline({repeat:-1,repeatDelay:.6}).fromTo('#exLbl',{opacity:0,y:10},{opacity:1,y:0,duration:.5}).to('#exA',{fill:'#B3261E',duration:.5},'<').to('#exLbl',{opacity:0,duration:.4,delay:1.4}).to('#exA',{fill:'#F4F1EE',duration:.4},'<'); },
    juntar(){ return gsap.timeline({repeat:-1,repeatDelay:.8}).to('#exShared',{opacity:0,duration:.8,delay:.4}).to('#exB',{fill:'#F4F1EE',duration:.6},'<').to({}, {duration:1}).to('#exShared',{opacity:1,duration:.4}).to('#exB',{fill:'rgba(244,241,238,.18)',duration:.4},'<'); },
    dividir(){ return gsap.timeline({repeat:-1,repeatDelay:.8}).to('#exCut',{attr:{'stroke-dashoffset':0},duration:1.1,ease:'power2.inOut',delay:.3}).to('#exCut',{opacity:0,duration:.4,delay:1}).set('#exCut',{attr:{'stroke-dashoffset':1},opacity:1}); },
    eliminar(){ return gsap.timeline({repeat:-1,repeatDelay:.8}).to('#exB',{opacity:0,scale:.9,transformOrigin:'50% 50%',duration:.8,delay:.4}).to('#exB',{opacity:1,scale:1,duration:.4,delay:1}); }
  };
  let curTl=null;
  function select(key,btn){
    opts.forEach(o=>o.setAttribute('aria-pressed',o===btn));
    const d=D[key]; el.k.textContent=d.k; el.h.textContent=d.h; el.p.textContent=d.p;
    if(anim){ if(curTl) curTl.kill(); reset(); curTl=play[key]();
      gsap.fromTo([el.k,el.h,el.p],{opacity:0,y:10},{opacity:1,y:0,stagger:.05,duration:.45}); }
  }
  opts.forEach(o=>o.addEventListener('click',()=>select(o.dataset.k,o)));
  select('area',opts[0]);
}

/* ---------- diagnóstico ---------- */
const diag=$('#diag');
if(diag){
  const steps=$$('.q-step',diag), total=steps.length-1; // o último é o resultado
  const ans={}; let cur=0;
  const prog=$('#dProg'), pinI=$('#dPin'), cnt=$('#dCount'), back=$('#dBack'), next=$('#dNext'), nav=$('.diag-nav',diag);
  function show(i,dir){
    const from=steps[cur], to=steps[i]; cur=i;
    const pct=Math.min(1,i/total)*100; prog.style.width=pct+'%'; pinI.style.left=pct+'%';
    cnt.textContent = i<total ? `Pergunta ${i+1} de ${total}` : 'O seu pedido de análise';
    back.disabled = i===0; back.style.visibility = i===0?'hidden':'visible';
    nav.style.display = i<total ? 'flex' : 'none';
    updateNext();
    if(anim && from!==to){ gsap.to(from,{opacity:0,x:-30*dir,duration:.25,onComplete:()=>{ from.classList.remove('on'); to.classList.add('on'); gsap.fromTo(to,{opacity:0,x:30*dir},{opacity:1,x:0,duration:.45,ease:'power3.out'}); gsap.fromTo($$('.ans, .res-block, h2',to),{opacity:0,y:14},{opacity:1,y:0,stagger:.04,duration:.4,ease:'power3.out'}); }}); }
    else { steps.forEach(s=>s.classList.toggle('on',s===to)); }
  }
  function updateNext(){ const s=steps[cur]; if(!s) return; const k=s.dataset.k; next.disabled = cur<total && !(ans[k] && (Array.isArray(ans[k])?ans[k].length:true)); next.textContent = cur===total-1 ? 'Ver o resultado' : 'Continuar'; }
  $$('.q-step',diag).forEach(s=>{
    const k=s.dataset.k, multi=s.dataset.multi==='1';
    $$('.ans',s).forEach(b=>b.addEventListener('click',()=>{
      const v=b.dataset.v;
      if(multi){ let arr=ans[k]||[]; if(v==='nenhum'){ arr = arr.includes('nenhum')?[]:['nenhum']; } else { arr=arr.filter(x=>x!=='nenhum'); arr = arr.includes(v)?arr.filter(x=>x!==v):arr.concat(v); }
        ans[k]=arr; $$('.ans',s).forEach(x=>x.setAttribute('aria-pressed',arr.includes(x.dataset.v))); updateNext(); }
      else { ans[k]=v; $$('.ans',s).forEach(x=>x.setAttribute('aria-pressed',x===b)); updateNext(); setTimeout(()=>{ if(cur<total) go(1); }, anim?260:0); }
    }));
  });
  function go(d){ const n=cur+d; if(n<0||n>total) return; if(n===total) buildResult(); show(n,d); }
  next.addEventListener('click',()=>go(1)); back.addEventListener('click',()=>go(-1));
  $('#dRestart').addEventListener('click',()=>{ Object.keys(ans).forEach(k=>delete ans[k]); $$('.ans',diag).forEach(x=>x.setAttribute('aria-pressed','false')); show(0,-1); });

  const L={
    motivo:{vender:'Vai vender, comprar ou doar',heranca:'Recebeu uma herança',vizinho:'Tem um problema com um confinante',area:'A área não bate certo',dividir:'Quer fracionar ou juntar terrenos',naosei:'Ainda não sabe bem'},
    tipo:{rustico:'Terreno (rústico)',urbano:'Casa ou edifício (urbano)',misto:'Terreno com casa (misto)',naosei:'Não sabe o tipo'},
    cad:{sim:'Já está no cadastro',nao:'Ainda não está no cadastro',naosei:'Não sabe se está no cadastro'},
    docs:{caderneta:'Caderneta predial',certidao:'Certidão do registo predial',plantas:'Plantas ou levantamentos antigos',escritura:'Escritura ou título de compra',nenhum:'Nenhum documento'}
  };
  const T={
    vender:'Antes de uma transação, convém confirmar que os registos do prédio estão harmonizados.',
    heranca:'Numa herança, o primeiro passo é perceber a situação real do prédio herdado.',
    vizinho:'Num desacordo com um confinante, uma análise técnica neutra ajuda muito.',
    area:'Uma área que não bate certo merece ser analisada com cuidado.',
    dividir:'Fracionar ou juntar prédios exige registos atualizados e conformes.',
    naosei:'Não faz mal não saber. É para isso que serve a análise.'
  };
  const X={
    vender:'Numa venda, compra ou doação, o prédio deve ter os registos harmonizados: matriz predial, registo predial, configuração geométrica e área.',
    heranca:'Será importante verificar se a herança está atualizada na matriz e no registo predial, e se há partilha ou fracionamento a fazer.',
    vizinho:'Poderá estar em causa uma retificação de estremas, em que os confinantes podem ter de participar e dar o seu acordo.',
    area:'Poderá estar em causa uma correção de áreas ou uma retificação de estremas.',
    dividir:'Para dividir fala-se em fracionamento ou destaque. Para juntar, em anexação ou emparcelamento.',
    naosei:'Na análise, a Jacinta vai olhar para os documentos e para o prédio, e explicar-lhe o que encontrou.'
  };
  let summary='';
  function buildResult(){
    const m=ans.motivo||'naosei', t=ans.tipo||'naosei', c=ans.cad||'naosei', docs=ans.docs||[];
    $('#rTitle').textContent=T[m];
    let path='';
    if(c==='sim') path='Se o prédio já estiver no cadastro, poderá tratar-se de um procedimento de <b>conservação cadastral</b> (corrigir ou atualizar).';
    else if(c==='nao') path='Se o prédio ainda não estiver no cadastro, poderá tratar-se de um procedimento de <b>execução cadastral</b> (inscrever pela primeira vez).'+((t==='rustico'||t==='misto')?' Em algumas zonas, sobretudo no norte do país, poderá passar pelo BUPi.':'');
    else path='Na análise verifica-se se o prédio já está no cadastro: daí depende se se trata de <b>conservação</b> ou de <b>execução cadastral</b>.';
    $('#rPath').innerHTML=path+' '+X[m]+' <em>A confirmar na análise.</em>';
    $('#rSum').innerHTML=[L.motivo[m],L.tipo[t],L.cad[c]].map(x=>'<li>'+x+'</li>').join('');
    const all=['caderneta','certidao','plantas','escritura'];
    const have=docs.filter(d=>d!=='nenhum'), miss=all.filter(d=>!have.includes(d));
    let dh='';
    if(have.length) dh+='<p>Já tem: <b>'+have.map(d=>L.docs[d]).join(', ')+'</b>. Na análise verifica-se se são adequados e suficientes para o seu caso.</p>';
    if(docs.includes('nenhum')) dh+='<p>Não tem documentos à mão? Não faz mal. Dizemos-lhe quais pedir e onde.</p>';
    if(miss.length) dh+='<p style="margin-top:8px">Se conseguir, reúna também: '+miss.map(d=>L.docs[d]).join(', ')+'. Não é obrigatório ter tudo para começar.</p>';
    $('#rDocs').innerHTML=dh;
    lines=[L.motivo[m],L.tipo[t],L.cad[c],'Documentos: '+(docs.length?docs.map(d=>L.docs[d]).join(', '):'não indicado')];
    updateChannels();
  }
  let lines=[];
  const note=$('#rNote');
  const extra=()=>note && note.value.trim() ? note.value.trim() : '';
  const waMsg=()=>`Olá Jacinta! Fiz o pré-diagnóstico no site da Cadastral e gostava de pedir uma análise do meu caso.\n\n${lines.map(l=>'• '+l).join('\n')}${extra()?'\n\n'+extra():''}`;
  const formSummary=()=>`Pedido de análise (pré-diagnóstico no site):\n${lines.map(l=>'• '+l).join('\n')}\n\n${extra()?extra()+'\n':'O que se passa, por palavras minhas:\n'}`;
  function updateChannels(){ $('#chWa').href=waUrl(waMsg()); }
  if(note) note.addEventListener('input',updateChannels);
  $('#chWa').target='_blank'; $('#chWa').rel='noopener';
  $('#chMail').addEventListener('click',()=>{ store.set('cad_resumo',formSummary()); });
  $('#chMeet').addEventListener('click',()=>{ store.set('cad_resumo',formSummary()); store.set('cad_tipo','reuniao'); });
  show(0,1);
}

/* ============ ANIMAÇÕES (GSAP) ============ */
if(anim){
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true});

  /* progresso, navegação e barra mobile */
  gsap.to('#progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.2}});
  const nav=$('#nav'), mbar=$('#mbar');
  ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{ nav.classList.toggle('hide', self.direction===1 && self.scroll()>500 && !document.body.classList.contains('menu-open')); }});
  if(mbar){ const ct=$('[data-cta-end]'); ScrollTrigger.create({start:400,endTrigger:ct||document.body,end:ct?'top 85%':'bottom bottom',toggleClass:{targets:mbar,className:'show'}}); }

  /* reveals */
  /* títulos: palavra a palavra */
  $$('.h2[data-reveal]').forEach(h=>{
    if(h.children.length) return;
    const words=h.textContent.trim().split(/\s+/);
    h.innerHTML=words.map(w=>`<span class="ww"><span>${w}</span></span>`).join(' ');
    h.removeAttribute('data-reveal');
    const inner=$$('.ww>span',h); gsap.set(inner,{yPercent:110});
    gsap.to(inner,{yPercent:0,duration:.9,ease:'power4.out',stagger:.045,scrollTrigger:{trigger:h,start:'top 90%'}});
  });
  $$('[data-reveal]').forEach(el=>gsap.to(el,{opacity:1,y:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%'},onComplete:()=>{ el.removeAttribute('data-reveal'); gsap.set(el,{clearProps:'transform,opacity'}); }}));
  $$('[data-stagger]').forEach(g=>gsap.to(g.children,{opacity:1,y:0,duration:.9,ease:'power3.out',stagger:.08,scrollTrigger:{trigger:g,start:'top 88%'},onComplete:()=>{ g.removeAttribute('data-stagger'); gsap.set(g.children,{clearProps:'transform,opacity'}); }}));
  /* fotografias abrem-se ao entrar no ecrã */
  $$('.imgband, .aerial').forEach(el=>gsap.fromTo(el,{clipPath:'inset(6% 5% 6% 5% round 36px)'},{clipPath:'inset(0% 0% 0% 0% round 36px)',ease:'none',scrollTrigger:{trigger:el,start:'top 95%',end:'top 45%',scrub:true}}));

  /* hero das páginas interiores */
  if($('.phero')){ gsap.from('.phero .crumbs, .phero .h1, .phero .lead, .phero .toc, .phero .hero-ctas',{opacity:0,y:30,duration:1,ease:'power3.out',stagger:.08,delay:.1}); }

  /* intro + hero da página inicial */
  if(page==='home'){
    const first=!store.get('cad_intro');
    if(mapPolys.length) gsap.set(mapPolys,{attr:{'stroke-dasharray':1,'stroke-dashoffset':1}});
    gsap.set('#heroTitle .wi',{yPercent:110});
    gsap.set('.hero-in',{opacity:0,y:24});
    gsap.set('.hv-out polygon',{opacity:0,scale:.9,transformOrigin:'50% 50%'});
    gsap.set('#hvLand',{opacity:0,scale:.85,transformOrigin:'50% 50%'});
    gsap.set('#hvPin',{y:-160,opacity:0}); gsap.set('#hvShadow',{opacity:0,scale:.3,transformOrigin:'50% 50%'});
    gsap.set('.hv-chip',{opacity:0,scale:.6});
    const tl=gsap.timeline({defaults:{ease:'power3.out'}});
    if(first){
      store.set('cad_intro','1'); document.documentElement.classList.add('play-intro'); lockScroll();
      tl.to('#iLand',{attr:{'stroke-dashoffset':0},duration:.75,ease:'power2.inOut'})
        .to('#iLand',{attr:{'fill-opacity':1},duration:.3},'-=.1')
        .fromTo('#iPin',{y:-70,opacity:0},{y:0,opacity:1,duration:.7,ease:'bounce.out'},'-=.15')
        .to('#intro .iw span',{y:0,stagger:.03,duration:.6,ease:'power4.out'},'-=.6')
        .to('#intro',{yPercent:-100,duration:.9,ease:'power4.inOut',onStart:unlockScroll},'+=.3')
        .add('hero','-=.45');
    } else tl.add('hero',.05);
    tl.to('#heroTitle .wi',{yPercent:0,duration:1,ease:'power4.out',stagger:.07},'hero')
      .to('.hero-in',{opacity:1,y:0,duration:.8,stagger:.1},'hero+=.3')
      .to('.hv-out polygon',{opacity:1,scale:1,duration:.7,stagger:{each:.05,from:'center'}},'hero+=.2')
      .to('#hvLand',{opacity:1,scale:1,duration:.8,ease:'back.out(1.6)'},'hero+=.55')
      .to('#hvPin',{y:0,opacity:1,duration:1,ease:'bounce.out'},'hero+=.9')
      .to('#hvShadow',{opacity:.25,scale:1,duration:.6},'hero+=1.3')
      .to('.hv-chip',{opacity:1,scale:1,duration:.6,ease:'back.out(2)',stagger:.12},'hero+=1.4')
      .add(()=>{ const i=$('#intro'); if(i) i.style.display='none';
        gsap.fromTo('#hvRing',{attr:{r:8},opacity:.9},{attr:{r:46},opacity:0,duration:1.8,ease:'power2.out',repeat:-1,repeatDelay:.6});
        $$('.hv-chip').forEach((c,i)=>gsap.to(c,{y:i%2?8:-8,duration:2.4+i*.3,ease:'sine.inOut',yoyo:true,repeat:-1})); });
    gsap.to('#heroVis',{yPercent:-14,rotate:-3,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.fromTo('#heroImg',{scale:1.18},{scale:1.04,duration:2.6,ease:'power2.out'});
    gsap.to('.hero-bg',{yPercent:12,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  }

  /* marquee */
  if($('.marquee')){
    const m1=gsap.to('.mq-row.one',{xPercent:-50,duration:38,ease:'none',repeat:-1});
    const m2=gsap.fromTo('.mq-row.two',{xPercent:-50},{xPercent:0,duration:44,ease:'none',repeat:-1});
    ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{ const v=gsap.utils.clamp(-6,6,self.getVelocity()/250); gsap.to([m1,m2],{timeScale:1+Math.abs(v),duration:.2,overwrite:true,onComplete:()=>gsap.to([m1,m2],{timeScale:1,duration:1.2})}); }});
  }

  /* problema: secção fixa */
  if($('#pbPin')){
    const q=$$('.pbq'), dots=$$('.pst i b'), tabs=$$('.pst');
    gsap.set(q,{opacity:0,y:40}); gsap.set(q[0],{opacity:1,y:0}); gsap.set(dots[0],{scaleX:1});
    const setTab=i=>tabs.forEach((t,j)=>t.classList.toggle('on',j===i));
    const pb=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'#pbPin',start:'top top',end:'+=260%',pin:true,scrub:.6,anticipatePin:1,invalidateOnRefresh:true,fastScrollEnd:true,onUpdate:self=>{ const p=self.progress; setTab(p<.27?0:p<.52?1:p<.77?2:3); }}});
    const step=(a,b,pts,l)=>{ pb.fromTo(q[a],{opacity:1,y:0},{opacity:0,y:-40,duration:.4,immediateRender:false},l).fromTo(q[b],{opacity:0,y:40},{opacity:1,y:0,duration:.4,immediateRender:false},l+'+=.25').to('#pbReg',{attr:{points:pts},duration:.9},l).fromTo(dots[b],{scaleX:0},{scaleX:1,duration:.6,immediateRender:false},l); };
    pb.to({},{duration:.5});
    pb.add('s1'); step(0,1,'300,180 720,160 740,480 330,500','s1'); pb.to({},{duration:.5});
    pb.add('s2'); step(1,2,'350,140 650,200 610,520 280,470','s2'); pb.to({},{duration:.5});
    pb.add('s3'); step(2,3,'300,180 620,150 660,470 330,500','s3');
    pb.to('#pbReg',{strokeDasharray:'0 0',fill:'rgba(179,38,30,.28)',duration:.4},'s3+=.8')
      .fromTo('#pbPinG',{opacity:0,y:-80},{opacity:1,y:0,duration:.6,ease:'bounce.out'},'s3+=.85').to({},{duration:.6});
  }

  /* terreno real: contorno desenha-se sobre a fotografia */
  if($('#aerialPoly')){
    gsap.timeline({scrollTrigger:{trigger:'.aerial',start:'top 70%'}})
      .fromTo('#aerialPoly',{attr:{'stroke-dashoffset':1},fillOpacity:0},{attr:{'stroke-dashoffset':0},duration:1.6,ease:'power2.inOut'})
      .to('#aerialPoly',{fillOpacity:1,duration:.5})
      .fromTo('#aerialPin',{y:-260,opacity:0},{y:0,opacity:1,duration:1,ease:'bounce.out'},'-=.3')
      .fromTo('.aerial .tagpin',{opacity:0,scale:.7},{opacity:1,scale:1,duration:.5,stagger:.12,ease:'back.out(2)'},'-=.5')
      .fromTo('#aerialRing',{attr:{r:6},opacity:.9},{attr:{r:70},opacity:0,duration:1.6,repeat:-1,repeatDelay:.4,ease:'power2.out'});
    gsap.fromTo('.aerial .frame',{scale:1.06},{scale:1,transformOrigin:'60% 50%',ease:'none',scrollTrigger:{trigger:'.aerial',start:'top bottom',end:'bottom top',scrub:true}});
  }
  $$('.imgband>img, .xcard>img').forEach(im=>gsap.fromTo(im,{yPercent:-6,scale:1.1},{yPercent:6,scale:1.1,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));

  /* ilustrações dos serviços (repetem enquanto visíveis) */
  const loop=(trigger)=>({repeat:-1,scrollTrigger:{trigger,start:'top 90%',end:'bottom top',toggleActions:'play pause resume pause'}});
  $$('.mag').forEach(m=>gsap.timeline(loop(m.closest('.svc-ill'))).fromTo(m,{x:60,y:60},{x:140,y:70,duration:1.4,ease:'sine.inOut'}).to(m,{x:110,y:110,duration:1.2,ease:'sine.inOut'}).to(m,{x:60,y:60,duration:1.2,ease:'sine.inOut'}));
  $$('.cons').forEach(c=>{ const s=c.closest('svg'); gsap.timeline({...loop(s),repeatDelay:.6,yoyo:true}).to(c,{attr:{points:'84,24 180,32 172,138 92,140'},duration:1.4,ease:'power2.inOut'}).to($('.cons-m',s),{attr:{x:78},duration:1.4,ease:'power2.inOut'},0); });
  $$('.exe').forEach(c=>{ const s=c.closest('svg'), ms=$$('.exe-m',s); gsap.timeline({...loop(s),repeatDelay:1}).fromTo(ms,{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:.4,stagger:.15,ease:'back.out(3)'}).fromTo(c,{attr:{'stroke-dashoffset':1,'fill-opacity':0}},{attr:{'stroke-dashoffset':0},duration:1.4,ease:'power2.inOut'}).to(c,{attr:{'fill-opacity':1},duration:.5}).to([c,...ms],{opacity:0,duration:.4,delay:1.2}).set([c,...ms],{opacity:1}); });

  /* tipos de prédio */
  if($('.types')){
    const tt=loop('.types');
    gsap.timeline({...tt,repeatDelay:.8}).fromTo('.crop path',{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.6,stagger:.1,ease:'back.out(2)'}).to('.tree',{rotation:4,svgOrigin:'160 112',duration:.8,yoyo:true,repeat:3,ease:'sine.inOut'},'<').to('.crop path',{scaleY:0,duration:.4,stagger:.05,delay:1.2});
    gsap.timeline({...tt,repeatDelay:1}).fromTo('.house',{attr:{'stroke-dashoffset':1},fillOpacity:0},{attr:{'stroke-dashoffset':0},duration:1.2,ease:'power2.inOut'}).to('.house',{fillOpacity:1,duration:.3}).fromTo('.win',{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:.35,stagger:.12,ease:'back.out(3)'}).to('.house, .win',{opacity:0,duration:.4,delay:1.4}).set('.house, .win',{opacity:1});
    gsap.timeline({...tt,repeatDelay:.6}).fromTo('.crop2 path',{scaleY:0,transformOrigin:'50% 100%'},{scaleY:1,duration:.5,stagger:.1,ease:'back.out(2)'}).fromTo('.mpin',{y:-40,opacity:0},{y:0,opacity:1,duration:.8,ease:'bounce.out'},'-=.2').to('.crop2 path, .mpin',{opacity:0,duration:.4,delay:1.6}).set('.crop2 path, .mpin',{opacity:1});
  }

  /* passos */
  const stepsEl=$('#steps');
  if(stepsEl){
    const mmV=window.matchMedia('(max-width:900px)'), st=$$('.step',stepsEl);
    gsap.to('.track b',{scaleX:1,scaleY:1,ease:'none',scrollTrigger:{trigger:stepsEl,start:'top 72%',end:'bottom 60%',scrub:.4,onUpdate:self=>{ const p=self.progress; st.forEach(s=>{ const f=mmV.matches? s.offsetTop/stepsEl.offsetHeight : s.offsetLeft/stepsEl.offsetWidth; s.classList.toggle('on',p>=f-0.001&&p>0.001); }); }}});
  }

  /* contador n.º 258 */
  const cEl=$('#count');
  if(cEl){ const o={v:0}; gsap.to(o,{v:258,duration:1.8,ease:'power3.out',scrollTrigger:{trigger:cEl,start:'top 85%'},onUpdate:()=>cEl.textContent=Math.round(o.v)}); }

  /* laboratório: os marcos pulsam até serem tocados */
  if(lab){ gsap.fromTo('.h rect',{scale:1,transformOrigin:'50% 50%'},{scale:1.25,duration:.7,yoyo:true,repeat:5,ease:'sine.inOut',stagger:.15,scrollTrigger:{trigger:lab,start:'top 70%'}}); }

  window.addEventListener('load',()=>ScrollTrigger.refresh());
  if(document.fonts) document.fonts.ready.then(()=>ScrollTrigger.refresh());
  let rT; $$('img').forEach(im=>{ if(!im.complete) im.addEventListener('load',()=>{ clearTimeout(rT); rT=setTimeout(()=>ScrollTrigger.refresh(),200); }); });
  window.addEventListener('pageshow',e=>{ if(e.persisted) ScrollTrigger.refresh(); });
} else {
  const i=$('#intro'); if(i) i.style.display='none';
  $$('.pbq').forEach(e=>{ e.style.position='relative'; e.style.marginBottom='28px'; });
  const pq=$('.pb-quotes'); if(pq) pq.style.minHeight='0';
  $$('.step').forEach(s=>s.classList.add('on'));
  const tb=$('.track b'); if(tb) tb.style.transform='none';
  const mb=$('#mbar'); if(mb) mb.classList.add('show');
  const ap=$('#aerialPoly'); if(ap) ap.setAttribute('stroke-dashoffset','0');
}
}
