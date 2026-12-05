/* Repórter da Calheta · Participa 2.0 — painel do professor (backoffice) */
'use strict';
let PABA=LS.get('p2-aba','edicoes'),PEDS=[];
const PP=()=>$('#painelprof');

async function painelProf(){
 const p=PP();p.hidden=false;document.body.classList.add('no-painel');
 if(!prof)return ecraLogin();
 try{PEDS=(await db.edicoes()).filter(e=>!e.exemplo)}catch(e){console.warn(e);PEDS=[]}
 const N=[['edicoes','📰 Edições'],['moderacao','💬 Moderação'],['estat','📊 Estatísticas'],['jogos','🧩 Jogos'],['word','🖼 Fotos do Word'],['profs','👩‍🏫 Professores'],['ajuda','❓ Ajuda']];
 p.innerHTML=`<header class="pp-top"><a class="logo" href="#">Repórter da Calheta</a><span class="pp-et">Painel do professor</span><button class="pp-v lnkv" id="pver" title="Ver as novidades">Participa ${VERSAO}${modo!=='online'?' · demonstração':''}</button>
  <button class="saude" id="psaude" title="Estado do servidor">●</button><span class="pp-d"><a class="btn sm" href="#">Ver o jornal</a><button class="btn sm" id="psair">Terminar sessão</button></span></header>
  <nav class="pp-tabs" role="tablist">${N.map(([k,t])=>`<button role="tab" data-aba="${k}" aria-selected="${PABA===k}" class="${PABA===k?'on':''}">${t}<span class="pp-n" data-n="${k}"></span></button>`).join('')}</nav>
  ${modo==='erro'?'<p class="pp-erro">⚠️ Sem ligação ao Supabase: o que fizeres agora fica só neste browser (modo de demonstração). Verifica a internet e recarrega a página.</p>':''}<section class="pp-corpo" id="pane"></section>`;
 $('.pp-tabs').onclick=ev=>{const b=ev.target.closest('[data-aba]');if(!b)return;PABA=b.dataset.aba;LS.set('p2-aba',PABA);$$('.pp-tabs button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',String(x===b))});abrirAba()};
 $('#psair').onclick=async()=>{if(modo==='online'){try{await db.cl.auth.signOut();await db.cl.auth.signInAnonymously()}catch(e){}}else LS.set('p2-prof-demo',false);prof=false;painelProf()};
 abrirAba();contarPendentes();
 const pv=$('#pver');if(pv)pv.onclick=verNovidades;
 mostrarSaude();clearInterval(window._saudeT);window._saudeT=setInterval(()=>{if(PP().hidden)return;mostrarSaude()},300000);
 $('#psaude').onclick=()=>mostrarSaude(true);
}
const pane=()=>$('#pane');
function abrirAba(){const f={edicoes:pEdicoes,moderacao:pModeracao,estat:pEstat,jogos:pJogos,word:()=>pWord(),profs:pProfs,ajuda:pAjuda}[PABA]||pEdicoes;f()}
async function contarPendentes(){try{const ns=PEDS.map(e=>e.n);const l=(await db.comentarios({estados:['pendente','retido']})).filter(c=>ns.includes(c.ed));const el=$('[data-n="moderacao"]');if(el)el.textContent=l.length?l.length:''}catch(e){}}

/* ---------- entrar ---------- */
function ecraLogin(){
 PP().innerHTML=`<header class="pp-top"><a class="logo" href="#">Repórter da Calheta</a><button class="pp-v lnkv" onclick="verNovidades()">Participa ${VERSAO}</button></header>
 <div class="login"><form class="lcard" id="lf"><span class="etq">Painel do professor</span><h1>Bem-vindo<br>à redação</h1><p class="nota">Entra com a conta de professor do jornal.</p>
 ${modo==='online'?`<label for="le">Email</label><input class="campo" id="le" type="email" autocomplete="username" required><label for="lp">Palavra-passe</label>`:`<p class="aviso-demo">Modo de demonstração: a palavra-passe é <b>${CONFIG.pinDemo}</b>.</p><label for="lp">Palavra-passe</label>`}
 <div class="pw"><input class="campo" id="lp" type="password" autocomplete="current-password" required><button type="button" class="mostrar" id="lmostrar">Mostrar</button></div>
 <button class="btn pri grande">Entrar</button>${modo==='online'?'<button type="button" class="lnk" id="lesq">Esqueci-me da palavra-passe</button>':''}<p class="msg" role="status" id="lm"></p></form>
 <div class="lajuda"><h2>No painel podes</h2><ul class="vist">
 <li><b>Carregar o PDF</b> de cada edição: a app encontra as imagens e os jogos sozinha e tu marcas os artigos</li>
 <li><b>Marcar artigos</b> para comentar, reagir com emojis, partilhar e ver mais fotos</li>
 <li><b>Criar sondagens</b>, pôr os <b>jogos</b> a funcionar online, <b>animar títulos</b> e juntar <b>áudio ou vídeo</b></li>
 <li><b>Moderar</b> os comentários antes de aparecerem</li><li><b>Ver o que a escola lê</b> nas estatísticas</li><li>Tirar as <b>fotos dos documentos Word</b></li></ul>
 <p class="nota">Não tens conta? Pede a um professor do jornal para te acrescentar em <b>Professores</b>.</p><p><a href="#">← Voltar ao jornal</a></p></div></div>`;
 $('#lmostrar').onclick=()=>{const i=$('#lp');i.type=i.type==='password'?'text':'password';$('#lmostrar').textContent=i.type==='password'?'Mostrar':'Esconder'};
 const m=$('#lm');
 const esq=$('#lesq');if(esq)esq.onclick=async()=>{const em=$('#le').value.trim();if(!em){m.className='msg err';m.textContent='Escreve primeiro o teu email.';return}try{await db.cl.auth.resetPasswordForEmail(em,{redirectTo:CONFIG.base+'#painel'});m.className='msg ok';m.textContent='Enviámos um email com a ligação para mudar a palavra-passe.'}catch(e){m.className='msg err';m.textContent='Não foi possível enviar o email.'}};
 $('#lf').onsubmit=async ev=>{ev.preventDefault();const bt=ev.target.querySelector('.grande');bt.disabled=true;m.className='msg';m.textContent='A entrar…';
  if(modo!=='online'){if($('#lp').value.trim().toLowerCase()===CONFIG.pinDemo){LS.set('p2-prof-demo',true);prof=true;return painelProf()}m.className='msg err';m.textContent='Palavra-passe errada.';bt.disabled=false;return}
  try{try{await db.cl.auth.signOut({scope:'local'})}catch(_){}
   const r=await db.cl.auth.signInWithPassword({email:$('#le').value.trim(),password:$('#lp').value});if(r.error)throw r.error;
   if(r.data&&r.data.session){try{await db.cl.auth.setSession({access_token:r.data.session.access_token,refresh_token:r.data.session.refresh_token})}catch(_){}}
   const ok=await eProfessor(r.data.session);if(ok===null){await verificarServidor();throw new Error(SAUDE.ok?'ligacao':'servidor')}if(!ok){try{await db.cl.auth.signOut({scope:'local'})}catch(_){}await db.cl.auth.signInAnonymously();throw new Error('nao-prof')}
   prof=true;await carregarEdicoes();painelProf()}
  catch(e){console.warn(e);m.className='msg err';m.innerHTML='';m.textContent=e.message==='servidor'?AJUDA_SERVIDOR+' [código: '+(SAUDE.det||'')+']':e.message==='ligacao'?'Entraste, mas não foi possível confirmar a conta de professor. Envia ao Claude este código: '+DIAG:e.message==='nao-prof'?'Esta conta existe, mas não está autorizada como professor do jornal.':/confirm/i.test(e.message||'')?'Confirma primeiro o teu email (vê a caixa de correio).':'Email ou palavra-passe errados.';bt.disabled=false}};
}

/* ======================= EDIÇÕES ======================= */
function resumoZonas(e){const c={};(e.zonas||[]).forEach(z=>c[z.t]=(c[z.t]||0)+1);return Object.entries(c).map(([t,n])=>`${n} ${({artigo:n===1?'artigo':'artigos',sondagem:n===1?'sondagem':'sondagens',jogo:n===1?'jogo':'jogos',animacao:n===1?'animação':'animações',media:'áudio/vídeo',imagem:n===1?'imagem':'imagens',galeria:n===1?'galeria':'galerias',ligjogo:n===1?'ligação a jogo':'ligações a jogos'})[t]||t}`).join(' · ')||'sem zonas marcadas'}
function pEdicoes(){
 const l=PEDS.slice().sort((a,b)=>b.n-a.n);
 pane().innerHTML=`<div class="pp-cab"><div><h2>Edições</h2><p class="nota">Carrega o PDF exportado do Canva (<b>PDF Padrão</b>, com o texto como texto). Depois marcas as zonas à mão (artigos, sondagens, jogos, animações) e pões no ar. Os jogos criados no separador Jogos ligam-se sozinhos.</p></div>
 <button class="btn pri" id="nova">＋ Nova edição a partir do PDF</button><input type="file" id="fpdf" accept="application/pdf,.pdf" hidden></div>
 <div class="msg" id="em" role="status"></div>
 <div class="eds">${l.length?l.map(e=>`<article class="edc"><div class="edc-i"><b>N.º ${e.n}</b> <span class="est ${e.pub===false?'r':'a'}">${e.pub===false?'Rascunho':'No ar'}</span><div>${esc(e.titulo||'')}</div><div class="nota">${e.pags||'?'} páginas · ${resumoZonas(e)}</div></div>
  <div class="edc-b"><button class="btn sm pri" data-ed="${e.n}">✏️ Marcar zonas</button>${e.pub===false?`<button class="btn sm ama" data-pub="${e.n}">Pôr no ar</button>`:`<button class="btn sm" data-tirar="${e.n}">Tirar do ar</button>`}
  <a class="btn sm" href="#n${e.n}">Ver</a>${e.pdf?`<button class="btn sm" data-kit="${e.n}">📣 Kit de redes</button>`:''}${e.pub!==false&&e.pdf?`<button class="btn sm" data-og="${e.n}" title="Imagens que aparecem ao partilhar as ligações no WhatsApp, Facebook…">🖼 Imagens de partilha${e.og?' ✓':''}</button>`:''}<button class="btn sm" data-trocar="${e.n}">Trocar o PDF</button><button class="btn sm perigo" data-apagar="${e.n}">Apagar</button></div></article>`).join(''):'<p class="vazio">Ainda não há edições na versão nova. Começa por <b>Nova edição a partir do PDF</b>.</p>'}</div>`;
 const fi=$('#fpdf');let trocar=null;
 $('#nova').onclick=()=>{trocar=null;fi.value='';fi.click()};
 fi.onchange=()=>{const f=fi.files[0];if(f)(trocar?trocarPDF(trocar,f):novaEdicao(f))};
 pane().querySelector('.eds').onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset,m=$('#em');
  if(d.ed)return editorZonas(PEDS.find(e=>e.n===+d.ed));
  if(d.trocar){trocar=+d.trocar;fi.value='';fi.click();return}
  if(d.kit)return kitRedes(PEDS.find(e=>e.n===+d.kit));
  if(d.og){const e=PEDS.find(x=>x.n===+d.og);b.disabled=true;await gerarImagensPartilha(e,m);b.disabled=false;return}
  if(d.pub||d.tirar){const e=PEDS.find(x=>x.n===+(d.pub||d.tirar));if(d.pub&&!(e.zonas||[]).length&&!b.dataset.ok){b.dataset.ok=1;b.textContent='Sem zonas marcadas: pôr na mesma?';return}
   const ant=e.pub;e.pub=!!d.pub;b.disabled=true;let cl='msg ok',t=d.pub?`A edição n.º ${e.n} está no ar.`:`A edição n.º ${e.n} voltou a rascunho.`;let ok=false;try{await db.guardarEdicao(e);await carregarEdicoes();ok=true}catch(err){console.warn(err);e.pub=ant;cl='msg err';t='Não foi possível guardar.'}pEdicoes();const m2=$('#em');m2.className=cl;m2.textContent=t;
   /* ao pôr no ar: imagens de partilha para as redes (se falharem, a edição fica no ar na mesma) */
   if(ok&&d.pub&&e.pdf)await gerarImagensPartilha(e,m2,t+' ');return}
  if(d.apagar){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Tocar outra vez para apagar';setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent='Apagar'}},4000);return}
   try{await db.apagarEdicao(+d.apagar);PEDS=PEDS.filter(e=>e.n!==+d.apagar);await carregarEdicoes();pEdicoes()}catch(err){m.className='msg err';m.textContent='Não foi possível apagar.'}}};
}

/* gera as imagens de partilha (js/redes.js) e explica quando as ligações ficam com a pré-visualização certa */
async function gerarImagensPartilha(e,m,antes){
 antes=antes||'';m.className='msg';
 try{await imagensPartilha(e,(i,n)=>{m.textContent=antes+`A preparar as imagens de partilha: ${i} de ${n}…`});
  m.className='msg ok';m.innerHTML=esc(antes+'Imagens de partilha prontas. ')+(modo==='online'?`As ligações das redes (WhatsApp, Facebook…) mostram a capa e os artigos dentro de uma hora, ou já, se correres a atualização: <a href="${RD.actions}" target="_blank" rel="noopener">GitHub → Páginas de partilha → Run workflow</a>.`:'(Modo demonstração: as imagens ficam só neste browser.)');
  const i=PEDS.findIndex(x=>x.n===e.n);if(i>=0)PEDS[i]=e;const bt=document.querySelector(`[data-og="${e.n}"]`);if(bt&&!/✓/.test(bt.textContent))bt.textContent+=' ✓'}
 catch(err){console.warn(err);m.className='msg err';m.textContent=antes+'Não foi possível criar as imagens de partilha ('+(err.message||err)+'). Tenta outra vez com «🖼 Imagens de partilha».'}
}

async function novaEdicao(file){
 const m=$('#em');m.className='msg';
 try{
  const buf=await file.arrayBuffer();m.textContent='A ler o PDF…';
  const an=await analisarPDF(buf.slice(0),(i,n)=>{m.textContent=`A ler o PDF: página ${i} de ${n}…`});
  let usados=PEDS.map(e=>e.n),velhos=[];if(modo==='online'){try{usados=await db.numerosUsados()}catch(e){}try{velhos=await db.rascunhosAntigos()}catch(e){}}
  usados=usados.filter(n=>!velhos.includes(n));
  const sug=an.info.n&&!usados.includes(+an.info.n)?+an.info.n:Math.max(0,...usados)+1;
  const c={};an.zonas.forEach(z=>{const k=z.t==='jogo'?z.j:z.t;c[k]=(c[k]||0)+1});
  const md=abrirModal(`<form class="pp-form" id="nf"><h2>Nova edição</h2><p>Li <b>${an.pags} páginas</b>.${(()=>{const jj=an.zonas.filter(z=>z.t==='jogo'&&!z.porLer),px=an.zonas.filter(z=>z.porLer),ni=an.zonas.filter(z=>z.t==='imagem').length,pl=(n,a,b)=>n+' '+(n===1?a:b);
    return ` Encontrei <b>${pl(ni,'imagem','imagens')}</b> (sem o logótipo) e <b>${pl(jj.length,'jogo','jogos')}</b>${jj.length?' ('+jj.map(z=>esc(z.ti)+' na pág. '+z.p).join(', ')+(an.nj?`; ${an.nj} criados na app`:'')+')':''}. ${px.length?` Encontrei também <b>${px.length===1?'1 jogo feito fora da app':px.length+' jogos feitos fora da app'}</b> (${px.map(z=>z.ti.toLowerCase()+' na pág. '+z.p).join(', ')}): no editor, a app lê as letras e só tens de escrever as palavras.`:''} Confirma no editor. Os artigos marcas tu: com «＋ Desenhar zona» pões o ícone «💬 Participa» e arrastas para onde quiseres.`})()}</p>
   <label for="nn">Número da edição</label><input class="campo" id="nn" type="number" min="1" value="${sug}" required><p class="nota">${usados.length?'Números já usados (incluindo a versão antiga): '+usados.sort((a,b)=>a-b).join(', ')+'. ':''}${velhos.length?'Rascunhos antigos que nunca saíram e podem ser substituídos: n.º '+velhos.join(', ')+'.':''}</p>
   <label for="nt">Período</label><input class="campo" id="nt" value="${esc(an.info.titulo||'')}" placeholder="1.º período ${anoLetivo()}" list="nts"><datalist id="nts">${[1,2,3].map(i=>`<option value="${i}.º período ${anoLetivo()}">`).join('')}</datalist>
   <div class="acoes"><button type="button" class="btn" data-fechar>Cancelar</button><button class="btn pri">Criar e marcar zonas</button></div><p class="msg" role="status"></p></form>`);
  md.querySelector('#nf').onsubmit=async ev=>{ev.preventDefault();const mm=md.querySelector('.msg'),bt=md.querySelector('.btn.pri');const n=+md.querySelector('#nn').value;
   if(usados.includes(n)){mm.className='msg err';mm.textContent='Esse número já existe. Escolhe outro (ou apaga a edição antiga).';return}
   bt.disabled=true;mm.className='msg';mm.textContent='A enviar o PDF ('+(file.size/1048576).toFixed(1).replace('.',',')+' MB)…';
   try{const url=await db.subir(new Blob([buf],{type:'application/pdf'}),'pdf');
    const e={v:2,n,titulo:md.querySelector('#nt').value.trim(),pub:false,pdf:url,pags:an.pags,ratio:an.ratio,criada:new Date().toISOString(),zonas:an.zonas};
    await db.guardarEdicao(e);PEDS.push(e);try{const ids=e.zonas.filter(z=>z.jogo).map(z=>z.jogo);if(ids.length){const js=await lerJogos();js.forEach(j=>{if(ids.includes(j.id))j.ed=n});await gravarJogos(js)}}catch(er){console.warn(er)}await carregarEdicoes();fecharModal(md);editorZonas(e)}
   catch(err){console.warn(err);mm.className='msg err';mm.textContent='Não foi possível guardar: '+(err.message||err);bt.disabled=false}};
  m.textContent='';
 }catch(err){console.warn(err);m.className='msg err';m.textContent='Não foi possível ler este PDF. Exporta do Canva em «PDF Padrão» e tenta outra vez.'}
}
async function trocarPDF(n,file){
 const e=PEDS.find(x=>x.n===n),m=$('#em');m.className='msg';m.textContent='A enviar o PDF novo…';
 try{const buf=await file.arrayBuffer();const lib=await pdfLib(),d=await lib.getDocument({data:buf.slice(0)}).promise;const np=d.numPages;d.destroy();
  const ant=e.pdf;e.pdf=await db.subir(new Blob([buf],{type:'application/pdf'}),'pdf');e.pags=np;e.zonas=(e.zonas||[]).filter(z=>z.p<=np);await db.guardarEdicao(e);db.apagarFicheiro(ant).catch(()=>{});
  await carregarEdicoes();pEdicoes();const m2=$('#em');m2.className='msg ok';m2.textContent='PDF trocado. As zonas ficaram onde estavam: confirma se ainda batem certo.'}
 catch(err){console.warn(err);m.className='msg err';m.textContent='Não foi possível trocar o PDF.'}
}

