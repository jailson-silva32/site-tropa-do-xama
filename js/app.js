(function(){
  // Quando o app estiver na loja, coloque o link aqui e os botões passam a abrir a página.
  var LINK_DOWNLOAD = (window.XAMA_CONFIG && window.XAMA_CONFIG.linkDownload) || "";
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var altura = innerHeight;
  function abaixo(el){ return el.getBoundingClientRect().top > altura * 0.92; }

  /* barra de progresso e topo */
  var prog = $("#progresso"), topo = $("#topo");
  function rolou(){
    var h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
    topo.classList.toggle("fixo", scrollY > 12);
  }
  var tRol;
  addEventListener("scroll", function(){
    prog.classList.add("rolando"); clearTimeout(tRol);
    tRol = setTimeout(function(){ prog.classList.remove("rolando"); }, 220);
  }, {passive:true});
  addEventListener("scroll", rolou, {passive:true}); rolou();


  /* tablet/celular 3D: encolhe para caber na largura da tela */
  var giro = $("#giro");
  function ajustaGiro(){
    if (!giro || !giro.parentElement) return;
    var larg = giro.parentElement.clientWidth || innerWidth;
    giro.style.setProperty("--k", Math.max(0.3, Math.min(1, (larg - 8) / 580)).toFixed(3));
  }
  if (giro && "IntersectionObserver" in window) {
    var vidTab = giro.querySelector(".tab video");
    new IntersectionObserver(function(es){
      var vis = es[0].isIntersecting;
      giro.classList.toggle("parado", !vis);       // fora da tela: pausa a animação e o vídeo (poupa bateria)
      if (vidTab) { if (vis) { var p = vidTab.play(); if (p && p.catch) p.catch(function(){}); } else vidTab.pause(); }
    }, {threshold: 0.05}).observe(giro);
  }
  ajustaGiro(); addEventListener("resize", ajustaGiro); addEventListener("orientationchange", ajustaGiro);

  /* aviso curto */
  var aviso = $("#aviso"), tAviso;
  function dizer(t){ aviso.textContent = t; aviso.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(function(){ aviso.classList.remove("on"); }, 2600); }
  $$("[data-cta]").forEach(function(a){
    a.addEventListener("click", function(e){
      if (LINK_DOWNLOAD) { a.href = LINK_DOWNLOAD; return; }
      dizer("O app chega em breve à Play Store. Volte aqui para baixar.");
    });
  });

  /* aparecer ao rolar: só o que está abaixo da tela entra animado */
  var rvs = $$(".rv");
  if (!reduz && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting) {
          var el = e.target;
          el.style.transitionDelay = (el.getAttribute("data-d") || 0) + "ms";
          el.classList.remove("pre");
          io.unobserve(el);
          setTimeout(function(){ el.style.transitionDelay = ""; }, 1400);
        }
      });
    }, {threshold:0.12, rootMargin:"0px 0px -6% 0px"});
    rvs.forEach(function(el){ if (abaixo(el)) { el.classList.add("pre"); io.observe(el); } });
  }

  /* números que sobem */
  function fmt(v, dec){ return v.toLocaleString("pt-BR", {minimumFractionDigits:dec, maximumFractionDigits:dec}); }
  function contar(el){
    var alvo = parseFloat(el.getAttribute("data-conta")), dec = parseInt(el.getAttribute("data-dec") || "0", 10), t0 = null, dur = 1500;
    function passo(t){
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(alvo * e, dec);
      if (p < 1) requestAnimationFrame(passo); else el.textContent = fmt(alvo, dec);
    }
    requestAnimationFrame(passo);
  }
  var contas = $$("[data-conta]");
  if (!reduz && "IntersectionObserver" in window) {
    var ioC = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { contar(e.target); ioC.unobserve(e.target); } });
    }, {threshold:0.6});
    contas.forEach(function(el){
      if (abaixo(el)) { el.textContent = fmt(0, parseInt(el.getAttribute("data-dec") || "0", 10)); }
      ioC.observe(el);
    });
  }

  /* barra do lucro enche ao aparecer */
  var partes = $("[data-partes]");
  if (partes && !reduz && "IntersectionObserver" in window && abaixo(partes)) {
    var is = $$("i", partes); is.forEach(function(i){ i.style.width = "0"; });
    new IntersectionObserver(function(es, o){
      if (es[0].isIntersecting) { is.forEach(function(i){ i.style.width = ""; }); o.disconnect(); }
    }, {threshold:0.6}).observe(partes);
  }

  /* rosca do dinheiro */
  var rw = $("#rosca-w"), ro = $("#rosca");
  if (rw && ro) {
    if (!reduz && "IntersectionObserver" in window && abaixo(rw)) {
      rw.classList.add("pre"); ro.classList.add("pre");
      new IntersectionObserver(function(es, o){
        if (es[0].isIntersecting) { rw.classList.remove("pre"); ro.classList.remove("pre"); o.disconnect(); }
      }, {threshold:0.5}).observe(rw);
    }
    var itens = $$(".leg li", rw), passo = 0, parado = false;
    function foco(f, li){
      if (f === "0" || f == null) ro.removeAttribute("data-f"); else ro.setAttribute("data-f", f);
      itens.forEach(function(x){ x.classList.toggle("on", x === li); });
    }
    itens.forEach(function(li){
      li.addEventListener("pointerenter", function(){ parado = true; foco(li.getAttribute("data-f"), li); });
      li.addEventListener("pointerleave", function(){ parado = false; });
    });
    if (!reduz) setInterval(function(){
      if (parado || document.hidden) return;
      var li = itens[passo++ % itens.length]; foco(li.getAttribute("data-f"), li);
    }, 2600);
  }

  /* simulador de corrida */
  var sim = $("#sim");
  if (sim) {
    var $i = function(id){ return document.getElementById(id); };
    var fm = function(n, d){ return n.toLocaleString("pt-BR", {minimumFractionDigits:d, maximumFractionDigits:d}); };
    var ids = ["iVal","iKm","iMin","iCus","mKm","mHr"];
    function calc(){
      var val = +$i("iVal").value, km = +$i("iKm").value, mi = +$i("iMin").value, cu = +$i("iCus").value, mk = +$i("mKm").value, mh = +$i("mHr").value;
      ids.forEach(function(id){ var e = $i(id); e.style.setProperty("--p", ((e.value - e.min) / (e.max - e.min) * 100) + "%"); });
      $i("oVal").textContent = "R$ " + fm(val, 2); $i("oKm").textContent = fm(km, 1) + " km"; $i("oMin").textContent = mi + " min";
      $i("oCus").textContent = "R$ " + fm(cu, 2); $i("omKm").textContent = "R$ " + fm(mk, 2); $i("omHr").textContent = "R$ " + fm(mh, 0);
      var pk = val / km, ph = val / (mi / 60), lucro = val - km * cu;
      $i("vKm").textContent = fm(pk, 2); $i("vHr").textContent = fm(ph, 0); $i("vCu").textContent = fm(cu, 2);
      var okK = pk >= mk, okH = ph >= mh;
      var cK = $i("cKm"), cH = $i("cHr");
      cK.classList.toggle("ok", okK); cK.classList.toggle("no", !okK);
      cH.classList.toggle("ok", okH); cH.classList.toggle("no", !okH);
      $i("sKm").textContent = okK ? "Acima da sua meta" : "Abaixo da sua meta";
      $i("sHr").textContent = okH ? "Acima da sua meta" : "Abaixo da sua meta";
      $i("sCu").textContent = "Esta corrida gasta R$ " + fm(km * cu, 2);
      var v = $i("ver"), t, d;
      if (okK && okH) { v.className = "veredito"; t = "Vale a pena"; } 
      else if (okK || okH) { v.className = "veredito meio"; t = "No limite"; } 
      else { v.className = "veredito ruimv"; t = "Melhor recusar"; }
      $i("verT").textContent = t;
      $i("verD").textContent = "Sobra R$ " + fm(lucro, 2) + " no seu bolso, R$ " + fm(lucro / (mi / 60), 0) + " por hora já descontado o carro.";
    }
    ids.forEach(function(id){ $i(id).addEventListener("input", calc); });
    calc();
  }

  /* luz que segue o mouse nos cartões */
  $$(".card").forEach(function(c){
    c.addEventListener("pointermove", function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* inclinação 3D dos cartões */
  if (mouse && !reduz) {
    $$(".tilt").forEach(function(c){
      c.addEventListener("pointermove", function(e){
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                c.style.transform = "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("pointerleave", function(){ c.style.transform = ""; });
    });
  }

  /* celulares seguem o mouse com profundidades diferentes */
  if (mouse && !reduz) {
    var fones = $$(".prof");
    addEventListener("pointermove", function(e){
      var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      fones.forEach(function(f){
        if (f.closest("#leque")) return;
        var d = parseFloat(f.getAttribute("data-prof")) || 20;
        var r = f.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        f.style.transform = "perspective(1000px) rotateY(" + (nx * d * 0.55).toFixed(2) + "deg) rotateX(" + (-ny * d * 0.45).toFixed(2) + "deg) translate(" + (nx * d * 0.6).toFixed(1) + "px," + (ny * d * 0.4).toFixed(1) + "px)";
      });
    }, {passive:true});
    var leque = $("#leque");
    if (leque) leque.addEventListener("pointermove", function(e){
      var r = leque.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      $$(".fone", leque).forEach(function(f){
        var d = parseFloat(f.getAttribute("data-prof")) || 20;
        f.style.translate = (nx * d * 1.4).toFixed(1) + "px " + (ny * d * 0.8).toFixed(1) + "px";
      });
    });
    if (leque) leque.addEventListener("pointerleave", function(){ $$(".fone", leque).forEach(function(f){ f.style.translate = ""; }); });
  }

  /* vídeo do mapa: pausa se a pessoa pediu menos movimento */
  $$("video").forEach(function(v){ if (reduz) { v.removeAttribute("autoplay"); v.pause(); } });

  /* perguntas */
  $$(".q button").forEach(function(b){
    b.addEventListener("click", function(){
      var q = b.parentNode, abre = !q.classList.contains("aberta");
      $$(".q.aberta").forEach(function(o){ o.classList.remove("aberta"); $("button", o).setAttribute("aria-expanded", "false"); });
      if (abre) { q.classList.add("aberta"); b.setAttribute("aria-expanded", "true"); }
    });
  });
})();
