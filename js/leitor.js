/* Repórter da Calheta · Participa 2.0 — leitor do jornal em folhear (pdf.js + StPageFlip) */
'use strict';
let EDS=[],ED=null,DOC=null,NP=0,RATIO=1.414,FLIP=null,CUR=0,MODO_PAG=LS.get('p2-modo','auto'),DUPLA=false,PW=300,PH=420;
let CONT={},MEUS={},COMS=[],ZOOM=1,PRIMEIRA_ROTA=true,ABRIR_N=0,DOC_K='';
const IMG=new Map(),COR=new Map();   // páginas desenhadas (chave "i@largura") e cor do papel de cada página
const VISTAS=new Set();
/* De onde veio o leitor: ligações partilhadas com ?o=whatsapp, ?o=facebook… (e o fbclid que o Facebook junta às ligações).
   Lê-se uma vez e tira-se da barra de endereço, para quem voltar a partilhar não levar a origem de outra pessoa. */
const ORIGENS=['whatsapp','facebook','instagram','x','email','link','cartaz','site','qr'];
const ORIGEM=(()=>{try{const u=new URL(location.href),q=u.searchParams;let o=(q.get('o')||'').toLowerCase();if(!ORIGENS.includes(o))o=q.has('fbclid')?'facebook':'';
 if(q.has('o')||q.has('fbclid')){const r=u.search.slice(1).split('&').filter(x=>x&&!/^(o|fbclid)(=|$)/.test(x)).join('&');history.replaceState(null,'',u.pathname+(r?'?'+r:'')+u.hash)}return o}catch(e){return ''}})();

/* ---------- rotas ---------- */
function rota(){
 let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
 if(h==='painel'||h.startsWith('painel'))return abrirPainel();
 fecharPainelProf();fecharGrelha();
 if(h==='arquivo')return verArquivo();
 if(h==='acessibilidade')return verAcessibilidade();
 if(h==='jogos')return verJogos();
 const m=h.match(/^n(\d+)(?:\/p(\d+))?(?:\/([\w-]+))?$/);
 if(m)return abrirEdicao(Number(m[1]),m[2]?Number(m[2]):null,m[3]||null);
 const vis=visiveis();
 if(vis.length)return abrirEdicao(vis[vis.length-1].n,null,null);
 abrirEdicao(null,null,null);
}
function visiveis(){return EDS.filter(e=>prof||e.pub!==false)}

async function iniciar(){
 await ligar();
 document.documentElement.classList.toggle('demo',modo!=='online');
 await carregarEdicoes();
 window.addEventListener('hashchange',rota);
 setTimeout(async()=>{await verificarServidor();if(!SAUDE.ok&&ED){const f=$('#faixa');f.hidden=false;f.textContent=prof?'⚠️ '+AJUDA_SERVIDOR:'As reações, votos e comentários não estão a funcionar neste browser. Se usas um bloqueador de anúncios (AdGuard, uBlock…), põe este site nas exceções. Podes continuar a ler o jornal.'}},1500);
 window.addEventListener('resize',debounce(()=>{if($('#lat.aberto')){const l=window.innerWidth>=900;document.body.classList.toggle('lat-lado',l);document.body.classList.toggle('lat-baixo',!l)}if(ED&&!$('#app').hidden&&!$('#painelprof:not([hidden])'))montarLivro()},180));
 document.addEventListener('keydown',teclas);
 document.addEventListener('fullscreenchange',()=>{document.body.classList.toggle('fs',!!document.fullscreenElement);setTimeout(montarLivro,120)});
 rota();
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
async function carregarEdicoes(){
 try{EDS=await db.edicoes()}catch(e){console.warn(e);EDS=[]}
 if(!EDS.some(e=>e.pub!==false)||modo!=='online'){const ex=await edicaoExemplo();if(ex&&!EDS.some(e=>e.n===ex.n))EDS.push(ex)}
 EDS.sort((a,b)=>a.n-b.n);
}
function debounce(f,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}}

