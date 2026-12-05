/* Repórter da Calheta · Participa 2.0 — interações: painel lateral, emojis, comentários, sondagens, áudio/vídeo, galeria, partilha e jogos */
'use strict';
let ZA=null; // zona aberta

/* ---------- janelas (modais) ---------- */
function abrirModal(html,cls){const m=document.createElement('div');m.className='modal '+(cls||'');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML=`<div class="modal-fundo" data-fechar></div><div class="modal-caixa">${html}</div>`;document.body.appendChild(m);requestAnimationFrame(()=>m.classList.add('aberto'));m._antes=document.activeElement;m.addEventListener('click',ev=>{if(ev.target.closest('[data-fechar]'))fecharModal(m)});setTimeout(()=>{const f=m.querySelector('[autofocus],button,input');if(f)f.focus({preventScroll:true})},60);return m}
function fecharModal(m){if(!m)return;m.classList.remove('aberto');if(m._fechar)m._fechar();setTimeout(()=>m.remove(),220);if(m._antes&&m._antes.focus)m._antes.focus({preventScroll:true})}

/* ---------- abrir uma zona ---------- */
function abrirZona(z,origem){
 if(z.t==='jogo')return abrirJogo(z);
 if(z.t==='media')return abrirMedia(z,origem);
 if(z.t==='galeria'){if(!(z.fotos||[]).length)return;registar(z.id,origem);return abrirGaleria(z,0)}
 if(z.t==='ligjogo'){if(!JOGOS.some(j=>j.id===z.jg))return;registar(z.id,origem);try{sessionStorage.setItem('volta-jornal',location.search+'#n'+ED.n+'/p'+z.p)}catch(e){}location.href='jogos/'+encodeURIComponent(z.jg)+'/';return}
 ZA=z;registar(z.id,origem);pararVoz();
 const lat=$('#lat');if(!lat.classList.contains('aberto')&&!lat.contains(document.activeElement))lat._antes=document.activeElement;lat.innerHTML=`<div class="lat-pega" aria-hidden="true"></div><div class="lat-top"><span class="lat-sec">${esc(z.s||TIPOS_ZONA[z.t]||'')}</span><button class="btn ic" id="latx" aria-label="Fechar">✕</button></div><div class="lat-corpo" id="latc"></div>`;
 $('#latx').onclick=fecharLateral;
 const largo=window.innerWidth>=900,eraFechado=!lat.classList.contains('aberto');
 lat.classList.add('aberto');lat.setAttribute('aria-hidden','false');document.body.classList.toggle('lat-lado',largo);document.body.classList.toggle('lat-baixo',!largo);
 if(largo&&eraFechado)setTimeout(montarLivro,10);
 desenharLateral();
 $$('.zn.ativa').forEach(b=>b.classList.remove('ativa'));$$(`.zn[data-z="${CSS.escape(z.id)}"]`).forEach(b=>b.classList.add('ativa'));
 history.replaceState(null,'','#n'+ED.n+'/p'+z.p+'/'+z.id);
 setTimeout(()=>{const f=$('#latx');if(f)f.focus({preventScroll:true})},50);
 arrastarFolha(lat);
}
function fecharLateral(){const lat=$('#lat');if(!lat||!lat.classList.contains('aberto'))return;const foco=lat.contains(document.activeElement),zid=ZA&&ZA.id,antes=lat._antes;pararVoz();lat.classList.remove('aberto');lat.setAttribute('aria-hidden','true');const lado=document.body.classList.contains('lat-lado');document.body.classList.remove('lat-lado','lat-baixo');$$('.zn.ativa').forEach(b=>b.classList.remove('ativa'));
 if(ED)history.replaceState(null,'','#n'+ED.n+'/p'+(visiveisAgora()[0]+1));const a=$$('audio',lat);a.forEach(x=>x.pause());lat.innerHTML='';ZA=null;
 /* devolve o foco ao botão que abriu o painel (no computador o livro é refeito, por isso procura-se o botão novo) */
 const volta=()=>{if(!foco)return;const b=antes&&antes.isConnected?antes:zid&&$(`#livro [data-z="${CSS.escape(zid)}"]:not([tabindex="-1"])`);if(b&&b.focus)b.focus({preventScroll:true})};
 if(lado)setTimeout(()=>{montarLivro();setTimeout(volta,60)},10);else volta()}
/* folha de baixo no telemóvel: puxar para baixo fecha */
function arrastarFolha(lat){let y0=null,dy=0;lat.querySelectorAll('.lat-pega,.lat-top').forEach(p=>{
 p.addEventListener('touchstart',e=>{if(window.innerWidth>=900)return;y0=e.touches[0].clientY;dy=0;lat.style.transition='none'},{passive:true});
 p.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);lat.style.transform=`translateY(${dy}px)`},{passive:true});
 p.addEventListener('touchend',()=>{if(y0==null)return;lat.style.transition='';lat.style.transform='';if(dy>90)fecharLateral();y0=null},{passive:true})})}
/* tocar no fundo escurecido (telemóvel) fecha a folha; rodar o tablet/alargar a janela troca entre folha de baixo e painel lateral */
document.addEventListener('click',ev=>{if(ev.target.id==='app'&&document.body.classList.contains('lat-baixo'))fecharLateral()});
/* (ao redimensionar, lat-lado/lat-baixo são acertados em leitor.js) */

