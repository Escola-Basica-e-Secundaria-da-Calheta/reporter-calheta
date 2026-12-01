/* Repórter da Calheta · Participa 2.0 — criar jogos na app (sudoku, sopa de letras, palavras cruzadas),
   desenhá-los em imagem para o Canva e reconhecê-los no PDF do jornal */
'use strict';
const embaralhar=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};


/* ---------- Sudoku: solução aleatória e retirar números mantendo solução única ---------- */
function sudokuContar(g,lim){
 const row=Array(9).fill(0),col=Array(9).fill(0),box=Array(9).fill(0),vaz=[];
 for(let i=0;i<81;i++){const v=g[i];if(v){const b=1<<v,r=Math.floor(i/9),c=i%9,x=Math.floor(r/3)*3+Math.floor(c/3);if(row[r]&b||col[c]&b||box[x]&b)return 0;row[r]|=b;col[c]|=b;box[x]|=b}else vaz.push(i)}
 let n=0;
 const go=()=>{if(n>=lim)return;let best=-1,bm=0,bc=10;
  for(const i of vaz){if(g[i])continue;const r=Math.floor(i/9),c=i%9,x=Math.floor(r/3)*3+Math.floor(c/3);const m=~(row[r]|col[c]|box[x])&0x3FE;let k=0;for(let v=1;v<=9;v++)if(m&(1<<v))k++;if(k<bc){bc=k;best=i;bm=m;if(!k)return}}
  if(best<0){n++;return}
  const r=Math.floor(best/9),c=best%9,x=Math.floor(r/3)*3+Math.floor(c/3);
  for(let v=1;v<=9&&n<lim;v++)if(bm&(1<<v)){const b=1<<v;g[best]=v;row[r]|=b;col[c]|=b;box[x]|=b;go();g[best]=0;row[r]&=~b;col[c]&=~b;box[x]&=~b}};
 go();return n;
}
function gerarSudoku(dif){
 const g=Array(81).fill(0);
 const ok=(i,v)=>{const r=Math.floor(i/9),c=i%9,br=r-r%3,bc=c-c%3;for(let k=0;k<9;k++){if(g[r*9+k]===v||g[k*9+c]===v||g[(br+Math.floor(k/3))*9+bc+k%3]===v)return false}return true};
 const encher=i=>{if(i===81)return true;for(const v of embaralhar([1,2,3,4,5,6,7,8,9])){if(ok(i,v)){g[i]=v;if(encher(i+1))return true;g[i]=0}}return false};
 encher(0);const sol=g.join('');
 const alvo={facil:40,medio:32,dificil:27}[dif]||32;let p=g.slice(),dados=81;
 for(const i of embaralhar([...Array(81).keys()])){if(dados<=alvo)break;const t=p[i];p[i]=0;if(sudokuContar(p.slice(),2)!==1)p[i]=t;else dados--}
 return {d:p.join(''),s:sol};
}

/* ---------- Sopa de letras ---------- */
const DIRS={facil:[[0,1],[1,0]],medio:[[0,1],[1,0],[1,1],[-1,1]],dificil:[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]]};
function gerarSopa(palavras,dif,R,C){
 const ws=[...new Set(palavras.map(palavraJogo).filter(w=>w.length>=2))].sort((a,b)=>b.length-a.length);
 const maior=ws[0]?ws[0].length:8;C=Math.max(C||0,maior,6);R=Math.max(R||0,6);
 let melhor=null;
 for(let t=0;t<40;t++){
  const g=Array.from({length:R},()=>Array(C).fill('')),pos=[],fora=[];
  for(const w of ws){let ok=false;
   for(let k=0;k<400&&!ok;k++){const [dr,dc]=DIRS[dif]?DIRS[dif][Math.floor(Math.random()*DIRS[dif].length)]:[0,1];const r=Math.floor(Math.random()*R),c=Math.floor(Math.random()*C);let cab=true;
    for(let i=0;i<w.length;i++){const rr=r+dr*i,cc=c+dc*i;if(rr<0||cc<0||rr>=R||cc>=C||(g[rr][cc]&&g[rr][cc]!==w[i])){cab=false;break}}
    if(cab){for(let i=0;i<w.length;i++)g[r+dr*i][c+dc*i]=w[i];pos.push({w,r,c,dr,dc});ok=true}}
   if(!ok)fora.push(w)}
  if(!melhor||fora.length<melhor.fora.length){melhor={g,pos,fora}}if(!fora.length)break;
 }
 const AL='AAAAEEEEIIIOOOUUBCCDDFGHJLLMMNNPQRRSSSTTUVXZ';
 const l=melhor.g.map(row=>row.map(x=>x||AL[Math.floor(Math.random()*AL.length)]).join(''));
 return {l,w:ws.filter(w=>!melhor.fora.includes(w)),pos:melhor.pos,fora:melhor.fora};
}