/* ======================= LEITURA DO PDF E DETEÇÃO AUTOMÁTICA ======================= */
async function lerPagina(doc,i,lib){
 const pg=await doc.getPage(i),vp=pg.getViewport({scale:1}),W=vp.width,H=vp.height,tc=await pg.getTextContent(),O=lib.OPS;
 const its=tc.items.filter(t=>t.str&&t.str.trim()).map(t=>{const T=lib.Util.transform(vp.transform,t.transform),h=Math.hypot(T[2],T[3])||Math.abs(t.transform[3]);return {s:t.str,x:T[4],y:T[5],h,w:t.width,f:t.fontName}});
 /* caracteres soltos (para os jogos): cada letra com a sua posição */
 const ch=[];its.forEach(t=>{const s=t.s.replace(/\s+$/,'');if(!s||s.length>40)return;const n=s.length,cw=t.w/n;for(let k=0;k<n;k++){const c=s[k];if(/\S/.test(c))ch.push({c,x:t.x+cw*(k+.5),y:t.y-t.h*.35,h:t.h,solo:s.trim().length===1})}});
 const L=[];let c=null;
 for(const t of its){
  if(c&&Math.abs(t.y-c.y)<c.h*.45&&Math.abs(t.h-c.h)<c.h*.2&&t.x>c.x0-c.h&&t.x<c.x1+c.h*3){const gap=t.x-c.x1;c.s+=(gap>c.h*.12&&!/\s$/.test(c.s)&&!/^\s/.test(t.s)?' ':'')+t.s;c.x1=Math.max(c.x1,t.x+t.w)}
  else{c={s:t.s,x0:t.x,x1:t.x+t.w,y:t.y,h:t.h,f:t.f};L.push(c)}
 }
 const imgs=[];
 try{const ops=await pg.getOperatorList();const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
  /* caixa (no ecrã) de um retângulo do espaço atual; o recorte (molduras do Canva) corta as imagens */
  const caixa=(m,x0,y0,x1,y1)=>{const pts=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([u,v])=>vp.convertToViewportPoint(m[0]*u+m[2]*v+m[4],m[1]*u+m[3]*v+m[5]));const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
  const corta=(a,b)=>b?[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])]:a;
  let m=[1,0,0,1,0,0],clip=null,ult=null;const st=[];
  for(let k=0;k<ops.fnArray.length;k++){const f=ops.fnArray[k],a=ops.argsArray[k];
   if(f===O.save)st.push([m.slice(),clip]);else if(f===O.restore){const s=st.pop();m=s?s[0]:[1,0,0,1,0,0];clip=s?s[1]:null}else if(f===O.transform)m=mul(m,a);
   else if(f===O.constructPath){const mm=a&&a[2];ult=mm&&mm.length===4&&isFinite(mm[0])&&isFinite(mm[2])?caixa(m,mm[0],mm[2],mm[1],mm[3]):null}/* pdf.js 3.11: [minX,maxX,minY,maxY] */
   else if(f===O.clip||f===O.eoClip){if(ult)clip=corta(ult,clip)}
   else if(f===O.paintFormXObjectBegin){st.push([m.slice(),clip]);if(a&&a[0])m=mul(m,a[0]);if(a&&a[1]&&a[1].length===4)clip=corta(caixa(m,a[1][0],a[1][1],a[1][2],a[1][3]),clip)}
   else if(f===O.paintFormXObjectEnd){const s=st.pop();m=s?s[0]:[1,0,0,1,0,0];clip=s?s[1]:null}
   else if(f===O.paintImageXObject||f===O.paintJpegXObject||f===O.paintInlineImageXObject||f===O.paintImageXObjectRepeat){
    let b=corta(caixa(m,0,0,1,1),clip);b=[Math.max(0,b[0]),Math.max(0,b[1]),Math.min(W,b[2]),Math.min(H,b[3])];if(b[2]<=b[0]||b[3]<=b[1])continue;
    const ar=(b[2]-b[0])*(b[3]-b[1])/(W*H);if(ar>.006&&ar<.92)imgs.push(b)}}}catch(e){console.warn(e)}
 pg.cleanup();
 const junta=t=>{const tk=t.trim().split(/\s+/);if(tk.length>=4&&tk.filter(x=>x.length<=2).length>=tk.length*.7)return t.trim().split(/\s{2,}/).map(w=>w.replace(/\s/g,'')).join(' ');return t.replace(/\s+/g,' ').trim()};
 return {n:i,W,H,linhas:L.map(l=>Object.assign(l,{s:junta(l.s)})).filter(l=>l.s),imgs,ch};
}
async function analisarPDF(buf,prog){
 const lib=await pdfLib(),doc=await lib.getDocument({data:buf}).promise,P=[];
 for(let i=1;i<=doc.numPages;i++){if(prog)prog(i,doc.numPages);P.push(await lerPagina(doc,i,lib))}
 let nj=0;try{const js=await lerJogos();nj=await encontrarJogosImg(doc,P,js.filter(j=>!j.ed));const usados=js.filter(j=>j.ed);if(usados.length){const Q=P.map(p=>({n:p.n,W:p.W,H:p.H,imgs:p.imgs}));await encontrarJogosImg(doc,Q,usados);Q.forEach((q,k)=>{if(q.quaseJogo)P[k].quaseJogo=(P[k].quaseJogo||[]).concat(q.quaseJogo)})}}catch(e){console.warn(e)}
 try{await marcarImagensJogo(doc,P)}catch(e){console.warn(e)}
 const ratio=P[0]?P[0].H/P[0].W:1.414;doc.destroy();
 const capa=P[0]?P[0].linhas.map(l=>l.s).join(' \n '):'';
 const info={n:(capa.match(/n\.?\s*[º°o]\s*(\d{1,3})\b/i)||[])[1],titulo:periodoDe(capa)||((capa.match(new RegExp(`((?:${MESES_RE})\\s*(?:de\\s*)?\\d{4})`,'i'))||[])[1]||'')};
 const ids=new Set();const jg=P.flatMap(p=>{try{return detetarJogos(p,P)}catch(e){console.warn(e);return p.jogosImg||[]}});
 let ims=[],ext=[];try{ims=detetarImagens(P,0,jg)}catch(e){console.warn(e)}try{ext=zonasGrelhaExt(P,jg)}catch(e){console.warn(e)}
 const zonas=[...jg,...ext,...ims].map(z=>{const b=slug(z.ti||(z.t==='imagem'?'imagem':'zona')).slice(0,40);let id=b+'-p'+z.p,k=2;while(ids.has(id))id=b+'-p'+z.p+'-'+k++;ids.add(id);z.id=id;return z});
 return {info,pags:P.length,ratio,zonas,P,nj};
}
function estatTexto(P){
 const hist={},freq={};P.forEach(p=>{const vis=new Set();p.linhas.forEach(l=>{const k=Math.round(l.h*2)/2;hist[k]=(hist[k]||0)+l.s.length;const n=norm(l.s);if(!vis.has(n)){vis.add(n);freq[n]=(freq[n]||0)+1}})});
 const corpo=Number((Object.entries(hist).sort((a,b)=>b[1]-a[1])[0]||[10])[0])||10;return {corpo,freq};
}
function detetarZonas(P,soPag){
 const {corpo,freq}=estatTexto(P),T=corpo*1.55,zonas=[],ids=new Set();let ultSec='';
 const repetida=s=>P.length>3&&freq[norm(s)]>=Math.max(3,P.length*.3);
 const uid=b=>{let id=slug(b),k=2;while(ids.has(id))id=slug(b).slice(0,36)+'-'+k++;ids.add(id);return id};
 for(const p of P){
  if(soPag&&p.n!==soPag)continue;
  const W=p.W,H=p.H,jogos=detetarJogos(p,P);
  jogos.forEach(j=>{j.id=uid(j.ti);zonas.push(j)});
  const dentro=(x,y)=>jogos.some(j=>x>=j.r[0]*W-4&&x<=(j.r[0]+j.r[2])*W+4&&y>=j.r[1]*H-4&&y<=(j.r[1]+j.r[3])*H+4);
  const lixo=l=>/^\d{1,3}$/.test(l.s)||/^p[áa]g(ina)?\.?\s*(\d+|\[n\])$/i.test(l.s)||/rep[óo]rter da calheta/i.test(l.s)||repetida(l.s)||((l.y<H*.075||l.y>H*.95)&&l.h<corpo*1.4)||dentro((l.x0+l.x1)/2,l.y-l.h/2);
  const Ls=p.linhas.filter(l=>!lixo(l));
  /* títulos */
  const tits=[];
  for(const l of Ls){if(l.h>=T&&/\p{L}/u.test(l.s)&&palavras(l.s)<=18){const u=tits[tits.length-1];
   if(u&&Math.abs(l.h-u.h)<u.h*.2&&l.y-u.y>0&&l.y-u.y<l.h*1.9&&u.lin===Ls.indexOf(l)-1){u.s+=' '+l.s;u.b=[Math.min(u.b[0],l.x0),u.b[1],Math.max(u.b[2],l.x1),l.y+l.h*.25];u.y=l.y;u.lin++;continue}
   tits.push({s:l.s,h:l.h,y:l.y,b:[l.x0,l.y-l.h*.95,l.x1,l.y+l.h*.25],lin:Ls.indexOf(l)})}}
  for(let k=tits.length-1;k>=0;k--){const t=tits[k];if(/rep[óo]rter da calheta/i.test(t.s)){tits.splice(k,1);continue}
   const j=jogos.find(j=>{const jt=j.r[1]*H,jx0=j.r[0]*W,jx1=(j.r[0]+j.r[2])*W;return jt>t.b[3]-2&&jt-t.b[3]<H*.12&&jx1>t.b[0]&&jx0<t.b[2]+W*.4});
   if(j){if(!j.jogo&&(j.ti==='Sudoku'||j.ti==='Sopa de letras'))j.ti=t.s;tits.splice(k,1)}}
  if(!tits.length)continue;
  /* colunas: títulos lado a lado dividem a página; títulos empilhados usam a largura toda */
  tits.forEach(t=>{t.top=t.b[1];t.cx=(t.b[0]+t.b[2])/2;t.col=[0,W]});
  tits.forEach(t=>{const lado=tits.filter(o=>Math.abs(o.top-t.top)<H*.12).sort((a,b)=>a.cx-b.cx);if(lado.length>1){const k=lado.indexOf(t);t.col=[k?(lado[k-1].cx+t.cx)/2:0,k<lado.length-1?(t.cx+lado[k+1].cx)/2:W]}});
  const dono=(cx,cy)=>{let best=null;for(const t of tits){if(cx<t.col[0]||cx>t.col[1])continue;if(cy<t.top-H*.035)continue;if(!best||t.top>best.top)best=t}return best};
  tits.forEach(t=>{t.box=t.b.slice();t.L=[];t.au='';t.s2=''});
  const titLin=new Set(tits.map(t=>t.lin));
  Ls.forEach((l,k)=>{if(l.h>=T&&tits.some(t=>t.s.includes(l.s)))return;const cx=(l.x0+l.x1)/2,cy=l.y-l.h/2;
   /* etiqueta da secção logo acima do título */
   const abaixo=tits.find(t=>t.top>l.y-l.h&&t.top-l.y<l.h*2.6&&cx>=t.b[0]-W*.05&&cx<=t.b[2]+W*.3);
   if(abaixo&&palavras(l.s)<=4&&!abaixo.s2&&l.s===l.s.toUpperCase()&&/\p{L}{3}/u.test(l.s)){abaixo.s2=l.s;return}
   const t=dono(cx,cy);if(!t)return;
   const m=l.s.match(/^(texto|textos|por|reportagem|entrevista|autor(?:a|es|as)?)\s*(?:de|:|-|–)\s*(.+)$/i);if(m&&palavras(l.s)<=14){t.au=(t.au?t.au+', ':'')+m[2]}
   else if(palavras(l.s)<=6&&l.s===l.s.toUpperCase()&&l.h<T&&!t.au&&Math.abs(l.y-t.y)<l.h*4&&/\p{L}{3}/u.test(l.s))t.au=l.s;
   else t.L.push(l);
   t.box=[Math.min(t.box[0],l.x0),Math.min(t.box[1],l.y-l.h),Math.max(t.box[2],l.x1),Math.max(t.box[3],l.y+l.h*.3)]});
  p.imgs.forEach(b=>{const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;if(dentro(cx,cy))return;const t=dono(cx,cy)||dono(cx,b[3]);if(!t)return;t.box=[Math.min(t.box[0],b[0]),Math.min(t.box[1],b[1]),Math.max(t.box[2],b[2]),Math.max(t.box[3],b[3])]});
  for(const t of tits){
   const pad=W*.006,bx=[Math.max(0,t.box[0]-pad),Math.max(0,t.box[1]-pad),Math.min(W,t.box[2]+pad),Math.min(H,t.box[3]+pad)];
   const r=[bx[0]/W,bx[1]/H,(bx[2]-bx[0])/W,(bx[3]-bx[1])/H].map(v=>Math.round(v*10000)/10000);
   const tb=[t.b[0]/W-.004,t.b[1]/H-.003,(t.b[2]-t.b[0])/W+.008,(t.b[3]-t.b[1])/H+.006].map(v=>Math.round(Math.max(0,v)*10000)/10000);
   const ti=t.s.replace(/\s+/g,' ').trim();
   if(r[2]*r[3]<.004)continue;
   if(t.s2)ultSec=t.s2.charAt(0)+t.s2.slice(1).toLowerCase();
   zonas.push({id:uid(ti),p:p.n,r,t:'artigo',ti,s:p.n>1?ultSec:'',au:t.au.replace(/\s+/g,' ').trim(),tx:juntarTexto(t.L),tb,auto:true});
  }
 }
 return zonas;
}
/* Imagens (fotografias) → zonas «imagem» para ampliar. Fica de fora o logótipo:
   imagens repetidas em várias páginas, as pequenas no cabeçalho/rodapé, a faixa larga do topo da capa
   e as que ficam sobre o texto «Repórter da Calheta». Também ficam de fora os fundos (com texto por cima) e as imagens dos jogos. */
