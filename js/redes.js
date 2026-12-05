/* Repórter da Calheta · Participa 2 — redes sociais (painel do professor)
   1) Imagens de partilha (1200×630) da capa e de cada zona, geradas ao «Pôr no ar» e guardadas na pasta pública:
      são as imagens que o WhatsApp, o Facebook, etc. mostram nas ligações …/e/<N>/<zona>/ (ver ferramentas/paginas-partilha.mjs).
   2) Kit de redes: carrossel 1080×1350, stories 1080×1920, legendas prontas com ligações marcadas por rede (?o=…)
      e um calendário (.ics) com as publicações do período. Tudo feito no browser. */
'use strict';
const RD={
 serif:'Georgia,"Times New Roman",serif',
 sans:'RDSans,"Source Sans 3",system-ui,-apple-system,"Segoe UI",sans-serif',
 gotica:'RDGotica,UnifrakturMaguntia,Georgia,serif',
 escuro:'#16181d',papel:'#f4f1ea',ama:'#ffd84d',verm:'#b3261e',
 hashtags:'#ReporterDaCalheta #JornalEscolar #EBSCalheta #SãoJorge #Açores',
 actions:'https://github.com/Escola-Basica-e-Secundaria-da-Calheta/reporter-calheta/actions/workflows/paginas-partilha.yml'
};
const ZONAS_PARTILHA=['artigo','sondagem','jogo','galeria','media','ligjogo','imagem'];
const NOME_JOGO_RD={sopa:'Sopa de letras',cruzadas:'Palavras cruzadas',xadrez:'Mate num lance',termo:'Termo',sudoku:'Sudoku'};

/* ---------- utilitários de desenho ---------- */
/* letras dos desenhos: vêm com a app (lib/fontes), para não dependerem do Google Fonts nem de bloqueadores */
let RD_FONTES=null;
function rdFontes(){return RD_FONTES=RD_FONTES||(async()=>{const F=[['RDGotica','unifraktur.woff2','400'],['RDSans','source-sans-3-400.woff2','400'],['RDSans','source-sans-3-700.woff2','700'],['RDSans','source-sans-3-800.woff2','800']];
 await Promise.all(F.map(async([f,a,w])=>{try{const ff=new FontFace(f,`url(lib/fontes/${a})`,{weight:w});await ff.load();document.fonts.add(ff)}catch(e){console.warn('letra',a,e)}}))})()}
async function rdDoc(e){const lib=await pdfLib();return lib.getDocument({url:await urlMedia(e.pdf)}).promise}
async function rdPagina(doc,p,larg){const pg=await doc.getPage(p),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(4,larg/v0.width)});
 const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;return c}
function rdTela(w,h,fundo){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=fundo||RD.papel;x.fillRect(0,0,w,h);return [c,x]}
/* área da zona na página: artigos «só ícone» usam a área do texto (se houver); senão, a página toda */
function rdArea(z){const r=z.icone?(z.area||null):z.r;if(!r||r[2]<=0||r[3]<=0)return [0,0,1,1];return r}
function rdRecorte(pc,r){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(r[2]*pc.width));c.height=Math.max(1,Math.round(r[3]*pc.height));c.getContext('2d').drawImage(pc,r[0]*pc.width,r[1]*pc.height,c.width,c.height,0,0,c.width,c.height);return c}
/* desenha a imagem dentro da caixa, sem cortar, com sombra; devolve o retângulo usado */
function rdConter(x,img,X,Y,W,H,alinhar){const k=Math.min(W/img.width,H/img.height),w=img.width*k,h=img.height*k,dx=X+(W-w)/2,dy=alinhar==='topo'?Y:Y+(H-h)/2;
 x.save();x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=24;x.shadowOffsetY=6;x.fillStyle='#fff';x.fillRect(dx,dy,w,h);x.restore();x.drawImage(img,dx,dy,w,h);return [dx,dy,w,h]}