/* ---------- Palavras cruzadas ---------- */
function gerarCruzadas(itens){
 const lista=itens.map(x=>({w:palavraJogo(x.w),p:String(x.p||'').trim()})).filter(x=>x.w.length>=2);
 let melhor=null;
 for(let t=0;t<60;t++){
  const ord=t?embaralhar(lista.slice()).sort((a,b)=>(b.w.length-a.w.length)*(Math.random()<.7?1:0)):lista.slice().sort((a,b)=>b.w.length-a.w.length);
  const M=new Map(),k=(r,c)=>r+','+c,put=[];
  const cel=(r,c)=>M.get(k(r,c));
  const pode=(w,r,c,h)=>{const dr=h?0:1,dc=h?1:0;let cruz=0;
   if(cel(r-dr,c-dc)||cel(r+dr*w.length,c+dc*w.length))return -1;
   for(let i=0;i<w.length;i++){const rr=r+dr*i,cc=c+dc*i,x=cel(rr,cc);
    if(x){if(x!==w[i])return -1;cruz++}else{if(cel(rr+dc,cc+dr)||cel(rr-dc,cc-dr))return -1}}
   return cruz};
  const por=(it,r,c,h)=>{const dr=h?0:1,dc=h?1:0;for(let i=0;i<it.w.length;i++)M.set(k(r+dr*i,c+dc*i),it.w[i]);put.push({...it,r,c,h})};
  por(ord[0],0,0,true);const fora=[];
  for(const it of ord.slice(1)){let best=null;
   for(const q of put)for(let i=0;i<q.w.length;i++)for(let j=0;j<it.w.length;j++){if(q.w[i]!==it.w[j])continue;
    const h=!q.h,r=q.h?q.r-j:q.r+i,c=q.h?q.c+i:q.c-j;const s=pode(it.w,r,c,h);if(s>0){const sc=s*10+Math.random();if(!best||sc>best.sc)best={r,c,h,sc}}}
   if(best)por(it,best.r,best.c,best.h);else fora.push(it.w)}
  const rs=[...M.keys()].map(x=>+x.split(',')[0]),cs=[...M.keys()].map(x=>+x.split(',')[1]);
  const area=(Math.max(...rs)-Math.min(...rs)+1)*(Math.max(...cs)-Math.min(...cs)+1);
  const sc=fora.length*1000+area;if(!melhor||sc<melhor.sc)melhor={sc,M,put,fora,r0:Math.min(...rs),c0:Math.min(...cs),R:Math.max(...rs)-Math.min(...rs)+1,C:Math.max(...cs)-Math.min(...cs)+1};
 }
 const {M,put,r0,c0,R,C}=melhor;
 const l=Array.from({length:R},(_,r)=>Array.from({length:C},(_,c)=>M.get((r+r0)+','+(c+c0))||'#').join(''));
 const P=put.map(x=>({...x,r:x.r-r0,c:x.c-c0}));
 /* numeração pela ordem de leitura */
 const ini=[...new Set(P.map(x=>x.r*C+x.c))].sort((a,b)=>a-b),num={};ini.forEach((v,i)=>num[v]=i+1);
 const ent=P.map(x=>({n:num[x.r*C+x.c],r:x.r,c:x.c,h:x.h?1:0,w:x.w,p:x.p})).sort((a,b)=>a.n-b.n);
 return {l,e:ent,fora:melhor.fora};
}