function detetarImagens(P,soPag,jogos){
 const {corpo}=estatTexto(P),out=[],nr=(b,p)=>[b[0]/p.W,b[1]/p.H,(b[2]-b[0])/p.W,(b[3]-b[1])/p.H];
 const todas=P.flatMap(p=>p.imgs.map(b=>({p,b,r:nr(b,p)})));
 const igual=(a,b)=>Math.abs(a[0]-b[0])<.012&&Math.abs(a[1]-b[1])<.012&&Math.abs(a[2]-b[2])<.012&&Math.abs(a[3]-b[3])<.012;
 for(const p of P){
  if(soPag&&p.n!==soPag)continue;
  const W=p.W,H=p.H,J=(jogos||[]).filter(z=>z.p===p.n);
  let L=p.imgs.map(b=>({b,r:nr(b,p),a:(b[2]-b[0])*(b[3]-b[1])/(W*H)}));
  L=L.filter(im=>{const [x,y,w,h]=im.r,b=im.b;
   if(im.a>.6)return false;                                                    /* fundo da página */
   if(P.length>1&&todas.some(o=>o.p!==p&&igual(o.r,im.r)))return false;          /* repete-se noutras páginas: logótipo, decoração */
   if(im.a<.03&&(y+h<.13||y>.88))return false;                                 /* pequena no cabeçalho ou no rodapé */
   if(p.n===1&&y<.3&&w/Math.max(h,.001)*(W/H)>2.4&&w>.35)return false;          /* faixa larga do topo da capa (cabeçalho do jornal) */
   if(p.linhas.some(l=>/rep[óo]rter da calheta/i.test(l.s)&&l.x1>b[0]&&l.x0<b[2]&&l.y>b[1]&&l.y-l.h<b[3]))return false;
   if(p.linhas.filter(l=>{const cx=(l.x0+l.x1)/2,cy=l.y-l.h/2;return l.h<corpo*1.3&&cx>b[0]&&cx<b[2]&&cy>b[1]&&cy<b[3]}).length>3)return false; /* texto por cima: é um fundo */
   if(J.some(z=>sobrepoe(z.r,im.r)>.3))return false;                          /* jogo (grelha ou imagem da app) */
   if((p.quaseJogo||[]).some(q=>sobrepoe(nr(q,p),im.r)>.5))return false;          /* parece um jogo da app */
   return true});
  /* a mesma foto em camadas (moldura + foto, foto partida em bocados): fica a maior */
  L.sort((a,b)=>b.a-a.a);const fica=[];L.forEach(im=>{if(!fica.some(o=>sobrepoe(o.r,im.r)>.8))fica.push(im)});
  fica.sort((a,b)=>a.r[1]-b.r[1]||a.r[0]-b.r[0]).forEach(im=>{const b=im.b;
   /* legenda: linha curta, de letra pequena, logo por baixo da foto */
   const leg=p.linhas.filter(l=>l.y-l.h>=b[3]-2&&l.y-l.h-b[3]<H*.03&&l.h<corpo*.98&&(l.x0+l.x1)/2>b[0]&&(l.x0+l.x1)/2<b[2]&&palavras(l.s)<=25).sort((a,c)=>a.y-c.y)[0];
   out.push({p:p.n,r:im.r.map(v=>Math.round(v*10000)/10000),t:'imagem',ti:leg?leg.s:'',auto:true})});
 }
 return out;
}
function juntarTexto(L){let out='',prev=null;for(const l of L){if(prev){const gap=Math.abs(l.y-prev.y);const novo=gap>prev.h*1.9||(l.y<prev.y-prev.h);if(/-$/.test(out)&&/^\p{Ll}/u.test(l.s)&&!novo)out=out.slice(0,-1);else out+=novo?'\n\n':' '}out+=l.s;prev=l}return out.replace(/ +/g,' ').trim()}

/* jogos: sudoku (dígitos numa grelha 9×9) e sopa de letras (letras maiúsculas em grelha) */
function agrupar(vals,tol){const s=vals.slice().sort((a,b)=>a-b),g=[];for(const v of s){const u=g[g.length-1];if(u&&v-u.m<=tol){u.v.push(v);u.m=u.v.reduce((a,b)=>a+b,0)/u.v.length}else g.push({v:[v],m:v})}return g.map(x=>x.m)}
function detetarJogos(p,P){
 const out=(p.jogosImg||[]).slice(),W=p.W,H=p.H;const temImg=(x,y)=>out.some(j=>x>=j.r[0]*W&&x<=(j.r[0]+j.r[2])*W&&y>=j.r[1]*H&&y<=(j.r[1]+j.r[3])*H);
 /* sudoku */
 let dig=p.ch.filter(c=>c.solo&&/[1-9]/.test(c.c)&&!temImg(c.x,c.y));
 if(dig.length>=17){
  const hm=dig.map(d=>d.h).sort((a,b)=>a-b)[Math.floor(dig.length/2)];
  for(let k=0;k<3;k++)dig=dig.filter(d=>(dig.some(o=>o!==d&&Math.abs(o.y-d.y)<hm*.5)||dig.some(o=>o!==d&&Math.abs(o.x-d.x)<hm*.5))&&dig.some(o=>o!==d&&Math.hypot(o.x-d.x,o.y-d.y)<hm*6));
  const xs=agrupar(dig.map(d=>d.x),hm*.5),ys=agrupar(dig.map(d=>d.y),hm*.5);
  if(xs.length>=7&&xs.length<=9&&ys.length>=7&&ys.length<=9){
   const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cw=(x1-x0)/8,chh=(y1-y0)/8;
   if(cw>hm*.9&&chh>hm*.9&&Math.abs(cw-chh)<Math.max(cw,chh)*.35){
    const g=Array(81).fill(0);let ok=0;dig.forEach(d=>{const c=Math.round((d.x-x0)/cw),r=Math.round((d.y-y0)/chh);if(c>=0&&c<9&&r>=0&&r<9&&Math.abs(d.x-(x0+c*cw))<cw*.3&&Math.abs(d.y-(y0+r*chh))<chh*.3){g[r*9+c]=+d.c;ok++}});
    if(ok>=17&&ok>=dig.length*.85){const gx=x0-cw/2,gy=y0-chh/2;
     out.push({p:p.n,t:'jogo',j:'sudoku',ti:'Sudoku',r:[gx/W,gy/H,cw*9/W,chh*9/H].map(v=>Math.round(v*10000)/10000),g:{d:g.join(''),area:[0,0,1,1]},auto:true})}}}
 }
 /* sopa de letras */
 const let_=p.ch.filter(c=>/[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(c.c)&&!temImg(c.x,c.y));
 if(let_.length>=49){
  const hm=let_.map(d=>d.h).sort((a,b)=>a-b)[Math.floor(let_.length/2)];
  const rows=agrupar(let_.map(c=>c.y),hm*.35).map(y=>({y,c:let_.filter(c=>Math.abs(c.y-y)<hm*.35).sort((a,b)=>a.x-b.x)})).filter(r=>r.c.length>=6);
  /* procura uma sequência de linhas com o mesmo número de letras e espaçamento regular */
  let best=null;
  for(let i=0;i<rows.length;i++){const n=rows[i].c.length;let j=i;while(j+1<rows.length&&Math.abs(rows[j+1].c.length-n)<=1&&rows[j+1].y-rows[j].y<hm*2.6)j++;const k=j-i+1;if(k>=6&&(!best||k*n>best.k*best.n))best={i,j,k,n}}
  if(best){const R=rows.slice(best.i,best.j+1),pts=R.flatMap(r=>r.c);const xs=agrupar(pts.map(c=>c.x),hm*.4);
   if(xs.length>=6&&xs.length<=30){const C=xs.length,x0=xs[0],x1=xs[C-1],cw=(x1-x0)/(C-1),y0=R[0].y,y1=R[R.length-1].y,chh=(y1-y0)/(R.length-1);
    const lin=R.map(r=>{const a=Array(C).fill('·');r.c.forEach(c=>{const k=Math.round((c.x-x0)/cw);if(k>=0&&k<C)a[k]=norm(c.c).toUpperCase()});return a.join('')});
    const gx=x0-cw/2,gy=y0-chh/2,gw=cw*C,gh=chh*R.length;
    /* palavras: as que aparecem na página fora da grelha e que existem na grelha */
    const fora=p.linhas.filter(l=>!(l.y>gy&&l.y<gy+gh+chh&&l.x0>gx-cw&&l.x1<gx+gw+cw)).map(l=>l.s).join(' ');
    const cand=[...new Set(norm(fora).toUpperCase().split(/[^A-Z]+/).filter(w=>w.length>=3))];
    const w=cand.filter(x=>naGrelha(lin,x));
    out.push({p:p.n,t:'jogo',j:'sopa',ti:'Sopa de letras',r:[gx/W,gy/H,gw/W,gh/H].map(v=>Math.round(v*10000)/10000),g:{l:lin,w,area:[0,0,1,1]},auto:true})}}
 }
 return out;
}
function naGrelha(L,w){const R=L.length,C=L[0]?L[0].length:0,D=[[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]];
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){if(L[r][c]!==w[0])continue;for(const[dr,dc]of D){let k=1;for(;k<w.length;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||cc<0||rr>=R||cc>=C||L[rr][cc]!==w[k])break}if(k===w.length)return true}}return false}

/* ======================= EDITOR DE ZONAS ======================= */
let EZ=null; // {e, doc, pag, sel, sujo, P:{}}
async function editorZonas(e){
 if(!e)return;
 const p=PP();p.innerHTML=`<div class="ez"><header class="ez-top"><button class="btn sm" id="ezv">← Edições</button><b>N.º ${e.n}</b><input class="campo ez-tit" id="ezt" value="${esc(e.titulo||'')}" aria-label="Período" placeholder="Período">
  <span class="ez-nav"><button class="btn sm ic" id="ezant" aria-label="Página anterior" title="Página anterior (seta para cima)">▲</button><span id="ezpag">–</span><button class="btn sm ic" id="ezseg" aria-label="Página seguinte" title="Página seguinte (seta para baixo)">▼</button></span>
  <button class="btn sm" id="ezdes" aria-pressed="false">＋ Desenhar zona</button><button class="btn sm" id="ezdet">🔍 Detetar imagens</button><button class="btn sm" id="ezjog">🧩 Detetar jogos nesta página</button>
  <span class="ez-d"><a class="btn sm" id="ezver" href="#n${e.n}" target="_blank" title="Abre o jornal nesta página">Ver no jornal ↗</a><button class="btn sm pri" id="ezg">Guardar</button></span></header>
  <div class="ez-meio"><nav class="ez-mini" id="ezmini" aria-label="Páginas"></nav><div class="ez-palco" id="ezpalco"><div class="carrega"><span class="roda"></span>A abrir o PDF…</div></div><aside class="ez-lado" id="ezlado"></aside></div></div>`;
 EZ={e:JSON.parse(JSON.stringify(e)),orig:e,doc:null,pag:1,sel:null,sujo:false,P:{},desenhar:false,modoTb:false};
 try{EZ.jogos=await lerJogos()}catch(er){EZ.jogos=[]}
 dicionario();
 /* zonas ligadas à mão a um jogo criado na app: a grelha ocupa a zona inteira (antes da 2.3.1 ficava com as margens da imagem) */
 EZ.e.zonas.forEach(z=>{if(z.t==='jogo'&&z.jogo&&!z.imgApp&&!z.auto&&z.g&&String(z.g.area)!=='0,0,1,1'){z.g.area=[0,0,1,1];EZ.sujoInicial=true}});
 const lib=await pdfLib();
 try{EZ.doc=await lib.getDocument({url:await urlMedia(e.pdf)}).promise}catch(err){$('#ezpalco').innerHTML='<p class="msg err">Não foi possível abrir o PDF desta edição.</p>';return}
 $('#ezv').onclick=()=>{if(EZ.sujo&&!$('#ezv').dataset.ok){$('#ezv').dataset.ok=1;$('#ezv').textContent='Sair sem guardar?';return}EZ=null;painelProf()};
 $('#ezt').oninput=()=>{EZ.e.titulo=$('#ezt').value;sujo()};
 $('#ezant').onclick=()=>irPag(EZ.pag-1);$('#ezseg').onclick=()=>irPag(EZ.pag+1);
 $('#ezdes').onclick=()=>{EZ.desenhar=!EZ.desenhar;EZ.modoTb=false;$('#ezdes').setAttribute('aria-pressed',String(EZ.desenhar));$('#ezdes').classList.toggle('ama',EZ.desenhar);$('#ezpalco').classList.toggle('desenhar',EZ.desenhar)};
$('#ezg').onclick=guardarEZ;
 $('#ezjog').onclick=detetarJogosPagina;$('#ezdet').onclick=()=>detetarPagina(false);
 window.onbeforeunload=()=>EZ&&EZ.sujo?'':undefined;
 /* teclado: seta para baixo = página seguinte, seta para cima = página anterior (fora dos campos de texto) */
 if(window._ezTeclas)document.removeEventListener('keydown',window._ezTeclas);
 window._ezTeclas=ev=>{if(!EZ||!$('#ezpg')&&!$('#ezpalco'))return;const t=ev.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(document.querySelector('.modal,.md-fundo'))return;
  if(ev.key==='ArrowDown'||ev.key==='PageDown'){ev.preventDefault();irPag(EZ.pag+1)}else if(ev.key==='ArrowUp'||ev.key==='PageUp'){ev.preventDefault();irPag(EZ.pag-1)}};
 document.addEventListener('keydown',window._ezTeclas);
 /* janela redimensionada: volta a ajustar a página ao espaço */
 if(window._ezTam)removeEventListener('resize',window._ezTam);
 window._ezTam=debounce(()=>{const c=$('#ezpalco');if(EZ&&EZ.doc&&c&&$('#ezpg')&&EZ.tam!==c.clientWidth+'x'+c.clientHeight)irPag(EZ.pag)},200);addEventListener('resize',window._ezTam);
 miniaturas();irPag(1);if(EZ.sujoInicial){sujo();aviso('Acertei a grelha dos jogos ligados à mão: confirma e carrega em Guardar.')}
}
function sujo(){EZ.sujo=true;const g=$('#ezg');if(g){g.textContent='Guardar •';g.classList.add('ama')}}
async function guardarEZ(){const g=$('#ezg');g.disabled=true;g.textContent='A guardar…';
 try{EZ.e.pags=EZ.doc.numPages;await db.guardarEdicao(EZ.e);Object.assign(EZ.orig,EZ.e);await carregarEdicoes();EZ.sujo=false;const v=$('#ezv');if(v&&v.dataset.ok){delete v.dataset.ok;v.textContent='← Edições'}g.textContent='Guardado ✓';g.classList.remove('ama');setTimeout(()=>{if(g.isConnected&&!EZ.sujo)g.textContent='Guardar'},2000)}
 catch(e){console.warn(e);g.textContent='Erro: tentar outra vez';aviso('Não foi possível guardar: '+(e.message||e),'err')}g.disabled=false}
