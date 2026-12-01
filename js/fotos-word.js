/* Fotos do Word (vem da Participa v1.6.2): tira as imagens de um .docx, .pptx, .xlsx ou .odt sem sair do browser */
'use strict';
/* --- Fotos do Word: tira as imagens de um .docx (ou PowerPoint, Excel, LibreOffice) sem sair do browser --- */
let wordF=[];
const WF_MIME={jpg:'image/jpeg',jpeg:'image/jpeg',jfif:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',bmp:'image/bmp',svg:'image/svg+xml',tif:'image/tiff',tiff:'image/tiff',heic:'image/heic',emf:'image/emf',wmf:'image/wmf'};
const WF_KB=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
const WF_NAT=(a,b)=>a.localeCompare(b,'pt',{numeric:true});
/* Junta o destino de uma relação à pasta da parte que a refere (ex.: word/ + media/image1.jpeg). */
function wfCaminho(parte,alvo){
 if(/^[a-z]+:/i.test(alvo))return '';
 const seg=alvo[0]==='/'?[]:parte.split('/').slice(0,-1);
 alvo.replace(/^\//,'').split('/').forEach(x=>{if(x==='..')seg.pop();else if(x&&x!=='.')seg.push(x)});
 try{return decodeURIComponent(seg.join('/'))}catch(e){return seg.join('/')}
}
async function lerOffice(file){
 if(!window.JSZip)await loadScript('lib/jszip.min.js');
 let z;try{z=await window.JSZip.loadAsync(file)}catch(e){throw new Error(/\.(doc|ppt|xls)$/i.test(file.name)?'antigo':'formato')}
 const nomes=Object.keys(z.files).filter(n=>!z.files[n].dir);
 const media=nomes.filter(n=>/^(?:(?:word|ppt|xl|visio)\/media|Pictures|media)\/[^/]+$/i.test(n)&&/\.[a-z0-9]{2,5}$/i.test(n));
 if(!nomes.some(n=>/^(word|ppt|xl)\/|^content\.xml$|^\[Content_Types\]\.xml$/.test(n))&&!media.length)throw new Error('formato');
 /* Ordem em que as fotos aparecem no documento (a pasta media nem sempre a respeita). */
 const partes=nomes.filter(n=>/^word\/document\.xml$|^ppt\/slides\/slide\d+\.xml$|^xl\/drawings\/drawing\d+\.xml$|^content\.xml$/.test(n)).sort(WF_NAT),ordem=[];
 for(const parte of partes){try{
  const xml=await z.file(parte).async('string');
  if(parte==='content.xml'){for(const m of xml.matchAll(/xlink:href="([^"]+)"/g)){const c=wfCaminho(parte,m[1].replace(/&amp;/g,'&'));if(media.includes(c)&&!ordem.includes(c))ordem.push(c)}continue}
  const rp=parte.replace(/([^/]+)$/,'_rels/$1.rels'),rf=z.file(rp);if(!rf)continue;
  const rels={};for(const m of (await rf.async('string')).matchAll(/<Relationship\b[^>]*>/g)){const id=/\bId="([^"]+)"/.exec(m[0]),t=/\bTarget="([^"]+)"/.exec(m[0]);if(id&&t)rels[id[1]]=wfCaminho(parte,t[1].replace(/&amp;/g,'&'))}
  for(const m of xml.matchAll(/\br:(?:embed|id|link|pict)="([^"]+)"/g)){const c=rels[m[1]];if(c&&media.includes(c)&&!ordem.includes(c))ordem.push(c)}
 }catch(e){console.warn(e)}}
 media.sort(WF_NAT).forEach(c=>{if(!ordem.includes(c))ordem.push(c)});
 const base=(file.name.replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]+/g,'-').trim()||'documento').slice(0,60),pad=x=>String(x).padStart(2,'0'),fotos=[];
 for(const c of ordem){
  const ext=c.split('.').pop().toLowerCase(),dados=await z.file(c).async('arraybuffer');if(!dados.byteLength)continue;
  const blob=new Blob([dados],{type:WF_MIME[ext]||'application/octet-stream'}),f={blob,nome:`${base}-${pad(fotos.length+1)}.${ext==='jpeg'||ext==='jfif'?'jpg':ext}`,url:URL.createObjectURL(blob),w:0,h:0};
  await new Promise(ok=>{const im=new Image();im.onload=()=>{f.w=im.naturalWidth;f.h=im.naturalHeight;ok()};im.onerror=ok;im.src=f.url});
  fotos.push(f)}
 return {doc:file.name,base,fotos};
}
/* Edição antes de descarregar: parte sempre da foto original, por isso rodar várias vezes não estraga a qualidade. */
const wfA=f=>f.cur||f;
const WF_ED0=()=>({rot:0,flip:false,crop:null,luz:0,con:0});
const wfIgual=e=>!e||(!e.rot&&!e.flip&&!e.crop&&!e.luz&&!e.con);
const wfLargar=d=>d.fotos.forEach(f=>{URL.revokeObjectURL(f.url);if(f.cur)URL.revokeObjectURL(f.cur.url)});
const wfImg=f=>f.img?Promise.resolve(f.img):new Promise((ok,no)=>{const im=new Image();im.onload=()=>{f.img=im;ok(im)};im.onerror=no;im.src=f.url});
function wfRodar(e,dir){const c=e.crop;e.rot=(e.rot+(dir>0?90:270))%360;if(c)e.crop=dir>0?{x:1-c.y-c.h,y:c.x,w:c.h,h:c.w}:{x:c.y,y:1-c.x-c.w,w:c.h,h:c.w}}
function wfEspelhar(e){e.rot=(360-e.rot)%360;e.flip=!e.flip;if(e.crop)e.crop={...e.crop,x:1-e.crop.x-e.crop.w}}
function wfDesenhar(im,e,max,semRecorte,fundo){
 const w=im.naturalWidth,h=im.naturalHeight,de=e.rot%180!==0,W=de?h:w,H=de?w:h,c=(!semRecorte&&e.crop)||{x:0,y:0,w:1,h:1},cw=c.w*W,ch=c.h*H,s=Math.min(1,max/Math.max(cw,ch),Math.sqrt(16e6/(cw*ch)));
 const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(cw*s));cv.height=Math.max(1,Math.round(ch*s));
 const x=cv.getContext('2d');if(fundo){x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height)}
 x.imageSmoothingQuality='high';x.translate(-c.x*W*s+W*s/2,-c.y*H*s+H*s/2);x.rotate(e.rot*Math.PI/180);x.scale(e.flip?-1:1,1);x.drawImage(im,-w*s/2,-h*s/2,w*s,h*s);
 if(e.luz||e.con){const d=x.getImageData(0,0,cv.width,cv.height),p=d.data,k=1+e.con/100,b=e.luz*1.28+128*(1-k);for(let i=0;i<p.length;i+=4){p[i]=p[i]*k+b;p[i+1]=p[i+1]*k+b;p[i+2]=p[i+2]*k+b}x.putImageData(d,0,0)}
 return cv;
}
async function wfAplicar(f){
 if(f.cur){URL.revokeObjectURL(f.cur.url);f.cur=null}
 if(wfIgual(f.ed)){f.ed=null;return}
 const im=await wfImg(f),png=/\.(png|gif|webp|svg)$/i.test(f.nome),cv=wfDesenhar(im,f.ed,1e5,false,!png);
 const blob=await new Promise(ok=>cv.toBlob(ok,png?'image/png':'image/jpeg',.92));if(!blob)throw new Error('canvas');
 f.cur={blob,url:URL.createObjectURL(blob),w:cv.width,h:cv.height,nome:f.nome.replace(/\.[^.]+$/,png?'.png':'.jpg')};
}
async function wfEditor(f,feito){
 const im=await wfImg(f),e=Object.assign(WF_ED0(),JSON.parse(JSON.stringify(f.ed||{})));let prop=0,W=1,H=1,arr=null;
 const antes=document.activeElement,ov=document.createElement('div');ov.className='fe-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Editar a foto '+f.nome);
 const PR=[[0,'Livre'],[1,'Quadrado'],[4/3,'4:3'],[3/4,'3:4'],[16/9,'16:9']];
 ov.innerHTML=`<div class="fe-top"><b>${esc(f.nome)}</b><button class="btn sm" data-fe="fechar">Cancelar</button><button class="btn sm pri" data-fe="guardar">Guardar</button></div>
 <div class="fe-palco"><div class="fe-wrap"><canvas role="img" aria-label="Pré-visualização da foto"></canvas><div class="fe-rec"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>
 <div class="fe-bot">
  <div class="fe-l"><button class="btn sm" data-fe="esq">↺ Rodar à esquerda</button><button class="btn sm" data-fe="dir">↻ Rodar à direita</button><button class="btn sm" data-fe="esp">⇋ Espelhar</button></div>
  <div class="fe-l"><span>Recortar</span>${PR.map(([v,l],i)=>`<button class="btn sm" data-prop="${i}">${l}</button>`).join('')}<button class="btn sm" data-fe="tudo">Foto inteira</button></div>
  <div class="fe-l"><label for="fe-luz">Luz</label><input type="range" id="fe-luz" min="-50" max="50" step="1"></div>
  <div class="fe-l"><label for="fe-con">Contraste</label><input type="range" id="fe-con" min="-50" max="50" step="1"></div>
  <div class="fe-l"><button class="btn sm" data-fe="repor">Repor a original</button><span id="fe-inf" style="flex:1 1 auto;text-align:right;min-width:0"></span></div>
 </div>`;
 document.body.appendChild(ov);const q=x=>ov.querySelector(x),palco=q('.fe-palco'),wrap=q('.fe-wrap'),tela=q('canvas'),rec=q('.fe-rec'),luz=q('#fe-luz'),con=q('#fe-con');
 const marcar=()=>{const c=e.crop||{x:0,y:0,w:1,h:1};rec.style.cssText=`left:${c.x*100}%;top:${c.y*100}%;width:${c.w*100}%;height:${c.h*100}%`;q('#fe-inf').textContent=`Fica com ${Math.round(c.w*W)} × ${Math.round(c.h*H)} px`;
  ov.querySelectorAll('[data-prop]').forEach(b=>b.classList.toggle('on',Math.abs(PR[b.dataset.prop][0]-prop)<.01))};
 const caber=()=>{const k=Math.min((palco.clientWidth-28)/tela.width,(palco.clientHeight-28)/tela.height,3);wrap.style.width=Math.max(40,tela.width*k)+'px';wrap.style.height=Math.max(40,tela.height*k)+'px'};
 const pintar=()=>{const de=e.rot%180!==0;W=de?im.naturalHeight:im.naturalWidth;H=de?im.naturalWidth:im.naturalHeight;const cv=wfDesenhar(im,e,1100,true,true);tela.width=cv.width;tela.height=cv.height;tela.getContext('2d').drawImage(cv,0,0);caber();luz.value=e.luz;con.value=e.con;marcar()};
 const fechar=()=>{removeEventListener('keydown',tecla,true);removeEventListener('resize',caber);ov.remove();document.documentElement.style.overflow='';if(antes&&antes.isConnected)antes.focus()};
 const tecla=ev=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();fechar()}};
 const proporcao=a=>{prop=a;if(!a)return marcar();const rn=a*H/W;let w=1,h=1/rn;if(h>1){h=1;w=rn}e.crop={x:(1-w)/2,y:(1-h)/2,w,h};marcar()};
 addEventListener('keydown',tecla,true);addEventListener('resize',caber);document.documentElement.style.overflow='hidden';
 luz.oninput=()=>{e.luz=Number(luz.value);pintar()};con.oninput=()=>{e.con=Number(con.value);pintar()};
 wrap.onpointerdown=ev=>{const h=ev.target.dataset&&ev.target.dataset.h,dentro=ev.target===rec;if(!h&&!dentro)return;ev.preventDefault();wrap.setPointerCapture(ev.pointerId);const c=e.crop||{x:0,y:0,w:1,h:1};arr={h,c:{...c},x:ev.clientX,y:ev.clientY}};
 wrap.onpointermove=ev=>{if(!arr)return;const r=wrap.getBoundingClientRect(),c0=arr.c,lim=v=>Math.min(1,Math.max(0,v));
  if(!arr.h){e.crop={x:Math.min(1-c0.w,Math.max(0,c0.x+(ev.clientX-arr.x)/r.width)),y:Math.min(1-c0.h,Math.max(0,c0.y+(ev.clientY-arr.y)/r.height)),w:c0.w,h:c0.h};return marcar()}
  const ax=arr.h[1]==='w'?c0.x+c0.w:c0.x,ay=arr.h[0]==='n'?c0.y+c0.h:c0.y,px=lim((ev.clientX-r.left)/r.width),py=lim((ev.clientY-r.top)/r.height);let w=Math.abs(px-ax),h=Math.abs(py-ay);
  if(prop){const rn=prop*H/W;if(w/rn>h)w=h*rn;else h=w/rn}
  if(w<.05||h<.05)return;e.crop={x:arr.h[1]==='w'?ax-w:ax,y:arr.h[0]==='n'?ay-h:ay,w,h};marcar()};
 wrap.onpointerup=wrap.onpointercancel=()=>{arr=null};
 ov.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.fe;
  if(b.dataset.prop)return proporcao(PR[b.dataset.prop][0]);
  if(a==='esq'||a==='dir'){wfRodar(e,a==='dir'?1:-1);if(prop)prop=1/prop;return pintar()}
  if(a==='esp'){wfEspelhar(e);return pintar()}
  if(a==='tudo'){e.crop=null;prop=0;return marcar()}
  if(a==='repor'){Object.assign(e,WF_ED0());prop=0;return pintar()}
  if(a==='fechar')return fechar();
  if(a==='guardar'){const c=e.crop;if(c&&c.x<.002&&c.y<.002&&c.w>.996&&c.h>.996)e.crop=null;b.disabled=true;b.textContent='A guardar…';const ant=f.ed;f.ed=e;
   try{await wfAplicar(f);fechar();feito()}catch(er){console.warn(er);f.ed=ant;await wfAplicar(f).catch(()=>{});b.disabled=false;b.textContent='Não foi possível. Tentar outra vez'}}};
 pintar();q('[data-fe=dir]').focus();
}
function pWord(){
 const tot=wordF.reduce((n,d)=>n+d.fotos.length,0);
 pane().innerHTML=`<div class="card" id="wdrop"><h3>Tirar as fotos de um documento Word</h3>
  <p class="note" style="margin-top:0">Escolhe o documento (ou vários) e a app mostra todas as fotos que lá estão, prontas a descarregar. Deixa de ser preciso mudar a extensão para .zip e ir à pasta <i>media</i>. O documento é aberto neste aparelho: nada é enviado para a internet.</p>
  <div class="row" style="align-items:center;margin-top:10px"><button class="btn pri" id="wbt" type="button" style="flex:0 0 auto">Escolher documentos</button><span class="note" style="flex:2 1 220px;margin:0">ou arrasta-os para aqui · Word (.docx), PowerPoint (.pptx), Excel (.xlsx) e LibreOffice (.odt)</span></div>
  <input type="file" id="wf" multiple hidden accept=".docx,.docm,.dotx,.pptx,.ppsx,.potx,.xlsx,.odt,.odp,.ods,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
  <p class="msg" id="wm" role="status" style="margin:10px 0 0"></p></div>
 ${wordF.length>1?`<div class="row" style="align-items:center"><b style="flex:1 1 auto">${wordF.length} documentos · ${tot} fotos</b><button class="btn pri" data-wtudo="1" style="flex:0 0 auto">Descarregar tudo (ZIP)</button><button class="btn" data-wlimpar="1" style="flex:0 0 auto">Limpar</button></div>`:''}
 ${wordF.map((d,di)=>`<h3 style="margin-top:22px;overflow-wrap:anywhere">${esc(d.doc)}</h3>
  <div class="row" style="align-items:center;margin-bottom:10px"><span class="note" style="flex:1 1 160px;margin:0">${d.fotos.length?d.fotos.length+(d.fotos.length===1?' foto':' fotos')+', pela ordem em que aparecem no documento':'Este documento não tem fotos.'}</span>${d.fotos.length>1?`<button class="btn sm pri" data-wzip="${di}" style="flex:0 0 auto">Descarregar todas (ZIP)</button>`:''}<button class="btn sm" data-wtirar="${di}" style="flex:0 0 auto">Retirar da lista</button></div>
  <div class="qrgrid">${d.fotos.map((f,fi)=>`<div class="card">${f.w?`<img src="${wfA(f).url}" alt="Foto ${fi+1} de ${esc(d.doc)}${f.cur?', editada':''}" loading="lazy" style="height:150px;object-fit:contain">`:`<div class="note" style="height:150px;display:flex;align-items:center;justify-content:center;margin:0;padding:0 8px">Sem pré-visualização (formato ${esc(f.nome.split('.').pop().toUpperCase())})</div>`}
   <p style="margin:8px 0 4px;font-weight:700;line-height:1.25;overflow-wrap:anywhere">${esc(wfA(f).nome)}</p><p class="note" style="margin:0 0 8px">${f.w?wfA(f).w+' × '+wfA(f).h+' px · ':''}${WF_KB(wfA(f).blob.size)}${f.cur?' · <b>editada</b>':''}</p>
   <div class="wf-b">${f.w?`<button class="btn sm ic" data-wrot="${di}:${fi}:-1" aria-label="Rodar à esquerda" title="Rodar à esquerda">↺</button><button class="btn sm ic" data-wrot="${di}:${fi}:1" aria-label="Rodar à direita" title="Rodar à direita">↻</button><button class="btn sm" data-wedit="${di}:${fi}">Editar</button>`:''}<button class="btn sm pri" data-wfoto="${di}:${fi}">Descarregar</button></div></div>`).join('')}</div>`).join('')}
 ${wordF.some(d=>d.fotos.some(f=>!f.w))?'<p class="note">As imagens sem pré-visualização (EMF, WMF, TIFF) são formatos que o browser e o Canva não abrem. Descarrega-as à mesma ou, no Word, clica na imagem com o botão direito → "Guardar como imagem" → PNG.</p>':''}
 ${wordF.some(d=>d.fotos.some(f=>f.w))?'<p class="note">Roda logo no cartão (↺ ↻) ou toca em <b>Editar</b> para recortar, espelhar e acertar a luz e o contraste. O que descarregas (uma a uma ou em ZIP) já leva as alterações; o documento Word não é alterado.</p>':''}
 ${wordF.length?'<p class="note">As fotos saem tal como estão guardadas no documento, sem os recortes feitos no Word. Se o Word as tiver reduzido ao guardar, pede o ficheiro original a quem as tirou.</p>':''}`;
 const inp=$('#wf'),m=$('#wm'),drop=$('#wdrop');
 const juntar=async lista=>{const fs=[...lista];if(!fs.length)return;const bt=$('#wbt');bt.disabled=true;const erros=[];let novas=0;
  for(const [i,file] of fs.entries()){m.className='msg';m.textContent=`A abrir ${file.name}${fs.length>1?' ('+(i+1)+' de '+fs.length+')':''}…`;
   try{const r=await lerOffice(file),j=wordF.findIndex(d=>d.doc===r.doc);if(j>=0){wfLargar(wordF[j]);wordF[j]=r}else wordF.push(r);novas+=r.fotos.length}
   catch(e){console.warn(e);erros.push(e.message==='antigo'?`${file.name}: é do formato antigo (.doc). Abre-o no Word e faz Ficheiro → Guardar como → Documento do Word (.docx).`:e.message==='formato'?`${file.name}: não é um documento Word, PowerPoint, Excel ou LibreOffice.`:`${file.name}: não foi possível abrir (pode estar protegido com palavra-passe ou falta a ligação à internet).`)}}
  if(PABA!=='word')return;pWord();const m2=$('#wm');m2.className=erros.length?'msg err':'msg ok';m2.textContent=(erros.length<fs.length?`${novas} ${novas===1?'foto encontrada':'fotos encontradas'}. `:'')+erros.join(' ')};
 $('#wbt').onclick=()=>inp.click();inp.onchange=()=>juntar(inp.files);
 drop.ondragover=ev=>{ev.preventDefault();drop.style.outline='3px dashed var(--tinta)'};drop.ondragleave=()=>{drop.style.outline=''};
 drop.ondrop=ev=>{ev.preventDefault();drop.style.outline='';juntar(ev.dataTransfer.files)};
 pane().onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.wfoto){const [di,fi]=d.wfoto.split(':').map(Number),f=wfA(wordF[di].fotos[fi]);return baixar(f.blob,f.nome)}
  if(d.wrot){const [di,fi,dir]=d.wrot.split(':').map(Number),f=wordF[di].fotos[fi];b.disabled=true;f.ed=f.ed||WF_ED0();wfRodar(f.ed,dir);try{await wfAplicar(f)}catch(e){console.warn(e);f.ed=null}
   if(PABA!=='word')return;pWord();const n=pane().querySelector(`[data-wrot="${di}:${fi}:${dir}"]`);if(n)n.focus({preventScroll:true});return}
  if(d.wedit){const [di,fi]=d.wedit.split(':').map(Number);return wfEditor(wordF[di].fotos[fi],()=>{if(PABA==='word')pWord()}).catch(e=>console.warn(e))}
  if(d.wtirar){wfLargar(wordF.splice(Number(d.wtirar),1)[0]);return pWord()}
  if(d.wlimpar){wordF.forEach(wfLargar);wordF=[];return pWord()}
  if(d.wzip||d.wtudo){const t=b.textContent;b.disabled=true;b.textContent='A preparar…';try{const z=new window.JSZip(),docs=d.wzip?[wordF[Number(d.wzip)]]:wordF,usados={};
    docs.forEach(x=>{let p='';if(!d.wzip){let n=x.base;while(usados[n])n+='_';usados[n]=1;p=n+'/'}x.fotos.forEach(f=>z.file(p+wfA(f).nome,wfA(f).blob))});
    await baixar(await z.generateAsync({type:'blob'}),d.wzip?docs[0].base+'-fotos.zip':'fotos-dos-documentos.zip');b.textContent=t}catch(e){console.warn(e);b.textContent='Não foi possível criar o ZIP'}b.disabled=false}};
}

