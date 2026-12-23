(function(){
  var cfg = window.XAMA_CONFIG || {};
  var $ = function(s){ return document.querySelector(s); };
  var aviso = $("#aviso"), tAviso;
  function dizer(t){ aviso.textContent = t; aviso.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(function(){ aviso.classList.remove("on"); }, 3200); }
  function erro(id, t, ok){ var e = $(id); e.textContent = t || ""; e.hidden = !t; e.classList.toggle("ok", !!ok); }
  var previa = !cfg.auth;   // sem integração de login: só a prévia com dados de exemplo

  var vLogin = $("#vLogin"), vConta = $("#vConta"), sair = $("#sair");
  function mostrar(conta){ vLogin.hidden = conta; vConta.hidden = !conta; sair.hidden = !conta; scrollTo(0, 0); }

  /* ---------- login ---------- */
  if (previa) $("#avisoPrevia").hidden = false;
  $("#ver").addEventListener("click", function(){
    var i = $("#lSenha"), v = i.type === "password"; i.type = v ? "text" : "password"; this.textContent = v ? "Ocultar" : "Mostrar";
  });
  $("#fLogin").addEventListener("submit", function(e){
    e.preventDefault(); erro("#lErro");
    var em = $("#lEmail").value.trim(), se = $("#lSenha").value;
    if (!/^\S+@\S+\.\S+$/.test(em)) return erro("#lErro", "Digite um e-mail válido.");
    if (se.length < 6) return erro("#lErro", "A senha tem pelo menos 6 caracteres.");
    if (previa) return erro("#lErro", "O login real ainda não está ligado. Use a prévia abaixo para ver a tela.");
    // Aqui entra o login de verdade (mesma conta do app) quando a integração for feita.
  });
  $("#esqueci").addEventListener("click", function(){
    if (previa) return dizer("A recuperação de senha será ligada junto com o login.");
  });
  $("#verPrevia").addEventListener("click", function(){ abrirPrevia(); });

  /* ---------- conta ---------- */
  var estados = {
    ativo:      {cls:"",           tag:"Plano ativo",         tit:'Ativo até <span class="grad" id="pData">30/12</span>', txt:"Seu acesso está liberado no aplicativo.", barra:"70%", dias:"Exemplo: faltam 8 dias para renovar.", notif:false},
    aguardando: {cls:"aguardando", tag:"Aguardando pagamento", tit:'Confirmando <span class="grad">pagamento</span>',      txt:"Assim que a Cakto confirmar, o acesso é liberado no aplicativo.", barra:"0%", dias:"", notif:true},
    sem:        {cls:"sem",        tag:"Sem plano ativo",     tit:'Nenhum <span class="grad">plano ativo</span>',          txt:"Escolha um plano em Assinatura para liberar o aplicativo.", barra:"0%", dias:"", notif:false}
  };
  function estado(k){
    var s = estados[k];
    $("#cPlano").className = "card plano " + s.cls;
    $("#pTag").textContent = s.tag; $("#pTit").innerHTML = s.tit; $("#pTxt").textContent = s.txt;
    $("#pBarra").style.setProperty("--w", s.barra); $("#pDias").textContent = s.dias; $("#notif").hidden = !s.notif;
    document.querySelectorAll(".estados button").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-est") === k); });
  }
  document.querySelectorAll(".estados button").forEach(function(b){ b.addEventListener("click", function(){ estado(b.getAttribute("data-est")); }); });
  function abrirPrevia(){
    $("#faixaPrevia").hidden = false;
    $("#nome").textContent = "Motorista"; $("#dNome").textContent = "Motorista Exemplo"; $("#dEmail").textContent = "motorista@exemplo.com";
    estado("ativo"); mostrar(true);
  }
  sair.addEventListener("click", function(){ $("#faixaPrevia").hidden = true; mostrar(false); });

  var play = $("#bPlay");
  play.addEventListener("click", function(e){
    if (cfg.linkDownload) { play.href = cfg.linkDownload; play.target = "_blank"; play.rel = "noopener"; return; }
    e.preventDefault(); dizer("O app chega em breve à Play Store.");
  });
  function alterna(btn, alvo){
    btn.addEventListener("click", function(){
      var abre = alvo.hidden; alvo.hidden = !abre; btn.setAttribute("aria-expanded", abre ? "true" : "false");
    });
  }
  alterna($("#bSenha"), $("#fSenha")); alterna($("#bAssin"), $("#planos"));

  document.querySelectorAll(".plano-op").forEach(function(b){
    b.addEventListener("click", function(){
      var link = (cfg.cakto || {})[b.getAttribute("data-plano")];
      if (link) { window.open(link, "_blank", "noopener"); return; }
      dizer("O link de pagamento deste plano ainda não foi configurado.");
    });
  });
  $("#fSenha").addEventListener("submit", function(e){
    e.preventDefault(); erro("#sErro");
    var a = $("#nSenha").value, b = $("#nSenha2").value;
    if (a.length < 6) return erro("#sErro", "A nova senha precisa ter pelo menos 6 caracteres.");
    if (a !== b) return erro("#sErro", "As senhas não são iguais.");
    if (previa) return erro("#sErro", "Na prévia a senha não é alterada. Isso será ligado junto com o login.");
  });
  $("#fCodigo").addEventListener("submit", function(e){
    e.preventDefault(); erro("#cErro");
    var c = $("#cod").value.trim();
    if (c.length < 4) return erro("#cErro", "Digite o código do pedido que veio no e-mail da Cakto.");
    if (!cfg.api) return erro("#cErro", "A ativação por código será ligada junto com a integração da Cakto.");
  });
})();