async function miniaturas(){
 const nav=$('#ezmini'),N=EZ.doc.numPages;nav.innerHTML=Array.from({length:N},(_,i)=>`<button data-p="${i+1}" class="${i+1===EZ.pag?'on':''}"><img alt=""><span>${i+1}<em data-c="${i+1}"></em></span></button>`).join('');
 nav.onclick=ev=>{const b=ev.target.closest('[data-p]');if(b)irPag(+b.dataset.p)};contarMini();
 for(let i=1;i<=N;i++){if(!EZ||!nav.isConnected)return;try{const pg=await EZ.doc.getPage(i),vp0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:110/vp0.width}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const im=nav.querySelector(`[data-p="${i}"] img`);if(im)im.src=c.toDataURL('image/jpeg',.7)}catch(e){}}
}
function contarMini(){$$('#ezmini [data-c]').forEach(el=>{const n=EZ.e.zonas.filter(z=>z.p===+el.dataset.c).length;el.textContent=n?' · '+n:''})}
async function irPag(n){
 if(!EZ)return;const N=EZ.doc.numPages;n=Math.max(1,Math.min(N,n));EZ.pag=n;if(EZ.sel&&EZ.sel.p!==n)EZ.sel=null;
 $('#ezpag').textContent=n+' / '+N;const vj=$('#ezver');if(vj)vj.href='#n'+EZ.e.n+'/p'+n;$$('#ezmini [data-p]').forEach(b=>b.classList.toggle('on',+b.dataset.p===n));const a=$(`#ezmini [data-p="${n}"]`);if(a)a.scrollIntoView({block:'nearest'});
 const palco=$('#ezpalco'),pg=await EZ.doc.getPage(n),vp0=pg.getViewport({scale:1});if(!EZ||!palco||!palco.isConnected)return;EZ.tam=palco.clientWidth+'x'+palco.clientHeight;
 const maxW=palco.clientWidth-30,maxH=palco.clientHeight-30,s=Math.min(maxW/vp0.width,maxH/vp0.height,2.2),w=Math.round(vp0.width*s),h=Math.round(vp0.height*s);
 const dpr=Math.min(2,window.devicePixelRatio||1),vp=pg.getViewport({scale:s*dpr}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
 const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:vp}).promise;
 if(!EZ||EZ.pag!==n||!palco.isConnected)return;
 palco.innerHTML=`<div class="ez-pg" id="ezpg" style="width:${w}px;height:${h}px"></div>`;c.className='ez-can';$('#ezpg').appendChild(c);
 EZ.bgUrl=c.toDataURL('image/jpeg',.85);
 desenharZonasEd();ladoEd();ligarRato();
}
const ICONE={artigo:'📰',imagem:'🔍',sondagem:'🗳️',jogo:'🧩',animacao:'✨',media:'🎧',galeria:'📷',ligjogo:'🎮'};
const ICONICOS=['artigo','galeria','ligjogo'];/* tipos que são só um ícone arrastável */
function desenharZonasEd(){
 const pg=$('#ezpg');if(!pg)return;pg.querySelectorAll('.ezz,.eztb').forEach(x=>x.remove());
 const fsz=Math.max(10,Math.min(16,pg.clientWidth*.024));
 EZ.e.zonas.filter(z=>z.p===EZ.pag).forEach(z=>{
  if(z.icone){const d=document.createElement('div');d.className='ezz ezic t-'+z.t+(EZ.sel===z?' sel':'');d.dataset.id=z.id;d.style.cssText=`left:${pct(z.r[0])};top:${pct(z.r[1])};font-size:${fsz}px`;d.title=z.ti||TIPOS_ZONA[z.t];d.innerHTML=z.t==='galeria'?`📷 Galeria de fotos${(z.fotos||[]).length?' · '+z.fotos.length:''}`:z.t==='ligjogo'?`🎮 Jogar: ${esc(z.ti||nomeJogo(z.jg))}`:'💬 Participa';pg.appendChild(d);
   /* o tamanho guardado é o do ícone, para não sair da página ao arrastar */
   const w=d.offsetWidth/pg.clientWidth,h=d.offsetHeight/pg.clientHeight;if(w&&h&&(Math.abs(z.r[2]-w)>.002||Math.abs(z.r[3]-h)>.002))z.r=[Math.min(z.r[0],1-w),Math.min(z.r[1],1-h),w,h].map(v=>Math.round(v*10000)/10000);
   if(z.tb&&z.anim){const t=document.createElement('div');t.className='eztb an';t.dataset.id=z.id;t.style.cssText=`left:${pct(z.tb[0])};top:${pct(z.tb[1])};width:${pct(z.tb[2])};height:${pct(z.tb[3])}`;t.title='Caixa do título';pg.appendChild(t)}
   return}
  const d=document.createElement('div');d.className='ezz t-'+z.t+(EZ.sel===z?' sel':'');d.dataset.id=z.id;d.style.cssText=`left:${pct(z.r[0])};top:${pct(z.r[1])};width:${pct(z.r[2])};height:${pct(z.r[3])}`;
  d.innerHTML=`<span class="ezl">${ICONE[z.t]||''} ${esc(z.t==='sondagem'?(z.q||'Sondagem'):z.t==='animacao'?'Animação: '+((ANIMS.find(a=>a[0]===z.a)||[])[1]||''):z.ti||TIPOS_ZONA[z.t])}</span>${EZ.sel===z?'<i class="h nw"></i><i class="h ne"></i><i class="h sw"></i><i class="h se"></i>':''}`;pg.appendChild(d);
  if(z.t==='jogo'&&z.g){const C=z.j==='sudoku'?9:z.j==='xadrez'?8:z.j==='termo'?(z.g.w||'').length:((z.g.l||[])[0]||'').length,R=z.j==='sudoku'?9:z.j==='xadrez'?8:z.j==='termo'?(z.g.n||6):(z.g.l||[]).length;
   if(C&&R){const a=z.g.area||[0,0,1,1],gr=document.createElement('div');gr.className='ezgrid';gr.style.cssText=`left:${pct(a[0])};top:${pct(a[1])};width:${pct(a[2])};height:${pct(a[3])};background-size:${100/C}% ${100/R}%`;d.appendChild(gr)}}
  if(z.t==='artigo'&&z.tb&&(EZ.sel===z||z.anim)){const t=document.createElement('div');t.className='eztb'+(z.anim?' an':'');t.dataset.id=z.id;t.style.cssText=`left:${pct(z.tb[0])};top:${pct(z.tb[1])};width:${pct(z.tb[2])};height:${pct(z.tb[3])}`;t.title='Caixa do título';pg.appendChild(t)}});
}
function ligarRato(){
 const pg=$('#ezpg');let op=null;
 const pos=ev=>{const r=pg.getBoundingClientRect();return [Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(ev.clientY-r.top)/r.height))]};
 pg.onpointerdown=ev=>{const [x,y]=pos(ev);const h=ev.target.closest('.h'),zd=ev.target.closest('.ezz');
  if(EZ.desenhar||EZ.modoTb||(!zd&&!h)){if(!EZ.desenhar&&!EZ.modoTb){EZ.sel=null;desenharZonasEd();ladoEd();return}
   op={tipo:'novo',x0:x,y0:y};const d=document.createElement('div');d.className='ezz novo';pg.appendChild(d);op.el=d;}
  else{const z=EZ.e.zonas.find(q=>q.id===zd.dataset.id);if(EZ.sel!==z){EZ.sel=z;desenharZonasEd();ladoEd()}
   op={tipo:h?[...h.classList].find(c=>c.length===2):'mover',x0:x,y0:y,r0:z.r.slice(),tb0:z.tb&&!z.icone?z.tb.slice():null,z}}
  pg.setPointerCapture(ev.pointerId);ev.preventDefault()};
 pg.onpointermove=ev=>{if(!op)return;const [x,y]=pos(ev),dx=x-op.x0,dy=y-op.y0;
  if(op.tipo==='novo'){const r=[Math.min(op.x0,x),Math.min(op.y0,y),Math.abs(dx),Math.abs(dy)];op.r=r;op.el.style.cssText=`left:${pct(r[0])};top:${pct(r[1])};width:${pct(r[2])};height:${pct(r[3])}`;return}
  const z=op.z;let [rx,ry,rw,rh]=op.r0;
  if(op.tipo==='mover'){rx=Math.max(0,Math.min(1-rw,rx+dx));ry=Math.max(0,Math.min(1-rh,ry+dy));if(op.tb0){z.tb=[op.tb0[0]+(rx-op.r0[0]),op.tb0[1]+(ry-op.r0[1]),op.tb0[2],op.tb0[3]]}}
  else{if(op.tipo.includes('w')){rx=Math.min(op.r0[0]+op.r0[2]-.01,op.r0[0]+dx);rw=op.r0[0]+op.r0[2]-rx}if(op.tipo.includes('e'))rw=Math.max(.01,op.r0[2]+dx);if(op.tipo.includes('n')){ry=Math.min(op.r0[1]+op.r0[3]-.01,op.r0[1]+dy);rh=op.r0[1]+op.r0[3]-ry}if(op.tipo.includes('s'))rh=Math.max(.01,op.r0[3]+dy)}
  z.r=[rx,ry,Math.min(rw,1-rx),Math.min(rh,1-ry)].map(v=>Math.round(v*10000)/10000);const d=pg.querySelector(`.ezz[data-id="${CSS.escape(z.id)}"]`);if(d)d.style.cssText=`left:${pct(z.r[0])};top:${pct(z.r[1])};width:${pct(z.r[2])};height:${pct(z.r[3])}`;
  const t=pg.querySelector(`.eztb[data-id="${CSS.escape(z.id)}"]`);if(t&&z.tb)t.style.cssText=`left:${pct(z.tb[0])};top:${pct(z.tb[1])};width:${pct(z.tb[2])};height:${pct(z.tb[3])}`;op.mexeu=true};
 pg.onpointerup=()=>{if(!op)return;
  if(op.tipo==='novo'&&EZ.desenhar&&(!op.r||(op.r[2]<.015&&op.r[3]<.01))){op.el.remove();const r=[Math.max(0,op.x0-.02),Math.max(0,op.y0-.012),.04,.024].map(v=>Math.round(v*10000)/10000);const z={id:novoId('artigo'),p:EZ.pag,r,t:'artigo',ti:'',icone:true};EZ.e.zonas.push(z);EZ.sel=z;EZ.nova=z;EZ.desenhar=false;$('#ezdes').setAttribute('aria-pressed','false');$('#ezdes').classList.remove('ama');$('#ezpalco').classList.remove('desenhar');sujo();contarMini();desenharZonasEd();ladoEd();op=null;return}
  if(op.tipo==='novo'){op.el.remove();if(op.r&&op.r[2]>.015&&op.r[3]>.01){const r=op.r.map(v=>Math.round(v*10000)/10000);
    if(EZ.modoTb&&EZ.sel){EZ.sel.tb=r;EZ.modoTb=false;$('#ezpalco').classList.remove('desenhar');sujo()}
    else{const ti='Zona '+(EZ.e.zonas.length+1);const z={id:novoId('zona'),p:EZ.pag,r,t:'artigo',ti:''};EZ.e.zonas.push(z);EZ.nova=z;preencherDoPDF(z).then(()=>{if(EZ&&ICONICOS.includes(z.t)&&!z.icone){paraIcone(z);desenharZonasEd();if(EZ.sel===z)ladoEd()}});EZ.sel=z;EZ.desenhar=false;$('#ezdes').setAttribute('aria-pressed','false');$('#ezdes').classList.remove('ama');$('#ezpalco').classList.remove('desenhar');sujo();contarMini()}}
   desenharZonasEd();ladoEd()}
  else if(op.mexeu){if(op.z&&op.z.t!=='jogo')delete op.z.auto;sujo();desenharZonasEd()}
  op=null};
}
/* zonas de jogo por configurar, para grelhas que não vêm da app (sopa de letras de fora, sudoku de fora) */
function zonasGrelhaExt(P,jogos){const out=[];
 P.forEach(p=>(p.grelhaExt||[]).forEach(({b,R,C})=>{const r=[b[0]/p.W,b[1]/p.H,(b[2]-b[0])/p.W,(b[3]-b[1])/p.H].map(v=>Math.round(v*10000)/10000);
  if((jogos||[]).some(z=>z.p===p.n&&z.t==='jogo'&&sobrepoe(z.r,r)>.3))return;const j=R===9&&C===9?'sudoku':'sopa';
  out.push({p:p.n,r,t:'jogo',j,ti:j==='sudoku'?'Sudoku':'Sopa de letras',g:j==='sudoku'?{d:'',area:[0,0,1,1]}:{l:[],w:[],area:[0,0,1,1]},porLer:true})}));
 return out}
/* artigo → ícone «💬 Participa»: guarda a área (para voltar atrás) e põe o ícone no canto de cima, à direita, da área; depois arrasta-se */
function paraIcone(z){if(z.icone)return;if(z.r[2]>.06||z.r[3]>.04)z.area=z.r.slice();const a=z.area||z.r,w=.13,h=.028;z.r=[Math.max(0,Math.min(1-w,a[0]+a[2]-w)),Math.max(0,a[1]),w,h].map(v=>Math.round(v*10000)/10000);z.icone=true}
/* imagem escolhida por engano → de volta a artigo: repõe o título, o texto e a caixa do título lidos do PDF */
function voltaArtigo(z){const k=z.t==='artigo'&&EZ.bak&&EZ.bak.get(z);if(!k)return;EZ.bak.delete(z);for(const c in k)if(k[c]!=null&&!z[c])z[c]=k[c]}
function novoId(base){const ids=new Set(EZ.e.zonas.map(z=>z.id));let id=slug(base),k=2;while(ids.has(id))id=slug(base).slice(0,36)+'-'+k++;return id}
async function dadosPagina(n){if(!EZ.P[n]){const lib=await pdfLib();EZ.P[n]=await lerPagina(EZ.doc,n,lib)}return EZ.P[n]}
/* deteta imagens (sem o logótipo) nesta página ou em todas; os artigos marcam-se à mão */
async function detetarPagina(todas){
 const b=todas?$('#ezdett'):$('#ezdet'),txt=b?b.textContent:'',pag=EZ.pag;if(b){b.disabled=true;b.textContent='A detetar…'}
 try{for(let i=1;i<=EZ.doc.numPages;i++)await dadosPagina(i);/* o tamanho do corpo do texto mede-se em todas as páginas */
  const P=Object.values(EZ.P).sort((a,b)=>a.n-b.n),so=todas?0:pag;
  /* 1.º os jogos (para as imagens dos jogos não serem tomadas por fotografias) */
  const nj=await jogosNasPaginas(so?[EZ.P[so]]:P,P);
  const jg=EZ.e.zonas.filter(z=>z.t==='jogo');
  const ims=detetarImagens(P,so,jg);let ni=0;
  ims.forEach(z=>{if(EZ.e.zonas.some(o=>o.p===z.p&&(o.t==='imagem'||o.t==='jogo')&&sobrepoe(o.r,z.r)>.5))return;z.id=novoId('imagem-p'+z.p);EZ.e.zonas.push(z);ni++});
  const onde=todas?'no jornal todo':'nesta página';
  const pj=nj?` e ${nj} ${nj===1?'jogo':'jogos'}`:'';
  aviso(ni||nj?`Acrescentei ${ni} ${ni===1?'imagem':'imagens'}${pj} ${onde}. Confirma e apaga o que não interessar.`:`Não encontrei imagens nem jogos novos ${onde}.`);
  if(ni||nj){sujo();contarMini();desenharZonasEd();ladoEd()}}
 catch(e){console.warn(e);aviso('Não foi possível detetar.','err')}if(b&&b.isConnected){b.disabled=false;b.textContent=txt}}
function sobrepoe(a,b){const x=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])),y=Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));return x*y/Math.min(a[2]*a[3],b[2]*b[3])}