/* ---------- abrir uma edição ---------- */
async function abrirEdicao(n,pag,zid){
 const e=n!=null?EDS.find(x=>x.n===n):null,h0=location.href;
 /* ligação só com o artigo (…/e/<N>/<zona>/ antes de a página de partilha existir): abre na página da zona */
 if(e&&zid&&!pag){const z0=(e.zonas||[]).find(x=>x.id===zid);if(z0&&z0.p)pag=z0.p}
 /* janelas abertas (galeria, imagem ampliada…) são da edição anterior: fecham-se (o fecho não pode mexer na ligação pedida) */
 $$('.modal.aberto').forEach(fecharModal);
 const app=$('#app');app.hidden=false;$('#arquivo').hidden=true;$('#pagina-info').hidden=true;
 if(!e){mostrarErro(EDS.length?'Esta edição não existe.':'Ainda não há edições do jornal online.');return}
 if(e.pub===false&&!prof){mostrarErro('Este número ainda não saiu. Volta daqui a uns dias!');return}
 const mesma=DOC&&DOC_K===e.n+'|'+e.pdf,tk=++ABRIR_N;
 /* outra edição: o livro, o painel lateral e o zoom da anterior saem já (senão as setas e o contador mexem no livro antigo enquanto o PDF novo carrega, e a nova abria na página onde ia a antiga) */
 if(!mesma){fecharLateral();if(ZOOM>1)fecharZoom();if(FLIP){try{FLIP.destroy()}catch(er){}FLIP=null}$('#contador').textContent='–'}
 history.replaceState(null,'',h0);
 ED=e;document.title='Repórter da Calheta · n.º '+e.n+(e.titulo?' · '+e.titulo:'');
 $('#ed-titulo').textContent='N.º '+e.n+(e.titulo?' · '+e.titulo:'');
 $('#faixa').hidden=!(e.pub===false||e.exemplo||modo==='erro');
 $('#faixa').textContent=modo==='erro'?'Sem ligação ao servidor: as reações e os comentários não ficam guardados. Tenta mais tarde.':e.pub===false?'Rascunho: só os professores veem esta edição.':'Edição de exemplo: as edições verdadeiras aparecem aqui quando forem postas no ar.';
 if(!mesma){
  $('#livro').innerHTML='<div class="carrega"><span class="roda"></span>A abrir o jornal…</div>';
  IMG.forEach(u=>URL.revokeObjectURL(u));IMG.clear();COR.clear();VISTAS.clear();FILA.length=0;
  try{const lib=await pdfLib(),d=await lib.getDocument({url:await urlMedia(e.pdf),disableAutoFetch:false}).promise;if(tk!==ABRIR_N){d.destroy();return}
   if(DOC)DOC.destroy();DOC=d;IMG.forEach(u=>URL.revokeObjectURL(u));IMG.clear();COR.clear();FILA.length=0;DOC_K='';NP=DOC.numPages;const p1=await DOC.getPage(1),vp=p1.getViewport({scale:1});RATIO=vp.height/vp.width;DOC_K=e.n+'|'+e.pdf;if(tk!==ABRIR_N)return}
  catch(err){console.warn(err);if(tk===ABRIR_N)mostrarErro('Não foi possível abrir o PDF desta edição. Verifica a ligação à internet e tenta outra vez.');return}
  CUR=Math.max(0,Math.min(NP-1,(pag||1)-1));
  carregarInteracoes();
 }else if(pag){CUR=Math.max(0,Math.min(NP-1,pag-1));if(FLIP){try{FLIP.destroy()}catch(e){}FLIP=null}}
 montarLivro();
 if(zid){const z=(ED.zonas||[]).find(x=>x.id===zid),o=PRIMEIRA_ROTA?(ORIGEM||'partilha'):'app';if(z&&z.t!=='animacao')setTimeout(()=>z.t==='imagem'?ampliarImagem(z):abrirZona(z,o),350)}
 if(PRIMEIRA_ROTA||!mesma)registar('_ed',PRIMEIRA_ROTA?(ORIGEM||(zid?'partilha':'app')):'app');
 PRIMEIRA_ROTA=false;
}
async function carregarInteracoes(){
 if(!ED||ED.exemplo&&modo==='online'){CONT={};MEUS={};COMS=[];return}
 const n=ED.n;
 try{const [c,m,k]=await Promise.all([db.contagens(n),db.meus(n),db.aprovados(n)]);if(!ED||ED.n!==n)return;CONT=c;MEUS=m;COMS=k;atualizarPilulas()}catch(e){console.warn(e)}
}
function registar(z,origem){if(!ED||ED.exemplo&&modo==='online')return;const k=ED.n+'|'+z;if(sessionStorage.getItem('p2v'+k))return;try{sessionStorage.setItem('p2v'+k,1)}catch(e){}db.visita(ED.n,z,origem||'app').catch(()=>{})}
function mostrarErro(t){ABRIR_N++;if(FLIP){try{FLIP.destroy()}catch(e){}FLIP=null}if(ZOOM>1)fecharZoom();fecharLateral();ED=null;$('#ant').disabled=$('#seg').disabled=true;$('#faixa').hidden=modo!=='erro';$('#livro').innerHTML=`<div class="carrega erro"><p>${esc(t)}</p><p><a class="btn" href="#arquivo">Ver todas as edições</a></p></div>`;$('#contador').textContent='–'}