/* ---------- desenhar o jogo numa imagem (fundo transparente, linhas pretas) ---------- */
const MARGEM=.025;
/* ---------- Xadrez: mate num lance ---------- */
const XADREZ_PROBLEMAS=[
 {nome:'Mate do corredor (torre)',fen:'7k/6pp/8/8/8/8/5K2/R7',s:['a1a8']},
 {nome:'Mate do corredor (rei em g8)',fen:'6k1/5ppp/8/8/8/8/8/R5K1',s:['a1a8']},
 {nome:'Mate da dama na oitava',fen:'6k1/5ppp/8/8/8/8/5PPP/3Q2K1',s:['d1d8']},
 {nome:'Torre na coluna h',fen:'k7/pp6/8/8/8/8/8/1K5R',s:['h1h8']},
 {nome:'Dama e rei',fen:'7k/8/6K1/8/8/8/8/6Q1',s:['g1g7','g1b8']}
];
/* FEN (só a parte das peças) → 64 casas, de a8 a h1; '.' = vazia */
function fenCasas(fen){let o='';for(const ch of String(fen).split(' ')[0])o+=ch==='/'?'':/\d/.test(ch)?'.'.repeat(+ch):ch;return o.length===64&&/^[.KQRBNPkqrbnp]+$/.test(o)?o:null}
const casaIdx=c=>{const f='abcdefgh'.indexOf(c[0]),r=+c[1];return f<0||!(r>=1&&r<=8)?-1:(8-r)*8+f};
const idxCasa=i=>'abcdefgh'[i%8]+(8-Math.floor(i/8));
function lanceValido(s){return /^[a-h][1-8][a-h][1-8]$/.test(s)}