/* ---------- propriedades da zona ---------- */
function ladoEd(){
 const L=$('#ezlado');const z=EZ.sel;if(EZ.modoTb&&EZ.modoTb!==z){EZ.modoTb=false;$('#ezpalco').classList.toggle('desenhar',EZ.desenhar)}
 if(!z){const zs=EZ.e.zonas.filter(q=>q.p===EZ.pag);
  L.innerHTML=`<h3>Página ${EZ.pag}</h3>${zs.length?`<ul class="ezlista">${zs.map(q=>`<li><button data-sel="${esc(q.id)}">${ICONE[q.t]} ${esc(q.ti||q.q||TIPOS_ZONA[q.t])}</button></li>`).join('')}</ul>`:'<p class="nota">Não há zonas nesta página.</p>'}
  <div class="acoes"><button class="btn sm" id="ezdett">🔍 Detetar imagens em todas as páginas</button>${zs.some(q=>q.auto&&q.t==='imagem')?'<button class="btn sm perigo" id="ezauto">Apagar as imagens detetadas nesta página</button>':''}${EZ.e.zonas.some(q=>q.t==='artigo'&&!q.icone)?'<button class="btn sm" id="ezicones">💬 Passar todos os artigos a ícone</button>':''}</div>
  <fieldset class="ezanim"><legend>🎬 Animações do Canva nesta página</legend>${(EZ.e.anims||{})[EZ.pag]?`<video src="" data-src="${esc(EZ.e.anims[EZ.pag])}" muted playsinline controls style="width:100%;border-radius:8px"></video><div class="acoes"><button class="btn sm" data-anim="trocar">Trocar o vídeo</button><button class="btn sm perigo" data-anim="tirar">Tirar</button></div>`:`<p class="nota">No Canva: Partilhar → Transferir → <b>MP4</b>, escolhe só esta página (${EZ.pag}). No jornal online o vídeo passa quando a página aparece e no fim fica a página normal, com as zonas.</p><button class="btn sm" data-anim="carregar">＋ Carregar o MP4 desta página</button>`}<p class="msg" id="ezam" role="status"></p></fieldset>
  <div class="dica"><b>Como funciona</b><ul><li>Clica numa zona para a escolher; arrasta para a mudar de sítio e puxa os cantos para a ajustar.</li><li><b>＋ Desenhar zona</b>: arrasta sobre a página (o título e o texto vêm do PDF) ou dá só um clique para pôr um <b>ícone</b> de artigo. Serve para marcar um artigo, uma sondagem, um jogo, um título para animar ou um áudio/vídeo.</li><li><b>🔍 Detetar imagens</b>: marca as fotografias desta página; o logótipo fica de fora.</li><li><b>Artigos</b>: com <b>＋ Desenhar zona</b> arrasta à volta do artigo (o título e o texto vêm do PDF) ou dá só um clique. Aparece o ícone <b>💬 Participa</b>: arrasta-o para onde não tape nada.</li><li>Nos jogos, a zona tem de ficar <b>exatamente</b> por cima da grelha impressa.</li><li>No fim, <b>Guardar</b>.</li></ul></div>`;
  L.querySelectorAll('video[data-src]').forEach(async v=>{v.src=await urlMedia(v.dataset.src)});
  L.onclick=ev=>{if(ev.target.closest('#ezdett'))return detetarPagina(true);if(ev.target.closest('#ezicones')){let n=0;EZ.e.zonas.forEach(q=>{if(q.t==='artigo'&&!q.icone){paraIcone(q);n++}});aviso(n+(n===1?' artigo passou':' artigos passaram')+' a ícone. Arrasta cada um para onde não tape nada.');sujo();desenharZonasEd();ladoEd();return}
   if(ev.target.closest('#ezauto')){const n=EZ.e.zonas.length;EZ.e.zonas=EZ.e.zonas.filter(q=>!(q.p===EZ.pag&&q.auto&&q.t==='imagem'));aviso('Apaguei '+(n-EZ.e.zonas.length)+' imagens detetadas nesta página.');sujo();contarMini();desenharZonasEd();ladoEd();return}const a=ev.target.closest('[data-anim]');if(a)return animCanva(a.dataset.anim,a);const b=ev.target.closest('[data-sel]');if(b){EZ.sel=EZ.e.zonas.find(q=>q.id===b.dataset.sel);desenharZonasEd();ladoEd()}};L.oninput=null;L.onchange=null;return}
 const opt=(arr,v)=>arr.map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${t}</option>`).join('');
 const escolha=EZ.nova===z?`<div class="ezesc"><b>O que é esta zona?</b><div class="ezesc-b">${[['artigo','📰','Artigo'],['imagem','🔍','Imagem (ampliar)'],['animacao','✨','Só animação'],['sondagem','🗳️','Sondagem'],['jogo','🧩','Jogo'],['media','🎧','Áudio / vídeo'],['galeria','📷','Galeria de fotos'],['ligjogo','🎮','Ligação a um jogo']].map(([t,i,n])=>`<button class="btn sm${z.t===t?' pri':''}" data-tipo="${t}">${i} ${n}</button>`).join('')}</div></div>`:'';
 let h=escolha+`<div class="ezl-top"><h3>${ICONE[z.t]} ${TIPOS_ZONA[z.t]}</h3><button class="btn sm ic" data-acao="fechar" aria-label="Fechar">✕</button></div>
 <label>Tipo de zona</label><select class="campo" data-k="t">${opt(Object.entries(TIPOS_ZONA),z.t)}</select>`;
 if(z.t==='imagem')h+=`<label>Legenda <small>(opcional, aparece por baixo da imagem ampliada)</small></label><input class="campo" data-k="ti" value="${esc(z.ti||'')}"><p class="nota">No jornal online, tocar nesta zona abre a imagem ampliada num modal. Ajusta a zona aos limites da imagem.</p>
  <fieldset><legend>Versão em alta qualidade</legend>${z.hq?`<img data-src="${esc(z.hq)}" alt="" style="width:100%;border-radius:8px;background:#eee"><div class="acoes"><button class="btn sm" data-acao="hq">Trocar</button><button class="btn sm perigo" data-acao="semhq">Tirar</button></div>`:`<p class="nota">Por defeito a imagem ampliada vem do PDF. Para mais qualidade, carrega aqui a foto original: é essa que aparece ao ampliar.</p><button class="btn sm" data-acao="hq">＋ Carregar a foto original</button>`}</fieldset>`;
 if(z.t==='artigo'||z.t==='media')h+=`<label>Título</label><input class="campo" data-k="ti" value="${esc(z.ti||'')}">`;
 if(z.t==='ligjogo')h+=`<label>Jogo</label><select class="campo" data-k="jg">${JOGOS.some(j=>j.id===z.jg)?'':'<option value="" selected disabled>— escolhe o jogo (o anterior já não existe) —</option>'}${opt(JOGOS.map(j=>[j.id,j.t]),z.jg)}</select>
  <label>Texto do botão <small>(opcional; por defeito «🎮 Jogar: nome do jogo»)</small></label><input class="campo" data-k="ti" value="${esc(z.ti||'')}" placeholder="${esc(nomeJogo(z.jg))}">
  <p class="nota">No jornal online aparece o botão <b>🎮 Jogar</b> onde o puseres (arrasta-o na página, para não tapar nada). Tocar nele abre o jogo; no jogo, «← Voltar» regressa a esta página do jornal. Os jogos disponíveis são os da página <a href="#jogos" target="_blank">Jogos</a>.</p>`;
 if(z.t==='galeria')h+=`<label>Título <small>(opcional, aparece por cima das fotos)</small></label><input class="campo" data-k="ti" value="${esc(z.ti||'')}" placeholder="Ex.: Dia Europeu das Línguas">
  <p class="nota">No jornal online aparece o botão <b>📷 Galeria de fotos</b> onde o puseres (arrasta-o na página). Tocar nele abre as fotos em grande, para passar uma a uma.</p>
  <fieldset><legend>📷 Fotos da galeria</legend><div class="ezfotos">${(z.fotos||[]).map((f,i)=>`<div class="ezf"><img data-src="${esc(f.m||f.u)}" alt=""><input class="campo" data-leg="${i}" value="${esc(f.l||'')}" placeholder="Legenda"><button class="btn sm ic" data-tirarf="${i}" aria-label="Tirar a foto">✕</button></div>`).join('')}</div>
  <div class="acoes"><button class="btn sm" data-acao="fotos">＋ Escolher fotos</button><button class="btn sm" data-acao="word">＋ Fotos de um Word</button></div><p class="nota">Até 30 fotos. São reduzidas e ficam sem a localização GPS. Só fotos com autorização de imagem.${(z.fotos||[]).length?'':' <b>Sem fotos, o botão não aparece no jornal.</b>'}</p></fieldset>`;
 if(z.t==='artigo'){
  h+=`<label>Secção</label><input class="campo" data-k="s" value="${esc(z.s||'')}" placeholder="Ex.: Acontece na escola"><label>Autores</label><input class="campo" data-k="au" value="${esc(z.au||'')}">
  <label class="chk"><input type="checkbox" data-k="icone" ${z.icone?'checked':''}> Só um ícone (o texto não fica tocável; o ícone abre os comentários, emojis e partilha)</label>
  <label>Texto do artigo <small>(para ler e ouvir no telemóvel)</small></label><textarea class="campo" rows="5" data-k="tx">${esc(z.tx||'')}</textarea>
  <fieldset><legend>✨ Animar o título</legend><select class="campo" data-k="anim"><option value="">Sem animação</option>${opt(ANIMS,z.anim)}</select>
  <div class="acoes"><button class="btn sm" data-acao="tb">${z.tb?'Marcar outra vez a caixa do título':'Marcar a caixa do título'}</button>${z.anim&&z.tb?'<button class="btn sm" data-acao="prever">▶ Pré-visualizar</button>':''}</div>${z.anim&&!z.tb?'<p class="nota">Marca a caixa do título para a animação funcionar.</p>':''}</fieldset>
  <fieldset><legend>📷 Mais fotos (galeria online)</legend><div class="ezfotos">${(z.fotos||[]).map((f,i)=>`<div class="ezf"><img data-src="${esc(f.m||f.u)}" alt=""><input class="campo" data-leg="${i}" value="${esc(f.l||'')}" placeholder="Legenda"><button class="btn sm ic" data-tirarf="${i}" aria-label="Tirar a foto">✕</button></div>`).join('')}</div>
  <div class="acoes"><button class="btn sm" data-acao="fotos">＋ Escolher fotos</button><button class="btn sm" data-acao="word">＋ Fotos de um Word</button></div><p class="nota">As fotos são reduzidas e ficam sem a localização GPS. Só fotos com autorização de imagem.</p></fieldset>`;
 }
 if(z.t==='artigo'||z.t==='media')h+=`<fieldset><legend>🎧 Áudio e ▶ vídeo</legend>${z.audio?`<audio controls src="" data-src="${esc(z.audio)}"></audio><button class="btn sm" data-acao="semaudio">Tirar o áudio</button>`:'<button class="btn sm" data-acao="audio">＋ Carregar áudio (mp3, m4a…)</button>'}
  <label>Vídeo do YouTube (ligação)</label><input class="campo" data-k="yt" value="${esc(z.yt||'')}" placeholder="https://youtu.be/…">${z.yt&&!ytId(z.yt)?'<p class="msg err">Esta ligação não parece ser do YouTube.</p>':''}</fieldset>`;
 if(z.t==='sondagem')h+=`<label>Pergunta</label><input class="campo" data-k="q" value="${esc(z.q||'')}" placeholder="Ex.: Qual foi a melhor atividade do período?">
  <label>Opções <small>(uma por linha; deixa vazio para só pergunta aberta)</small></label><textarea class="campo" rows="5" data-k="o">${esc((z.o||[]).join('\n'))}</textarea>
  <label class="chk"><input type="checkbox" data-k="aberta" ${z.aberta?'checked':''}> Pergunta aberta: os leitores escrevem respostas (com moderação)</label>
  ${(z.o||[]).length?`<fieldset><legend>📊 Gráfico para o Canva</legend><p class="nota">Imagem PNG (fundo transparente) do gráfico de barras desta sondagem. Com 10 ou mais votos leva os resultados reais; antes disso sai com barras cinzentas de exemplo e a frase «Vota no jornal online».</p><div class="acoes"><button class="btn sm" data-acao="graf">⬇ Imagem do gráfico</button></div></fieldset>`:''}`;
 if(z.t==='jogo'){const g=z.g||{};
  h+=`<label>Jogo</label><select class="campo" data-k="j">${opt([['sudoku','Sudoku'],['sopa','Sopa de letras'],['cruzadas','Palavras cruzadas'],['xadrez','Xadrez: mate num lance'],['termo','Termo (palavra secreta)']],z.j||'sudoku')}</select>
  <label>Jogo criado na app</label><select class="campo" data-k="jogo"><option value="">— nenhum (ler da página) —</option>${(EZ.jogos||[]).filter(j=>j.tipo===(z.j||'sudoku')).map(j=>`<option value="${j.id}"${z.jogo===j.id?' selected':''}>${esc(j.nome||j.tipo)}${j.ed?' (n.º '+j.ed+')':''}</option>`).join('')}</select>${z.jogo?`<p class="msg ok">✓ Ligado a um jogo criado na app: as respostas já estão certas.</p>
  <label>A grelha ocupa</label><select class="campo" data-k="garea"><option value="zona"${!z.imgApp?' selected':''}>a zona inteira (desenhei a zona à volta da grelha / tabuleiro)</option><option value="img"${z.imgApp?' selected':''}>a imagem da app (com margens e coordenadas)</option></select>
  <p class="nota">As linhas azuis na página mostram onde ficam as casas online: puxa os cantos da zona até baterem certo com a grelha impressa.</p>`:''}<label>Nome</label><input class="campo" data-k="ti" value="${esc(z.ti||'')}">`;
  if(z.jogo){}
  else if(z.j==='termo'){const g=z.g||{};h+=`<label>Palavra secreta <small>(4 a 7 letras; os acentos não contam)</small></label><input class="campo mono" data-k="tw" maxlength="7" value="${esc(g.w||'')}" style="text-transform:uppercase" placeholder="NATAL">
   <label>Pista <small>(opcional, aparece no jogo online)</small></label><input class="campo" data-k="td" value="${esc(g.dica||'')}">
   <label>Tentativas <small>(linhas da grelha)</small></label><input class="campo" data-k="tn" type="number" min="3" max="8" value="${g.n||6}">
   ${g.w&&(g.w.length<4||g.w.length>7)?'<p class="msg err">A palavra tem de ter entre 4 e 7 letras.</p>':''}${g.w&&typeof DIC!=='undefined'&&DIC&&DIC.size&&!DIC.has(g.w)?'<p class="msg err">Esta palavra não está no dicionário da app (funciona na mesma).</p>':''}<p class="nota">Desenha a zona só à volta dos quadrados (sem os números das linhas). As linhas azuis mostram onde ficam as casas online.</p>`}
  else if(z.j==='cruzadas'||z.j==='xadrez')h+='<p class="nota">Este jogo só funcionam online se forem criadas no separador <b>Jogos</b>.</p>';
  else if((z.j||'sudoku')==='sudoku'){const d=(g.d||'').padEnd(81,'0');const sol=resolverSudoku(d.replace(/[^0-9]/g,'0'));
   h+=`<label>Números impressos <small>(9 linhas; ponto = casa vazia)</small></label><textarea class="campo mono" rows="9" data-k="gd">${Array.from({length:9},(_,r)=>d.slice(r*9,r*9+9).replace(/0/g,'.')).join('\n')}</textarea>
   <p class="msg ${sol?'ok':'err'}">${sol?'✓ O sudoku tem solução.':'✗ Assim o sudoku não tem solução: confirma os números.'}</p>`}
  else h+=`<label>Palavras a encontrar <small>(uma por linha, ou separadas por · ou vírgulas)</small></label><textarea class="campo" rows="5" data-k="gw" placeholder="Holly · Jingle bells · Wreath">${esc((g.w||[]).join('\n'))}</textarea>
   <label>Letras da grelha <small>(uma linha por fila; a app lê-as da imagem)</small></label><textarea class="campo mono" rows="${Math.min(14,Math.max(6,(g.l||[]).length))}" data-k="gl">${esc((g.l||[]).join('\n'))}</textarea>
   <div id="sopainfo">${infoSopa(z)}</div>`;
  if(!z.jogo&&z.j!=='cruzadas'&&z.j!=='xadrez'&&z.j!=='termo')h+=`<div class="acoes"><button class="btn sm" data-acao="ocr">🔍 Ler ${z.j==='sopa'?'as letras':'os números'} da imagem</button><button class="btn sm" data-acao="lergrelha">📄 Ler o texto do PDF</button><button class="btn sm" data-acao="testar">▶ Experimentar</button></div><p class="nota">A grelha é uma imagem (por exemplo, feita noutro sítio e posta no Canva)? Carrega em <b>Ler ${z.j==='sopa'?'as letras':'os números'} da imagem</b>: a app encontra as casas sozinha. Se a grelha for texto do Canva, usa <b>Ler o texto do PDF</b> com a zona exatamente sobre a grelha.</p>`}
 if(z.t==='animacao')h+=`<label>Animação</label><select class="campo" data-k="a">${opt(ANIMS,z.a||'surgir')}</select><div class="acoes"><button class="btn sm" data-acao="prever">▶ Pré-visualizar</button></div><p class="nota">A zona marcada ganha movimento quando a página aparece (no jornal online; o papel fica igual). Não tem comentários nem botões: é só para dar vida a um título, uma imagem ou um desenho.</p>`;
 h+=`<p class="nota ezid">Ligação: <code>#n${EZ.e.n}/p${z.p}/${esc(z.id)}</code></p><div class="acoes"><button class="btn sm perigo" data-acao="apagar">Apagar zona</button></div>`;
 L.innerHTML=h;
  /* jogo feito fora da app, ainda por ler: lê as letras sozinho quando se abre a zona */
  if(z.t==='jogo'&&z.porLer&&!z.jogo){EZ.ocrA=EZ.ocrA||{};if(!EZ.ocrA[z.id]){EZ.ocrA[z.id]=1;const ob=L.querySelector('[data-acao="ocr"]');setTimeout(()=>lerOCRZona(z,ob&&ob.isConnected?ob:null),50)}}
 L.querySelectorAll('[data-src]').forEach(async el=>{el.src=await urlMedia(el.dataset.src)});
 L.oninput=ev=>{const el=ev.target,k=el.dataset.k;if(z.t!=='jogo')delete z.auto;if(el.dataset.leg!=null){z.fotos[+el.dataset.leg].l=el.value;return sujo()}if(!k)return;
  if(['ti','s','au','tx','q','yt'].includes(k)){z[k]=el.value;if(k==='ti'||k==='q')desenharZonasEd()}
  else if(k==='o')z.o=el.value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,8);
  else if(k==='gd'){z.g=z.g||{area:[0,0,1,1]};z.g.d=el.value.split('\n').slice(0,9).map(r=>r.replace(/[^0-9.]/g,'').replace(/\./g,'0').padEnd(9,'0').slice(0,9)).join('').padEnd(81,'0');delete z.g.s}
  else if(k==='gl'){z.g=z.g||{area:[0,0,1,1]};z.g.l=el.value.split('\n').map(r=>norm(r).toUpperCase().replace(/[^A-Z·.]/g,'')).filter(Boolean)}
  else if(k==='gw'){z.g=z.g||{area:[0,0,1,1]};z.g.w=separarPalavras(el.value)}
  else if(k==='tw'||k==='td'||k==='tn'){z.g=z.g||{area:[0,0,1,1]};if(k==='tw'){z.g.w=palavraJogo(el.value);desenharZonasEd()}if(k==='td')z.g.dica=el.value;if(k==='tn'){z.g.n=Math.max(3,Math.min(8,+el.value||6));desenharZonasEd()}}
  if(k==='gl'||k==='gw'){const i=$('#sopainfo');if(i)i.innerHTML=infoSopa(z)}
  sujo()};
 L.onchange=ev=>{const el=ev.target,k=el.dataset.k;if(!k)return;
  if(k==='t'){z.t=el.value;voltaArtigo(z);if(!ICONICOS.includes(z.t)&&z.icone){if(z.area)z.r=z.area;delete z.icone}else if(ICONICOS.includes(z.t)&&!z.icone)paraIcone(z);if(z.t==='galeria'&&!z.fotos)z.fotos=[];if(z.t==='ligjogo'&&!z.jg)z.jg=JOGOS[0].id;if(z.t==='jogo'&&!z.j){z.j='sudoku';z.g={d:'',area:[0,0,1,1]}}if(z.t==='animacao'&&!z.a)z.a='surgir';if(z.t==='sondagem'&&!z.q)z.q='';sujo();desenharZonasEd();return ladoEd()}
  if(k==='jg'){z.jg=el.value;sujo();desenharZonasEd();ladoEd();return}
  if(k==='anim'||k==='a'||k==='j'){z[k]=el.value||undefined;if(k==='j'){z.g={area:[0,0,1,1]};if(z[k]==='termo')z.g.n=6;}sujo();desenharZonasEd();ladoEd();if(k==='a')preverAnim(z);if(k==='anim'&&z.anim&&z.tb)preverAnim(z);return}
  if(k==='aberta'){z.aberta=el.checked;sujo()}
  if(k==='icone'){if(el.checked)paraIcone(z);else{if(z.area)z.r=z.area;delete z.icone}sujo();desenharZonasEd()}
  if(k==='garea'){z.imgApp=el.value==='img';const j=(EZ.jogos||[]).find(x=>x.id===z.jogo);z.g.area=z.imgApp&&j?areaJogo(j):[0,0,1,1];sujo();desenharZonasEd();return ladoEd()}
  if(k==='jogo'){const j=(EZ.jogos||[]).find(x=>x.id===el.value);if(j){z.jogo=j.id;z.g=gDoJogo(j);if(!z.imgApp)z.g.area=[0,0,1,1];z.ti=j.nome||z.ti}else{delete z.jogo}sujo();desenharZonasEd();return ladoEd()}
  if(k==='gd'||k==='yt'||k==='tw')ladoEd()};
 L.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.acao;
  if(b.dataset.tipo){z.t=b.dataset.tipo;if(!ICONICOS.includes(z.t)&&z.icone){if(z.area)z.r=z.area;delete z.icone}else if(ICONICOS.includes(z.t)&&!z.icone)paraIcone(z);if(z.t==='galeria'){if(!z.fotos)z.fotos=[];if(/^(artigo|zona)(-\d+)?$/.test(z.id))z.id=novoId('galeria');EZ.nova=null}if(z.t==='ligjogo'){if(!z.jg)z.jg=JOGOS[0].id;if(/^(artigo|zona)(-\d+)?$/.test(z.id))z.id=novoId('jogo-'+z.jg);EZ.nova=null;if(z.ti||z.tx||z.tb){(EZ.bak=EZ.bak||new Map).set(z,{ti:z.ti,tx:z.tx,tb:z.tb});z.ti='';delete z.tx;delete z.tb}}if(z.t==='imagem'){(EZ.bak=EZ.bak||new Map).set(z,{ti:z.ti,tx:z.tx,tb:z.tb});z.ti='';delete z.tx;delete z.tb}voltaArtigo(z);if(z.t==='jogo'&&!z.j){z.j='sudoku';z.g={d:'',area:[0,0,1,1]}}if(z.t==='animacao'){z.a=z.a||'surgir';EZ.nova=null}if(z.t==='sondagem'&&!z.q)z.q='';if(z.t!=='artigo')EZ.nova=null;sujo();desenharZonasEd();ladoEd();if(z.t==='animacao')preverAnim(z);return}
  if(b.dataset.tirarf!=null){z.fotos.splice(+b.dataset.tirarf,1);sujo();desenharZonasEd();return ladoEd()}
  if(a==='fechar'){EZ.sel=null;desenharZonasEd();return ladoEd()}
  if(a==='apagar'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Tocar outra vez para apagar';return}EZ.e.zonas=EZ.e.zonas.filter(q=>q!==z);EZ.sel=null;sujo();contarMini();desenharZonasEd();return ladoEd()}
  if(a==='tb'){EZ.modoTb=z;EZ.desenhar=false;$('#ezpalco').classList.add('desenhar');aviso('Arrasta sobre o título na página.');return}
  if(a==='prever')return preverAnim(z);
  if(a==='graf'){b.disabled=true;try{let c={};try{c=await db.contagens(EZ.e.n)}catch(e){}const sv=(c[z.id]||{}).s||{},tot=Object.values(sv).reduce((x,y)=>x+y,0);
   const bl=await new Promise(r=>graficoCanva(z,sv,tot).toBlob(r,'image/png'));await baixar(bl,'grafico-'+slug(z.q||z.id).slice(0,40)+'.png');aviso(tot>=VOTOS_MIN?`Gráfico com os resultados reais (${tot} votos).`:`Gráfico de exemplo (${tot} ${tot===1?'voto':'votos'}; os reais saem a partir de ${VOTOS_MIN}).`)}catch(e){console.warn(e);aviso('Não foi possível criar a imagem.','err')}b.disabled=false;return}
  if(a==='fotos'||a==='word')return juntarFotos(z,a,b);
  if(a==='audio'){const i=document.createElement('input');i.type='file';i.accept='audio/*,.mp3,.m4a,.ogg,.wav';i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>45*1048576){aviso('O áudio tem mais de 45 MB. Reduz a qualidade ou corta-o.','err');return}
   b.disabled=true;b.textContent='A enviar…';try{z.audio=await db.subir(f,(f.name.split('.').pop()||'mp3').toLowerCase());sujo();ladoEd()}catch(e){console.warn(e);aviso('Não foi possível enviar o áudio.','err');b.disabled=false}};i.click();return}
  if(a==='semaudio'){delete z.audio;sujo();return ladoEd()}
  if(a==='semhq'){delete z.hq;sujo();return ladoEd()}
  if(a==='hq'){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;b.disabled=true;b.textContent='A enviar…';
   try{const g=await reduzir(f,3200,.9);z.hq=await db.subir(g,'jpg');sujo();ladoEd();aviso('Foto em alta qualidade carregada. Carrega em Guardar.')}catch(e){console.warn(e);aviso('Não foi possível enviar a foto.','err');b.disabled=false}};i.click();return}
  if(a==='lergrelha')return lerGrelha(z);
  if(a==='ocr')return lerOCRZona(z,b);
  if(a==='corrsopa'){const g=z.g,r=corrigirComPalavras(g.l,palavrasSopa(g));g.l=r.L;sujo();aviso(r.mudadas?`Corrigi ${r.mudadas} ${r.mudadas===1?'letra':'letras'} com as palavras.`:'Não encontrei correções seguras.',r.mudadas?'':'err');return ladoEd()}
  if(a==='solsopa')return verSolucaoSopa(z);
  if(a==='testar'){const ed=ED;ED=EZ.e;const d=DOC;DOC=EZ.doc;try{await abrirJogo(z)}finally{}const m=[...$$('.modal.aberto')].pop();if(m)m._fechar=()=>{ED=ed;DOC=d};return}
 };
}
async function juntarFotos(z,modoF,b){
 const i=document.createElement('input');i.type='file';i.multiple=true;i.accept=modoF==='word'?'.docx,.pptx,.xlsx,.odt':'image/*';
 i.onchange=async()=>{const fs=[...i.files];if(!fs.length)return;b.disabled=true;const t=b.textContent;z.fotos=z.fotos||[];let n=0;
  try{let imgs=[];if(modoF==='word'){for(const f of fs){const r=await lerOffice(f);imgs.push(...r.fotos.filter(x=>x.w).map(x=>x.blob))}}else imgs=fs;
   for(const im of imgs){if(z.fotos.length>=30)break;b.textContent=`A enviar ${++n} de ${imgs.length}…`;const g=await reduzir(im,1600,.85),m=await reduzir(g,480,.8);z.fotos.push({u:await db.subir(g,'jpg'),m:await db.subir(m,'jpg'),l:''})}
   sujo();aviso(n?`${n} ${n===1?'foto acrescentada':'fotos acrescentadas'}.`:'Não encontrei fotos.')}
  catch(e){console.warn(e);aviso(e.message==='antigo'?'Esse documento é do formato antigo (.doc): guarda-o como .docx.':'Não foi possível juntar as fotos.','err')}
  b.disabled=false;b.textContent=t;desenharZonasEd();ladoEd()};i.click();
}
/* palavras normalizadas (sem acentos nem espaços) */
const palavrasSopa=g=>(g.w||[]).map(w=>norm(w).toUpperCase().replace(/[^A-Z]/g,'')).filter(Boolean);
function infoSopa(z){const g=z.g||{},L=g.l||[],W=palavrasSopa(g);
 if(!L.length)return `<p class="nota">${z.porLer?'⏳ A app vai ler as letras da imagem…':'Ainda sem letras: carrega em <b>🔍 Ler as letras da imagem</b>.'}</p>`;
 const C=Math.max(...L.map(r=>r.length)),irr=L.some(r=>r.length!==C),dv=L.join('').replace(/[A-Z]/g,'').length;
 let h=`<p class="nota">Grelha de ${L.length}×${C} letras.${irr?' <b>Há filas com tamanhos diferentes.</b>':''}${dv?` <b>${dv} ${dv===1?'casa ficou':'casas ficaram'} por ler</b> (com «?» ou «·»): corrige à mão.`:''}</p>`;
 if(!W.length)return h+'<p class="msg">Escreve as palavras a encontrar.</p>';
 const falt=(g.w||[]).filter(w=>!posNaGrelha(L,norm(w).toUpperCase().replace(/[^A-Z]/g,'')));
 h+=falt.length?`<p class="msg err">${W.length-falt.length} de ${W.length} palavras encontradas na grelha. Faltam: <b>${falt.map(esc).join(', ')}</b>.</p><div class="acoes"><button class="btn sm" data-acao="corrsopa">🪄 Corrigir as letras com as palavras</button></div>`
  :`<p class="msg ok">✓ As ${W.length} palavras estão todas na grelha.</p>`;
 return h+`<div class="acoes"><button class="btn sm" data-acao="solsopa">👁 Ver a solução</button></div>`}