function desenharLateral(){
 const z=ZA;if(!z)return;const c=$('#latc');const ex=ED.exemplo&&modo==='online';
 let h='';
 if(z.t==='artigo'){
  h+=`<h2 class="lat-tit">${esc(z.ti||'Artigo')}</h2>${z.au?`<p class="lat-au">${esc(z.au)}</p>`:''}`;
  h+=htmlMedia(z);
  if((z.fotos||[]).length)h+=`<section class="sec"><h3>📷 Mais fotos <small>${z.fotos.length}</small></h3><div class="galeria">${z.fotos.map((f,i)=>`<button class="gfoto" data-gal="${i}" aria-label="Ver a foto ${i+1}${f.l?': '+esc(f.l):''}"><img data-src="${esc(f.m||f.u)}" alt=""></button>`).join('')}</div></section>`;
  h+=`<section class="sec"><h3>Reage a este artigo</h3><div class="emojis">${EMOJIS.map(([k,e,n])=>{const tot=((CONT[z.id]||{})['e:'+k]||{})['1']||0,meu=(MEUS[z.id]||{})['e:'+k];return `<button class="emo${meu?' meu':''}" data-emo="${k}" aria-pressed="${meu?'true':'false'}" aria-label="${n}${tot?', '+tot:''}"><span class="e">${e}</span><span class="n">${tot||''}</span></button>`}).join('')}</div></section>`;
  h+=`<div class="acoes"><button class="btn pri" id="bshare">↗ Partilhar</button>${z.tx?'<button class="btn" id="btexto">📰 Ler o texto</button>':''}</div><div id="texto"></div>`;
  h+=htmlComentarios(z,'comentario','💬 Comentários','Escreve o teu comentário…');
 }else if(z.t==='sondagem'){
  h+=`<h2 class="lat-tit">🗳️ ${esc(z.q||'Sondagem')}</h2>`;
  if((z.o||[]).length){const s=(CONT[z.id]||{}).s||{},tot=Object.values(s).reduce((a,b)=>a+b,0),meu=(MEUS[z.id]||{}).s;
   h+=`<div class="sond${meu!=null?' votou':''}">${z.o.map((o,i)=>{const n=s[i]||0,pc=tot?Math.round(n*100/tot):0;return `<button class="op${String(meu)===String(i)?' meu':''}" data-voto="${i}" aria-pressed="${String(meu)===String(i)}"><span class="bar" style="width:${meu!=null?pc:0}%"></span><span class="ot">${esc(o)}</span>${meu!=null?`<span class="pc">${pc}%</span>`:''}</button>`}).join('')}</div>
   <p class="nota">${meu!=null?`${tot} ${tot===1?'voto':'votos'} · podes mudar o teu voto até a sondagem fechar.`:'Um voto por aparelho.'}</p>`+graficoSondagem(z,s,tot)}
  if(z.aberta)h+=htmlComentarios(z,'pergunta','✍️ As vossas respostas','Escreve a tua resposta…');
  h+=`<div class="acoes"><button class="btn" id="bshare">↗ Partilhar esta pergunta</button></div>`;
 }else if(z.t==='media'){
  h+=`<h2 class="lat-tit">${esc(z.ti||(z.yt?'Vídeo':'Áudio'))}</h2>${htmlMedia(z)}<div class="acoes"><button class="btn" id="bshare">↗ Partilhar</button></div>`;
 }
 if(ex)h+=`<p class="nota">Esta é a edição de exemplo: as reações e os comentários não ficam guardados.</p>`;
 const vals=[...c.querySelectorAll('.fcom textarea,.fcom input')].map(x=>x.value),ae=document.activeElement,foc=c.contains(ae)?(ae.dataset.voto!=null?`[data-voto="${ae.dataset.voto}"]`:ae.id?'#'+ae.id:null):null,st=c.scrollTop;
 c.innerHTML=h;
 if(vals.length)c.querySelectorAll('.fcom textarea,.fcom input').forEach((x,i)=>{if(vals[i]!=null)x.value=vals[i]});
 if(foc){const f=c.querySelector(foc);if(f)f.focus({preventScroll:true})}c.scrollTop=st;
 c.querySelectorAll('img[data-src]').forEach(async im=>{im.src=await urlMedia(im.dataset.src)});
 c.querySelectorAll('audio[data-src]').forEach(async a=>{a.src=await urlMedia(a.dataset.src)});
 ligarLateral(z,c);
}
function htmlMedia(z){let h='';
 if(z.audio)h+=`<section class="sec media"><h3>🎧 Ouvir${z.t==='artigo'?' a entrevista':''}</h3><audio controls preload="none" data-src="${esc(z.audio)}"></audio></section>`;
 const id=ytId(z.yt);if(id)h+=`<section class="sec media"><h3>▶ Ver no YouTube</h3><div class="yt" data-yt="${id}"><button class="yt-play" aria-label="Ver o vídeo"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt=""><span>▶</span></button></div></section>`;
 return h}
function htmlComentarios(z,tipo,tit,ph){
 const lista=COMS.filter(k=>k.art===z.id&&k.tipo===tipo);const g=LS.get('p2-eu',{});
 return `<section class="sec"><h3>${tit} <small>${lista.length||''}</small></h3>
 <div class="coms">${lista.length?lista.map(k=>`<div class="com"><b>${esc(k.nome||'Anónimo')}${k.turma?` <span>${esc(k.turma)}</span>`:''}</b><p>${esc(k.texto)}</p></div>`).join(''):'<p class="nota">Ainda não há mensagens. Sê o primeiro!</p>'}</div>
 <form class="fcom" data-tipo="${tipo}"><label class="sr" for="ct">${ph}</label><textarea id="ct" maxlength="400" rows="3" placeholder="${ph}" required></textarea>
 <div class="fl"><label class="sr" for="cn">O teu nome</label><input id="cn" maxlength="30" placeholder="O teu nome" value="${esc(g.nome||'')}" required><label class="sr" for="cturma">Turma</label><input id="cturma" maxlength="10" placeholder="Turma (ex.: 8.º A)" value="${esc(g.turma||'')}"></div>
 <button class="btn pri">Enviar</button><p class="nota">As mensagens aparecem depois de um professor as aprovar. Sê simpático e não escrevas dados pessoais.</p><p class="msg" role="status"></p></form></section>`}

function ligarLateral(z,c){
 c.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.emo)return emojiToque(z,b);
  if(b.dataset.voto!=null)return votarSondagem(z,Number(b.dataset.voto));
  if(b.dataset.gal!=null)return abrirGaleria(z,Number(b.dataset.gal));
  if(b.classList.contains('yt-play')){c.querySelectorAll('audio').forEach(a=>a.pause());return abrirMedia({ti:z.ti,yt:b.closest('.yt').dataset.yt,id:z.id,p:z.p,t:'media'},'app',true)}
  if(b.id==='bshare')return partilharZona(z);
  if(b.id==='btexto'){const t=$('#texto');if(t.innerHTML){pararVoz();t.innerHTML='';b.textContent='📰 Ler o texto';return}b.textContent='Fechar o texto';
   t.innerHTML=`<div class="texto-art">${String(z.tx).split(/\n{2,}/).map(p=>`<p>${esc(p)}</p>`).join('')}</div><button class="btn sm" id="bouvir">🔊 Ouvir o texto</button>`;
   $('#bouvir').onclick=()=>ouvir(z.ti+'. '+z.tx,$('#bouvir'));return}
 };
 c.querySelectorAll('.fcom').forEach(f=>f.onsubmit=async ev=>{ev.preventDefault();const m=f.querySelector('.msg'),bt=f.querySelector('button');
  const texto=f.querySelector('textarea').value.trim(),nome=f.querySelector('#cn').value.trim(),turma=f.querySelector('#cturma').value.trim();
  if(texto.length<3){m.className='msg err';m.textContent='Escreve um pouco mais.';return}if(!nome){m.className='msg err';m.textContent='Escreve o teu nome.';return}
  if(ED.exemplo&&modo==='online'){m.className='msg ok';m.textContent='Na edição de exemplo as mensagens não ficam guardadas.';return}
  bt.disabled=true;try{await db.comentar({ed:ED.n,art:z.id,tipo:f.dataset.tipo,nome,turma,texto});LS.set('p2-eu',{nome,turma});f.querySelector('textarea').value='';m.className='msg ok';m.textContent='Obrigado! A tua mensagem aparece depois de ser aprovada.'}
  catch(e){console.warn(e);m.className='msg err';m.textContent='Não foi possível enviar. Tenta outra vez.'}bt.disabled=false});
}

/* ---------- emojis com animação ---------- */
async function emojiToque(z,b){
 const k=b.dataset.emo,ch='e:'+k,meu=(MEUS[z.id]||{})[ch],e=EMOJIS.find(x=>x[0]===k)[1];
 const m=MEUS[z.id]=MEUS[z.id]||{},c=CONT[z.id]=CONT[z.id]||{},cc=c[ch]=c[ch]||{};
 if(meu){delete m[ch];cc['1']=Math.max(0,(cc['1']||1)-1)}else{m[ch]='1';cc['1']=(cc['1']||0)+1;explosao(b,e);voarParaZona(b,z,e);if(navigator.vibrate)navigator.vibrate(12)}
 b.classList.toggle('meu',!meu);b.setAttribute('aria-pressed',String(!meu));b.setAttribute('aria-label',EMOJIS.find(x=>x[0]===k)[2]+(cc['1']?', '+cc['1']:''));b.querySelector('.n').textContent=cc['1']||'';atualizarPilulas();
 if(ED.exemplo&&modo==='online')return;
 try{await db.votar(ED.n,z.id,ch,meu?null:'1')}catch(err){console.warn(err);aviso('Não foi possível guardar a reação.','err')}
}
const calmo=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function explosao(el,e){if(calmo())return;const r=el.getBoundingClientRect();for(let i=0;i<9;i++){const s=document.createElement('span');s.className='voa';s.textContent=e;s.style.left=(r.left+r.width/2)+'px';s.style.top=(r.top+r.height/2)+'px';
 const ang=-Math.PI/2+(Math.random()-.5)*1.9,d=90+Math.random()*120;s.style.setProperty('--dx',Math.cos(ang)*d+'px');s.style.setProperty('--dy',Math.sin(ang)*d+'px');s.style.setProperty('--r',((Math.random()-.5)*80)+'deg');s.style.animationDelay=(i*25)+'ms';document.body.appendChild(s);setTimeout(()=>s.remove(),1300)}}
