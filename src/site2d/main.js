  // progressive enhancement : rien n'est caché tant que JS n'a pas pris la main
  document.documentElement.classList.add('js');

  // hero : découpe le titre en mots (entrée mot par mot) ; le bloc qui défile compte comme un mot
  (function(){
    const h=document.querySelector('.hero-h'); if(!h) return;
    const toks=[];
    h.childNodes.forEach(n=>{
      if(n.nodeType===1 && n.tagName!=='EM'){ toks.push({raw:n.outerHTML, plain:n.classList.contains('sr-only')}); return; }
      const em = n.nodeType===1;
      (n.textContent||'').split(/(\s+)/).forEach(part=>{
        if(part==='') return;
        if(/^\s+$/.test(part)) toks.push({space:true});
        else toks.push({t:part, em:em});
      });
    });
    const merged=[];
    toks.forEach(tok=>{
      const prev=merged[merged.length-1];
      if(tok.t && !/[0-9A-Za-zÀ-ÿ]/.test(tok.t) && prev && !prev.space && !prev.raw){ prev.t+=tok.t; return; }
      merged.push(tok);
    });
    let i=0, out='';
    merged.forEach(tok=>{
      if(tok.space){ out+=' '; return; }
      if(tok.plain){ out+=tok.raw; return; }
      const d=(0.12+i*0.03).toFixed(3); i++;
      const body= tok.raw ? tok.raw : (tok.em?'<em>'+tok.t+'</em>':tok.t);
      out+='<span class="w"><span class="wi" style="transition-delay:'+d+'s">'+body+'</span></span>';
    });
    h.innerHTML=out;
  })();

  // mot doré qui défile : sur-mesure → rapides → sécurisés → uniques
  (function(){
    const slot=document.getElementById('slot'); if(!slot) return;
    const items=[...slot.children]; let k=0;
    const fit=el=>{ slot.style.width=el.offsetWidth+'px'; };
    fit(items[0]);
    if(document.fonts) document.fonts.ready.then(()=>fit(items[k]));
    addEventListener('resize',()=>fit(items[k]));
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setTimeout(()=>setInterval(()=>{
      if(document.hidden) return;
      const cur=items[k]; k=(k+1)%items.length; const nxt=items[k];
      cur.classList.remove('on'); cur.classList.add('out');
      nxt.classList.remove('out'); nxt.classList.add('on'); fit(nxt);
      setTimeout(()=>cur.classList.remove('out'),700);
    },2400),1200);
  })();

  // apparitions au scroll (une fois, puis on cesse d'observer)
  (function(){
    const targets=[...document.querySelectorAll('[data-reveal]')];
    const heroH=document.querySelector('.hero-h');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce || !('IntersectionObserver' in window)){
      targets.forEach(el=>el.classList.add('in'));
      if(heroH) heroH.classList.add('in');
      return;
    }
    const obs=new IntersectionObserver((entries,o)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); o.unobserve(e.target); }});
    },{threshold:.15, rootMargin:'0px 0px -8% 0px'});
    targets.forEach(el=>obs.observe(el));
    if(heroH) obs.observe(heroH);
  })();
  const nav = document.getElementById('nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), {passive:true});

  // fade the embedded screenshots in once decoded
  document.querySelectorAll('.shot-img').forEach(img => {
    if(img.complete){ img.classList.add('on'); }
    else { img.addEventListener('load', () => img.classList.add('on')); }
  });

  // couleur d'accent = projet au centre de l'écran, sinon or (un seul mécanisme, vertical ou horizontal)
  (function(){
    const root=document.documentElement, GOLD='#D4AF5A';
    const projects=[...document.querySelectorAll('.project')], works=document.querySelector('.works');
    let cur=null, until=0, running=false;
    function pick(){
      const H=innerHeight, W=innerWidth, cy=H/2; let best=null;
      if(root.classList.contains('hscroll')){
        const r=works.getBoundingClientRect();
        if(r.top<=cy && r.bottom>=cy){
          let bd=1e9;
          projects.forEach(p=>{const q=p.getBoundingClientRect(), d=Math.abs(q.left+q.width/2-W/2); if(d<bd){bd=d;best=p;}});
        }
      } else {
        projects.forEach(p=>{const q=p.getBoundingClientRect(); if(q.top<=cy+H*.15 && q.bottom>=cy-H*.15) best=p;});
      }
      const c=best?best.getAttribute('data-accent'):GOLD;
      if(c!==cur){ cur=c; root.style.setProperty('--active',c); projects.forEach(p=>p.classList.toggle('lit',p===best)); }
    }
    function loop(){ pick(); if(performance.now()<until) requestAnimationFrame(loop); else running=false; }
    function kick(){ until=performance.now()+900; if(!running){ running=true; requestAnimationFrame(loop); } }
    addEventListener('scroll',kick,{passive:true}); addEventListener('resize',kick); addEventListener('load',kick);
    pick();
  })();