const XLAY=px=>{const m=px*.02,g=px*.06,bs=px-2*m-g;return {m,g,bs,x0:m+g,y0:m}};
function proporcaoJogo(j){if(j.tipo==='sudoku'||j.tipo==='xadrez')return 1;if(j.tipo==='termo')return (j.g.n||6)/j.g.w.length;const L=j.g.l;return (L.length)/(L[0].length)}
function desenharJogo(j,o){
 o=o||{};const px=o.px||2400,ar=proporcaoJogo(j),W=ar<=1?px:Math.round(px/ar),H=ar<=1?Math.round(px*ar):px;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 if(o.fundo){x.fillStyle=o.fundo;x.fillRect(0,0,W,H)}
 const m=Math.round(Math.min(W,H)*MARGEM),gw=W-2*m,gh=H-2*m,cor=o.cor||'#16181d',fonte='"Source Sans 3","Helvetica Neue",Arial,sans-serif';
 x.strokeStyle=cor;x.fillStyle=cor;x.textAlign='center';x.textBaseline='middle';x.lineCap='square';
 if(j.tipo==='sudoku'){const s=gw/9,d=o.sol?j.g.s:j.g.d;
  for(let i=0;i<=9;i++){x.lineWidth=i%3?Math.max(1,s*.025):Math.max(2,s*.07);x.beginPath();x.moveTo(m+i*s,m);x.lineTo(m+i*s,m+gh);x.stroke();x.beginPath();x.moveTo(m,m+i*s);x.lineTo(m+gw,m+i*s);x.stroke()}
  x.font=`600 ${Math.round(s*.6)}px ${fonte}`;
  for(let i=0;i<81;i++){const v=d[i];if(v&&v!=='0'){const dado=j.g.d[i]!=='0';x.fillStyle=dado?cor:'#1f5fbf';x.fillText(v,m+(i%9+.5)*s,m+(Math.floor(i/9)+.54)*s)}}
 }
 else if(j.tipo==='sopa'){const L=j.g.l,R=L.length,C=L[0].length,s=gw/C;
  x.lineWidth=Math.max(2,s*.05);x.strokeRect(m,m,gw,gh);x.font=`600 ${Math.round(s*.58)}px ${fonte}`;
  if(o.sol&&j.g.pos){x.save();x.globalAlpha=.35;x.strokeStyle='#e0a400';x.lineWidth=s*.7;x.lineCap='round';j.g.pos.forEach(p=>{x.beginPath();x.moveTo(m+(p.c+.5)*s,m+(p.r+.5)*s);x.lineTo(m+(p.c+p.dc*(p.w.length-1)+.5)*s,m+(p.r+p.dr*(p.w.length-1)+.5)*s);x.stroke()});x.restore()}
  for(let r=0;r<R;r++)for(let k=0;k<C;k++)x.fillText(L[r][k],m+(k+.5)*s,m+(r+.55)*s);
 }
 else if(j.tipo==='cruzadas'){const L=j.g.l,R=L.length,C=L[0].length,s=gw/C,num={};(j.g.e||[]).forEach(e=>num[e.r*C+e.c]=e.n);
  x.lineWidth=Math.max(2,s*.045);
  for(let r=0;r<R;r++)for(let k=0;k<C;k++){if(L[r][k]==='#')continue;if(o.fundo||o.branco){x.fillStyle='#fff';x.fillRect(m+k*s,m+r*s,s,s)}x.strokeRect(m+k*s,m+r*s,s,s);
   if(num[r*C+k]){x.fillStyle=cor;x.font=`600 ${Math.round(s*.26)}px ${fonte}`;x.textAlign='left';x.textBaseline='top';x.fillText(num[r*C+k],m+k*s+s*.07,m+r*s+s*.05)}
   if(o.sol){x.fillStyle='#1f5fbf';x.font=`600 ${Math.round(s*.55)}px ${fonte}`;x.textAlign='center';x.textBaseline='middle';x.fillText(L[r][k],m+(k+.5)*s,m+(r+.6)*s)}}
 }

 else if(j.tipo==='xadrez'){const L=XLAY(W),cs=L.bs/8,B=o.sol?(j.g.fim||j.g.f):j.g.f;
  for(let i=0;i<64;i++){const r=Math.floor(i/8),k=i%8;x.fillStyle=(r+k)%2?'#9db2bf':'#eef1f3';x.fillRect(L.x0+k*cs,L.y0+r*cs,cs,cs)}
  x.lineWidth=Math.max(1,cs*.02);x.strokeStyle=cor;x.strokeRect(L.x0,L.y0,L.bs,L.bs);
  x.fillStyle='#1f4e79';x.font=`700 ${Math.round(cs*.24)}px ${fonte}`;x.textAlign='center';x.textBaseline='middle';
  for(let r=0;r<8;r++)x.fillText(8-r,L.m+L.g/2,L.y0+(r+.5)*cs);for(let k=0;k<8;k++)x.fillText('abcdefgh'[k],L.x0+(k+.5)*cs,L.y0+L.bs+L.g/2);
  for(let i=0;i<64;i++){const p=B[i];if(p&&p!=='.')desenharPeca(x,p,L.x0+(i%8)*cs,L.y0+Math.floor(i/8)*cs,cs)}
  if(o.sol&&j.g.s[0]){const a=casaIdx(j.g.s[0].slice(0,2)),b=casaIdx(j.g.s[0].slice(2));x.strokeStyle='rgba(224,164,0,.9)';x.lineWidth=cs*.12;x.lineCap='round';x.beginPath();x.moveTo(L.x0+(a%8+.5)*cs,L.y0+(Math.floor(a/8)+.5)*cs);x.lineTo(L.x0+(b%8+.5)*cs,L.y0+(Math.floor(b/8)+.5)*cs);x.stroke()}
 }
 else if(j.tipo==='termo'){const C=j.g.w.length,R=j.g.n||6,s=gw/C,pad=s*.06;
  for(let r=0;r<R;r++)for(let k=0;k<C;k++){const X=m+k*s+pad,Y=m+r*s+pad,S=s-2*pad,rr=S*.12;
   x.beginPath();x.moveTo(X+rr,Y);x.arcTo(X+S,Y,X+S,Y+S,rr);x.arcTo(X+S,Y+S,X,Y+S,rr);x.arcTo(X,Y+S,X,Y,rr);x.arcTo(X,Y,X+S,Y,rr);x.closePath();
   if(o.sol&&r===0){x.fillStyle='#3aa66a';x.fill();x.fillStyle='#fff';x.font=`800 ${Math.round(S*.6)}px ${fonte}`;x.fillText(j.g.w[k],X+S/2,Y+S*.55)}
   else{if(o.fundo||o.branco){x.fillStyle='#fff';x.fill()}x.lineWidth=Math.max(2,s*.035);x.strokeStyle=cor;x.stroke()}}
 }
 return c;
}
/* a zona de jogo (área da grelha dentro da imagem, sem a margem) */
function areaJogo(j){if(j.tipo==='xadrez'){const L=XLAY(1);return [L.x0,L.y0,L.bs,L.bs].map(v=>Math.round(v*100000)/100000)}const ar=proporcaoJogo(j),W=ar<=1?1:1/ar,H=ar<=1?ar:1,m=Math.min(W,H)*MARGEM;return [m/W,m/H,1-2*m/W,1-2*m/H].map(v=>Math.round(v*100000)/100000)}
function gDoJogo(j){const g={area:areaJogo(j)};if(j.tipo==='sudoku'){g.d=j.g.d;g.s=j.g.s}else if(j.tipo==='sopa'){g.l=j.g.l;g.w=j.g.w}else if(j.tipo==='xadrez'){g.f=j.g.f;g.s=j.g.s}else if(j.tipo==='termo'){g.w=j.g.w;g.n=j.g.n||6;g.dica=j.g.dica||''}else{g.l=j.g.l;g.e=j.g.e}return g}
function textoJogo(j){
 if(j.tipo==='sopa')return 'Encontra as palavras: '+j.g.w.join(', ')+'.';
 if(j.tipo==='cruzadas'){const h=j.g.e.filter(e=>e.h),v=j.g.e.filter(e=>!e.h);return 'Horizontais\n'+h.map(e=>e.n+'. '+e.p).join('\n')+'\n\nVerticais\n'+v.map(e=>e.n+'. '+e.p).join('\n')}
 if(j.tipo==='xadrez')return 'As brancas jogam. Encontra o mate em um lance.';
 if(j.tipo==='termo')return `Termo: descobre a palavra de ${j.g.w.length} letras em ${j.g.n||6} tentativas.${j.g.dica?' Dica: '+j.g.dica+'.':''} Verde: letra certa no sítio certo. Amarelo: a letra existe noutro sítio. Cinzento: a letra não existe. Joga no jornal online!`;
 return 'Completa a grelha: cada linha, coluna e quadrado de 3×3 tem os números de 1 a 9.';
}