function voarParaZona(el,z,e){if(calmo())return;const alvo=$(`#livro .zb[data-z="${CSS.escape(z.id)}"]`);if(!alvo)return;const a=el.getBoundingClientRect(),t=alvo.getBoundingClientRect();if(!t.width)return;
 const s=document.createElement('span');s.className='cola';s.textContent=e;s.style.left=(a.left+a.width/2)+'px';s.style.top=(a.top+a.height/2)+'px';s.style.setProperty('--tx',(t.left+t.width/2-a.left-a.width/2)+'px');s.style.setProperty('--ty',(t.top+t.height/2-a.top-a.height/2)+'px');document.body.appendChild(s);
 setTimeout(()=>{s.remove();alvo.classList.remove('pop');void alvo.offsetWidth;alvo.classList.add('pop')},820)}

/* ---------- sondagens ---------- */
async function votarSondagem(z,i){
 const m=MEUS[z.id]=MEUS[z.id]||{},c=CONT[z.id]=CONT[z.id]||{},s=c.s=c.s||{},ant=m.s;
 if(String(ant)===String(i))return;
 if(ant!=null)s[ant]=Math.max(0,(s[ant]||1)-1);s[i]=(s[i]||0)+1;m.s=String(i);desenharLateral();atualizarPilulas();if(navigator.vibrate)navigator.vibrate(12);
 if(ED.exemplo&&modo==='online')return;
 try{await db.votar(ED.n,z.id,'s',String(i))}catch(e){console.warn(e);aviso('Não foi possível guardar o voto.','err')}
}

/* ---------- galeria ---------- */
function abrirGaleria(z,i){
 const fotos=z.fotos;let k=i;
 const v=fotos.length>1,m=abrirModal(`<div class="lb"><button class="btn ic lb-x" data-fechar aria-label="Fechar">✕</button>${v?'<button class="lb-n ant" aria-label="Foto anterior">‹</button>':''}<figure><img alt=""><figcaption></figcaption></figure>${v?'<button class="lb-n seg" aria-label="Foto seguinte">›</button>':''}<span class="lb-c"></span></div>`,'escuro');
 const mostrar=async()=>{const f=fotos[k];const im=m.querySelector('img');im.src=await urlMedia(f.u);im.alt=f.l||('Foto '+(k+1));m.querySelector('figcaption').textContent=f.l||'';m.querySelector('.lb-c').textContent=(k+1)+' / '+fotos.length};
 if(!v)return mostrar();
 m.querySelector('.ant').onclick=()=>{k=(k-1+fotos.length)%fotos.length;mostrar()};m.querySelector('.seg').onclick=()=>{k=(k+1)%fotos.length;mostrar()};
 const tk=ev=>{if(ev.key==='ArrowLeft')m.querySelector('.ant').click();if(ev.key==='ArrowRight')m.querySelector('.seg').click()};document.addEventListener('keydown',tk);m._fechar=()=>document.removeEventListener('keydown',tk);
 let x0=null;m.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});m.addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)(d<0?m.querySelector('.seg'):m.querySelector('.ant')).click();x0=null},{passive:true});
 mostrar();
}