/* desenha a zona (a página recortada) num canvas com ~px de largura */
async function zonaCanvas(z,px){const pg=await EZ.doc.getPage(z.p),vp0=pg.getViewport({scale:1}),[x,y,w,h]=z.r,s=Math.min(8,px/(w*vp0.width)),vp=pg.getViewport({scale:s});
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*vp.width));c.height=Math.max(1,Math.round(h*vp.height));const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.translate(-x*vp.width,-y*vp.height);await pg.render({canvasContext:cx,viewport:vp}).promise;cx.setTransform(1,0,0,1,0,0);return c}
async function lerOCRZona(z,b){
 if(b){if(b.disabled)return;b.disabled=true}const txt=b?b.textContent:'',sopa=z.j==='sopa';
 const prog=(st,p)=>{if(b&&b.isConnected)b.textContent=(/load|initial|download/i.test(st)?'A preparar o leitor… ':'A ler… ')+Math.round((p||0)*100)+'%'};
 try{const c=await zonaCanvas(z,2000),r=await lerGrelhaImagem(c,sopa?'sopa':'sudoku',prog);z.g=z.g||{};z.g.area=r.area.map(v=>Math.round(v*10000)/10000);
  if(sopa){z.g.l=r.linhas;let msg=`Li uma grelha de ${r.R}×${r.C} letras.`;if(palavrasSopa(z.g).length){const k=corrigirComPalavras(z.g.l,palavrasSopa(z.g));z.g.l=k.L;if(k.mudadas)msg+=` Corrigi ${k.mudadas} com as palavras.`}aviso(msg+' Confirma e escreve as palavras.')}
  else{if(r.R!==9||r.C!==9)throw new Error(`Encontrei uma grelha de ${r.R}×${r.C}, não de 9×9.`);z.g.d=r.linhas.join('');aviso(`Li ${z.g.d.replace(/0/g,'').length} números. Confirma-os.`)}
  delete z.porLer;sujo();desenharZonasEd();if(EZ.sel===z)ladoEd()}
 catch(e){console.warn(e);aviso(e.message||'Não foi possível ler a imagem.','err');delete z.porLer;if(EZ&&EZ.sel===z)ladoEd()}
 if(b&&b.isConnected){b.disabled=false;b.textContent=txt}}
async function verSolucaoSopa(z){const g=z.g||{},L=g.l||[],R=L.length,C=R?Math.max(...L.map(r=>r.length)):0;if(!R)return;
 const c=await zonaCanvas(z,1100),x=c.getContext('2d'),a=g.area||[0,0,1,1],X=a[0]*c.width,Y=a[1]*c.height,cw=a[2]*c.width/C,ch=a[3]*c.height/R;
 const cores=['#e63946','#1d7fd8','#2a9d48','#f4a000','#8e44ad','#e76f51','#0e8f8f','#d81b60'],achadas=[];
 (g.w||[]).forEach((w0,k)=>{const w=norm(w0).toUpperCase().replace(/[^A-Z]/g,''),p=posNaGrelha(L,w);if(!p)return;achadas.push(w0);
  x.save();x.globalAlpha=.42;x.strokeStyle=cores[k%cores.length];x.lineCap='round';x.lineWidth=Math.min(cw,ch)*.78;x.beginPath();x.moveTo(X+(p.a[1]+.5)*cw,Y+(p.a[0]+.5)*ch);x.lineTo(X+(p.b[1]+.5)*cw,Y+(p.b[0]+.5)*ch);x.stroke();x.restore()});
 const url=c.toDataURL('image/png'),m=abrirModal(`<div class="pp-form"><h2>Solução: ${esc(z.ti||'Sopa de letras')}</h2><img src="${url}" alt="Solução da sopa de letras" style="width:100%;border-radius:8px;border:1px solid #ddd"><p class="nota">${achadas.length} de ${(g.w||[]).length} palavras: ${achadas.map(esc).join(' · ')}</p><div class="acoes"><button class="btn" id="solbx">⬇ Descarregar (PNG)</button><button class="btn" data-fechar>Fechar</button></div></div>`);
 m.querySelector('#solbx').onclick=()=>c.toBlob(bl=>baixar(bl,'solucao-'+slug(z.ti||'sopa')+'.png'),'image/png')}
async function lerGrelha(z){
 const p=await dadosPagina(z.p),[x,y,w,h]=z.r,W=p.W,H=p.H,X=x*W,Y=y*H,ZW=w*W,ZH=h*H;
 const pts=p.ch.filter(c=>c.x>=X&&c.x<=X+ZW&&c.y>=Y&&c.y<=Y+ZH);
 if((z.j||'sudoku')==='sudoku'){const g=Array(81).fill(0);pts.filter(c=>/[1-9]/.test(c.c)).forEach(c=>{const cc=Math.floor((c.x-X)/ZW*9),r=Math.floor((c.y-Y)/ZH*9);if(cc>=0&&cc<9&&r>=0&&r<9)g[r*9+cc]=+c.c});z.g={d:g.join(''),area:[0,0,1,1]};
  aviso(`Li ${g.filter(Boolean).length} números.`)}
 else{const L=pts.filter(c=>/[A-Za-zÀ-ÿ]/.test(c.c));if(!L.length){aviso('Não encontrei letras nesta zona.','err');return}const hm=L.map(c=>c.h).sort((a,b)=>a-b)[Math.floor(L.length/2)];
  const ys=agrupar(L.map(c=>c.y),hm*.35),xs=agrupar(L.map(c=>c.x),hm*.4),R=ys.length,C=xs.length;
  const lin=ys.map(yy=>{const a=Array(C).fill('·');L.filter(c=>Math.abs(c.y-yy)<hm*.35).forEach(c=>{let k=0,dm=1e9;xs.forEach((xx,i)=>{const d=Math.abs(xx-c.x);if(d<dm){dm=d;k=i}});a[k]=norm(c.c).toUpperCase()});return a.join('')});
  const cw=(xs[C-1]-xs[0])/Math.max(1,C-1),chh=(ys[R-1]-ys[0])/Math.max(1,R-1);
  z.r=[(xs[0]-cw/2)/W,(ys[0]-chh/2)/H,cw*C/W,chh*R/H].map(v=>Math.round(v*10000)/10000);
  const fora=p.linhas.filter(l=>!(l.y>Y&&l.y<Y+ZH&&l.x0>X-4&&l.x1<X+ZW+4)).map(l=>l.s).join(' ');
  const w=(z.g&&z.g.w&&z.g.w.length)?z.g.w:[...new Set(norm(fora).toUpperCase().split(/[^A-Z]+/).filter(q=>q.length>=3))].filter(q=>naGrelha(lin,q));
  z.g={l:lin,w,area:[0,0,1,1]};aviso(`Li uma grelha de ${R}×${C} letras e ${w.length} palavras.`)}
 sujo();desenharZonasEd();ladoEd();
}
function preverAnim(z){
 const pg=$('#ezpg');const r=z.t==='animacao'?z.r:z.tb,a=z.t==='animacao'?z.a:z.anim;if(!r)return;
 pg.querySelectorAll('.anim,.anim-capa').forEach(x=>x.remove());
 pg.insertAdjacentHTML('beforeend',`<div class="anim-capa on" style="left:${pct(r[0])};top:${pct(r[1])};width:${pct(r[2])};height:${pct(r[3])};background:#fff"></div><div class="anim a-${a} run" style="left:${pct(r[0])};top:${pct(r[1])};width:${pct(r[2])};height:${pct(r[3])};background-image:url('${EZ.bgUrl}');background-size:${(100/r[2]).toFixed(3)}% ${(100/r[3]).toFixed(3)}%;background-position:${r[2]<1?(r[0]/(1-r[2])*100).toFixed(3):0}% ${r[3]<1?(r[1]/(1-r[3])*100).toFixed(3):0}%"></div>`);
 setTimeout(()=>pg.querySelectorAll('.anim,.anim-capa').forEach(x=>x.remove()),5000);
}

/* ======================= MODERAÇÃO ======================= */
async function pModeracao(ver){
 ver=ver||'pend';const ns=PEDS.map(e=>e.n);
 pane().innerHTML=`<div class="pp-cab"><div><h2>Moderação</h2><p class="nota">Os comentários e as respostas só aparecem no jornal depois de aprovados. Os que têm palavrões ficam <b>retidos</b>.</p></div>
 <div class="seg"><button class="${ver==='pend'?'on':''}" data-v="pend">Por moderar</button><button class="${ver==='apr'?'on':''}" data-v="apr">Aprovados</button></div></div><div id="ml"><div class="carrega"><span class="roda"></span></div></div>`;
 pane().querySelector('.seg').onclick=ev=>{const b=ev.target.closest('[data-v]');if(b)pModeracao(b.dataset.v)};
 let l=[];try{l=(await db.comentarios({estados:ver==='pend'?['pendente','retido']:['aprovado']})).filter(c=>ns.includes(c.ed))}catch(e){$('#ml').innerHTML='<p class="msg err">Não foi possível carregar.</p>';return}
 const nomeZ=c=>{const e=PEDS.find(x=>x.n===c.ed),z=e&&(e.zonas||[]).find(q=>q.id===c.art);return z?(z.ti||z.q||c.art):c.art};
 $('#ml').innerHTML=l.length?l.map(c=>`<article class="mc${c.estado==='retido'?' ret':''}" data-id="${c.id}"><div class="mc-i"><span class="nota">N.º ${c.ed} · ${esc(nomeZ(c))} · ${c.tipo==='pergunta'?'resposta':'comentário'} · ${new Date(c.criado).toLocaleString('pt-PT',{dateStyle:'short',timeStyle:'short'})}${c.estado==='retido'?' · <b>retido (linguagem)</b>':''}</span>
  <b>${esc(c.nome||'Anónimo')}${c.turma?' · '+esc(c.turma):''}</b><p>${esc(c.texto)}</p></div><div class="mc-b">${ver==='pend'?`<button class="btn sm pri" data-m="aprovado">Aprovar</button><button class="btn sm" data-m="rejeitado">Rejeitar</button>`:'<button class="btn sm" data-m="rejeitado">Tirar do jornal</button>'}</div></article>`).join(''):`<p class="vazio">${ver==='pend'?'Não há nada por moderar. 🎉':'Ainda não há mensagens aprovadas.'}</p>`;
 $('#ml').onclick=async ev=>{const b=ev.target.closest('[data-m]');if(!b)return;const a=b.closest('.mc');b.disabled=true;try{await db.moderar(a.dataset.id,b.dataset.m);a.classList.add('saiu');setTimeout(()=>{a.remove();const ml=$('#ml');if(ml&&!ml.querySelector('.mc'))ml.innerHTML=`<p class="vazio">${ver==='pend'?'Não há nada por moderar. 🎉':'Ainda não há mensagens aprovadas.'}</p>`},300);contarPendentes()}catch(e){b.disabled=false;aviso('Não foi possível guardar.','err')}};
}