/* ---------- montar o livro (StPageFlip) ---------- */
function medidas(){
 const st=$('#palco'),W=st.clientWidth-24,H=st.clientHeight-(window.innerWidth<620?78:92);
 const dupla=MODO_PAG==='dupla'||(MODO_PAG==='auto'&&W/H>1.05&&W>=640);
 let ph=dupla?Math.min(H,(W/2)*RATIO):Math.min(H,W*RATIO);
 ph=Math.max(200,Math.floor(ph));
 return {dupla:dupla&&NP>1,pw:Math.floor(ph/RATIO),ph};
}
function montarLivro(){
 if(!DOC||!ED||DOC_K!==ED.n+'|'+ED.pdf)return; /* PDF da edição ainda a carregar */
 const {dupla,pw,ph}=medidas();DUPLA=dupla;PW=pw;PH=ph;
 if(FLIP){try{CUR=FLIP.getCurrentPageIndex()}catch(e){}try{FLIP.destroy()}catch(e){}FLIP=null}
 const host=$('#livro');host.innerHTML='';
 const bk=document.createElement('div');bk.id='bk';bk.style.width=(dupla?pw*2:pw)+'px';bk.style.height=ph+'px';host.appendChild(bk);
 host.style.setProperty('--pw',pw+'px');
 for(let i=0;i<NP;i++)bk.appendChild(criarPagina(i,pw,ph));
 FLIP=new St.PageFlip(bk,{width:pw,height:ph,size:'fixed',showCover:true,usePortrait:!dupla,mobileScrollSupport:false,maxShadowOpacity:.35,flippingTime:650,startPage:CUR,drawShadow:true,showPageCorners:false,autoSize:false});
 FLIP.loadFromHTML(bk.querySelectorAll('.pagina'));
 FLIP.on('flip',ev=>{CUR=ev.data;depoisDeVirar()});
 FLIP.on('changeState',ev=>{host.classList.toggle('a-virar',ev.data!=='read')});
 if(typeof ZA!=='undefined'&&ZA)$$(`.zn[data-z="${CSS.escape(ZA.id)}"]`).forEach(b=>b.classList.add('ativa'));
 depoisDeVirar();
 if(ZOOM>1)abrirZoom();
}
function visiveisAgora(){if(!DUPLA||CUR===0)return [CUR];const a=CUR%2===1?CUR:CUR-1;return [a,a+1].filter(i=>i>=0&&i<NP)}
function depoisDeVirar(){
 const v=visiveisAgora();
 const t=(v.length>1?(v[0]+1)+'–'+(v[1]+1):(v[0]+1))+' / '+NP;$('#contador').textContent=t;$('#contador').setAttribute('aria-label','Página '+t.replace('/','de')+' (escolher a página)');
 $('#ant').disabled=CUR<=0;$('#seg').disabled=v[v.length-1]>=NP-1;
 const want=new Set();v.forEach(i=>{for(let d=-2;d<=3;d++)if(i+d>=0&&i+d<NP)want.add(i+d)});
 [...want].sort((a,b)=>Math.abs(a-v[0])-Math.abs(b-v[0])).forEach(i=>{pedirPagina(i,larguraRender());});
 v.forEach(i=>{animarPagina(i);if(!VISTAS.has(i)){VISTAS.add(i);$$(`.pagina[data-i="${i}"] .zn`).forEach(z=>{z.classList.remove('pisca');void z.offsetWidth;z.classList.add('pisca')})}});
 if(ED&&!$('#lat.aberto'))history.replaceState(null,'','#n'+ED.n+'/p'+(v[0]+1));
 if(ZOOM>1)abrirZoom();
}
const larguraRender=()=>Math.min(2400,Math.round(PW*Math.min(2.5,(window.devicePixelRatio||1))*1.05));

function criarPagina(i,pw,ph){
 const d=document.createElement('div');d.className='pagina';d.dataset.i=i;d.dataset.density='soft';
 d.innerHTML=`<div class="papel"><img class="pimg" alt="Página ${i+1} do jornal" draggable="false">${ED.anims&&ED.anims[i+1]?`<video class="pvid" muted playsinline preload="none" aria-hidden="true" data-src="${esc(ED.anims[i+1])}"></video>`:''}<div class="al"></div><div class="zl"></div><div class="il"></div></div>`;
 const k=chaveImg(i);if(k){d.querySelector('.pimg').src=IMG.get(k);d.classList.add('pronta')}
 preencherZonas(d,i,false);
 return d;
}
function chaveImg(i){let best=null,bw=0;IMG.forEach((u,k)=>{const [p,w]=k.split('@').map(Number);if(p===i&&w>bw){bw=w;best=k}});return best}

/* fila de desenho das páginas (uma de cada vez, a mais perto primeiro) */
const FILA=[];let aDesenhar=false;
function pedirPagina(i,w){const k=i+'@'+w;if(IMG.has(k)){mostrarImg(i,k);return}if(FILA.some(x=>x.k===k))return;FILA.push({i,w,k});correrFila()}
async function correrFila(){if(aDesenhar)return;aDesenhar=true;
 while(FILA.length){const {i,w,k}=FILA.shift();if(IMG.has(k))continue;try{const u=await desenhar(i,w);IMG.set(k,u);mostrarImg(i,k)}catch(e){console.warn(e)}}
 aDesenhar=false}
async function desenhar(i,w,tipo){
 const doc=DOC;if(!doc)throw new Error('sem PDF');
 const pg=await doc.getPage(i+1),vp0=pg.getViewport({scale:1}),s=w/vp0.width,vp=pg.getViewport({scale:s});
 const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 await pg.render({canvasContext:x,viewport:vp}).promise;
 /* entretanto abriu-se outra edição: esta página é do PDF antigo e não pode entrar na nova (2.15.1) */
 if(doc!==DOC)throw new Error('edição mudou');
 if(!COR.has(i)){try{const p=x.getImageData(Math.round(c.width*.5),Math.round(c.height*.012),1,1).data;COR.set(i,`rgb(${p[0]},${p[1]},${p[2]})`)}catch(e){}}
 const b=await new Promise(ok=>c.toBlob(ok,tipo||'image/jpeg',.9));if(doc!==DOC)throw new Error('edição mudou');return URL.createObjectURL(b);
}
function mostrarImg(i,k){
 const u=IMG.get(k);
 $$(`.pagina[data-i="${i}"]`).forEach(p=>{const im=p.querySelector('.pimg');const cur=im.dataset.k?Number(im.dataset.k.split('@')[1]):0;if(cur>=Number(k.split('@')[1]))return;im.src=u;im.dataset.k=k;p.classList.add('pronta');
  p.querySelectorAll('.anim').forEach(a=>{a.style.backgroundImage=`url("${u}")`});
  p.querySelectorAll('.anim-capa').forEach(a=>{a.style.background=COR.get(i)||'#fff'})});
 if(visiveisAgora().includes(i))animarPagina(i);
}