/* ---------- ouvir (síntese de voz) ---------- */
function pararVoz(){if('speechSynthesis' in window&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel()}
function ouvir(t,b){if(!('speechSynthesis' in window)){aviso('Este browser não consegue ler em voz alta.');return}if(speechSynthesis.speaking){speechSynthesis.cancel();b.textContent='🔊 Ouvir o texto';return}
 const u=new SpeechSynthesisUtterance(t);u.lang='pt-PT';const v=speechSynthesis.getVoices().find(x=>/pt[-_]PT/i.test(x.lang));if(v)u.voice=v;u.onend=()=>{b.textContent='🔊 Ouvir o texto'};speechSynthesis.speak(u);b.textContent='⏹ Parar'}

/* ---------- partilha ---------- */
/* Edições no ar (online) partilham-se com ligações curtas …/e/<N>/<zona>/, que têm página própria com título, descrição e
   imagem para o WhatsApp, Facebook, etc. (ferramentas/paginas-partilha.mjs; antes de existir, o 404.html encaminha para o jornal). */
function urlCurta(){return modo==='online'&&ED&&!ED.exemplo&&ED.pub!==false}
function urlZona(z){return urlCurta()?CONFIG.base+'e/'+ED.n+'/'+z.id+'/':CONFIG.base+'#n'+ED.n+'/p'+z.p+'/'+z.id}
function urlEdicao(p){return urlCurta()?CONFIG.base+'e/'+ED.n+'/'+(p>1?'#p'+p:''):CONFIG.base+'#n'+ED.n+(p?'/p'+p:'')}
/* junta ?o=<rede> à ligação (antes do #), para as estatísticas saberem de onde veio o leitor */
function comOrigem(url,o){if(!o)return url;const i=url.indexOf('#'),a=i<0?url:url.slice(0,i),h=i<0?'':url.slice(i);return a+(a.includes('?')?'&':'?')+'o='+o+h}
/* gráfico da sondagem: com menos de VOTOS_MIN votos mostra valores de exemplo (sempre os mesmos para esta pergunta), marcados como exemplo; a partir daí, os resultados reais */
const VOTOS_MIN=10,CORES_GRAF=['#1f6f8b','#e0a400','#c0392b','#2e8b57','#7d4cb0','#e67e22','#5d6d7e','#16a085'];
function graficoSondagem(z,s,tot){
 const o=z.o||[];if(!o.length)return '';const real=tot>=VOTOS_MIN;
 let v;if(real)v=o.map((_,i)=>s[i]||0);else{let h=0;for(const c of String(z.id||z.q))h=(h*31+c.charCodeAt(0))>>>0;const rnd=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296};v=o.map(()=>1+Math.round(rnd()*9))}
 const sum=v.reduce((a,b)=>a+b,0)||1,max=Math.max(...v)||1;
 return `<figure class="graf${real?'':' ex'}" aria-label="${real?'Resultados da sondagem':'Gráfico de exemplo'}"><div class="graf-b">${o.map((t,i)=>{const pc=Math.round(v[i]*100/sum);return `<div class="gb"><span class="gv">${real?pc+'%':''}</span><span class="gc" style="height:${Math.max(4,v[i]*100/max)}%;background:${CORES_GRAF[i%CORES_GRAF.length]}"></span><span class="gl">${esc(t)}</span></div>`}).join('')}</div>
  <figcaption>${real?`Resultados reais · ${tot} votos`:`Exemplo: os resultados reais aparecem a partir de ${VOTOS_MIN} votos${tot?` (faltam ${VOTOS_MIN-tot})`:''}`}</figcaption></figure>`;
}
async function imagemZona(z){
 /* recorte da zona com a faixa do jornal, para as redes sociais */
 const pg=await DOC.getPage(z.p),vp0=pg.getViewport({scale:1}),[x,y,w,h]=z.icone?(z.area||[0,0,1,1]):z.r,s=Math.min(3,1400/(w*vp0.width));
 const vp=pg.getViewport({scale:s}),full=document.createElement('canvas');full.width=Math.round(vp.width);full.height=Math.round(vp.height);const fx=full.getContext('2d');fx.fillStyle='#fff';fx.fillRect(0,0,full.width,full.height);await pg.render({canvasContext:fx,viewport:vp}).promise;
 const cw=Math.round(w*full.width),chh=Math.round(h*full.height),pad=Math.round(cw*.04),top=Math.round(cw*.11),out=document.createElement('canvas');out.width=cw+pad*2;out.height=chh+pad*2+top;
 const o=out.getContext('2d');o.fillStyle='#f4f1ea';o.fillRect(0,0,out.width,out.height);o.fillStyle='#16181d';o.fillRect(0,0,out.width,top);
 o.fillStyle='#fff';o.font=`700 ${Math.round(top*.42)}px Georgia,serif`;o.textBaseline='middle';o.fillText('Repórter da Calheta',pad,top/2);
 o.fillStyle='#ffd84d';o.font=`600 ${Math.round(top*.26)}px system-ui,sans-serif`;o.textAlign='right';o.fillText('n.º '+ED.n+' · lê online',out.width-pad,top/2);
 o.shadowColor='rgba(0,0,0,.18)';o.shadowBlur=pad*.6;o.drawImage(full,x*full.width,y*full.height,cw,chh,pad,top+pad,cw,chh);
 return new Promise(ok=>out.toBlob(ok,'image/png'));
}
/* capa da edição (página 1) com a faixa do jornal, para partilhar a edição como imagem */
async function imagemCapa(){
 const pg=await DOC.getPage(1),vp0=pg.getViewport({scale:1}),s=Math.min(3,1080/vp0.width),vp=pg.getViewport({scale:s});
 const pc=document.createElement('canvas');pc.width=Math.round(vp.width);pc.height=Math.round(vp.height);const px=pc.getContext('2d');px.fillStyle='#fff';px.fillRect(0,0,pc.width,pc.height);await pg.render({canvasContext:px,viewport:vp}).promise;
 const W=pc.width,top=Math.round(W*.1),pad=Math.round(W*.04),out=document.createElement('canvas');out.width=W+pad*2;out.height=pc.height+top+pad*2;const o=out.getContext('2d');
 o.fillStyle='#f4f1ea';o.fillRect(0,0,out.width,out.height);o.fillStyle='#16181d';o.fillRect(0,0,out.width,top);
 o.fillStyle='#fff';o.font=`700 ${Math.round(top*.4)}px Georgia,serif`;o.textBaseline='middle';o.fillText('Repórter da Calheta',pad,top/2);
 o.fillStyle='#ffd84d';o.font=`600 ${Math.round(top*.26)}px system-ui,sans-serif`;o.textAlign='right';o.fillText('n.º '+ED.n+' · lê online',out.width-pad,top/2);
 o.shadowColor='rgba(0,0,0,.18)';o.shadowBlur=pad*.6;o.drawImage(pc,pad,top+pad);
 return new Promise(ok=>out.toBlob(ok,'image/png'));
}
async function partilharZona(z){
 const titulo=z.t==='sondagem'?(z.q||'Vota no jornal da escola'):(z.ti||'Repórter da Calheta');
 partilhar({titulo,url:urlZona(z),texto:z.t==='sondagem'?'Abre o jornal da escola online e vota aqui:':'«'+titulo+'» — no Repórter da Calheta:',imagem:()=>imagemZona(z),nome:'reporter-calheta-'+z.id+'.png'});
}
async function partilhar(o){
 const L=r=>comOrigem(o.url,r),tx=r=>o.texto+' '+L(r);
 const m=abrirModal(`<div class="partilha"><div class="ptop"><h2>Partilhar</h2><button class="btn ic" data-fechar aria-label="Fechar">✕</button></div><p class="ptit">${esc(o.titulo)}</p>
 <div class="pg">${navigator.share?'<button class="pb" data-p="nativo"><span>📲</span>Mais opções</button>':''}
 <a class="pb" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(tx('whatsapp'))}"><span style="background:#25d366">W</span>WhatsApp</a>
 <a class="pb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(L('facebook'))}"><span style="background:#1877f2">f</span>Facebook</a>
 <a class="pb" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(o.texto)}&url=${encodeURIComponent(L('x'))}"><span style="background:#111">𝕏</span>X</a>
 <a class="pb" href="mailto:?subject=${encodeURIComponent(o.titulo)}&body=${encodeURIComponent(tx('email'))}"><span style="background:#6b7280">✉</span>Email</a>
 <button class="pb" data-p="copiar"><span style="background:#1f5fbf">🔗</span>Copiar a ligação</button>
 ${o.imagem?'<button class="pb" data-p="img"><span style="background:#e0a400">🖼</span>Imagem para o Instagram</button>':''}</div>
 <input class="plink" readonly value="${esc(L('link'))}" aria-label="Ligação"><p class="msg" role="status"></p></div>`);
 m.querySelector('.plink').onclick=e=>e.target.select();
 m.querySelector('.pg').onclick=async ev=>{const b=ev.target.closest('button[data-p]');if(!b)return;const msg=m.querySelector('.msg');
  if(b.dataset.p==='copiar'){try{await navigator.clipboard.writeText(L('link'));msg.textContent='Ligação copiada!'}catch(e){m.querySelector('.plink').select();msg.textContent='Seleciona e copia a ligação.'}}
  if(b.dataset.p==='img'){b.disabled=true;msg.textContent='A preparar a imagem…';try{const bl=await o.imagem();const f=new File([bl],o.nome,{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:o.titulo,text:tx('instagram')}).catch(()=>{})}else await baixar(bl,o.nome);
   try{await navigator.clipboard.writeText(L('instagram'))}catch(e){}msg.textContent='Pronto! A ligação foi copiada: cola-a no autocolante «Ligação» dos stories ou na biografia.'}catch(e){console.warn(e);msg.textContent='Não foi possível criar a imagem.'}b.disabled=false}
  /* várias apps ignoram o campo url quando se partilha uma imagem: a ligação vai também no texto */
  if(b.dataset.p==='nativo'){try{let files;if(o.imagem){try{const bl=await o.imagem();const f=new File([bl],o.nome,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))files=[f]}catch(e){}}await navigator.share(files?{title:o.titulo,text:o.texto+' '+o.url,files}:{title:o.titulo,text:o.texto,url:o.url})}catch(e){}}};
}

