/* ===== Navegação por âncora ===== */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href === '#') return;
  const target = document.querySelector(href);
  if (!target) return;

  e.preventDefault();
  const reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
});

/* ===== Carrossel Atividades ===== */
(() => {
  const track = document.getElementById('ativTrack');
  const prev  = document.getElementById('ativPrev');
  const next  = document.getElementById('ativNext');
  if (!track || !prev || !next) return;

  const scrollAmount = () => {
    const card = track.querySelector('.card-atividade');
    if (!card) return 400;
    const styles = getComputedStyle(track);
    const gap = parseInt(styles.columnGap || styles.gap || 28, 10);
    return card.getBoundingClientRect().width + gap;
  };

  prev.addEventListener('click', () => track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left:  scrollAmount(), behavior: 'smooth' }));
})();

/* ===== Carrossel Projetos ===== */
(() => {
  const track = document.getElementById('projTrack');
  const prev  = document.getElementById('projPrev');
  const next  = document.getElementById('projNext');
  if (!track || !prev || !next) return;

  const scrollAmount = () => {
    const card = track.querySelector('.proj-card');
    if (!card) return 600;
    const styles = getComputedStyle(track);
    const gap = parseInt(styles.columnGap || styles.gap || 18, 10);
    return card.getBoundingClientRect().width + gap;
  };

  prev.addEventListener('click', () => track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left:  scrollAmount(), behavior: 'smooth' }));
})();

/* ===== Tema + Settings (sem botão flutuante) ===== */
(() => {
  const html  = document.documentElement;
  const headerToggle = document.querySelector('.theme-toggle');

  const dialog= document.getElementById('settings');
  const close = document.querySelector('.settings-close');
  const back  = document.querySelector('.settings-backdrop');

  const selTheme   = document.getElementById('themeSelect');
  const togMotion  = document.getElementById('motionToggle');
  const togBorders = document.getElementById('bordersToggle');

  const sysDark = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme(val){
    if(val === 'system'){ html.setAttribute('data-theme', sysDark() ? 'dark' : 'light'); }
    else html.setAttribute('data-theme', val);
  }
  function loadPrefs(){
    const theme   = localStorage.getItem('theme')   || 'dark';
    const motion  = localStorage.getItem('motion')  || 'normal';
    const borders = localStorage.getItem('borders') || 'show';
    selTheme && (selTheme.value = theme);
    togMotion && (togMotion.checked  = (motion === 'reduced'));
    togBorders && (togBorders.checked = (borders === 'hide'));
    applyTheme(theme);
    document.documentElement.setAttribute('data-motion', localStorage.getItem('motion') || 'normal');
    document.body.classList.toggle('hide-borders', borders === 'hide');
  }
  loadPrefs();

  if (window.matchMedia) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener?.('change', ()=> {
      if (selTheme && selTheme.value === 'system') applyTheme('system');
    });
  }

  headerToggle?.addEventListener('click', () => {
    const current = html.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
    if (selTheme) selTheme.value = next;
  });

  selTheme?.addEventListener('change', () => {
    const v = selTheme.value;
    localStorage.setItem('theme', v);
    applyTheme(v);
  });
  togMotion?.addEventListener('change', () => {
    const v = togMotion.checked ? 'reduced' : 'normal';
    localStorage.setItem('motion', v);
    document.documentElement.setAttribute('data-motion', v);
  });
  togBorders?.addEventListener('change', () => {
    const v = togBorders.checked ? 'hide' : 'show';
    localStorage.setItem('borders', v);
    document.body.classList.toggle('hide-borders', v === 'hide');
  });

  function openSettings(){ dialog?.showModal(); back?.setAttribute('data-open','true'); }
  function closeSettings(){ dialog?.close(); back?.setAttribute('data-open','false'); }

  close?.addEventListener('click', closeSettings);
  back?.addEventListener('click', closeSettings);

  // expõe para o Menu Rápido
  window._openSettings = openSettings;
})();