/* ---------- zonas sobre a página ---------- */
const pct=v=>(v*100).toFixed(3)+'%';
function preencherZonas(pag,i,noZoom){
 const zl=pag.querySelector('.zl'),al=pag.querySelector('.al');zl.innerHTML='';al.innerHTML='';
 (ED.zonas||[]).filter(z=>z.p===i+1).forEach(z=>{
  const [x,y,w,h]=z.r;
  if(z.t==='animacao'||(z.t==='artigo'&&z.anim&&z.tb)){
   const r=z.t==='animacao'?z.r:z.tb,a=z.t==='animacao'?z.a:z.anim;
   al.insertAdjacentHTML('beforeend',`<div class="anim-capa" style="left:${pct(r[0])};top:${pct(r[1])};width:${pct(r[2])};height:${pct(r[3])}"></div><div class="anim a-${esc(a||'surgir')}" style="left:${pct(r[0])};top:${pct(r[1])};width:${pct(r[2])};height:${pct(r[3])};background-size:${(100/r[2]).toFixed(3)}% ${(100/r[3]).toFixed(3)}%;background-position:${r[2]<1?(r[0]/(1-r[2])*100).toFixed(3):0}% ${r[3]<1?(r[1]/(1-r[3])*100).toFixed(3):0}%"></div>`);
   if(z.t==='animacao')return;
  }
  if(z.t==='imagem'){zl.insertAdjacentHTML('beforeend',`<button class="zi" data-z="${esc(z.id)}" style="left:${pct(x)};top:${pct(y)};width:${pct(w)};height:${pct(h)}" aria-label="Ampliar a imagem${z.ti?': '+esc(z.ti):''}"><span>🔍</span></button>`);return}
  if(z.t==='galeria'&&!(z.fotos||[]).length)return;
  if(z.t==='ligjogo'&&!JOGOS.some(j=>j.id===z.jg))return;
  /* ícone na metade direita: fica preso pela direita (no telemóvel a letra mínima alarga-o e saía da página) */
  if(z.icone){zl.insertAdjacentHTML('beforeend',`<button class="zb icone t-${z.t}" data-z="${esc(z.id)}" style="${x+w/2>.5?'right:'+pct(Math.max(0,1-x-w)):'left:'+pct(x)};top:${pct(y)}" aria-label="${esc(rotuloZona(z))}">${pilula(z)}</button>`);return}
  zl.insertAdjacentHTML('beforeend',`<button class="zn t-${z.t}" data-z="${esc(z.id)}" style="left:${pct(x)};top:${pct(y)};width:${pct(w)};height:${pct(h)}" aria-label="${esc(rotuloZona(z))}"></button><button class="zb t-${z.t}" data-z="${esc(z.id)}" tabindex="-1" aria-hidden="true" style="right:${pct(Math.max(0,1-x-w))};top:${pct(Math.min(.97,y+h))}">${pilula(z)}</button>`);
 });
}
function rotuloZona(z){return ({artigo:'Abrir o artigo «'+(z.ti||'')+'»: comentar, reagir e partilhar',sondagem:'Votar: '+(z.q||'sondagem'),jogo:'Jogar online: '+(z.j==='sopa'?'sopa de letras':'sudoku'),media:(z.yt?'Ver o vídeo':'Ouvir')+(z.ti?': '+z.ti:''),galeria:'Ver a galeria de fotos'+(z.ti?': '+z.ti:''),ligjogo:'Jogar: '+nomeJogo(z.jg)})[z.t]||z.ti||'Abrir'}
function pilula(z){
 const c=CONT[z.id]||{};
 if(z.t==='sondagem'){const tot=Object.values(c.s||{}).reduce((a,b)=>a+b,0);return `🗳️ ${MEUS[z.id]?.s!=null?'Votaste'+(tot?' · '+tot:''):'Vota aqui'}`}
 if(z.t==='jogo')return MEUS[z.id]?.j?'✅ Resolvido':`🧩 Joga aqui`;
 if(z.t==='media')return z.yt?'▶ Ver o vídeo':'🎧 Ouvir';
 if(z.t==='galeria')return `📷 Galeria de fotos<small>${(z.fotos||[]).length}</small>`;
 if(z.t==='ligjogo')return `🎮 Jogar: ${esc(z.ti||nomeJogo(z.jg))}`;
 const em=EMOJIS.map(([k,e])=>[e,(c['e:'+k]||{})['1']||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const nc=COMS.filter(k=>k.art===z.id&&k.tipo==='comentario').length;
 const partes=[];if(em.length)partes.push(em.map(([e,n])=>`${e}<small>${n}</small>`).join(''));
 if(nc)partes.push(`💬<small>${nc}</small>`);if(z.audio)partes.push('🎧');if(z.yt)partes.push('▶');if((z.fotos||[]).length)partes.push(`📷<small>+${z.fotos.length}</small>`);
 return partes.length?partes.join('<i></i>'):'💬 Participa';
}
function atualizarPilulas(){$$('.zb').forEach(b=>{const z=(ED.zonas||[]).find(x=>x.id===b.dataset.z);if(z)b.innerHTML=pilula(z)})}
document.addEventListener('click',ev=>{const zi=ev.target.closest('.zi');if(zi&&ED){ev.preventDefault();const z=(ED.zonas||[]).find(x=>x.id===zi.dataset.z);if(z)return ampliarImagem(z);return}const b=ev.target.closest('.zn,.zb');if(!b||!ED)return;ev.preventDefault();const z=(ED.zonas||[]).find(x=>x.id===b.dataset.z);if(z)abrirZona(z,'app')});

/* ---------- animações dos títulos ---------- */
const VIDS_VISTOS=new Set();
async function videoPagina(i){if(calmoL())return;$$(`#livro .pagina[data-i="${i}"] .pvid`).forEach(async v=>{if(VIDS_VISTOS.has(i)&&!v.dataset.rep)return;VIDS_VISTOS.add(i);
 if(!v.src)v.src=await urlMedia(v.dataset.src);v.classList.remove('fim');v.currentTime=0;v.classList.add('on');
 v.onended=()=>{v.classList.add('fim')};v.onerror=()=>v.classList.add('fim');v.play().catch(()=>v.classList.add('fim'))})}
const calmoL=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function animarPagina(i){videoPagina(i);$$(`.pagina[data-i="${i}"] .anim, #zoomv .pagina[data-i="${i}"] .anim`).forEach(a=>{if(!a.style.backgroundImage)return;a.classList.remove('run');void a.offsetWidth;a.classList.add('run');a.previousElementSibling.classList.add('on')})}

/* ---------- navegação ---------- */
function irPara(i){if(!FLIP)return;i=Math.max(0,Math.min(NP-1,i));if(ZOOM>1){CUR=i;try{FLIP.turnToPage(i)}catch(e){}depoisDeVirar();return}FLIP.flip(i)}
function seguinte(){if(!FLIP)return;if(ZOOM>1){const v=visiveisAgora();return irPara(v[v.length-1]+1)}FLIP.flipNext()}
function anterior(){if(!FLIP)return;if(ZOOM>1){const v=visiveisAgora();return irPara(v[0]-(DUPLA?2:1))}FLIP.flipPrev()}
function teclas(ev){
 if(ev.target.closest('input,textarea,select,[contenteditable]'))return;
 if(!$('#painelprof').hidden){const m=[...$$('.modal.aberto')].pop();if(ev.key==='Escape'&&m){fecharModal(m);ev.preventDefault()}return}
 if($('#app').hidden)return;
 if(ev.key==='Escape'){if(fecharTopo())ev.preventDefault();return}
 if($('.modal.aberto')||!$('#grelha').hidden)return;
 if(ev.key==='ArrowRight'||ev.key==='PageDown'){seguinte();ev.preventDefault()}
 else if(ev.key==='ArrowLeft'||ev.key==='PageUp'){anterior();ev.preventDefault()}
 else if(ev.key==='Home'){irPara(0)}else if(ev.key==='End'){irPara(NP-1)}
 else if(ev.key==='+'||ev.key==='='){mudarZoom(1)}else if(ev.key==='-'){mudarZoom(-1)}
}
function fecharTopo(){const m=[...$$('.modal.aberto')].pop();if(m){fecharModal(m);return true}if(fecharMenu())return true;if($('#lat.aberto')){fecharLateral();return true}if(fecharGrelha()){return true}if(ZOOM>1){ZOOM=1;fecharZoom();return true}return false}

/* ---------- zoom (ampliar) ---------- */
const ZN=[1,1.5,2,3,4];
function mudarZoom(d,foco){const i=ZN.findIndex(z=>z>=ZOOM-1e-6);const ni=Math.max(0,Math.min(ZN.length-1,(i<0?0:i)+d));ZOOM=ZN[ni];if(ZOOM>1)abrirZoom(foco);else fecharZoom()}
function abrirZoom(foco){if(!FLIP){ZOOM=1;return}
 const zv=$('#zoomv');const prev=zv.hidden?null:{sx:zv.scrollLeft/(zv.scrollWidth||1),sy:zv.scrollTop/(zv.scrollHeight||1)};
 zv.hidden=false;document.body.classList.add('zoom');
 const v=visiveisAgora(),w=Math.round(PW*ZOOM),h=Math.round(PH*ZOOM);
 zv.innerHTML=`<div class="zoomin" style="--pw:${w}px">${v.map(i=>`<div class="pagina" data-i="${i}" style="width:${w}px;height:${h}px"><div class="papel"><img class="pimg" alt="Página ${i+1} ampliada"><div class="al"></div><div class="zl"></div><div class="il"></div></div></div>`).join('')}</div>`;
 v.forEach(i=>{const p=zv.querySelector(`.pagina[data-i="${i}"]`);preencherZonas(p,i,true);const k=chaveImg(i);if(k){p.querySelector('.pimg').src=IMG.get(k);p.querySelector('.pimg').dataset.k=k}
  pedirPagina(i,Math.min(4000,Math.round(w*Math.min(2,window.devicePixelRatio||1))))});
 requestAnimationFrame(()=>{if(prev){zv.scrollLeft=prev.sx*zv.scrollWidth;zv.scrollTop=prev.sy*zv.scrollHeight}else if(foco){zv.scrollLeft=foco[0]*zv.scrollWidth-zv.clientWidth/2;zv.scrollTop=foco[1]*zv.scrollHeight-zv.clientHeight/2}else{zv.scrollLeft=(zv.scrollWidth-zv.clientWidth)/2}});
 $('#zmenos').disabled=false;$('#zmais').disabled=ZOOM>=ZN[ZN.length-1];
}
function fecharZoom(){ZOOM=1;const zv=$('#zoomv');zv.hidden=true;zv.innerHTML='';document.body.classList.remove('zoom');$('#zmenos').disabled=true;$('#zmais').disabled=false}
/* duplo toque / duplo clique para ampliar; beliscar no telemóvel */
(function gestos(){
 let ult=0,pts=new Map(),d0=0,z0=1;
 const palco=()=>$('#palco');
 document.addEventListener('dblclick',ev=>{if(!ev.target.closest('#palco')||ev.target.closest('button'))return;const p=ev.target.closest('.pagina');let f=null;if(p){const r=p.getBoundingClientRect();f=[(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height]}if(ZOOM>1)fecharZoom();else{ZOOM=2;abrirZoom(f)}});
 let sw=null;
 document.addEventListener('touchstart',ev=>{sw=ev.touches.length===1&&ev.target.closest('#livro .zn,#livro .zb,#livro .zi')?{x:ev.touches[0].clientX,y:ev.touches[0].clientY,t:Date.now()}:null},{passive:true});
 document.addEventListener('touchend',ev=>{if(!sw||!ev.changedTouches.length)return;const dx=ev.changedTouches[0].clientX-sw.x,dy=ev.changedTouches[0].clientY-sw.y,r=Date.now()-sw.t<600;sw=null;if(r&&Math.abs(dx)>40&&Math.abs(dy)<Math.abs(dx)/2)dx<0?seguinte():anterior()},{passive:true});
 document.addEventListener('touchstart',ev=>{if(!ev.target.closest('#palco'))return;if(ev.touches.length===2){d0=Math.hypot(ev.touches[0].clientX-ev.touches[1].clientX,ev.touches[0].clientY-ev.touches[1].clientY);z0=ZOOM}},{passive:true});
 document.addEventListener('touchmove',ev=>{if(ev.touches.length!==2||!d0||!ev.target.closest('#palco'))return;const d=Math.hypot(ev.touches[0].clientX-ev.touches[1].clientX,ev.touches[0].clientY-ev.touches[1].clientY);const k=d/d0;
  const zi=$('#zoomv .zoomin');if(zi)zi.style.transform=`scale(${Math.max(.5,Math.min(3,k))})`;else $('#livro').style.transform=`scale(${Math.max(.8,Math.min(2.5,k))})`},{passive:true});
 document.addEventListener('touchend',ev=>{if(!d0||ev.touches.length)return;const zi=$('#zoomv .zoomin');const t=(zi||$('#livro')).style.transform;const k=Number((t.match(/scale\(([\d.]+)\)/)||[])[1]||1);(zi||$('#livro')).style.transform='';d0=0;
  const alvo=z0*k;if(alvo<1.2){if(ZOOM>1)fecharZoom()}else{ZOOM=ZN.reduce((a,b)=>Math.abs(b-alvo)<Math.abs(a-alvo)?b:a,1.5);abrirZoom()}},{passive:true});
})();

/* ---------- grelha de páginas ---------- */
let MINI_W=200;
/* tamanho das miniaturas: o maior que deixa ver todas as páginas sem deslizar (com um mínimo; acima disso desliza-se) */
function tamGrelha(){
 const g=$('#grelha'),gi=g.querySelector('.grelha-in');if(!gi)return;
 const gap=window.innerWidth<600?10:16,W=Math.min(window.innerWidth-24,1180)-2*gap,H=window.innerHeight*.9-56-2*gap,txt=26;
 const min=window.innerWidth<600?Math.max(70,Math.floor((W-2*gap)/3)):110;let w=Math.min(300,W),cols=1;
 for(;w>=min;w-=4){cols=Math.max(1,Math.floor((W+gap)/(w+gap)));if(Math.ceil(NP/cols)*(w*RATIO+txt+gap)-gap<=H)break}
 w=Math.max(w,min);cols=Math.max(1,Math.min(NP,Math.floor((W+gap)/(w+gap))));
 gi.style.gridTemplateColumns=`repeat(${cols},${w}px)`;MINI_W=Math.min(400,Math.ceil(w*Math.min(2,window.devicePixelRatio||1)/50)*50);gi.style.gap=gap+'px';gi.style.padding=gap+'px';
}
function fecharGrelha(){const g=$('#grelha');if(g.hidden)return false;g.hidden=true;if(g._io)g._io.disconnect();window.removeEventListener('resize',tamGrelha);(g._antes||$('#contador')).focus();return true}
function abrirGrelha(ev){
 const g=$('#grelha');g._antes=ev&&ev.currentTarget||document.activeElement;g.hidden=false;
 g.innerHTML=`<div class="grelha-cx" role="document"><div class="grelha-top"><b>Escolhe a página <small>${NP} páginas</small></b><button class="btn ic" id="gfechar" aria-label="Fechar">✕</button></div><div class="grelha-in">${Array.from({length:NP},(_,i)=>`<button class="mini${visiveisAgora().includes(i)?' atual':''}" data-ir="${i}" aria-label="Ir para a página ${i+1}"><span class="mimg" style="aspect-ratio:1/${RATIO}"><img alt="" data-mini="${i}"></span><span>${i+1}</span></button>`).join('')}</div></div>`;
 tamGrelha();window.addEventListener('resize',tamGrelha);
 $('#gfechar').onclick=fecharGrelha;
 g.onclick=ev=>{if(ev.target===g)fecharGrelha()};
 g.querySelector('.grelha-in').onclick=ev=>{const b=ev.target.closest('[data-ir]');if(!b)return;fecharGrelha();irPara(Number(b.dataset.ir))};
 const io=new IntersectionObserver(es=>es.forEach(async en=>{if(!en.isIntersecting)return;io.unobserve(en.target);const i=Number(en.target.dataset.mini);const k=chaveImg(i);if(k){en.target.src=IMG.get(k);return}const key=i+'@'+MINI_W;if(!IMG.has(key)){try{IMG.set(key,await desenhar(i,MINI_W))}catch(e){return}}en.target.src=IMG.get(key)}),{root:g.querySelector('.grelha-in'),rootMargin:'200px'});
 g._io=io;g.querySelectorAll('[data-mini]').forEach(im=>io.observe(im));
 const a=g.querySelector('.atual');if(a){a.scrollIntoView({block:'center'});a.focus({preventScroll:true})}
}

/* ---------- ecrã inteiro ---------- */
function ecraInteiro(){const el=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f)f.call(el).catch(()=>{})}}

/* ---------- menu "mais" ---------- */
function menuMais(btn){
 const m=$('#menumais');if(!m.hidden){fecharMenu();return}
 m.innerHTML=`<button role="menuitem" data-m="modo">${DUPLA?'📄 Ver uma página de cada vez':'📖 Ver em página dupla'}</button>
 <button role="menuitem" data-m="primeira">⏮ Ir para a primeira página</button><button role="menuitem" data-m="ultima">⏭ Ir para a última página</button>
 <button role="menuitem" data-m="pdf">⬇️ Descarregar o PDF</button><button role="menuitem" data-m="arquivo">🗂 Todas as edições</button><button role="menuitem" data-m="jogos">🎮 Jogos</button>
 <button role="menuitem" data-m="acess">♿ Acessibilidade</button><button role="menuitem" data-m="painel">🔐 Painel do professor</button><p class="nota" role="none" style="margin:6px 14px">Participa ${VERSAO}</p>`;
 m.hidden=false;btn.setAttribute('aria-expanded','true');m.querySelector('button').focus();
 m.onclick=async ev=>{const b=ev.target.closest('[data-m]');if(!b)return;fecharMenu();const a=b.dataset.m;
  if(a==='modo'){MODO_PAG=DUPLA?'unica':'dupla';LS.set('p2-modo',MODO_PAG);montarLivro()}
  else if(a==='primeira')irPara(0);else if(a==='ultima')irPara(NP-1);
  else if(a==='pdf'&&ED){const u=await urlMedia(ED.pdf);const x=document.createElement('a');x.href=u;x.download='Reporter-da-Calheta-n'+ED.n+'.pdf';x.target='_blank';x.rel='noopener';document.body.appendChild(x);x.click();x.remove()}
  else if(a==='arquivo')location.hash='arquivo';else if(a==='jogos')location.hash='jogos';else if(a==='acess')location.hash='acessibilidade';else if(a==='painel')location.hash='painel'};
 setTimeout(()=>document.addEventListener('click',function f(ev){if(!ev.target.closest('#menumais,#bmais')){fecharMenu(true);document.removeEventListener('click',f)}}),0);
}
function fecharMenu(semFoco){const m=$('#menumais');if(m.hidden)return false;m.hidden=true;$('#bmais').setAttribute('aria-expanded','false');if(!semFoco)$('#bmais').focus();return true}

/* ---------- arquivo ---------- */
async function verArquivo(){ABRIR_N++;
 $('#app').hidden=true;fecharLateral();const a=$('#arquivo');a.hidden=false;$('#pagina-info').hidden=true;
 const vis=visiveis().slice().reverse();
 a.innerHTML=`<header class="topo-simples"><a href="#" class="logo">Repórter da Calheta</a></header><main class="arq"><h1>Todas as edições</h1>
 ${vis.length?`<div class="arq-g">${vis.map(e=>`<a class="arq-c" href="#n${e.n}"><span class="arq-img"><img alt="" data-capa="${e.n}"></span><b>N.º ${e.n}</b><span>${esc(e.titulo||'')}${e.pub===false?' · rascunho':''}${e.exemplo?' · exemplo':''}</span></a>`).join('')}</div>`:'<p>Ainda não há edições.</p>'}
 <p class="nota">As edições anteriores a 2026/2027 continuam na <a href="v1/">versão antiga da Participa</a>.</p></main>`;
 const lib=await pdfLib();
 for(const e of vis){try{const d=await lib.getDocument({url:await urlMedia(e.pdf)}).promise,pg=await d.getPage(1),vp0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:360/vp0.width}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;const im=a.querySelector(`[data-capa="${e.n}"]`);if(im)im.src=c.toDataURL('image/jpeg',.8);d.destroy()}catch(err){console.warn(err)}}
}
function verAcessibilidade(){ABRIR_N++;
 $('#app').hidden=true;$('#arquivo').hidden=true;const p=$('#pagina-info');p.hidden=false;
 p.innerHTML=`<header class="topo-simples"><a href="#" class="logo">Repórter da Calheta</a></header><main class="arq texto"><h1>Acessibilidade</h1>
 <p>O jornal online da Escola Básica e Secundária da Calheta procura cumprir o Decreto-Lei n.º 83/2018 (EN 301 549 / WCAG 2.1 nível AA). O estado atual é <b>parcialmente conforme</b>: as páginas do jornal são imagens do PDF, por isso em cada artigo marcado há o texto completo, com o botão <b>Ouvir</b>.</p>
 <ul><li>Teclado: setas para mudar de página, + e − para ampliar, Esc para fechar.</li><li>As animações desligam-se quando o sistema pede “reduzir movimento”.</li><li>O PDF completo pode ser descarregado no menu ⋯.</li></ul>
 <p>Encontrou um problema? Escreva para <a href="mailto:joel.l.cunha@edu.azores.gov.pt">joel.l.cunha@edu.azores.gov.pt</a>.</p><p><a class="btn" href="#">← Voltar ao jornal</a></p></main>`;
}