/* ---------- reconhecer as imagens dos jogos no PDF ---------- */
const AMOSTRA=56;
function amostrar(cv){const t=document.createElement('canvas');t.width=t.height=AMOSTRA;const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,AMOSTRA,AMOSTRA);x.imageSmoothingQuality='high';x.drawImage(cv,0,0,AMOSTRA,AMOSTRA);
 const d=x.getImageData(0,0,AMOSTRA,AMOSTRA).data,v=new Float32Array(AMOSTRA*AMOSTRA);let s=0;for(let i=0;i<v.length;i++){v[i]=255-(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11);s+=v[i]}
 const md=s/v.length;let q=0;for(let i=0;i<v.length;i++){v[i]-=md;q+=v[i]*v[i]}q=Math.sqrt(q)||1;for(let i=0;i<v.length;i++)v[i]/=q;return v}
const parecenca=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
async function encontrarJogosImg(doc,P,jogos){
 if(!jogos||!jogos.length)return 0;
 const assin=jogos.map(j=>{const c=desenharJogo(j,{px:480,fundo:'#fff'});return {j,ar:proporcaoJogo(j),v:amostrar(c)}});
 const cand=[];
 for(const p of P){const imgs=p.imgs.filter(b=>{const ar=(b[3]-b[1])/(b[2]-b[0]);return assin.some(a=>Math.abs(ar/a.ar-1)<.15)});if(!imgs.length)continue;
  const pg=await doc.getPage(p.n),vp0=pg.getViewport({scale:1}),s=1400/vp0.width,vp=pg.getViewport({scale:s}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:vp}).promise;
  for(const b of imgs){const ar=(b[3]-b[1])/(b[2]-b[0]);const cr=document.createElement('canvas');cr.width=Math.max(1,Math.round((b[2]-b[0])*s));cr.height=Math.max(1,Math.round((b[3]-b[1])*s));cr.getContext('2d').drawImage(c,b[0]*s,b[1]*s,cr.width,cr.height,0,0,cr.width,cr.height);const v=amostrar(cr);
   assin.forEach(a=>{if(Math.abs(ar/a.ar-1)<.15)cand.push({p,b,a,sc:parecenca(v,a.v)})})}
  pg.cleanup()}
 cand.sort((x,y)=>y.sc-x.sc);const usJ=new Set(),usB=new Set();let n=0;
 for(const k of cand){if(k.sc<.6||usJ.has(k.a.j.id)||usB.has(k.b))continue;usJ.add(k.a.j.id);usB.add(k.b);n++;
  const {p,b,a}=k;(p.jogosImg=p.jogosImg||[]).push({p:p.n,t:'jogo',j:a.j.tipo,ti:a.j.nome||({sudoku:'Sudoku',sopa:'Sopa de letras',cruzadas:'Palavras cruzadas',xadrez:'Xadrez: mate num lance',termo:'Termo'})[a.j.tipo],r:[b[0]/p.W,b[1]/p.H,(b[2]-b[0])/p.W,(b[3]-b[1])/p.H].map(v=>Math.round(v*10000)/10000),g:gDoJogo(a.j),jogo:a.j.id,auto:true})}
 /* imagens parecidas com um jogo da app (mesmo sem ligação): não são fotografias */
 cand.forEach(k=>{if(k.sc>=.45){const q=k.p.quaseJogo=k.p.quaseJogo||[];if(!q.includes(k.b))q.push(k.b)}});
 return n;
}