/* ===== Voltar ao topo ===== */
(() => {
  const btn = document.querySelector('.to-top');
  if(!btn) return;

  function onScroll(){
    if (window.scrollY > 400) btn.classList.add('show');
    else btn.classList.remove('show');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  btn.addEventListener('click', () => {
    const reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
})();

/* ===== Copiar e-mail ===== */
(() => {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const value = btn.getAttribute('data-copy') || '';
    try{
      await navigator.clipboard.writeText(value);
      const k = btn.querySelector('.c-k'); const v = btn.querySelector('.c-v');
      const oldK = k?.innerHTML; const oldV = v?.textContent;
      if (k) k.innerHTML = '✓ Copiado';
      if (v) v.textContent = value;
      setTimeout(()=>{ if (k && oldK) k.innerHTML = oldK; if (v && oldV) v.textContent = oldV; }, 1400);
    }catch{ window.prompt('Copie o e-mail:', value); }
  });
})();

/* ===== Formspree AJAX (sem redirecionar) + validação ===== */
(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const status = form.querySelector('.form-status');
  const btn = form.querySelector('.c-send');
  const endpoint = form.getAttribute('data-endpoint') || form.action;

  const fields = {
    nome:     form.querySelector('input[name="nome"]'),
    email:    form.querySelector('input[name="email"]'),
    assunto:  form.querySelector('input[name="assunto"]'),
    mensagem: form.querySelector('textarea[name="mensagem"]'),
  };

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

  function setStatus(msg, type){ // 'ok' | 'err' | ''
    if (!status) return;
    status.textContent = msg || '';
    status.classList.remove('ok','err');
    if (type) status.classList.add(type);
  }

  function clearErrors(){
    Object.values(fields).forEach(inp => {
      const wrap = inp.closest('.f');
      if (!wrap) return;
      wrap.classList.remove('error');
      wrap.querySelector('.error-text')?.remove();
      inp.setAttribute('aria-invalid','false');
    });
  }

  function setError(input, msg){
    const wrap = input.closest('.f');
    if (!wrap) return;
    wrap.classList.add('error');
    input.setAttribute('aria-invalid','true');
    let hint = wrap.querySelector('.error-text');
    if (!hint) {
      hint = document.createElement('small');
      hint.className = 'error-text';
      wrap.appendChild(hint);
    }
    hint.textContent = msg;
  }

  function validate(){
    clearErrors();
    let firstInvalid = null;

    if (!fields.nome.value.trim()){
      setError(fields.nome, 'Informe seu nome.');
      firstInvalid ||= fields.nome;
    }
    if (!EMAIL_RE.test(fields.email.value.trim())){
      setError(fields.email, 'Digite um e-mail válido (ex.: nome@dominio.com).');
      firstInvalid ||= fields.email;
    }
    if (!fields.assunto.value.trim()){
      setError(fields.assunto, 'Informe um assunto.');
      firstInvalid ||= fields.assunto;
    }
    if (!fields.mensagem.value.trim()){
      setError(fields.mensagem, 'Escreva sua mensagem.');
      firstInvalid ||= fields.mensagem;
    }

    return { ok: !firstInvalid, firstInvalid };
  }

  // feedback instantâneo
  Object.values(fields).forEach(inp => {
    inp.addEventListener('input', () => {
      const wrap = inp.closest('.f');
      if (!wrap || !wrap.classList.contains('error')) return;
      if (inp === fields.email){
        if (EMAIL_RE.test(inp.value.trim())){
          wrap.classList.remove('error'); wrap.querySelector('.error-text')?.remove(); inp.setAttribute('aria-invalid','false');
        }
      } else if (inp.value.trim()){
        wrap.classList.remove('error'); wrap.querySelector('.error-text')?.remove(); inp.setAttribute('aria-invalid','false');
      }
    });
  });

  async function handleSubmit(e){
    e.preventDefault();
    setStatus('', '');
    const { ok, firstInvalid } = validate();
    if (!ok){
      setStatus('Por favor, corrija os campos destacados.', 'err');
      firstInvalid?.focus();
      return;
    }

    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Enviando...';

    try{
      const fd = new FormData(form);
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: fd
      });

      if (resp.ok){
        form.reset();
        clearErrors();
        setStatus('Mensagem enviada com sucesso! 🎉', 'ok');
      } else {
        let msg = 'Não foi possível enviar. Tente novamente.';
        try{
          const data = await resp.json();
          if (data && Array.isArray(data.errors) && data.errors.length){
            msg = data.errors.map(e => e.message).join(' | ');
          }
        }catch{}
        setStatus(msg, 'err');
      }
    } catch {
      setStatus('Falha de conexão. Verifique sua internet e tente novamente.', 'err');
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  }

  form.addEventListener('submit', handleSubmit);
})();