/* ---------- jogos (fora das edições) ---------- */
/* Cada jogo vive na sua pasta em jogos/<id>/ (index.html + capa.svg). Para juntar outro, acrescenta-o aqui. */
const JOGOS=[
 {id:'turno-armazem',t:'Turno no Armazém',d:'És operador/a de logística: recebe, arruma, prepara e expede a mercadoria antes de o barco sair das Velas.',de:'Curso de Operador/a de Logística',min:5}
];
function nomeJogo(id){return (JOGOS.find(j=>j.id===id)||{}).t||'jogo'}
function verJogos(){ABRIR_N++;try{sessionStorage.removeItem('volta-jornal')}catch(e){}
 $('#app').hidden=true;$('#arquivo').hidden=true;fecharLateral();const p=$('#pagina-info');p.hidden=false;
 p.innerHTML=`<header class="topo-simples"><a href="#" class="logo">Repórter da Calheta</a></header><main class="arq"><h1>Jogos</h1>
 <p class="jg-intro">Jogos feitos na escola para jogar no telemóvel ou no computador. Os passatempos de cada edição (sopas de letras, Termo, sudoku, xadrez…) jogam-se dentro do próprio jornal.</p>
 <div class="jg-g">${JOGOS.map(j=>`<a class="jg-c" href="jogos/${j.id}/"><span class="jg-img"><img alt="" src="jogos/${j.id}/capa.svg?v=${VERSAO}"></span><span class="jg-t"><b>${esc(j.t)}</b><span>${esc(j.d)}</span><small>${esc(j.de)} · ${j.min} min</small><span class="btn sm">Jogar</span></span></a>`).join('')}</div>
 <p><a class="btn" href="#">← Voltar ao jornal</a></p></main>`;
 p.scrollTop=0;
}