/* ======================= JOGOS: jogados por cima da grelha impressa ======================= */
async function abrirJogo(z){
 registar(z.id,'app');
 const m=abrirModal(`<div class="jogo"><div class="jtop"><h2>${({sopa:'🔤',cruzadas:'✏️',xadrez:'♟️',termo:'🟩'})[z.j]||'🔢'} ${esc(z.ti||({sopa:'Sopa de letras',cruzadas:'Palavras cruzadas',xadrez:'Mate num lance',termo:'Termo'})[z.j]||'Sudoku')}</h2><button class="btn ic" data-fechar aria-label="Fechar">✕</button></div>
 <div class="jarea"><div class="jfolha" id="jf"><div class="carrega"><span class="roda"></span></div></div></div><div class="jbaixo" id="jb"></div></div>`,'jogo-m');
 const [x,y,w,h]=z.r,pg=await DOC.getPage(z.p),vp0=pg.getViewport({scale:1});
 await sleep(30);const caixa=m.querySelector('.jarea'),maxW=Math.min(caixa.clientWidth-16,720),maxH=Math.max(200,caixa.clientHeight-(z.j==='termo'?230:z.j==='sopa'?40:70));
 const ar=(h*vp0.height)/(w*vp0.width);let W=maxW,H=W*ar;if(H>maxH){H=maxH;W=H/ar}
 const s=Math.min(4,W*(window.devicePixelRatio||1)/(w*vp0.width)),vp=pg.getViewport({scale:s});
 const c=document.createElement('canvas');c.width=Math.round(w*vp.width);c.height=Math.round(h*vp.height);const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);
 cx.translate(-x*vp.width,-y*vp.height);await pg.render({canvasContext:cx,viewport:vp}).promise;
 const jf=m.querySelector('#jf');jf.style.width=W+'px';jf.style.height=H+'px';jf.innerHTML='';c.className='jfundo';jf.appendChild(c);
 const g=z.g||{};const area=g.area||[0,0,1,1];
 const ov=document.createElement('div');ov.className='jov';ov.style.cssText=`left:${pct(area[0])};top:${pct(area[1])};width:${pct(area[2])};height:${pct(area[3])}`;jf.appendChild(ov);
 if(z.j==='sopa')sopa(z,ov,m.querySelector('#jb'));else if(z.j==='cruzadas')cruzadas(z,ov,m.querySelector('#jb'));else if(z.j==='xadrez')xadrez(z,ov,m.querySelector('#jb'));else if(z.j==='termo')termo(z,ov,m.querySelector('#jb'));else sudoku(z,ov,m.querySelector('#jb'));
 /* com os controlos já postos, a folha cabe no espaço que sobra (senão tapa o título e os botões) */
 const mh=caixa.clientHeight-16;if(H>mh){H=Math.max(120,mh);W=H/ar;jf.style.width=W+'px';jf.style.height=H+'px'}
}
function jogoResolvido(z){
 if(!(MEUS[z.id]||{}).j){(MEUS[z.id]=MEUS[z.id]||{}).j='1';atualizarPilulas();if(!(ED.exemplo&&modo==='online'))db.votar(ED.n,z.id,'j','1').catch(e=>console.warn(e))}
 confetis();
}
function confetis(){if(calmo())return;const cores=['#ffd84d','#1f5fbf','#e5484d','#30a46c','#8e4ec6'];for(let i=0;i<70;i++){const s=document.createElement('i');s.className='confeti';s.style.left=Math.random()*100+'vw';s.style.background=cores[i%5];s.style.animationDelay=Math.random()*.6+'s';s.style.setProperty('--r',(Math.random()*720)+'deg');document.body.appendChild(s);setTimeout(()=>s.remove(),3200)}}

/* --- Sudoku --- */
function resolverSudoku(s){const g=s.split('').map(Number);const ok=(i,v)=>{const r=Math.floor(i/9),c=i%9,br=r-r%3,bc=c-c%3;for(let k=0;k<9;k++){if(g[r*9+k]===v||g[k*9+c]===v||g[(br+Math.floor(k/3))*9+bc+k%3]===v)return false}return true};
 let n=0;const go=()=>{if(++n>2e6)return false;const i=g.indexOf(0);if(i<0)return true;for(let v=1;v<=9;v++){if(ok(i,v)){g[i]=v;if(go())return true;g[i]=0}}return false};return go()?g.join(''):null}
function sudoku(z,ov,jb){
 const giv=(z.g&&z.g.d||'').replace(/[^0-9.]/g,'').replace(/\./g,'0').padEnd(81,'0').slice(0,81);
 const sol=(z.g&&z.g.s)||resolverSudoku(giv);const chave='p2-sud-'+ED.n+'-'+z.id;let st=LS.get(chave,null)||giv.split('').map(Number);let sel=-1;
 ov.classList.add('sud');ov.innerHTML=Array.from({length:81},(_,i)=>{const fixo=giv[i]!=='0';return `<button class="cel${fixo?' fixo':''}" data-i="${i}" ${fixo?'tabindex="-1" aria-hidden="true"':`aria-label="Linha ${Math.floor(i/9)+1}, coluna ${i%9+1}"`}><span>${!fixo&&st[i]?st[i]:''}</span></button>`}).join('');
 jb.innerHTML=`<div class="tec">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="btn" data-n="${n}">${n}</button>`).join('')}<button class="btn" data-n="0" aria-label="Apagar">⌫</button></div>
 <div class="acoes"><button class="btn" id="sver">Verificar</button><button class="btn" id="srep">Recomeçar</button></div><p class="msg" role="status">${sol?'Toca numa casa vazia e escolhe o número. Também podes usar o teclado.':'Este sudoku não tem solução: avisa a equipa do jornal.'}</p>`;
 const msg=jb.querySelector('.msg');
 const pinta=()=>{ov.querySelectorAll('.cel').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('sel',i===sel);const mesmo=sel>=0&&st[sel]&&st[i]===st[sel];b.classList.toggle('igual',!!mesmo);if(!b.classList.contains('fixo'))b.querySelector('span').textContent=st[i]||''})};
 const por=n=>{if(sel<0||giv[sel]!=='0')return;st[sel]=n;LS.set(chave,st);ov.querySelectorAll('.cel.errada').forEach(b=>b.classList.remove('errada'));pinta();if(sol&&st.join('')===sol){msg.className='msg ok';msg.textContent='🎉 Parabéns! Resolveste o sudoku do jornal!';jogoResolvido(z)}};
 ov.onclick=ev=>{const b=ev.target.closest('.cel');if(!b||b.classList.contains('fixo'))return;sel=+b.dataset.i;pinta()};
 jb.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.n!=null)por(+b.dataset.n);
  if(b.id==='sver'){let e=0;ov.querySelectorAll('.cel').forEach(c=>{const i=+c.dataset.i;const err=sol&&st[i]&&giv[i]==='0'&&String(st[i])!==sol[i];c.classList.toggle('errada',!!err);if(err)e++});msg.className='msg';msg.textContent=e?`Há ${e} ${e===1?'número errado':'números errados'} (a vermelho).`:'Até agora está tudo certo!'}
  if(b.id==='srep'){st=giv.split('').map(Number);LS.set(chave,st);pinta();msg.textContent='Recomeçado.'}};
 const tk=ev=>{if(!ov.isConnected){document.removeEventListener('keydown',tk);return}if(/^[1-9]$/.test(ev.key))por(+ev.key);else if(ev.key==='Backspace'||ev.key==='Delete'||ev.key==='0')por(0);
  else if(ev.key.startsWith('Arrow')&&sel>=0){const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[ev.key];sel=(sel+d+81)%81;pinta();ev.preventDefault()}};
 document.addEventListener('keydown',tk);pinta();if(sol&&st.join('')===sol){msg.className='msg ok';msg.textContent='✅ Já resolveste este sudoku.'}
}

/* --- Sopa de letras --- */
function sopa(z,ov,jb){
 const L=(z.g&&z.g.l||[]).map(r=>r.toUpperCase().replace(/\s/g,''));const R=L.length,C=Math.max(...L.map(r=>r.length),1);
 const W0=(z.g&&z.g.w||[]).filter(w=>norm(w).replace(/[^A-Za-z]/g,'')),pal=W0.map(w=>norm(w).toUpperCase().replace(/[^A-Z]/g,'')),nome=w=>{const k=pal.indexOf(w);return k>=0?W0[k].toUpperCase():w};
 const chave='p2-sopa-'+ED.n+'-'+z.id;let achadas=LS.get(chave,[]);
 ov.classList.add('sopa');ov.style.setProperty('--c',C);ov.style.setProperty('--r',R);
 ov.innerHTML=`<div class="riscos"></div>`+Array.from({length:R*C},(_,i)=>`<span class="lt" data-i="${i}"></span>`).join('');
 const cores=['#ffd84d','#7cc4ff','#ff9eb5','#9be59b','#ffb870','#c9a7ff'];
 const desenhaRiscos=()=>{const rs=ov.querySelector('.riscos');rs.innerHTML=achadas.map((a,k)=>risco(a.a,a.b,cores[k%cores.length])).join('')};
 const risco=(a,b,cor)=>{const r1=Math.floor(a/C),c1=a%C,r2=Math.floor(b/C),c2=b%C;const cw=100/C,rh=100/R;const x1=(c1+.5)*cw,y1=(r1+.5)*rh,x2=(c2+.5)*cw,y2=(r2+.5)*rh;
  return `<svg class="risco" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cor}" stroke-width="${Math.min(cw,rh)*.78}" stroke-linecap="round" opacity=".55" vector-effect="none"/></svg>`};
 const lista=()=>{jb.innerHTML=`<div class="palavras">${pal.map(w=>`<span class="${achadas.some(a=>a.w===w)?'feita':''}">${esc(nome(w))}</span>`).join('')}</div><p class="msg" role="status">${achadas.length}/${pal.length} palavras · arrasta o dedo sobre as letras impressas.</p><div class="acoes"><button class="btn sm" id="sorep">Recomeçar</button></div>`;
  jb.querySelector('#sorep').onclick=()=>{achadas=[];LS.set(chave,achadas);desenhaRiscos();lista()}};
 desenhaRiscos();lista();if(pal.length&&achadas.length===pal.length){const ms=jb.querySelector('.msg');ms.className='msg ok';ms.textContent='✅ Já encontraste todas as palavras.'}
 let ini=null,atual=null;const temp=document.createElement('div');temp.className='riscos temp';ov.appendChild(temp);
 const celDe=ev=>{const r=ov.getBoundingClientRect(),c=Math.floor((ev.clientX-r.left)/r.width*C),rr=Math.floor((ev.clientY-r.top)/r.height*R);if(c<0||rr<0||c>=C||rr>=R)return null;return rr*C+c};
 const linha=(a,b)=>{const r1=Math.floor(a/C),c1=a%C,r2=Math.floor(b/C),c2=b%C,dr=Math.sign(r2-r1),dc=Math.sign(c2-c1),n=Math.max(Math.abs(r2-r1),Math.abs(c2-c1));if(!(r1===r2||c1===c2||Math.abs(r2-r1)===Math.abs(c2-c1)))return null;const out=[];for(let k=0;k<=n;k++)out.push((r1+dr*k)*C+c1+dc*k);return out};
 ov.onpointerdown=ev=>{ini=celDe(ev);atual=ini;ov.setPointerCapture(ev.pointerId);temp.innerHTML=ini!=null?risco(ini,ini,'#1f5fbf'):'';ev.preventDefault()};
 ov.onpointermove=ev=>{if(ini==null)return;const c=celDe(ev);if(c==null||c===atual)return;if(linha(ini,c)){atual=c;temp.innerHTML=risco(ini,c,'#1f5fbf')}};
 ov.onpointerup=()=>{if(ini==null)return;const cs=linha(ini,atual)||[ini];temp.innerHTML='';const w=cs.map(i=>(L[Math.floor(i/C)]||'')[i%C]||'').join('');const wr=[...w].reverse().join('');
  const alvo=pal.find(p=>(p===w||p===wr)&&!achadas.some(a=>a.w===p));
  if(alvo&&cs.length>1){achadas.push({w:alvo,a:cs[0],b:cs[cs.length-1]});LS.set(chave,achadas);desenhaRiscos();lista();if(navigator.vibrate)navigator.vibrate(15);if(achadas.length===pal.length){jb.querySelector('.msg').className='msg ok';jb.querySelector('.msg').textContent='🎉 Encontraste todas as palavras!';jogoResolvido(z)}}
  ini=null};
}