/* texto com quebra de linha; a última linha leva «…» se não couber; devolve o y a seguir */
function rdTexto(x,t,X,Y,W,lh,maxL){const pal=String(t||'').replace(/\s+/g,' ').trim().split(' ');let l='',n=0,y=Y;const linhas=[];
 for(const p of pal){const tt=l?l+' '+p:p;if(x.measureText(tt).width>W&&l){linhas.push(l);l=p}else l=tt}if(l)linhas.push(l);
 const ls=linhas.slice(0,maxL||99);if(linhas.length>ls.length){let u=ls[ls.length-1];while(u&&x.measureText(u+'…').width>W)u=u.replace(/\s*\S+$/,'');ls[ls.length-1]=u+'…'}
 for(const s of ls){x.fillText(s,X,y);y+=lh;n++}return y}
function rdFaixa(x,W,h,n,dir){x.fillStyle=RD.escuro;x.fillRect(0,0,W,h);x.textBaseline='middle';x.fillStyle='#fff';x.font=`${Math.round(h*.5)}px ${RD.gotica}`;x.textAlign='left';x.fillText('Repórter da Calheta',Math.round(h*.45),h/2+2);
 if(dir!==false){x.fillStyle=RD.ama;x.font=`700 ${Math.round(h*.27)}px ${RD.sans}`;x.textAlign='right';x.fillText(dir||('n.º '+n+' · lê online'),W-Math.round(h*.45),h/2);x.textAlign='left'}x.textBaseline='alphabetic'}
function rdPilula(x,t,X,Y,tam,fundo,cor){x.font=`800 ${tam}px ${RD.sans}`;const w=x.measureText(t).width+tam*1.4,h=tam*1.9;x.fillStyle=fundo;x.beginPath();x.roundRect(X,Y,w,h,h/2);x.fill();x.fillStyle=cor;x.textBaseline='middle';x.fillText(t,X+tam*.7,Y+h/2+1);x.textBaseline='alphabetic';return w}
function rdBlob(c,tipo,q){return new Promise(ok=>c.toBlob(ok,tipo||'image/jpeg',q||.86))}
function rdQR(url,lado){const q=window.qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),m=4,k=Math.floor(lado/(n+m*2)),c=document.createElement('canvas');c.width=c.height=k*(n+m*2);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle=RD.escuro;
 for(let r=0;r<n;r++)for(let s=0;s<n;s++)if(q.isDark(r,s))x.fillRect((s+m)*k,(r+m)*k,k,k);return c}
function rdTituloZona(z){return z.t==='sondagem'?(z.q||'Sondagem'):z.t==='jogo'?(z.ti||NOME_JOGO_RD[z.j]||'Passatempo'):(z.ti||({galeria:'Galeria de fotos',media:'Áudio e vídeo',imagem:'Imagem'})[z.t]||'Repórter da Calheta')}
function rdRotulo(z){return z.t==='sondagem'?'Sondagem':z.t==='jogo'||z.t==='ligjogo'?'Passatempo':z.t==='galeria'?'Galeria de fotos':z.t==='media'?'Áudio e vídeo':(z.s||'No jornal')}
function rdArtigos(e){return (e.zonas||[]).filter(z=>z.t==='artigo'&&z.ti).sort((a,b)=>a.p-b.p||(a.r?.[1]||0)-(b.r?.[1]||0))}
function rdUrl(e,z,o){return comOrigem(CONFIG.base+'e/'+e.n+'/'+(z?z.id+'/':''),o)}