/* ---------- barra de ferramentas ---------- */
function ligarBarra(){
 $('#ant').onclick=anterior;$('#seg').onclick=seguinte;
 $('#bgrelha').onclick=ev=>{if(FLIP)abrirGrelha(ev)};$('#zmais').onclick=()=>mudarZoom(1);$('#zmenos').onclick=()=>mudarZoom(-1);
 $('#bfs').onclick=ecraInteiro;if(!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen))$('#bfs').hidden=true;
 $('#bpart').onclick=()=>ED&&partilhar({titulo:'Repórter da Calheta · n.º '+ED.n,url:urlEdicao(visiveisAgora()[0]+1),imagem:()=>imagemCapa(),nome:'reporter-calheta-n'+ED.n+'.png',texto:'Lê o jornal da Escola Básica e Secundária da Calheta online!'});
 $('#bmais').onclick=e=>menuMais(e.currentTarget);
 $('#contador').onclick=ev=>{if(FLIP)abrirGrelha(ev)};
 $('#zmenos').disabled=true;
 /* zonas laterais para virar com um clique no computador */
 $('#palco').addEventListener('click',ev=>{if(ev.target.id==='palco'||ev.target.id==='livro'){const r=$('#palco').getBoundingClientRect();if(ev.clientX<r.left+r.width/2)anterior();else seguinte()}});
}