/* === Partículas conectadas: hero + .frame + .contato (atrás do conteúdo) === */
(() => {
  const reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
  if (reduced) return;

  function attachParticles(container, existingCanvas) {
    const canvas = existingCanvas || Object.assign(document.createElement('canvas'), {
      className: existingCanvas ? existingCanvas.className : 'fx-canvas'
    });
    if (!existingCanvas) container.prepend(canvas);

    const ctx = canvas.getContext('2d');
    let w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let raf;

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver((entries)=>{
      if (entries[0].isIntersecting) loop();
      else cancelAnimationFrame(raf);
    }, { threshold: .1 });
    io.observe(container);

    function resize(){
      const rect = container.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spawn();
    }

    function spawn(){
      const count = Math.round(Math.max(30, Math.min(90, w * h / 26000)));
      particles = Array.from({length: count}, () => ({
        x: Math.random()*w,
        y: Math.random()*h,
        vx: (Math.random()-.5)*0.35,
        vy: (Math.random()-.5)*0.35,
        r: Math.random()*1.5 + 0.6
      }));
    }

    function draw(){
      ctx.clearRect(0,0,w,h);

      const red = getComputedStyle(document.documentElement).getPropertyValue('--vermelho').trim() || '#EA1E1E';
      const theme = document.documentElement.getAttribute('data-theme') || 'dark';
      const isLight = theme === 'light';

      const lineColor = red;
      const dotColor  = isLight ? red : '#ffffff';

      for (let i=0;i<particles.length;i++){
        const a = particles[i];
        for (let j=i+1;j<particles.length;j++){
          const b = particles[j];
          const dx = a.x-b.x, dy = a.y-b.y;
          const d2 = dx*dx + dy*dy;
          if (d2 < 120*120){
            const alpha = 1 - (Math.sqrt(d2)/120);
            ctx.globalAlpha = alpha*0.35;
            ctx.strokeStyle = lineColor;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = isLight ? 0.95 : 0.85;
      ctx.fillStyle = dotColor;
      for (const p of particles){
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w+20; if (p.x > w+20) p.x = -20;
        if (p.y < -20) p.y = h+20; if (p.y > h+20) p.y = -20;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
      }
    }

    function loop(){ draw(); raf = requestAnimationFrame(loop); }

    resize();

    document.addEventListener('visibilitychange', ()=>{
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    });
  }

  const hero = document.querySelector('.hero');
  const heroCanvas = document.getElementById('heroFx');
  if (hero && heroCanvas) attachParticles(hero, heroCanvas);

  document.querySelectorAll('.frame, .contato').forEach(sec => attachParticles(sec, null));
})();

/* === Digitação do subtítulo === */
(() => {
  const el = document.querySelector('.type-target');
  if (!el) return;
  const reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
  const target = (el.dataset.text || '').trim() || (el.textContent || '').trim();
  const out = el.querySelector('.typed');
  if (!out) return;

  if (reduced){ out.textContent = target; return; }
  let i = 0;
  out.textContent = "";
  function type() {
    out.textContent = target.slice(0, i++);
    if (i <= target.length) requestAnimationFrame(type);
  }
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { type(); io.disconnect(); }
  }, { threshold: .4 });
  io.observe(el);
})();

/* ===== Menu Rápido (painel lateral) ===== */
(() => {
  const btn  = document.querySelector('.quick-menu-btn');
  const pane = document.getElementById('quickMenu');
  const back = document.querySelector('.quick-menu-backdrop');
  const close= pane?.querySelector('.qm-close');
  if (!btn || !pane || !back) return;

  const open = () => {
    pane.setAttribute('data-open', 'true');
    back.setAttribute('data-open', 'true');
    btn.setAttribute('aria-expanded', 'true');
  };
  const closePane = () => {
    pane.setAttribute('data-open', 'false');
    back.setAttribute('data-open', 'false');
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', () => {
    const isOpen = pane.getAttribute('data-open') === 'true';
    isOpen ? closePane() : open();
  });
  back.addEventListener('click', closePane);
  close?.addEventListener('click', closePane);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePane(); });

  // fecha ao clicar em link e abre configurações quando solicitado
  pane.addEventListener('click', (e) => {
    const settingsBtn = e.target.closest('[data-action="settings"]');
    if (settingsBtn) {
      e.preventDefault();
      closePane();
      setTimeout(() => window._openSettings?.(), 120);
      return;
    }
    const link = e.target.closest('a[href^="#"]');
    if (link) closePane();
  });
})();
/* ===== Carrossel Certificados (setas + autoplay infinito com pausa) ===== */
(() => {
  const track = document.getElementById('certTrack');
  const prev  = document.getElementById('certPrev');
  const next  = document.getElementById('certNext');
  if (!track || !prev || !next) return;

  // --- navegação por setas (como já fazia)
  const scrollAmount = () => {
    const card = track.querySelector('.cert-card');
    if (!card) return 600;
    const styles = getComputedStyle(track);
    const gap = parseInt(styles.columnGap || styles.gap || 18, 10);
    return card.getBoundingClientRect().width + gap;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left:  scrollAmount(), behavior: 'smooth' }));

  // --- autoplay infinito (loop suave)
  const prefersReduced = document.documentElement.getAttribute('data-motion') === 'reduced';
  if (prefersReduced) return; // respeita preferência do usuário

  // 1) Duplicamos os slides uma vez para criar uma faixa contínua
  const slides = Array.from(track.children);
  slides.forEach(s => track.appendChild(s.cloneNode(true)));

  // 2) Parâmetros do autoplay
  let playing = true;
  let speed = 0.6; // px por frame (ajuste: 0.4 bem suave, 1.0 mais rápido)
  let raf;

  // 3) Loop de rolagem. Quando chegar à metade (fim da cópia A), volta para o mesmo ponto na cópia A.
  const halfWidth = () => Math.floor(track.scrollWidth / 2);
  function tick() {
    if (playing) {
      // desativa 'smooth' para o passo a passo do rAF (evita "engasgos")
      track.style.scrollBehavior = 'auto';
      track.scrollLeft += speed;

      // reset invisível quando passa do fim da primeira metade
      if (track.scrollLeft >= halfWidth()) {
        track.scrollLeft -= halfWidth();
      }
    }
    raf = requestAnimationFrame(tick);
  }

  // 4) Pausar/retomar em interações
  const pause = () => { playing = false; };
  const resume = () => { playing = true; };

  // passar mouse / foco / toque
  track.addEventListener('mouseenter', pause);
  track.addEventListener('mouseleave', resume);
  track.addEventListener('touchstart', pause, { passive: true });
  track.addEventListener('touchend', resume);

  // focar qualquer elemento dentro do carrossel (teclado/tab)
  track.addEventListener('focusin', pause);
  track.addEventListener('focusout', (e) => {
    // só retoma se nada dentro do track estiver focado
    if (!track.contains(document.activeElement)) resume();
  });

  // cliques nas setas: pausa um tempinho e retoma depois
  [prev, next].forEach(btn => btn.addEventListener('click', () => {
    pause();
    setTimeout(resume, 4000); // 4s parado após clique
  }));

  // quando a página não está visível, pausa o rAF
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pause(); cancelAnimationFrame(raf); }
    else { resume(); raf = requestAnimationFrame(tick); }
  });

  // inicia
  raf = requestAnimationFrame(tick);
})();