/* ======================= ESTATÍSTICAS ======================= */
/* de onde vieram os leitores (ligações com ?o=… dos botões de partilha e do Kit de redes) */
const NOMES_ORIGEM={whatsapp:'WhatsApp',facebook:'Facebook',instagram:'Instagram',x:'X',email:'Email',link:'Ligação copiada',cartaz:'Cartaz / QR',site:'Site da escola',qr:'Código QR (v1)',partilha:'Outras partilhas'};
function origensHTML(s){const o=(s.origens||[]).filter(x=>x.origem!=='app');if(!o.length)return '';const mx=Math.max(1,...o.map(x=>x.leitores));
 return `<h3>De onde vieram os leitores</h3><div class="tab"><table><thead><tr><th>Origem</th><th class="nu">Leitores</th><th class="nu">Aberturas</th><th></th></tr></thead><tbody>${o.map(x=>`<tr><td>${esc(NOMES_ORIGEM[x.origem]||x.origem)}</td><td class="nu">${x.leitores}</td><td class="nu">${x.visitas}</td><td style="width:40%"><span style="display:block;height:10px;border-radius:5px;background:var(--azul,#1f5fbf);width:${Math.round(x.leitores*100/mx)}%"></span></td></tr>`).join('')}</tbody></table></div>`}
async function pEstat(n){
 const l=PEDS.slice().sort((a,b)=>b.n-a.n);n=n||(l[0]&&l[0].n);
 pane().innerHTML=`<div class="pp-cab"><div><h2>Estatísticas de leitura${l.length?`<span class="so-imp"> · N.º ${n} ${esc((PEDS.find(x=>x.n===n)||{}).titulo||'')}</span>`:''}</h2><p class="nota">Leitores únicos (aparelhos), artigos abertos, reações, votos e jogos resolvidos. Sem nomes: só números.</p></div>
 ${l.length?`<div class="acoes"><select class="campo" id="sed" aria-label="Edição">${l.map(e=>`<option value="${e.n}"${e.n===n?' selected':''}>N.º ${e.n} ${esc(e.titulo||'')}</option>`).join('')}</select><button class="btn sm" onclick="window.print()">🖨 Relatório (PDF)</button></div>`:''}</div><div id="sc"></div>`;
 if(!l.length){$('#sc').innerHTML='<p class="vazio">Ainda não há edições.</p>';return}
 $('#sed').onchange=()=>pEstat(+$('#sed').value);
 const e=PEDS.find(x=>x.n===n);$('#sc').innerHTML='<div class="carrega"><span class="roda"></span></div>';
 let s,c,k;try{[s,c,k]=await Promise.all([db.estatisticas(n),db.contagens(n),db.aprovados(n)])}catch(err){console.warn(err);$('#sc').innerHTML='<p class="msg err">Não foi possível carregar as estatísticas.</p>';return}
 const ar=s.artigos||[],vis=z=>(ar.find(a=>a.artigo===z)||{});const ed=vis('_ed');
 const reac=z=>EMOJIS.reduce((t,[q])=>t+(((c[z]||{})['e:'+q]||{})['1']||0),0);
 const tReac=(e.zonas||[]).reduce((t,z)=>t+reac(z.id),0),tVotos=(e.zonas||[]).filter(z=>z.t==='sondagem').reduce((t,z)=>t+Object.values((c[z.id]||{}).s||{}).reduce((a,b)=>a+b,0),0),tJog=(e.zonas||[]).filter(z=>z.t==='jogo').reduce((t,z)=>t+(((c[z.id]||{}).j||{})['1']||0),0);
 const dias=s.dias||[],mx=Math.max(1,...dias.map(d=>d.n));
 $('#sc').innerHTML=`<div class="kpis"><div><b>${s.leitores||0}</b><span>leitores</span></div><div><b>${ed.leitores||0}</b><span>abriram o jornal</span></div><div><b>${s.visitas||0}</b><span>aberturas</span></div><div><b>${s.partilha||0}</b><span>vieram de partilhas</span></div><div><b>${tReac}</b><span>reações</span></div><div><b>${k.length}</b><span>mensagens aprovadas</span></div><div><b>${tVotos}</b><span>votos</span></div><div><b>${tJog}</b><span>jogos resolvidos</span></div></div>${origensHTML(s)}
 ${dias.length?`<h3>Por dia</h3><div class="dias" role="img" aria-label="Aberturas por dia">${dias.map(d=>`<div title="${d.dia}: ${d.n}"><i style="height:${Math.round(d.n/mx*100)}%"></i><span>${String(d.dia).slice(8,10)}/${String(d.dia).slice(5,7)}</span></div>`).join('')}</div>`:''}
 <h3>Por zona</h3><div class="tab"><table><thead><tr><th>Pág.</th><th>Zona</th><th>Leitores</th><th>Reações</th><th>Mensagens</th><th>Resultado</th></tr></thead><tbody>
 ${(e.zonas||[]).filter(z=>z.t!=='animacao'&&z.t!=='imagem').sort((a,b)=>a.p-b.p).map(z=>{const v=vis(z.id),cz=c[z.id]||{};let res='';
  if(z.t==='sondagem'){const sv=cz.s||{},tt=Object.values(sv).reduce((a,b)=>a+b,0);res=(z.o||[]).map((o,i)=>`${esc(o)}: <b>${tt?Math.round((sv[i]||0)*100/tt):0}%</b>`).join(' · ')+(tt?` (${tt})`:'')}
  if(z.t==='jogo')res=`${(cz.j||{})['1']||0} resolveram`;
  if(z.t==='artigo')res=EMOJIS.map(([q,em])=>((cz['e:'+q]||{})['1'])?em+((cz['e:'+q]||{})['1']):'').join(' ');
  return `<tr><td>${z.p}</td><td>${ICONE[z.t]} ${esc(z.ti||z.q||z.id)}</td><td>${v.leitores||0}</td><td>${z.t==='artigo'?reac(z.id):''}</td><td>${k.filter(x=>x.art===z.id).length||''}</td><td>${res}</td></tr>`}).join('')}</tbody></table></div>`;
}

/* ======================= PROFESSORES ======================= */
async function pProfs(){
 pane().innerHTML=`<div class="pp-cab"><div><h2>Professores do jornal</h2><p class="nota">Quem está nesta lista pode entrar no painel. Depois de acrescentar o email, cria o utilizador com o mesmo email no Supabase → Authentication → Users (com o email confirmado).</p></div></div>
 <form class="acoes" id="pf"><input class="campo" id="pe" type="email" placeholder="email@edu.azores.gov.pt" required style="max-width:340px"><button class="btn pri">Acrescentar</button></form><ul class="profs" id="pl"></ul>`;
 const lista=async()=>{try{const l=await db.professores();$('#pl').innerHTML=l.map(p=>`<li><span>${esc(p.email)}</span><button class="btn sm" data-tirar="${esc(p.email)}">Tirar</button></li>`).join('')}catch(e){$('#pl').innerHTML='<li class="msg err">Não foi possível carregar.</li>'}};
 $('#pf').onsubmit=async ev=>{ev.preventDefault();try{await db.addProfessor($('#pe').value.trim().toLowerCase());$('#pe').value='';lista()}catch(e){aviso('Não foi possível acrescentar.','err')}};
 $('#pl').onclick=async ev=>{const b=ev.target.closest('[data-tirar]');if(!b)return;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar';return}try{await db.tirarProfessor(b.dataset.tirar);lista()}catch(e){aviso('Não foi possível tirar.','err')}};
 lista();
}

/* ======================= AJUDA ======================= */
function pAjuda(){
 pane().innerHTML=`<div class="ajuda">${htmlNovidades(2)}<h2>Como fazer uma edição online</h2><ol class="passos">
 <li><b>Fazer o jornal no Canva</b>, como sempre (já não é preciso pôr códigos QR).</li>
 <li><b>Exportar em PDF Padrão</b> (Partilhar → Transferir → PDF Padrão). Assim o texto continua a ser texto e a app encontra as imagens e os jogos.</li>
 <li><b>Edições → Nova edição a partir do PDF</b>. Confirma o número e o período. A edição fica em <b>rascunho</b>.</li>
 <li><b>Imagens</b> são detetadas sozinhas ao carregar o PDF (sem o logótipo); confirma-as e apaga o que não interessar. Para as procurar outra vez: <b>🔍 Detetar imagens</b>.</li>
 <li><b>Artigos</b>: aparecem como o ícone <b>💬 Participa</b>, que arrastas para onde não tape nada.</li>
 <li><b>Marcar zonas</b> à mão: <b>＋ Desenhar zona</b> e arrastar sobre a página (o título e o texto vêm do PDF). Tipos:
  <ul><li><b>Artigo</b>: comentários (moderados), emojis, partilha, texto para ouvir, mais fotos, áudio da entrevista e vídeo do YouTube.</li>
  <li><b>Sondagem / pergunta</b>: «abre o jornal online e vota aqui». Com opções, aberta, ou as duas.</li>
  <li><b>Jogo</b>: sudoku ou sopa de letras, jogados por cima da grelha impressa. Ajusta a zona à grelha e carrega em <b>Ler da página</b>.</li>
  <li><b>Animação</b>: um título ou imagem ganha movimento (8 animações à escolha). Nos artigos, usa <b>Animar o título</b>.</li>
  <li><b>Áudio / vídeo</b>: um ícone ▶ sobre a página.</li></ul></li>
 <li><b>Guardar</b> e <b>Ver no jornal</b> para experimentar (como professor vês os rascunhos).</li>
 <li><b>Pôr no ar</b>. A app prepara as imagens de partilha (capa e artigos); dentro de uma hora as ligações curtas (…/e/N/) mostram-nas no WhatsApp e no Facebook.</li><li><b>📣 Kit de redes</b>: carrossel e stories para o Instagram/Facebook, textos prontos com ligações por rede e um calendário do período. Nas Estatísticas vês de que rede veio cada leitor.</li>
 <li>Durante as semanas seguintes: <b>Moderação</b> e <b>Estatísticas</b>.</li></ol>
 <h3>Fotos do Word</h3><p>Para tirar as fotografias dos documentos Word que os alunos enviam (também PowerPoint, Excel e LibreOffice), já com rodar, recortar e acertar a luz. Também podes juntar as fotos de um Word diretamente à galeria de um artigo.</p>
 <h3>Problemas frequentes</h3><ul><li><b>Não encontrou imagens nem jogos</b>: o PDF foi exportado como imagem (PDF Achatado). Exporta em PDF Padrão, ou desenha as zonas à mão.</li>
 <li><b>A zona do jogo não bate certo</b>: puxa os cantos até à linha de fora da grelha e volta a carregar em Ler da página.</li>
 <li><b>Trocar o PDF</b> (correções de última hora): as zonas ficam no mesmo sítio; confirma-as.</li></ul></div>`;
}

/* ======================= JOGOS CRIADOS NA APP ======================= */
/* gráfico de barras da sondagem em PNG transparente (2400 px) para pôr no Canva */
function graficoCanva(z,sv,tot){
 const o=z.o||[],real=tot>=VOTOS_MIN,W=2400,H=1500,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 let v;if(real)v=o.map((_,i)=>sv[i]||0);else{let h=0;for(const ch of String(z.id||z.q))h=(h*31+ch.charCodeAt(0))>>>0;const rnd=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296};v=o.map(()=>1+Math.round(rnd()*9))}
 const sum=v.reduce((a,b)=>a+b,0)||1,max=Math.max(...v)||1,F='"Source Sans 3","Source Sans Pro",system-ui,sans-serif';
 const top=150,base=H-330,n=o.length,gap=W*.04/Math.max(1,n/4),bw=(W-gap*(n+1))/n;
 x.strokeStyle='#1d1d1b';x.lineWidth=6;x.beginPath();x.moveTo(0,base+3);x.lineTo(W,base+3);x.stroke();
 o.forEach((t,i)=>{const X=gap+i*(bw+gap),bh=(base-top)*v[i]/max,Y=base-bh;
  x.fillStyle=real?CORES_GRAF[i%CORES_GRAF.length]:'#c9ced3';x.beginPath();x.roundRect?x.roundRect(X,Y,bw,bh,[22,22,0,0]):x.rect(X,Y,bw,bh);x.fill();
  if(real){x.fillStyle='#1d1d1b';x.font=`800 ${Math.min(110,bw*.32)}px ${F}`;x.textAlign='center';x.textBaseline='bottom';x.fillText(Math.round(v[i]*100/sum)+'%',X+bw/2,Y-18)}
  /* rótulo em até 2 linhas */
  let fs=Math.min(78,bw*.2);x.font=`700 ${fs}px ${F}`;const pal=String(t).split(/\s+/),L=[''];pal.forEach(w=>{const l=L[L.length-1];if(x.measureText((l?l+' ':'')+w).width>bw&&l&&L.length<2)L.push(w);else L[L.length-1]=(l?l+' ':'')+w});
  while(fs>30&&L.some(l=>x.measureText(l).width>bw)){fs-=4;x.font=`700 ${fs}px ${F}`}
  x.fillStyle='#1d1d1b';x.textAlign='center';x.textBaseline='top';L.forEach((l,k)=>x.fillText(l,X+bw/2,base+30+k*fs*1.15))});
 x.font=`600 64px ${F}`;x.fillStyle='#555';x.textAlign='center';x.textBaseline='bottom';x.fillText(real?`${tot} votos no jornal online`:'Vota no jornal online!',W/2,H-20);
 return c;
}
async function lerJogos(){try{const v=await db.definicao('jogos_v2');return v?(typeof v==='string'?JSON.parse(v):v):[]}catch(e){return []}}
async function gravarJogos(js){await db.setDefinicao('jogos_v2',JSON.stringify(js))}
async function pJogos(){
 const js=await lerJogos();
 pane().innerHTML=`<div class="pp-cab"><div><h2>Jogos</h2><p class="nota">Cria aqui o sudoku, a sopa de letras e as palavras cruzadas. Descarrega a imagem e põe-na no Canva, no sítio do jogo (como imagem, sem a recortar). Quando carregares o PDF, a app reconhece a imagem e o jogo fica a funcionar online, igual ao papel.</p></div>
 <button class="btn pri" id="jnovo">＋ Novo jogo</button></div>
 <div class="jlista">${js.length?js.slice().reverse().map(j=>`<article class="jc" data-id="${j.id}"><canvas data-prev="${j.id}"></canvas><div><button class="jnome" data-j="nome" title="Mudar o título" aria-label="Mudar o título: ${esc(j.nome||j.tipo)}">${esc(j.nome||j.tipo)} <span aria-hidden="true">✏️</span></button><div class="nota">${({sudoku:'Sudoku',sopa:'Sopa de letras',cruzadas:'Palavras cruzadas',xadrez:'Xadrez',termo:'Termo · '+esc(j.g.w)})[j.tipo]}${j.dif?' · '+({facil:'fácil',medio:'médio',dificil:'difícil'})[j.dif]:''}${j.ed?` · <b>no n.º ${j.ed}</b>`:' · à espera do PDF'}</div>
  <div class="acoes"><button class="btn sm pri" data-j="png">⬇ Imagem para o Canva</button>${j.tipo!=='sudoku'||1?'<button class="btn sm" data-j="texto">📋 Copiar o texto</button>':''}<button class="btn sm" data-j="sol">⬇ Solução</button><button class="btn sm perigo" data-j="apagar">Apagar</button></div></div></article>`).join(''):'<p class="vazio">Ainda não há jogos. Carrega em <b>Novo jogo</b>.</p>'}</div><p class="msg" id="jm" role="status"></p>`;
 js.forEach(j=>{const cv=pane().querySelector(`[data-prev="${j.id}"]`);if(!cv)return;const c=desenharJogo(j,{px:360,fundo:'#fff'});cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0)});
 $('#jnovo').onclick=()=>novoJogo();
 pane().querySelector('.jlista').onclick=async ev=>{const b=ev.target.closest('[data-j]');if(!b)return;const id=b.closest('.jc').dataset.id,j=js.find(x=>x.id===id),a=b.dataset.j,nome=slug(j.nome||j.tipo);
  if(a==='nome'){const inp=document.createElement('input');inp.className='campo jnome-in';inp.value=j.nome||'';inp.maxLength=60;inp.setAttribute('aria-label','Título do jogo');b.replaceWith(inp);inp.focus();inp.select();let feito=false;
   const gravar=async ok=>{if(feito)return;feito=true;const v=inp.value.trim();let r=null;if(ok&&v&&v!==j.nome){j.nome=v;try{await gravarJogos(js);r=['ok','Título mudado.']}catch(e){r=['err','Não foi possível guardar o título.']}}await pJogos();if(r){$('#jm').className='msg '+r[0];$('#jm').textContent=r[1]}};
   inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();gravar(true)}if(e.key==='Escape')gravar(false)};inp.onblur=()=>gravar(true);return}
  if(a==='png'){const c=desenharJogo(j,{px:2400});c.toBlob(bl=>baixar(bl,nome+'.png'),'image/png')}
  if(a==='sol'){const c=desenharJogo(j,{px:1600,sol:true,fundo:'#fff'});c.toBlob(bl=>baixar(bl,nome+'-solucao.png'),'image/png')}
  if(a==='texto'){try{await navigator.clipboard.writeText(textoJogo(j));$('#jm').className='msg ok';$('#jm').textContent='Texto copiado: cola-o numa caixa de texto do Canva.'}catch(e){prompt('Copia o texto:',textoJogo(j))}}
  if(a==='apagar'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar';return}await gravarJogos(js.filter(x=>x.id!==id));pJogos()}};
}
function novoJogo(){
 let j=null;
 const md=abrirModal(`<form class="pp-form" id="jf"><h2>Novo jogo</h2>
 <label>Tipo</label><select class="campo" id="jt"><option value="sudoku">Sudoku</option><option value="sopa">Sopa de letras</option><option value="cruzadas">Palavras cruzadas</option><option value="xadrez">Xadrez: mate num lance</option><option value="termo">Termo (palavra secreta)</option></select>
 <label>Nome</label><input class="campo" id="jn" placeholder="Ex.: Sudoku de Natal">
 <div id="jopc"></div><div class="jprev"><canvas id="jcv"></canvas></div><p class="msg" id="jmsg" role="status"></p>
 <div class="acoes"><button type="button" class="btn" id="jger">🎲 Gerar</button><button type="button" class="btn" data-fechar>Cancelar</button><button class="btn pri">Guardar</button></div></form>`);
 const q=s=>md.querySelector(s);
 const opc=()=>{const t=q('#jt').value;q('#jopc').innerHTML=t==='sudoku'?`<label>Dificuldade</label><select class="campo" id="jd"><option value="facil">Fácil</option><option value="medio" selected>Médio</option><option value="dificil">Difícil</option></select>`
  :t==='sopa'?`<label>Palavras <small>(uma por linha)</small></label><textarea class="campo" id="jw" rows="6" placeholder="NATAL\nCAGARRO\nESCOLA"></textarea><label>Dificuldade</label><select class="campo" id="jd"><option value="facil">Fácil (→ ↓)</option><option value="medio" selected>Médio (com diagonais)</option><option value="dificil">Difícil (também ao contrário)</option></select>
   <label>Tamanho (linhas × colunas)</label><div class="fl2"><input class="campo" id="jr" type="number" min="6" max="25" value="12"><input class="campo" id="jc" type="number" min="6" max="25" value="12"></div>`
  :t==='termo'?`<label>Palavra secreta <small>(4 a 7 letras; os acentos não contam)</small></label><input class="campo mono" id="jtw" maxlength="7" placeholder="CALHA" style="text-transform:uppercase">
   <label>Dica <small>(opcional)</small></label><input class="campo" id="jtd" placeholder="Ex.: tem a ver com o Natal">
   <label>Tentativas</label><select class="campo" id="jtn"><option>5</option><option selected>6</option><option>7</option></select>
   <p class="nota">No papel sai a grelha vazia com as regras; joga-se no jornal online, por cima da grelha.</p>`
  :t==='xadrez'?`<label>Problema</label><select class="campo" id="jx"><option value="">Montar eu (FEN)</option>${XADREZ_PROBLEMAS.map((p,i)=>`<option value="${i}"${i===0?' selected':''}>${esc(p.nome)}</option>`).join('')}</select>
   <label>Posição (FEN) <small>— monta-a em <a href="https://lichess.org/editor" target="_blank" rel="noopener">lichess.org/editor</a> e copia o FEN</small></label><input class="campo mono" id="jf2" value="${XADREZ_PROBLEMAS[0].fen}">
   <label>Solução <small>(casa de partida e de chegada, ex.: a1a8; várias separadas por vírgula)</small></label><input class="campo mono" id="js2" value="${XADREZ_PROBLEMAS[0].s.join(',')}">
   <p class="nota">Jogam as brancas. A app só aceita como certo o lance (ou lances) da solução.</p>`
  :`<label>Palavras e pistas <small>(uma por linha: PALAVRA - pista)</small></label><textarea class="campo" id="jw" rows="8" placeholder="CAGARRO - Ave marinha que passa o verão nos Açores\nCALHETA - Vila da nossa escola"></textarea>`;j=null;q('#jcv').width=0};
 const gerar=()=>{const t=q('#jt').value,m=q('#jmsg');m.className='msg';
  if(t==='sudoku')j={tipo:t,dif:q('#jd').value,g:gerarSudoku(q('#jd').value)};
  else if(t==='sopa'){const ws=q('#jw').value.split('\n').map(s=>s.trim()).filter(Boolean);if(new Set(ws.map(palavraJogo).filter(w=>w.length>=2)).size<2){m.className='msg err';m.textContent='Escreve pelo menos duas palavras diferentes (com 2 letras ou mais).';return}
   const g=gerarSopa(ws,q('#jd').value,Math.min(25,+q('#jr').value||0),Math.min(25,+q('#jc').value||0));j={tipo:t,dif:q('#jd').value,g};if(g.fora.length){m.className='msg err';m.textContent='Não couberam: '+g.fora.join(', ')+'. Aumenta a grelha.'}}
  else if(t==='termo'){const w=palavraJogo(q('#jtw').value);if(w.length<4||w.length>7){m.className='msg err';m.textContent='A palavra tem de ter entre 4 e 7 letras.';return}
   j={tipo:t,g:{w,n:+q('#jtn').value,dica:q('#jtd').value.trim()}}}
  else if(t==='xadrez'){const f=fenCasas(q('#jf2').value.trim()),sol=q('#js2').value.toLowerCase().split(/[,;\s]+/).map(x=>x.replace(/[^a-h1-8]/g,'')).filter(Boolean);
   if(!f){m.className='msg err';m.textContent='O FEN não é válido (copia a primeira parte do FEN, ex.: 7k/6pp/8/8/8/8/5K2/R7).';return}
   if(!sol.length||!sol.every(lanceValido)){m.className='msg err';m.textContent='Escreve a solução assim: a1a8.';return}
   const a=casaIdx(sol[0].slice(0,2));if(!f[a]||f[a]==='.'||f[a]!==f[a].toUpperCase()){m.className='msg err';m.textContent='Na casa '+sol[0].slice(0,2)+' não há uma peça branca.';return}
   const fim=f.split('');fim[casaIdx(sol[0].slice(2))]=fim[a];fim[a]='.';j={tipo:t,g:{f,s:sol,fim:fim.join('')}}}
  else{const it=q('#jw').value.split('\n').map(s=>s.split(/\s+[-–:]\s+/)).filter(x=>palavraJogo(x[0]).length>=2).map(x=>({w:x[0],p:x.slice(1).join(' - ')}));if(it.length<2){m.className='msg err';m.textContent='Escreve pelo menos duas palavras com pista.';return}
   const g=gerarCruzadas(it);j={tipo:t,g};if(g.fora.length){m.className='msg err';m.textContent='Não consegui cruzar: '+g.fora.join(', ')+'. Gera outra vez ou acrescenta palavras.'}else if(it.some(x=>!x.p)){m.textContent='Há palavras sem pista.'}}
  const c=desenharJogo(j,{px:600,fundo:'#fff'}),cv=q('#jcv');cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);if(m.className==='msg')m.textContent='Não gostaste? Carrega outra vez em Gerar.'};
 q('#jt').onchange=opc;md.addEventListener('input',ev=>{if(['jtw','jtd','jtn','jf2','js2'].includes(ev.target.id))j=null});/* termo e xadrez: guardar o que está escrito, não o do último «Gerar» */
 md.addEventListener('change',ev=>{if(ev.target.id==='jx'&&ev.target.value!==''){const p=XADREZ_PROBLEMAS[+ev.target.value];q('#jf2').value=p.fen;q('#js2').value=p.s.join(',');if(!q('#jn').value)q('#jn').placeholder=p.nome;gerar()}});q('#jger').onclick=gerar;opc();
 q('#jf').onsubmit=async ev=>{ev.preventDefault();if(!j)gerar();if(!j)return;j.id=rid();j.nome=q('#jn').value.trim()||q('#jn').placeholder&&q('#jn').placeholder!=='Ex.: Sudoku de Natal'&&q('#jn').placeholder||({sudoku:'Sudoku',sopa:'Sopa de letras',cruzadas:'Palavras cruzadas',xadrez:'Mate num lance',termo:'Termo'})[j.tipo];j.criado=new Date().toISOString();
  try{const js=await lerJogos();js.push(j);await gravarJogos(js);fecharModal(md);pJogos()}catch(e){console.warn(e);q('#jmsg').className='msg err';q('#jmsg').textContent='Não foi possível guardar.'}};
}