/* Imagens que parecem jogos, mesmo sem estarem ligadas a um jogo da app (para não serem tomadas por fotografias):
   1) parecidas com jogos-modelo de cada tipo; 2) quase só preto e branco, com 4 ou mais linhas retas em cada sentido (grelha);
   3) tabuleiro aos quadrados (8×8 a alternar). Marca-as em p.quaseJogo. */
let ASSIN_MODELO=null;
function assinaturasModelo(){
 if(ASSIN_MODELO)return ASSIN_MODELO;const M=[];
 try{M.push({tipo:'sudoku',g:gerarSudoku('medio')});M.push({tipo:'sudoku',g:gerarSudoku('facil')})}catch(e){}
 try{XADREZ_PROBLEMAS.slice(0,3).forEach(p=>M.push({tipo:'xadrez',g:{f:fenGrelha(p.fen),s:p.s}}))}catch(e){}
 try{M.push({tipo:'termo',g:{w:'PAPEL',n:6}});M.push({tipo:'termo',g:{w:'ESCOLA',n:6}})}catch(e){}
 ASSIN_MODELO=M.map(j=>{try{return {ar:proporcaoJogo(j),v:amostrar(desenharJogo(j,{px:480,fundo:'#fff'}))}}catch(e){return null}}).filter(Boolean);return ASSIN_MODELO;
}
function fenGrelha(f){return f.split(' ')[0].split('/').map(r=>r.replace(/\d/g,n=>'.'.repeat(+n))).join('')}
function temGrelha(cv){
 const N=200,t=document.createElement('canvas');t.width=t.height=N;const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,N,N);x.drawImage(cv,0,0,N,N);
 const d=x.getImageData(0,0,N,N).data,L=new Uint8Array(N*N);let bin=0,esc=0;
 for(let i=0;i<N*N;i++){const l=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;L[i]=l<110?1:0;if(l<70||l>200)bin++;if(l<110)esc++}
 /* tabuleiro: 8×8 casas a alternar claro/escuro (com ou sem margens das coordenadas) */
 const xadrez=()=>{for(const mg of [0,.06,.1]){const a=Math.round(N*mg),b=N-a,cs=(b-a)/8;let ok=0;const med=[];
   for(let r=0;r<8;r++)for(let k=0;k<8;k++){let s=0,n=0;for(let yy=Math.round(a+(r+.3)*cs);yy<a+(r+.7)*cs;yy++)for(let xx=Math.round(a+(k+.3)*cs);xx<a+(k+.7)*cs;xx++){const i=(yy*N+xx)*4;s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;n++}med.push(n?s/n:255)}
   const p=med.filter((v,i)=>((i>>3)+(i&7))%2===0),q=med.filter((v,i)=>((i>>3)+(i&7))%2===1),mp=p.reduce((a,b)=>a+b,0)/32,mq=q.reduce((a,b)=>a+b,0)/32;
   p.forEach(v=>{if(Math.sign(v-(mp+mq)/2)===Math.sign(mp-mq))ok++});q.forEach(v=>{if(Math.sign(v-(mp+mq)/2)===Math.sign(mq-mp))ok++});
   if(Math.abs(mp-mq)>18&&ok>=52)return true}return false};
 if(xadrez())return true;
 if(bin/(N*N)<.82||esc/(N*N)>.45)return false;                       /* fotografia: muitos tons intermédios */
 /* faixas escuras finas: linhas da grelha (limiar fixo) ou filas de letras (limiar com folga, para as letras não partirem a fila) */
 const perfil=f=>{const fr=[];for(let a=0;a<N;a++){let s=0;for(let b=0;b<N;b++)s+=f(a,b);fr.push(s/N)}return fr};
 const linhas=(fr,cont)=>{const out=[];let k=0;while(k<N){if(fr[k]>=.08){let e=k;while(e+1<N&&fr[e+1]>=cont)e++;if(e-k<=N*.07)out.push((k+e)/2);k=e+1}else k++}return out};
 const fH=perfil((a,b)=>L[a*N+b]),fV=perfil((a,b)=>L[b*N+a]);
 const regular=v=>{if(v.length<4)return false;const g=v.slice(1).map((x,i)=>x-v[i]),m=g.reduce((a,b)=>a+b,0)/g.length,sd=Math.sqrt(g.reduce((a,b)=>a+(b-m)*(b-m),0)/g.length);return sd/m<.45};
 return [.08,.025].some(cont=>regular(linhas(fH,cont))&&regular(linhas(fV,cont)));
}
async function marcarImagensJogo(doc,P){
 const M=assinaturasModelo();
 for(const p of P){if(!p.imgs||!p.imgs.length)continue;
  const pg=await doc.getPage(p.n),vp0=pg.getViewport({scale:1}),s=1000/vp0.width,vp=pg.getViewport({scale:s}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:vp}).promise;
  for(const b of p.imgs){const w=Math.max(1,Math.round((b[2]-b[0])*s)),h=Math.max(1,Math.round((b[3]-b[1])*s));if(w<40||h<40)continue;
   const cr=document.createElement('canvas');cr.width=w;cr.height=h;cr.getContext('2d').drawImage(c,b[0]*s,b[1]*s,w,h,0,0,w,h);
   const ar=h/w,v=amostrar(cr),parece=M.some(a=>Math.abs(ar/a.ar-1)<.15&&parecenca(v,a.v)>=.5);
   if(parece||temGrelha(cr)){const q=p.quaseJogo=p.quaseJogo||[];if(!q.includes(b))q.push(b)}}
  pg.cleanup()}
}