/* ======================= 1) IMAGENS DE PARTILHA (1200×630) ======================= */
function rdOgCapa(e,p1){
 const [c,x]=rdTela(1200,630,RD.escuro),[dx,,dw]=rdConter(x,p1,36,30,420,570);
 const X=dx+dw+56,W=1200-X-48;x.fillStyle='#fff';x.font=`64px ${RD.gotica}`;x.fillText('Repórter da Calheta',X,108);
 x.fillStyle=RD.ama;x.font=`700 30px ${RD.sans}`;rdTexto(x,'N.º '+e.n+(e.titulo?' · '+e.titulo:''),X,160,W,36,2);
 const arts=rdArtigos(e).slice(0,4);let y=236;
 if(arts.length){x.fillStyle='#9aa0aa';x.font=`700 22px ${RD.sans}`;x.fillText('NESTA EDIÇÃO',X,y);y+=42;x.font=`700 28px ${RD.sans}`;
  for(const a of arts){if(y>500)break;x.fillStyle=RD.ama;x.fillText('•',X,y);x.fillStyle='#fff';y=rdTexto(x,a.ti,X+24,y,W-24,34,2)+12}}
 rdPilula(x,'Lê, comenta, vota e joga online',X,536,26,RD.ama,RD.escuro);
 return c;
}
/* sondagem: as opções desenhadas (o recorte da página costuma ser só uma faixa fina) */
function rdOpcoes(x,z,X,Y,W,H){const o=(z.o||[]).slice(0,6);if(!o.length)return;const g=14,h=Math.min(78,(H-g*(o.length-1))/o.length);let y=Y+(H-(h*o.length+g*(o.length-1)))/2;
 const cores=['#1f6f8b','#e0a400','#c0392b','#2e8b57','#7d4cb0','#e67e22'];x.font=`700 ${Math.round(h*.4)}px ${RD.sans}`;
 o.forEach((t,i)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(X,y,W,h,h/2);x.fill();x.fillStyle=cores[i%cores.length];x.beginPath();x.arc(X+h/2,y+h/2,h*.26,0,7);x.fill();x.fillStyle=RD.escuro;x.textBaseline='middle';rdTexto(x,t,X+h,y+h/2+1,W-h*1.3,h,1);x.textBaseline='alphabetic';y+=h+g})}
function rdOgZona(e,z,img){
 const [c,x]=rdTela(1200,630);rdFaixa(x,1200,84,e.n);
 if(z.t==='sondagem'&&(z.o||[]).length){x.fillStyle='#e9e4d8';x.beginPath();x.roundRect(40,116,620,478,24);x.fill();rdOpcoes(x,z,72,140,556,430)}else rdConter(x,img,40,116,620,478);
 const X=700,W=460;x.fillStyle=RD.verm;x.font=`800 22px ${RD.sans}`;x.fillText(rdRotulo(z).toUpperCase(),X,160);
 x.fillStyle=RD.escuro;const t=rdTituloZona(z);let tam=t.length>70?40:t.length>40?46:54;x.font=`800 ${tam}px ${RD.sans}`;let y=rdTexto(x,t,X,160+tam+12,W,tam*1.12,6);
 if(z.au&&y<480){x.fillStyle='#555';x.font=`400 24px ${RD.sans}`;y=rdTexto(x,z.au,X,y+14,W,30,2)}
 rdPilula(x,z.t==='sondagem'?'Vota no jornal online':z.t==='jogo'||z.t==='ligjogo'?'Joga online':'Comenta e reage online',X,540,24,RD.escuro,RD.ama);
 return c;
}
/* gera e guarda as imagens; devolve o objeto og {t, capa, z:{id:url}} (as antigas são apagadas) */
async function imagensPartilha(e,prog){
 if(!e||!e.pdf)throw new Error('sem PDF');
 prog=prog||(()=>{});await rdFontes();const doc=await rdDoc(e);
 try{
  const zonas=(e.zonas||[]).filter(z=>ZONAS_PARTILHA.includes(z.t)&&/^[\w-]+$/.test(z.id||'')),pags=[...new Set([1,...zonas.map(z=>z.p)])].filter(p=>p>=1&&p<=doc.numPages).sort((a,b)=>a-b);
  const og={t:new Date().toISOString(),z:{}},novos=[];let feitos=0;const total=zonas.length+1;
  for(const p of pags){const pc=await rdPagina(doc,p,1500);
   if(p===1){prog(++feitos,total);const u=await db.subir(await rdBlob(rdOgCapa(e,pc),'image/jpeg',.84),'jpg');og.capa=u;novos.push(u)}
   for(const z of zonas.filter(z=>z.p===p)){prog(++feitos,total);const u=await db.subir(await rdBlob(rdOgZona(e,z,rdRecorte(pc,rdArea(z))),'image/jpeg',.84),'jpg');og.z[z.id]=u;novos.push(u)}}
  const velhos=e.og?[e.og.capa,...Object.values(e.og.z||{})].filter(u=>u&&!novos.includes(u)):[];
  e.og=og;await db.guardarEdicao(e);
  for(const u of velhos)db.apagarFicheiro(u).catch(()=>{});
  return og;
 }finally{try{doc.destroy()}catch(er){}}
}