/* Confirma se a conta é de professor. Logo a seguir a entrar, o pedido pode sair ainda com a sessão anterior (401):
   chama a função diretamente com o token novo e tenta outra vez. Devolve true, false ou null (sem resposta). */
let DIAG='';
async function eProfessor(sess){
 for(let k=0;k<3;k++){
  try{const tok=sess&&sess.access_token||(await db.cl.auth.getSession()).data.session?.access_token;
   let cl='';try{const c=JSON.parse(atob(tok.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));const h=JSON.parse(atob(tok.split('.')[0].replace(/-/g,'+').replace(/_/g,'/')));cl=`alg=${h.alg} role=${c.role} anon=${c.is_anonymous} aal=${c.aal} exp=${new Date(c.exp*1000).toLocaleTimeString('pt-PT')}`}catch(e){cl='token='+(tok?String(tok).slice(0,12)+'…':'vazio')}
   const r=await fetch(CONFIG.supabaseUrl+'/rest/v1/rpc/e_professor',{method:'POST',headers:{apikey:CONFIG.supabaseKey,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:'{}'});
   if(r.ok)return (await r.json())===true;DIAG=`[${r.status} ${(await r.text()).slice(0,120)} | ${cl}]`;console.warn('e_professor',DIAG)}catch(e){DIAG='['+e.message+']';console.warn(e)}
  await sleep(600)}
 return null;
}

function htmlNovidades(n){return `<section class="novid"><h2>Novidades <small>versão ${VERSAO}</small></h2>${NOVIDADES.slice(0,n||99).map(([v,d,l])=>`<h3>${v} <small>${d}</small></h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</section>`}
function verNovidades(){abrirModal(`<div class="pp-form">${htmlNovidades()}<div class="acoes"><button class="btn" data-fechar>Fechar</button></div></div>`)}

/* estado do servidor no painel: verde = tudo bem; vermelho = sessões recusadas (ver AJUDA_SERVIDOR) */
async function mostrarSaude(abrir){
 if(modo!=='online'){const b=$('#psaude');if(b){b.className='saude demo';b.title='Modo de demonstração'}return}
 const b=$('#psaude');if(b){b.className='saude a';b.title='A verificar…'}
 await verificarServidor();if(!b||!b.isConnected)return;
 b.className='saude '+(SAUDE.ok?'ok':'mal');b.textContent=SAUDE.ok?'● Servidor OK':'● Servidor com problemas';b.title=SAUDE.ok?'O Supabase está a aceitar a sessão':'Clica para ver como resolver';
 let f=$('#pfalha');if(!SAUDE.ok){if(!f){f=document.createElement('div');f.id='pfalha';f.className='pp-erro';$('.pp-tabs').before(f)}
  f.innerHTML=`⚠️ ${esc(AJUDA_SERVIDOR)} <button class="btn sm" id="pfrep">Verificar outra vez</button> <small>(${esc(SAUDE.motivo+': '+(SAUDE.det||''))})</small>`;$('#pfrep').onclick=()=>mostrarSaude(true)}
 else if(f)f.remove();
 if(abrir&&SAUDE.ok)aviso('O servidor está a funcionar.');
}

/* Ao desenhar uma zona à mão: o título (a letra maior lá dentro) e o texto vêm do PDF; o professor corrige o que quiser */
async function preencherDoPDF(z){
 try{const p=await dadosPagina(z.p);if(z.t!=='artigo')return;/* entretanto passou a imagem, ligação a jogo…: o título do PDF não serve */const [x,y,w,h]=z.r,X=x*p.W,Y=y*p.H,X2=X+w*p.W,Y2=Y+h*p.H;
  const L=p.linhas.filter(l=>{const cx=(l.x0+l.x1)/2,cy=l.y-l.h/2;return cx>=X&&cx<=X2&&cy>=Y&&cy<=Y2});if(!L.length)return;
  const hmax=Math.max(...L.map(l=>l.h)),tit=L.filter(l=>l.h>=hmax*.9),corpo=L.filter(l=>l.h<hmax*.9);
  if(!z.ti){z.ti=tit.map(l=>l.s).join(' ').replace(/\s+/g,' ').trim().slice(0,160);const id=novoId(z.ti||'zona');z.id=id}
  if(!z.tx&&corpo.length)z.tx=juntarTexto(corpo);
  if(!z.tb&&tit.length){const b=[Math.min(...tit.map(l=>l.x0)),Math.min(...tit.map(l=>l.y-l.h*.95)),Math.max(...tit.map(l=>l.x1)),Math.max(...tit.map(l=>l.y+l.h*.25))];z.tb=[b[0]/p.W,b[1]/p.H,(b[2]-b[0])/p.W,(b[3]-b[1])/p.H].map(v=>Math.round(v*10000)/10000)}
  if(EZ.sel===z){desenharZonasEd();ladoEd()}}catch(e){console.warn(e)}
}

/* vídeo MP4 de uma página animada no Canva: passa no jornal online quando a página aparece */
function animCanva(acao,b){
 const pg=EZ.pag;EZ.e.anims=EZ.e.anims||{};
 if(acao==='tirar'){delete EZ.e.anims[pg];sujo();return ladoEd()}
 const i=document.createElement('input');i.type='file';i.accept='video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm';
 i.onchange=async()=>{const f=i.files[0];if(!f)return;const m=$('#ezam');if(f.size>48*1048576){m.className='msg err';m.textContent='O vídeo tem mais de 48 MB. No Canva, exporta só esta página e em qualidade 720p.';return}
  b.disabled=true;m.className='msg';m.textContent='A enviar o vídeo ('+(f.size/1048576).toFixed(1).replace('.',',')+' MB)…';
  try{const ext=(f.name.split('.').pop()||'mp4').toLowerCase();EZ.e.anims[pg]=await db.subir(f,ext);sujo();ladoEd();aviso('Vídeo da página '+pg+' carregado. Carrega em Guardar.')}
  catch(e){console.warn(e);m.className='msg err';m.textContent='Não foi possível enviar o vídeo.';b.disabled=false}};i.click();
}

/* procura jogos (imagens da app e grelhas de texto) nas páginas pedidas; acrescenta as zonas novas e
   tira as zonas de imagem detetadas que estavam por cima de um jogo. Devolve quantos acrescentou. */
async function jogosNasPaginas(pags,P){
 const js=(EZ.jogos||[]);pags.forEach(p=>{delete p.jogosImg;delete p.quaseJogo;delete p.grelhaExt});
 try{await encontrarJogosImg(EZ.doc,pags,js.filter(j=>!j.ed||j.ed===EZ.e.n))}catch(e){console.warn(e)}
 try{const outros=js.filter(j=>j.ed&&j.ed!==EZ.e.n);if(outros.length){const Q=pags.map(p=>({n:p.n,W:p.W,H:p.H,imgs:p.imgs}));await encontrarJogosImg(EZ.doc,Q,outros);Q.forEach((q,k)=>{if(q.quaseJogo)pags[k].quaseJogo=(pags[k].quaseJogo||[]).concat(q.quaseJogo)})}}catch(e){console.warn(e)}
 try{await marcarImagensJogo(EZ.doc,pags)}catch(e){console.warn(e)}
 let ac=0;
 for(const p of pags){let novos=[];try{novos=detetarJogos(p,P)}catch(e){console.warn(e)}
  novos.forEach(z=>{if(EZ.e.zonas.some(o=>o.p===z.p&&o.t==='jogo'&&sobrepoe(o.r,z.r)>.5))return;z.id=novoId(z.ti+'-p'+z.p);EZ.e.zonas.push(z);ac++;if(z.jogo){const j=js.find(x=>x.id===z.jogo);if(j)j.ed=EZ.e.n}});
  zonasGrelhaExt([p],EZ.e.zonas).forEach(z=>{z.id=novoId(slug(z.ti)+'-p'+z.p);EZ.e.zonas.push(z);ac++});
  const J=EZ.e.zonas.filter(z=>z.p===p.n&&z.t==='jogo');
  EZ.e.zonas=EZ.e.zonas.filter(z=>!(z.p===p.n&&z.t==='imagem'&&z.auto&&(J.some(o=>sobrepoe(o.r,z.r)>.3)||(p.quaseJogo||[]).some(q=>sobrepoe([q[0]/p.W,q[1]/p.H,(q[2]-q[0])/p.W,(q[3]-q[1])/p.H],z.r)>.5))))}
 return ac;
}
async function detetarJogosPagina(){
 const b=$('#ezjog'),pag=EZ.pag;b.disabled=true;b.textContent='A procurar…';
 try{for(let i=1;i<=EZ.doc.numPages;i++)await dadosPagina(i);const P=Object.values(EZ.P).sort((a,b)=>a.n-b.n);
  const ac=await jogosNasPaginas([EZ.P[pag]],P);
  aviso(ac?`Encontrei ${ac} ${ac===1?'jogo':'jogos'} nesta página: confirma a grelha e os dados.`:'Não encontrei jogos novos nesta página.');if(ac){sujo();contarMini();desenharZonasEd();ladoEd()}}
 catch(e){console.warn(e);aviso('Não foi possível procurar.','err')}b.disabled=false;b.textContent='🧩 Detetar jogos nesta página'}