/* --- Palavras cruzadas --- */
function cruzadas(z,ov,jb){
 const L=z.g.l,R=L.length,C=L[0].length,E=z.g.e||[],chave='p2-cru-'+ED.n+'-'+z.id;let st=LS.get(chave,{});let sel=null,dir=1;
 ov.classList.add('cru');ov.style.setProperty('--c',C);ov.style.setProperty('--r',R);
 ov.innerHTML=Array.from({length:R*C},(_,i)=>{const r=Math.floor(i/C),c=i%C;return L[r][c]==='#'?'<span class="cc vz"></span>':`<button class="cc" data-i="${i}" aria-label="Casa ${r+1},${c+1}"><span></span></button>`}).join('')+'<input class="cru-in" id="cin" autocomplete="off" autocapitalize="characters" aria-label="Letra">';
 jb.innerHTML=`<div class="pista" id="pista">Toca numa casa para começar.</div><div class="acoes"><button class="btn sm" id="cver">Verificar</button><button class="btn sm" id="crep">Recomeçar</button></div><p class="msg" role="status"></p>`;
 const msg=jb.querySelector('.msg'),inp=ov.querySelector('#cin');
 const palavra=(i,h)=>E.find(e=>e.h===h&&(h?e.r===Math.floor(i/C)&&i%C>=e.c&&i%C<e.c+e.w.length:i%C===e.c&&Math.floor(i/C)>=e.r&&Math.floor(i/C)<e.r+e.w.length));
 const casas=e=>Array.from({length:e.w.length},(_,k)=>e.h?e.r*C+e.c+k:(e.r+k)*C+e.c);
 const pinta=()=>{const e=sel!=null?(palavra(sel,dir)||palavra(sel,1-dir)):null;if(e)dir=e.h;const cs=e?casas(e):[];
  ov.querySelectorAll('.cc[data-i]').forEach(b=>{const i=+b.dataset.i;b.querySelector('span').textContent=st[i]||'';b.classList.toggle('sel',i===sel);b.classList.toggle('pal',cs.includes(i))});
  $('#pista').textContent=e?`${e.n} ${e.h?'Horizontal':'Vertical'}: ${e.p||'(sem pista)'}`:'Toca numa casa para começar.'};
 const fim=ja=>{let ok=true;for(let i=0;i<R*C;i++){const ch=L[Math.floor(i/C)][i%C];if(ch!=='#'&&st[i]!==ch){ok=false;break}}if(ok){msg.className='msg ok';msg.textContent=ja?'✅ Já completaste estas palavras cruzadas.':'🎉 Parabéns! Completaste as palavras cruzadas!';if(!ja)jogoResolvido(z)}};
 const escrever=ch=>{if(sel==null)return;st[sel]=ch;LS.set(chave,st);const e=palavra(sel,dir);if(e&&ch){const cs=casas(e),k=cs.indexOf(sel);if(k<cs.length-1)sel=cs[k+1]}pinta();fim()};
 ov.onclick=ev=>{const b=ev.target.closest('.cc[data-i]');if(!b)return;const i=+b.dataset.i;if(i===sel&&palavra(i,1-dir))dir=1-dir;else{sel=i;if(!palavra(i,dir))dir=1-dir}pinta();inp.focus({preventScroll:true})};
 inp.oninput=()=>{const v=palavraJogo(inp.value).slice(-1);inp.value='';if(v)escrever(v)};
 inp.onkeydown=ev=>{if(ev.key==='Backspace'){ev.preventDefault();if(sel==null)return;if(st[sel]){st[sel]='';}else{const e=palavra(sel,dir);if(e){const cs=casas(e),k=cs.indexOf(sel);if(k>0)sel=cs[k-1];st[sel]=''}}LS.set(chave,st);pinta()}};
 jb.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='cver'){let e=0;ov.querySelectorAll('.cc[data-i]').forEach(x=>{const i=+x.dataset.i,er=st[i]&&st[i]!==L[Math.floor(i/C)][i%C];x.classList.toggle('errada',!!er);if(er)e++});msg.className='msg';msg.textContent=e?`Há ${e} ${e===1?'letra errada':'letras erradas'}.`:'Até agora está tudo certo!'}
  if(b.id==='crep'){st={};LS.set(chave,st);pinta()}};
 pinta();fim(1);
}