/* ======================= 2) KIT DE REDES ======================= */
function rdSlideCapa(e,p1){
 const [c,x]=rdTela(1080,1350);rdFaixa(x,1080,140,e.n,false);
 x.fillStyle=RD.escuro;x.font=`800 54px ${RD.sans}`;x.textAlign='center';x.fillText('Já saiu o n.º '+e.n+'!',540,232);
 x.fillStyle='#555';x.font=`600 32px ${RD.sans}`;x.fillText(e.titulo||'O jornal da escola',540,282);x.textAlign='left';
 rdConter(x,p1,90,320,900,900);
 x.fillStyle=RD.escuro;x.font=`700 30px ${RD.sans}`;x.textAlign='center';x.fillText('Desliza para os destaques ➜',540,1300);x.textAlign='left';
 return c;
}
function rdSlideZona(e,z,img,i,n){
 const [c,x]=rdTela(1080,1350);rdFaixa(x,1080,110,e.n,'destaque '+i+' de '+n);
 x.fillStyle=RD.verm;x.font=`800 30px ${RD.sans}`;x.fillText((rdRotulo(z)+' · pág. '+z.p).toUpperCase(),70,186);
 x.fillStyle=RD.escuro;const t=rdTituloZona(z),tam=t.length>60?52:62;x.font=`800 ${tam}px ${RD.sans}`;const y=rdTexto(x,t,70,186+tam+18,940,tam*1.1,3);
 rdConter(x,img,70,y+20,940,1350-(y+20)-130);
 x.fillStyle=RD.escuro;x.font=`700 30px ${RD.sans}`;x.textAlign='center';x.fillText(z.t==='jogo'?'Joga online: ligação na biografia':z.t==='sondagem'?'Vota online: ligação na biografia':'Lê, comenta e reage: ligação na biografia',540,1300);x.textAlign='left';
 return c;
}
function rdSlideFim(e,url){
 const [c,x]=rdTela(1080,1350,RD.escuro);x.fillStyle='#fff';x.font=`86px ${RD.gotica}`;x.textAlign='center';x.fillText('Repórter da Calheta',540,220);
 x.fillStyle=RD.ama;x.font=`800 58px ${RD.sans}`;x.fillText('Lê, comenta, vota e joga',540,330);
 x.fillStyle='#fff';x.font=`600 34px ${RD.sans}`;x.fillText('no jornal online da escola',540,384);
 const q=rdQR(url,520);x.drawImage(q,540-q.width/2,450);
 x.font=`700 30px ${RD.sans}`;x.fillStyle='#fff';x.fillText('Aponta a câmara ao código',540,450+q.height+64);
 x.fillStyle='#9aa0aa';x.font=`600 26px ${RD.sans}`;x.fillText('ou segue a ligação na biografia',540,450+q.height+108);x.textAlign='left';
 return c;
}
function rdStoryCapa(e,p1){
 const [c,x]=rdTela(1080,1920,RD.escuro);x.fillStyle='#fff';x.font=`92px ${RD.gotica}`;x.textAlign='center';x.fillText('Repórter da Calheta',540,250);
 x.fillStyle=RD.ama;x.font=`800 64px ${RD.sans}`;x.fillText('Já saiu o n.º '+e.n+'!',540,360);
 x.fillStyle='#ddd';x.font=`600 36px ${RD.sans}`;x.fillText(e.titulo||'',540,416);x.textAlign='left';
 rdConter(x,p1,130,480,820,1080);
 x.fillStyle='#fff';x.font=`700 36px ${RD.sans}`;x.textAlign='center';x.fillText('Toca na ligação para ler ⬇',540,1700);x.textAlign='left';
 return c;
}
function rdStorySondagem(e,z){
 const [c,x]=rdTela(1080,1920,RD.ama);rdFaixa(x,1080,150,e.n);
 x.fillStyle=RD.escuro;x.font=`800 56px ${RD.sans}`;x.textAlign='center';x.fillText('VOTA NO JORNAL!',540,330);x.textAlign='left';
 x.font=`800 70px ${RD.sans}`;let y=rdTexto(x,z.q||'Sondagem',100,470,880,82,6)+40;
 x.font=`700 46px ${RD.sans}`;for(const o of (z.o||[]).slice(0,6)){if(y>1500)break;x.fillStyle='#fff';x.beginPath();x.roundRect(100,y,880,96,48);x.fill();x.fillStyle=RD.escuro;rdTexto(x,o,150,y+64,780,50,1);y+=124}
 x.fillStyle=RD.escuro;x.font=`700 36px ${RD.sans}`;x.textAlign='center';x.fillText('Toca na ligação para votar ⬇',540,1700);x.textAlign='left';
 return c;
}
function rdStoryJogo(e,z,img){
 const [c,x]=rdTela(1080,1920,RD.escuro);rdFaixa(x,1080,150,e.n);
 x.fillStyle=RD.ama;x.font=`800 64px ${RD.sans}`;x.textAlign='center';x.fillText('Consegues resolver?',540,320);
 x.fillStyle='#fff';x.font=`700 44px ${RD.sans}`;x.fillText(rdTituloZona(z),540,390);x.textAlign='left';
 rdConter(x,img,90,450,900,1140);
 x.fillStyle='#fff';x.font=`700 36px ${RD.sans}`;x.textAlign='center';x.fillText('Toca na ligação para jogar online ⬇',540,1700);x.textAlign='left';
 return c;
}
function rdData(d,dias){const x=new Date(d);x.setDate(x.getDate()+dias);return x}
function rdDia(d){return d.toLocaleDateString('pt-PT',{weekday:'short',day:'numeric',month:'short'})}
function rdIcs(evs){
 const f=d=>d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'),e=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1');
 const dobra=l=>{const c=Array.from(l),o=[];let i=0,n=73;while(c.length-i>n){o.push((i?' ':'')+c.slice(i,i+n).join(''));i+=n;n=72}o.push((i?' ':'')+c.slice(i).join(''));return o.join('\r\n')};
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Reporter da Calheta//Kit de redes//PT','CALSCALE:GREGORIAN'];
 evs.forEach((v,i)=>{L.push('BEGIN:VEVENT','UID:kit-'+Date.now()+'-'+i+'@reporter-calheta','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+f(v.d),'DTEND;VALUE=DATE:'+f(rdData(v.d,1)),dobra('SUMMARY:'+e(v.t)),dobra('DESCRIPTION:'+e(v.desc)),'BEGIN:VALARM','ACTION:DISPLAY',dobra('DESCRIPTION:'+e(v.t)),'TRIGGER;RELATED=START:PT18H','END:VALARM','END:VEVENT')});
 L.push('END:VCALENDAR');return L.join('\r\n')+'\r\n';
}
function rdTextos(e,dest,sond,jogos,d0){
 const nome='Repórter da Calheta n.º '+e.n+(e.titulo?' ('+e.titulo+')':''),lista=dest.map(z=>'• '+rdTituloZona(z)).join('\n');
 const T={};
 T.facebook=`📰 Já saiu o ${nome}!\n\nNesta edição:\n${lista}\n\nLê o jornal online, deixa a tua reação, vota nas sondagens e joga os passatempos:\n👉 ${rdUrl(e,null,'facebook')}\n\nOs comentários são feitos no jornal online, com moderação.\n\n${RD.hashtags}`;
 T.instagram=`📰 Já saiu o ${nome}! Desliza para veres os destaques ➜\n\nLê, comenta, vota e joga no jornal online: ligação na biografia 🔗\n\n${RD.hashtags}`;
 T.instagram_bio=rdUrl(e,null,'instagram');
 T.whatsapp=`📰 *Já saiu o ${nome}!*\n\n${lista}\n\nLê, reage, vota e joga aqui 👇\n${rdUrl(e,null,'whatsapp')}`;
 T.semanas=dest.map((z,i)=>({d:rdData(d0,7*(i+1)),z,t:`${z.t==='jogo'?'🧩 Jogo da semana':'⭐ Destaque da semana'}: «${rdTituloZona(z)}»\n\n${z.tx?String(z.tx).replace(/\s+/g,' ').slice(0,220).replace(/\s\S*$/,'')+'…\n\n':''}No ${nome}:\n👉 ${rdUrl(e,z,'facebook')}\n\n${RD.hashtags}`,w:`${z.t==='jogo'?'🧩 *Jogo da semana*':'⭐ *Destaque da semana*'}: «${rdTituloZona(z)}»\n${rdUrl(e,z,'whatsapp')}`}));
 T.sondagens=sond.map(z=>({z,t:`🗳️ Vota no jornal da escola: ${z.q}\n${(z.o||[]).map(o=>'▫️ '+o).join('\n')}\n\nVota aqui 👉 ${rdUrl(e,z,'facebook')}\nOs resultados aparecem no jornal online.`,w:`🗳️ *Vota:* ${z.q}\n${rdUrl(e,z,'whatsapp')}`,story:rdUrl(e,z,'instagram')}));
 T.jogos=jogos.map(z=>({z,story:rdUrl(e,z,'instagram')}));
 T.fim=`✍️ Queres escrever para o próximo Repórter da Calheta? Fala com a equipa do jornal e envia a tua notícia, entrevista, desenho ou fotografia.\n\nEnquanto isso, o n.º ${e.n} continua online: ${rdUrl(e,null,'facebook')}\n\n${RD.hashtags}`;
 return T;
}
function rdLeiaMe(e,T,d0,ficheiros){
 const s=T.semanas;
 return `KIT DE REDES · Repórter da Calheta n.º ${e.n}${e.titulo?' · '+e.titulo:''}
Gerado pela Participa ${VERSAO} em ${new Date().toLocaleString('pt-PT')}

ANTES DE PUBLICAR
[ ] Nas imagens não aparecem rostos de alunos sem autorização de imagem PARA REDES SOCIAIS
    (é diferente da autorização para o jornal; ver a coluna «redes» nas autorizações).
[ ] Nenhuma foto com o nome completo e a turma de um aluno ao lado.
[ ] A conta é da escola (2 administradores, verificação em dois passos).
[ ] Comentários limitados nas redes: a conversa faz-se no jornal online, que tem moderação.

FICHEIROS
${ficheiros.map(f=>'- '+f).join('\n')}

PLANO SUGERIDO (o calendário.ics tem estas datas, com lembrete às 18h)
- ${rdDia(d0)}: carrossel no Instagram, publicação no Facebook, story da capa (autocolante «Ligação»), mensagem no Canal de WhatsApp.
${s.map(x=>'- '+rdDia(x.d)+': '+rdTituloZona(x.z)).join('\n')}
${T.sondagens.length?'- '+rdDia(rdData(d0,3))+': story da sondagem ('+T.sondagens.length+')\n':''}- ${rdDia(rdData(d0,7*(s.length+1)))}: «Escreve para o próximo número».

COMO AGENDAR SEM CUSTOS
- Facebook e Instagram: Meta Business Suite (business.facebook.com) → Planeador → Criar publicação → Agendar.
  Os stories também se agendam lá (o autocolante de ligação só no telemóvel).
- Canal de WhatsApp: ainda não tem agendamento; o calendário lembra o dia. Copia o texto da secção WHATSAPP.

As ligações levam ?o=facebook, ?o=instagram ou ?o=whatsapp: no painel → Estatísticas vês quantos leitores vieram de cada rede.
`;
}
function rdLegendas(e,T){
 const sec=(t,x)=>'==================== '+t+' ====================\n'+x+'\n\n';
 return sec('FACEBOOK · dia de saída',T.facebook)+sec('INSTAGRAM · carrossel (texto)',T.instagram)+sec('INSTAGRAM · ligação para a biografia e para os stories',T.instagram_bio)+sec('WHATSAPP · canal (dia de saída)',T.whatsapp)
  +T.semanas.map((s,i)=>sec('SEMANA '+(i+1)+' · '+rdDia(s.d)+' · Facebook/Instagram',s.t)+sec('SEMANA '+(i+1)+' · WhatsApp',s.w)).join('')
  +T.sondagens.map((s,i)=>sec('SONDAGEM '+(i+1)+' · Facebook',s.t)+sec('SONDAGEM '+(i+1)+' · WhatsApp',s.w)+sec('SONDAGEM '+(i+1)+' · ligação para o story',s.story)).join('')
  +T.jogos.map((j,i)=>sec('JOGO '+(i+1)+' · ligação para o story',j.story)).join('')
  +sec('FIM DO PERÍODO · Facebook/Instagram',T.fim);
}

async function kitRedes(e){
 if(!e||!e.pdf){aviso('Esta edição ainda não tem PDF.','err');return}
 const arts=rdArtigos(e),sonds=(e.zonas||[]).filter(z=>z.t==='sondagem'&&z.q),jogs=(e.zonas||[]).filter(z=>z.t==='jogo'),hoje=new Date().toISOString().slice(0,10);
 const cand=[...arts,...jogs,...(e.zonas||[]).filter(z=>z.t==='galeria')],pre=new Set([...arts.slice(0,3),...jogs.slice(0,1)].map(z=>z.id));
 const m=abrirModal(`<div class="pp-form kit"><h2>📣 Kit de redes · n.º ${e.n}</h2>
 <p class="nota">Imagens para o Instagram e o Facebook (carrossel 1080×1350 e stories 1080×1920), textos prontos com as ligações de cada rede e um calendário com as publicações do período. Tudo feito neste browser.</p>
 ${e.pub===false?'<p class="msg err">Esta edição ainda é rascunho: as ligações só funcionam depois de a pores no ar.</p>':''}
 <label for="kd">Dia de saída</label><input type="date" id="kd" value="${hoje}">
 <label>Destaques (carrossel e uma publicação por semana)</label>
 <div class="kitl">${cand.length?cand.map(z=>`<label class="chk"><input type="checkbox" value="${esc(z.id)}" ${pre.has(z.id)?'checked':''}> ${esc(rdTituloZona(z))} <span class="nota">· ${esc(rdRotulo(z))}, pág. ${z.p}</span></label>`).join(''):'<p class="nota">Sem artigos marcados: o kit leva só a capa.</p>'}</div>
 <p class="nota">Máximo de 6. Confirma que nas imagens não aparecem rostos de alunos sem autorização de imagem para redes sociais.</p>
 <div class="acoes"><button class="btn pri" id="kg">Gerar o kit</button><button class="btn" data-fechar>Fechar</button></div>
 <p class="msg" id="km" role="status"></p><div id="kres"></div></div>`);
 m.querySelector('.kitl').onchange=ev=>{const on=m.querySelectorAll('.kitl input:checked');if(on.length>6){ev.target.checked=false;aviso('No máximo 6 destaques.')}};
 m.querySelector('#kg').onclick=async()=>{
  const b=m.querySelector('#kg'),msg=m.querySelector('#km'),res=m.querySelector('#kres');b.disabled=true;msg.className='msg';res.innerHTML='';
  const ids=[...m.querySelectorAll('.kitl input:checked')].map(i=>i.value),dest=cand.filter(z=>ids.includes(z.id));
  const v=m.querySelector('#kd').value,d0=v?new Date(v+'T12:00:00'):new Date();
  let doc;try{
   msg.textContent='A preparar…';await rdFontes();if(!window.qrcode)await loadScript('lib/qrcode.js');if(!window.JSZip)await loadScript('lib/jszip.min.js');
   doc=await rdDoc(e);const cache=new Map(),pag=async p=>{if(!cache.has(p))cache.set(p,await rdPagina(doc,p,1600));return cache.get(p)};
   const fich=[],add=async(nome,c)=>fich.push({nome,blob:await rdBlob(c,'image/jpeg',.9),c});
   msg.textContent='A desenhar a capa…';const p1=await pag(1);
   await add('instagram-carrossel-01-capa.jpg',rdSlideCapa(e,p1));
   for(let i=0;i<dest.length;i++){const z=dest[i];msg.textContent=`A desenhar o destaque ${i+1} de ${dest.length}…`;await add(`instagram-carrossel-${String(i+2).padStart(2,'0')}-${z.id}.jpg`,rdSlideZona(e,z,rdRecorte(await pag(z.p),rdArea(z)),i+1,dest.length))}
   await add(`instagram-carrossel-${String(dest.length+2).padStart(2,'0')}-fim.jpg`,rdSlideFim(e,rdUrl(e,null,'instagram')));
   msg.textContent='A desenhar os stories…';await add('story-capa.jpg',rdStoryCapa(e,p1));
   for(const z of sonds.slice(0,2))await add('story-sondagem-'+z.id+'.jpg',rdStorySondagem(e,z));
   for(const z of jogs.slice(0,2))await add('story-jogo-'+z.id+'.jpg',rdStoryJogo(e,z,rdRecorte(await pag(z.p),rdArea(z))));
   await add('facebook-whatsapp-capa.jpg',rdOgCapa(e,p1));
   const T=rdTextos(e,dest,sonds.slice(0,2),jogs.slice(0,2),d0);
   const evs=[{d:d0,t:'Redes: sai o n.º '+e.n+' (carrossel, Facebook, story, WhatsApp)',desc:T.facebook},
    ...(sonds.length?[{d:rdData(d0,3),t:'Redes: story da sondagem',desc:T.sondagens[0].t}]:[]),
    ...T.semanas.map((s,i)=>({d:s.d,t:'Redes: '+(s.z.t==='jogo'?'jogo':'destaque')+' da semana — '+rdTituloZona(s.z),desc:s.t})),
    {d:rdData(d0,7*(T.semanas.length+1)),t:'Redes: «Escreve para o próximo número»',desc:T.fim}];
   const nomes=fich.map(f=>f.nome).concat(['legendas.txt','calendario.ics','LEIA-ME.txt']);
   const zip=new window.JSZip(),pasta='kit-redes-n'+e.n;fich.forEach(f=>zip.file(pasta+'/'+f.nome,f.blob));
   zip.file(pasta+'/legendas.txt',rdLegendas(e,T));zip.file(pasta+'/calendario.ics',rdIcs(evs));zip.file(pasta+'/LEIA-ME.txt',rdLeiaMe(e,T,d0,nomes));
   msg.textContent='A juntar o ZIP…';const zb=await zip.generateAsync({type:'blob'});
   const urls=fich.map(f=>URL.createObjectURL(f.blob));m._fechar=()=>urls.forEach(u=>URL.revokeObjectURL(u));
   const cop=[['Facebook',T.facebook],['Instagram',T.instagram],['WhatsApp',T.whatsapp],['Ligação para a biografia do Instagram',T.instagram_bio]];
   res.innerHTML=`<div class="acoes"><button class="btn pri" id="kz">⬇ Descarregar tudo (ZIP)</button></div>
    <div class="kitg">${fich.map((f,i)=>`<a href="${urls[i]}" download="${esc(f.nome)}" title="${esc(f.nome)}"><img src="${urls[i]}" alt="${esc(f.nome)}" loading="lazy"><span>${esc(f.nome.replace(/\.jpg$/,''))}</span></a>`).join('')}</div>
    <h3>Textos</h3>${cop.map(([t,x],i)=>`<div class="kitt"><div class="kitt-c"><b>${esc(t)}</b><button class="btn sm" data-cp="${i}">Copiar</button></div><pre>${esc(x)}</pre></div>`).join('')}
    <p class="nota">Os textos de cada semana, das sondagens e o plano estão em <b>legendas.txt</b> e <b>LEIA-ME.txt</b>; o <b>calendario.ics</b> abre no Calendário do Mac ou do telemóvel, com lembretes.</p>`;
   res.querySelector('#kz').onclick=()=>baixar(zb,pasta+'.zip');
   res.onclick=async ev=>{const c=ev.target.closest('[data-cp]');if(!c)return;try{await navigator.clipboard.writeText(cop[+c.dataset.cp][1]);c.textContent='Copiado ✓'}catch(er){aviso('Não foi possível copiar.')}};
   msg.className='msg ok';msg.textContent=`Pronto: ${fich.length} imagens e 3 ficheiros de texto.`;
  }catch(err){console.warn(err);msg.className='msg err';msg.textContent='Não foi possível criar o kit: '+(err.message||err)}
  finally{b.disabled=false;try{doc&&doc.destroy()}catch(er){}}
 };
}