/* --- Xadrez: mate num lance, jogado sobre o tabuleiro impresso --- */
function xadrez(z,ov,jb){
 const F=z.g.f,S=(z.g.s||[]).map(x=>x.toLowerCase());let sel=-1,feito=!!(MEUS[z.id]||{}).j;
 const P={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
 const casa=i=>'abcdefgh'[i%8]+(8-Math.floor(i/8));
 ov.classList.add('xad');ov.innerHTML=Array.from({length:64},(_,i)=>`<button class="xc" data-i="${i}" aria-label="${casa(i)}${F[i]!=='.'?': '+F[i]:''}"><span></span></button>`).join('');
 jb.innerHTML=`<p class="pista">As brancas jogam. Toca na peça branca e depois na casa para onde a queres mover.</p><div class="acoes"><button class="btn sm" id="xrep">Recomeçar</button></div><p class="msg" role="status">${feito?'✅ Já resolveste este problema.':''}</p>`;
 const msg=jb.querySelector('.msg');
 const marcar=()=>ov.querySelectorAll('.xc').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('sel',i===sel);b.classList.toggle('alvo',sel>=0&&i!==sel&&(F[i]==='.'||F[i]===F[i].toLowerCase()))});
 const mover=(a,b,certo)=>{const pa=ov.querySelector(`[data-i="${a}"]`),pb=ov.querySelector(`[data-i="${b}"]`),r=ov.getBoundingClientRect(),ra=pa.getBoundingClientRect(),rb=pb.getBoundingClientRect();
  const g=document.createElement('span');g.className='xvoa';{const c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);c.width=c.height=Math.round(ra.width*d);desenharPeca(c.getContext('2d'),F[a],0,0,c.width);c.style.cssText='width:100%;height:100%;display:block';g.appendChild(c)}g.style.cssText=`left:${ra.left-r.left}px;top:${ra.top-r.top}px;width:${ra.width}px;height:${ra.height}px`;ov.appendChild(g);
  requestAnimationFrame(()=>{g.style.transform=`translate(${rb.left-ra.left}px,${rb.top-ra.top}px)`});
  if(certo){pa.style.background=((Math.floor(a/8)+a%8)%2)?'#9db2bf':'#eef1f3';pb.classList.add('mate');setTimeout(()=>{msg.className='msg ok';msg.textContent='♚ Xeque-mate! Muito bem!';jogoResolvido(z);feito=true},500)}
  else setTimeout(()=>{g.style.transform='';setTimeout(()=>g.remove(),350);msg.className='msg err';msg.textContent='Esse lance não dá mate. Repara nas casas para onde o rei preto pode fugir e tenta outra vez.'},700)};
 ov.onclick=ev=>{const b=ev.target.closest('.xc');if(!b)return;const i=+b.dataset.i,p=F[i];
  if(p!=='.'&&p===p.toUpperCase()){sel=i;msg.className='msg';msg.textContent='Agora toca na casa de destino.';return marcar()}
  if(sel<0){msg.className='msg';msg.textContent='Começa por tocar numa peça branca.';return}
  const l=casa(sel)+casa(i),a=sel;sel=-1;marcar();mover(a,i,S.includes(l))};
 jb.querySelector('#xrep').onclick=()=>{sel=-1;ov.querySelectorAll('.xvoa').forEach(x=>x.remove());ov.querySelectorAll('.mate').forEach(x=>x.classList.remove('mate'));ov.querySelectorAll('.xc').forEach(x=>x.style.background='');msg.className='msg';msg.textContent='';marcar()};
}

/* --- ampliar uma zona «imagem» (recorte do PDF em alta resolução), com as outras imagens da mesma página --- */
async function ampliarImagem(z0){
 const L=(ED.zonas||[]).filter(z=>z.t==='imagem'&&z.p===z0.p);let k=Math.max(0,L.indexOf(z0));registar(z0.id,'app');
 const m=abrirModal(`<div class="lb"><button class="btn ic lb-x" data-fechar aria-label="Fechar">✕</button>${L.length>1?'<button class="lb-n ant" aria-label="Imagem anterior">‹</button><button class="lb-n seg" aria-label="Imagem seguinte">›</button>':''}
  <figure class="lb-fig"><div class="lb-zoom"><div class="carrega"><span class="roda"></span></div></div><figcaption></figcaption></figure><span class="lb-c"></span><span class="lb-dica">Toca na imagem para ampliar mais</span></div>`,'escuro');
 const box=m.querySelector('.lb-zoom');
 const mostrar=async()=>{box.innerHTML='<div class="carrega"><span class="roda"></span></div>';const z=L[k],r=z.r;
  if(z.hq){const im=new Image();im.alt=z.ti||'Imagem ampliada';im.src=await urlMedia(z.hq);await new Promise(ok=>{im.onload=ok;im.onerror=ok});if(!m.isConnected)return;box.innerHTML='';box.appendChild(im);m.querySelector('figcaption').textContent=z.ti||'';
   im.onclick=ev=>{const g=box.classList.toggle('grande');if(g){const rb=im.getBoundingClientRect();requestAnimationFrame(()=>{box.scrollLeft=(ev.offsetX/rb.width)*box.scrollWidth-box.clientWidth/2;box.scrollTop=(ev.offsetY/rb.height)*box.scrollHeight-box.clientHeight/2})}};m.querySelector('.lb-c').textContent=L.length>1?(k+1)+' / '+L.length:'';return}
  const pg=await DOC.getPage(z.p),vp0=pg.getViewport({scale:1}),alvo=Math.min(2600,Math.max(1200,window.innerWidth*(window.devicePixelRatio||1)*1.3)),s=Math.min(6,alvo/(r[2]*vp0.width)),vp=pg.getViewport({scale:s});
  const c=document.createElement('canvas');c.width=Math.round(r[2]*vp.width);c.height=Math.round(r[3]*vp.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.translate(-r[0]*vp.width,-r[1]*vp.height);
  await pg.render({canvasContext:x,viewport:vp}).promise;if(!m.isConnected)return;
  const im=new Image();im.alt=z.ti||'Imagem ampliada';im.src=c.toDataURL('image/jpeg',.92);box.innerHTML='';box.appendChild(im);
  m.querySelector('figcaption').textContent=z.ti||'';
  im.onclick=ev=>{const g=box.classList.toggle('grande');if(g){const rb=im.getBoundingClientRect();requestAnimationFrame(()=>{box.scrollLeft=(ev.offsetX/rb.width)*box.scrollWidth-box.clientWidth/2;box.scrollTop=(ev.offsetY/rb.height)*box.scrollHeight-box.clientHeight/2})}};
  m.querySelector('.lb-c').textContent=L.length>1?(k+1)+' / '+L.length:''};
 if(L.length>1){m.querySelector('.ant').onclick=()=>{k=(k-1+L.length)%L.length;box.classList.remove('grande');mostrar()};m.querySelector('.seg').onclick=()=>{k=(k+1)%L.length;box.classList.remove('grande');mostrar()};
  const tk=ev=>{if(ev.key==='ArrowLeft')m.querySelector('.ant').click();if(ev.key==='ArrowRight')m.querySelector('.seg').click()};document.addEventListener('keydown',tk);m._fechar=()=>document.removeEventListener('keydown',tk)}
 mostrar();
}
/* --- áudio e vídeo num modal (vídeo grande, a tocar logo) --- */
async function abrirMedia(z,origem,soVideo){
 if(!soVideo)registar(z.id,origem);
 const id=ytId(z.yt),temAudio=!soVideo&&z.audio;
 const m=abrirModal(`<div class="media-m${id?' com-video':''}"><div class="mm-top"><h2>${id?'▶':'🎧'} ${esc(z.ti||(id?'Vídeo':'Áudio'))}</h2><button class="btn ic" data-fechar aria-label="Fechar">✕</button></div>
  ${id?`<div class="mm-video"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${esc(z.ti||'Vídeo do YouTube')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:''}
  ${temAudio?`<div class="mm-audio"><audio controls autoplay></audio></div>`:''}
  ${!soVideo&&ED?`<div class="acoes mm-acoes"><button class="btn sm" id="mmshare">↗ Partilhar</button>${id?`<a class="btn sm" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${id}">Abrir no YouTube</a>`:''}</div>`:''}</div>`,id?'video-m':'audio-m');
 if(temAudio){const a=m.querySelector('audio');a.src=await urlMedia(z.audio);a.play().catch(()=>{})}
 const sh=m.querySelector('#mmshare');if(sh)sh.onclick=()=>partilharZona(z);
 m._fechar=()=>{m.querySelectorAll('audio').forEach(a=>a.pause());const f=m.querySelector('iframe');if(f)f.src='about:blank';if(ED&&!soVideo)history.replaceState(null,'','#n'+ED.n+'/p'+(ZA?ZA.p+'/'+ZA.id:visiveisAgora()[0]+1))};
 if(ED&&!soVideo)history.replaceState(null,'','#n'+ED.n+'/p'+z.p+'/'+z.id);
}

/* --- Termo (Wordle em português): 5–7 letras, 6 tentativas, jogado por cima da grelha impressa --- */
let DIC=null;
async function dicionario(){if(DIC)return DIC;try{const r=await fetch('lib/palavras-pt.txt?v=1');if(!r.ok)throw 0;DIC=new Set((await r.text()).split('\n'))}catch(e){DIC=new Set();DIC.falhou=true}return DIC}
function termo(z,ov,jb){
 dicionario();
 const W=palavraJogo(z.g.w),C=W.length,R=z.g.n||6,chave='p2-termo-'+ED.n+'-'+z.id;
 let st=LS.get(chave,null)||{t:[],fim:0};let atual='';
 const aval=g=>{const r=Array(C).fill('n'),resto={};for(let i=0;i<C;i++){if(g[i]===W[i])r[i]='v';else resto[W[i]]=(resto[W[i]]||0)+1}
  for(let i=0;i<C;i++)if(r[i]!=='v'&&resto[g[i]]){r[i]='a';resto[g[i]]--}return r};
 ov.classList.add('termo');ov.style.setProperty('--c',C);ov.style.setProperty('--r',R);
 ov.innerHTML=Array.from({length:R*C},(_,i)=>`<span class="tq" data-i="${i}"><b></b></span>`).join('');
 const TEC=['QWERTYUIOP','ASDFGHJKL','↵ZXCVBNM⌫'];
 jb.innerHTML=`${z.g.dica?`<p class="pista">💡 Dica: ${esc(z.g.dica)}</p>`:''}<div class="tteclado">${TEC.map(l=>`<div>${[...l].map(k=>`<button class="tk${k==='↵'||k==='⌫'?' larga':''}" data-k="${k}" aria-label="${k==='↵'?'Enviar':k==='⌫'?'Apagar':k}">${k==='↵'?'ENTER':k}</button>`).join('')}</div>`).join('')}</div><p class="msg" role="status"></p>`;
 const msg=jb.querySelector('.msg');
 const pinta=(anima)=>{const cores={};
  st.t.forEach((g,r)=>{const a=aval(g);[...g].forEach((ch,k)=>{const q=ov.children[r*C+k];q.querySelector('b').textContent=ch;q.className='tq '+a[k]+(anima&&r===st.t.length-1?' vira':'');q.style.animationDelay=(k*.12)+'s';
   const o={v:3,a:2,n:1};if(!cores[ch]||o[a[k]]>o[cores[ch]])cores[ch]=a[k]})});
  const r=st.t.length;if(r<R&&!st.fim)for(let k=0;k<C;k++){const q=ov.children[r*C+k];q.querySelector('b').textContent=atual[k]||'';q.className='tq'+(atual[k]?' cheia':'')+(k===atual.length?' cur':'')}
  for(let rr=r+1;rr<R;rr++)for(let k=0;k<C;k++){const q=ov.children[rr*C+k];q.className='tq';q.querySelector('b').textContent=''}
  jb.querySelectorAll('.tk').forEach(b=>{const c=cores[b.dataset.k==='Ç'?'C':b.dataset.k];b.classList.remove('v','a','n');if(c)b.classList.add(c)})};
 const enviar=()=>{if(st.fim)return;if(atual.length<C){msg.className='msg err';msg.textContent=`A palavra tem ${C} letras.`;ov.classList.remove('treme');void ov.offsetWidth;ov.classList.add('treme');return}
  if(atual!==W&&DIC&&!DIC.falhou&&DIC.size&&!DIC.has(atual)){msg.className='msg err';msg.textContent='Essa palavra não está no dicionário. Experimenta outra.';ov.classList.remove('treme');void ov.offsetWidth;ov.classList.add('treme');return}
  st.t.push(atual);atual='';msg.textContent='';
  if(st.t[st.t.length-1]===W){st.fim=1;LS.set(chave,st);pinta(true);setTimeout(()=>{msg.className='msg ok';msg.textContent=['Génio! 🤯','Fantástico!','Muito bem!','Boa!','Conseguiste!','Ufa, mesmo à justa!','Ufa!'][Math.min(6,st.t.length-1)]+` Descobriste em ${st.t.length} ${st.t.length===1?'tentativa':'tentativas'}.`;jogoResolvido(z)},C*120+400);return}
  if(st.t.length>=R){st.fim=2;LS.set(chave,st);pinta(true);setTimeout(()=>{msg.className='msg';msg.textContent=`Não foi desta! A palavra era ${W}.`},C*120+400);return}
  LS.set(chave,st);pinta(true)};
 const tecla=k=>{if(st.fim)return;if(k==='↵'||k==='Enter')return enviar();if(k==='⌫'||k==='Backspace'){atual=atual.slice(0,-1);return pinta()}
  const l=palavraJogo(k==='Ç'?'C':k);if(l.length===1&&atual.length<C){atual+=l;pinta()}};
 jb.onclick=ev=>{const b=ev.target.closest('.tk');if(b)tecla(b.dataset.k)};
 const tk=ev=>{if(!ov.isConnected){document.removeEventListener('keydown',tk);return}if(ev.ctrlKey||ev.metaKey||ev.altKey)return;if(ev.key==='Enter'||ev.key==='Backspace'||/^[a-zA-ZçÇáéíóúâêôãõà]$/.test(ev.key)){ev.preventDefault();tecla(ev.key.length===1?ev.key.toUpperCase():ev.key)}};
 document.addEventListener('keydown',tk);
 pinta();if(st.fim===1){msg.className='msg ok';msg.textContent='✅ Já descobriste esta palavra!'}else if(st.fim===2){msg.className='msg';msg.textContent='A palavra era '+W+'.'}
}
