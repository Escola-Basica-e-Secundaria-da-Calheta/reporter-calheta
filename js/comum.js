/* Repórter da Calheta · Participa 2.0 — configuração, utilitários e base de dados */
'use strict';
const VERSAO='2.18.0';
/* Novidades (a mais recente primeiro): aparecem no painel → Ajuda e ao clicar na versão */
const NOVIDADES=[
 ['2.18.0','05/12/2026',['Redes sociais: as ligações partilhadas passam a ser curtas (…/reporter-calheta/e/3/ ou …/e/3/nome-do-artigo/) e mostram no WhatsApp, Facebook, etc. a capa ou o artigo, com título e descrição, em vez do ícone da app.','Ao «Pôr no ar», a app prepara as imagens de partilha (capa e cada artigo, sondagem e jogo). Também no botão «🖼 Imagens de partilha» de cada edição. As páginas das ligações atualizam-se sozinhas de hora a hora (GitHub → Actions → Páginas de partilha → Run workflow, para ser já).','Novo botão «📣 Kit de redes» em cada edição: carrossel 1080×1350 (capa, destaques e código QR) e stories 1080×1920 (capa, sondagem, jogo) para o Instagram e o Facebook, textos prontos para Facebook, Instagram e Canal de WhatsApp, uma publicação por semana e um calendário (.ics) com lembretes, tudo num ZIP.','Estatísticas: nova tabela «De onde vieram os leitores» (WhatsApp, Facebook, Instagram, ligação copiada…). Cada botão de partilha junta a sua origem à ligação.','Partilhar a edição inteira também dá «Imagem para o Instagram» (a capa com a faixa do jornal); a ligação fica copiada para o autocolante dos stories.','Autorizações de imagem (painel da v1 → Escola): coluna própria para as redes sociais («redes sim»), com a lista de quem não a tem.']],
 ['2.17.3','03/12/2026',['Revisão por 2 agentes, 17 erros corrigidos.','Jornal: uma edição nova abre na página certa (antes podia abrir na página onde se ia na anterior); a janela das páginas e as janelas abertas (galeria, imagem ampliada) fecham ao mudar de edição; o botão da grelha espera pelo PDF; os botões 🎮/💬/📷 junto à margem direita já não saem da página no telemóvel.','Editor: a «Ligação a um jogo» já não herda o título do artigo; se o jogo escolhido deixar de existir, aparece para escolher outro.','Turno no Armazém: o barco já não «parte» depois de a carga estar toda expedida; toque duplo já não salta o resultado; avisos não passam de uma fase para a seguinte; sem zoom no iPhone ao tocar várias vezes; área segura do iPhone; modo escuro legível e iPhones mais antigos; rótulos dos cartões já não tapam texto.']],
 ['2.17.2','03/12/2026',['Turno no Armazém: a ilustração do topo já não aparece cortada em ecrãs largos (o camião e o navio veem-se inteiros; o céu, o cais e o mar prolongam-se para os lados).']],
 ['2.17.1','03/12/2026',['Turno no Armazém mais confortável no telemóvel: margens certas, botão principal sempre à vista em baixo, fases indicadas por números, guia de remessa e caixas compactas, paletes numa fila que desliza com a estante 2×2 visível, encomenda do picking em duas colunas por cima do mapa.','Corrigido: a mensagem de aviso escondida podia tapar o botão «Expedir».']],
 ['2.17.0','03/12/2026',['Tocar no número da página (barra de baixo) abre uma janela com as miniaturas de todas as páginas para escolher para onde ir, em vez de pedir o número. As miniaturas são tão grandes quanto possível para caberem todas no ecrã: num jornal com poucas páginas ficam grandes; com muitas ficam mais pequenas e, no telemóvel, desliza-se.','O botão da grelha abre a mesma janela. Fecha-se com ✕, com Esc ou tocando fora dela.']],
 ['2.16.0','03/12/2026',['Novo tipo de zona: «🎮 Ligação a um jogo». Desenha uma zona numa página, escolhe «Ligação a um jogo» e o jogo (por agora, Turno no Armazém). No jornal aparece o botão «🎮 Jogar», que se arrasta como o «💬 Participa»; pode ter outro texto.','No jogo, «← Voltar ao jornal» regressa à página de onde se veio.']],
 ['2.15.1','03/12/2026',['Corrigido: ao passar de uma edição para outra (por exemplo, do jornal modelo para um rascunho), páginas da edição anterior que ainda estavam a ser desenhadas podiam aparecer no meio da nova. Agora cada página só entra na edição a que pertence.']],
 ['2.15.0','03/12/2026',['Nova página «Jogos» (no topo, ao lado de Edições, e no menu ⋯): jogos que não pertencem a nenhuma edição.','Primeiro jogo: «Turno no Armazém», do Curso de Operador/a de Logística. Receção com a guia de remessa, armazenagem (câmara fria, níveis, perigosos e regra FEFO), picking contra o relógio e expedição para as ilhas. No fim mostra dicas sobre os erros e um ranking (guardado em cada aparelho).']],
 ['2.14.0','02/12/2026',['Sopas de letras (e sudokus) feitas fora da app: põe a imagem no Canva; ao carregar o PDF, a app reconhece que é um jogo, cria a zona e lê sozinha as letras da imagem. Só tens de escrever as palavras (uma por linha, ou separadas por · ou vírgulas).','A app confirma se todas as palavras estão na grelha, pode corrigir letras mal lidas com as palavras e mostra a solução («👁 Ver a solução», que se pode descarregar em PNG).','Botão «🔍 Ler as letras da imagem» (ou «os números», no sudoku) em qualquer zona de jogo. Na primeira vez descarrega o leitor de letras (cerca de 11 MB).','No jornal, a lista de palavras da sopa mostra-as como foram escritas (ex.: «JINGLE BELLS»).']],
 ['2.13.0','01/12/2026',['Revisão geral (5 testes em paralelo): cerca de 45 erros corrigidos.','Jornal: as ligações para uma página (e «Ver no jornal») abrem mesmo nessa página; no telemóvel, deslizar por cima de uma zona vira a página; já não volta a edição antiga depois de um erro nem quando se muda depressa de edição; menu ⋯, contador e grelha de páginas acessíveis.','Leitores: seta «›» da galeria visível; votar já não apaga a resposta escrita; «Ouvir o texto» pára ao fechar; galeria com uma só foto sem setas; imagem de partilha certa nos artigos com ícone; painel/folha certos ao rodar o ecrã; tocar no fundo fecha a folha no telemóvel.','Editor de zonas: «Marcar a caixa do título» já não fica preso; mexer um artigo já não mexe o título de outro; escolher «Imagem» por engano não apaga o texto do artigo; a página reajusta-se ao mudar o tamanho da janela; a deteção usa sempre a página certa.','Jogos: a grelha online já não tapa o título nem os botões; jogos resolvidos dizem-no depois de recarregar; validação das palavras cruzadas e da sopa de letras; Termo e xadrez guardam o que está escrito; corrigida uma solução errada no problema «Dama e rei».','Painel: mensagens de «Pôr no ar»/«Tirar do ar» visíveis; Esc fecha as janelas; relatório com o número da edição; a app volta a guardar-se para abrir sem rede; moderação no telemóvel; textos de ajuda atualizados.']],
 ['2.12.2','01/12/2026',['Jogos: clica no título de um jogo (✏️) para o mudar; Enter guarda, Esc cancela.']],
 ['2.12.1','01/12/2026',['Editor de zonas: «Ver no jornal» abre o jornal na página que estás a editar.']],
 ['2.12.0','01/12/2026',['Nova zona «📷 Galeria de fotos»: com «＋ Desenhar zona» escolhe Galeria de fotos, carrega as fotos (ou tira-as de um Word) e arrasta o botão para onde quiseres na página. No jornal online, tocar nele abre as fotos em grande, para passar uma a uma.','Editor de zonas: seta para baixo = página seguinte, seta para cima = página anterior (também PageDown/PageUp); os botões passaram a ▲ e ▼.']],
 ['2.11.2','01/12/2026',['Estatísticas: a tabela «Por zona» deixa de mostrar as imagens; ficam os artigos, sondagens, jogos e áudio/vídeo.']],
 ['2.11.1','01/12/2026',['Nova edição: um número ocupado só por um rascunho da versão antiga que nunca saiu (sem PDF, sem códigos QR, nunca posto no ar) pode ser usado; o rascunho antigo é substituído.']],
 ['2.11.0','01/12/2026',['Jogos e imagens já não se confundem: os jogos são procurados primeiro (também com «🔍 Detetar imagens»), e qualquer imagem que pareça um jogo (grelha, letras em grelha, tabuleiro de xadrez ou parecida com um jogo da app) fica de fora das imagens, mesmo que não esteja ligada a um jogo da app.','Xadrez: as peças passam a ter todas as mesmas proporções e ficam centradas na casa (imagem para o Canva e jogo online). Descarrega outra vez a imagem do tabuleiro para o Canva.','Sondagens: botão «⬇ Imagem do gráfico» no editor, um PNG transparente para pôr no Canva (resultados reais a partir de 10 votos; antes disso, barras cinzentas e «Vota no jornal online!»).','Emojis das reações centrados nos botões.']],
 ['2.10.0','01/12/2026',['Os títulos deixam de ser detetados sozinhos: os artigos marcas tu. As imagens continuam a ser detetadas (sem o logótipo).','Os artigos passam a ser o ícone «💬 Participa», que arrastas no editor para onde não tape nada: o leitor vê a página inteira, sem nada por cima do texto. Ao desenhar um artigo à volta do texto, o título e o texto vêm do PDF e o ícone aparece no canto; depois arrasta-o.','Botão «💬 Passar todos os artigos a ícone» para as edições que já tinham artigos marcados com a zona inteira.']],
 ['2.9.1','01/12/2026',['A edição de exemplo (jornal modelo) passa a ser o n.º 0, para não se confundir com o n.º 1 verdadeiro.']],
 ['2.9.0','01/12/2026',['Ao carregar o PDF, a app deteta sozinha os títulos (zona de artigo à volta do título, com o texto já preenchido) e as imagens (zona para ampliar, com a legenda se houver). O logótipo fica de fora: o do cabeçalho, o da capa e o que se repete nas páginas; também os fundos com texto por cima.','No editor de zonas: «🔍 Detetar títulos e imagens» nesta página, «em todas as páginas» e «Apagar as detetadas nesta página». Não repete o que já está marcado.','As fotos recortadas por molduras do Canva ficam com a zona do tamanho do que se vê.','Sondagens com gráfico de barras: com menos de 10 votos mostra um gráfico de exemplo (com valores ao acaso, marcado como exemplo); a partir de 10 votos mostra os resultados reais.']],
 ['2.8.3','01/12/2026',['Quando a sessão não chega ao servidor, a app explica que a causa costuma ser um bloqueador de anúncios (como o AdGuard) e como o pôr nas exceções.']],
 ['2.8.2','01/12/2026',['Corrigido o login do professor: a app passa a usar a chave pública clássica do Supabase, que não substitui a sessão do professor pela de visitante.']],
 ['2.8.1','01/12/2026',['Diagnóstico mais completo quando o servidor recusa a sessão.']],
 ['2.8.0','01/12/2026',['Termo: só aceita palavras que existem (dicionário com cerca de 58 mil palavras portuguesas de 4 a 7 letras).','Os jogos (sudoku, sopa de letras e os criados na app) voltam a ser detetados sozinhos ao carregar o PDF, e há o botão «🧩 Detetar jogos nesta página». Os artigos continuam a ser marcados à mão.','Zona de imagem: podes carregar a foto original, que é a que aparece ao ampliar.','Artigos só com um ícone: com «＋ Desenhar zona», um clique (sem arrastar) põe um ícone; ou marca «Só um ícone» num artigo. O texto deixa de ser tocável e o ícone abre os comentários, emojis e partilha.']],
 ['2.7.1','28/11/2026',['Termo feito no Canva: na zona de jogo do tipo Termo escreves logo a palavra secreta, a pista e as tentativas, sem criar o jogo no separador Jogos.']],
 ['2.7.0','28/11/2026',['Novo jogo: Termo (Wordle em português). Cria-se no painel → Jogos (palavra secreta de 4 a 7 letras, dica opcional, 5–7 tentativas); no papel sai a grelha vazia e joga-se no jornal online, por cima dela, com teclado no ecrã e cores verde/amarelo/cinzento.']],
 ['2.6.0','28/11/2026',['Animações do Canva: no editor de zonas, cada página pode ter o seu vídeo MP4 exportado do Canva. No jornal online o vídeo passa quando a página aparece e no fim fica a página normal, com as zonas tocáveis.']],
 ['2.5.0','28/11/2026',['As imagens já não são detetadas sozinhas: marcas tu as zonas do tipo «🔍 Imagem». No jornal, tocar numa delas abre-a ampliada num modal (alta resolução, ‹ › para as outras imagens marcadas na página).','Na zona de imagem podes escrever uma legenda, que aparece por baixo da imagem ampliada.']],
 ['2.4.1','28/11/2026',['Áudio e vídeo abrem num modal: o vídeo do YouTube aparece grande e começa logo a tocar; o áudio toca numa janela pequena. Também o vídeo dentro de um artigo abre assim.']],
 ['2.4.0','28/11/2026',['Todas as imagens do jornal são detetadas sozinhas: toca numa imagem para a ver ampliada (em alta resolução, tirada do PDF), com ‹ › para as outras imagens da página e toque para ampliar ainda mais.','Ícones pequenos, fundos de página e imagens dos jogos e animações não contam.']],
 ['2.3.2','28/11/2026',['Ao desenhar uma zona, escolha rápida do que é: Artigo, Só animação, Sondagem, Jogo ou Áudio/vídeo.','«Só animação» dá movimento a um título, imagem ou desenho, sem comentários nem botões; a animação mostra-se logo no editor ao escolhê-la.']],
 ['2.3.1','28/11/2026',['Jogos: a grelha online alinha com a grelha ou o tabuleiro impresso. Numa zona desenhada à mão, a grelha ocupa a zona inteira; no editor aparecem as linhas da grelha para acertar os cantos.','Opção «A grelha ocupa: a zona inteira / a imagem da app».']],
 ['2.3.0','28/11/2026',['As zonas deixam de ser detetadas automaticamente: marcam-se à mão no editor (＋ Desenhar zona).','Ao desenhar uma zona, o título, o texto e a caixa do título vêm do PDF (podes corrigir).','Os jogos criados no separador Jogos continuam a ligar-se sozinhos ao carregar o PDF.']],
 ['2.2.1','28/11/2026',['A app deteta quando o Supabase deixa de aceitar as sessões (o erro «não autorizada» com a conta certa) e diz como resolver: reiniciar o projeto.','No painel, indicador do estado do servidor (verde/vermelho) com «Verificar outra vez».','Os leitores veem um aviso se as reações e os comentários estiverem em baixo.']],
 ['2.2.0','28/11/2026',['Novo jogo: xadrez «mate num lance». Cria-se no painel → Jogos (5 problemas prontos ou a tua posição em FEN), descarrega-se a imagem do tabuleiro para o Canva e joga-se online por cima do tabuleiro impresso.']],
 ['2.1.1','28/11/2026',['Diagnóstico no login: se a conta não for confirmada, aparece um código com o motivo para enviar.']],
 ['2.1.0','28/11/2026',['Corrigido: «Esta conta existe, mas não está autorizada» ao entrar no painel (a sessão nova não seguia no pedido).','Os ficheiros da app levam o número da versão, para o browser não usar cópias antigas.','Número da versão e lista de novidades no painel.']],
 ['2.0.1','28/11/2026',['Jogos criados na app: sudoku, sopa de letras e palavras cruzadas, com imagem para o Canva e reconhecimento automático no PDF.','Palavras cruzadas jogáveis online.','A 2.0 passa para o endereço principal; a 1.6.5 fica em /v1/ (os QR antigos continuam a funcionar).']],
 ['2.0.0','28/11/2026',['Jornal online em folhear a partir do PDF, com zonas: artigos (comentários, emojis, partilha, galeria, áudio/vídeo), sondagens, jogos, animações.']]
];
const CONFIG={
 supabaseUrl:'https://pjnuoykywyvnzgwrsftq.supabase.co',
 /* chave pública clássica (anon): com a chave «publishable» o gateway do Supabase trocava a sessão do professor pela de visitante (01/12/2026) */
 supabaseKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqbnVveWt5d3l2bnpnd3JzZnRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MDI4NDQsImV4cCI6MjExMTE3ODg0NH0.2wFkzeB1WdRAtdZEAjokGrBRqrVz3BSWiTJY04OmONI',
 base:'https://escola-basica-e-secundaria-da-calheta.github.io/reporter-calheta/',
 pinDemo:'calheta'
};

const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'zona';
const palavras=s=>(String(s||'').match(/\p{L}+/gu)||[]).length;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const loadScript=src=>new Promise((ok,no)=>{if([...document.scripts].some(s=>s.src.endsWith(src)))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const DEMO=/[?&]demo\b/.test(location.search)||LS.get('p2-demo',false);
let DEV=LS.get('p2-dev',null);if(!DEV){DEV=rid()+rid();LS.set('p2-dev',DEV)}

/* Aviso curto no fundo do ecrã */
function aviso(t,tipo){let el=$('#aviso');if(!el){el=document.createElement('div');el.id='aviso';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}
 el.textContent=t;el.className='mostra '+(tipo||'');clearTimeout(el._t);el._t=setTimeout(()=>el.className='',3200)}

/* Emojis que os leitores colam nos artigos */
const EMOJIS=[['adoro','❤️','Adoro'],['palmas','👏','Parabéns'],['riso','😂','Divertido'],['uau','😮','Uau'],['fogo','🔥','Incrível'],['top','👍','Gosto']];
/* Animações predefinidas para títulos e outras zonas */
const ANIMS=[['surgir','Surgir de baixo'],['maquina','Máquina de escrever (da esquerda)'],['zoom','Aproximar com salto'],['deslizar','Deslizar da esquerda'],['brilho','Brilho a passar (repete)'],['pulsar','Pulsar (repete)'],['balanco','Balançar'],['neon','Néon (repete)']];
const TIPOS_ZONA={artigo:'Artigo',imagem:'Imagem (ampliar)',sondagem:'Sondagem / pergunta',jogo:'Jogo',animacao:'Animação',media:'Áudio / vídeo',galeria:'Galeria de fotos',ligjogo:'Ligação a um jogo'};

/* ======== Fotos, PDFs e áudios no modo demonstração (IndexedDB) ======== */
const idb={h:null,mem:new Map(),
 async open(){if(this.h===null)this.h=await new Promise(ok=>{try{const r=indexedDB.open('p2-ficheiros',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(false)}catch(e){ok(false)}});return this.h},
 async put(k,v){const d=await this.open();if(!d){this.mem.set(k,v);return}await new Promise(ok=>{try{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=ok;t.onerror=()=>{this.mem.set(k,v);ok()}}catch(e){this.mem.set(k,v);ok()}})},
 async get(k){if(this.mem.has(k))return this.mem.get(k);const d=await this.open();if(!d)return null;return new Promise(ok=>{try{const r=d.transaction('f').objectStore('f').get(k);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)}catch(e){ok(null)}})},
 async del(k){this.mem.delete(k);const d=await this.open();if(d)await new Promise(ok=>{try{const t=d.transaction('f','readwrite');t.objectStore('f').delete(k);t.oncomplete=ok;t.onerror=ok}catch(e){ok()}})}
};
const urlCache=new Map();
async function urlMedia(u){if(!u)return '';if(!u.startsWith('idb:'))return u;if(urlCache.has(u))return urlCache.get(u);const b=await idb.get(u.slice(4));const x=b?URL.createObjectURL(b):'';urlCache.set(u,x);return x}

/* ======== Base de dados: modo demonstração (só neste browser) ======== */
const local={
 d:LS.get('p2-db',null)||{edicoes:[],votos:{},coms:[],visitas:[],profs:['professor@exemplo.pt']},
 save(){LS.set('p2-db',this.d)},
 async edicoes(){return this.d.edicoes.slice().sort((a,b)=>a.n-b.n)},
 async guardarEdicao(e){const i=this.d.edicoes.findIndex(x=>x.n===e.n);if(i>=0)this.d.edicoes[i]=e;else this.d.edicoes.push(e);this.save()},
 async apagarEdicao(n){this.d.edicoes=this.d.edicoes.filter(x=>x.n!==n);this.save()},
 async contagens(ed){const out={},pre=ed+'|';for(const k in this.d.votos){if(!k.startsWith(pre))continue;const[,z,ch]=k.split('|');const a=out[z]=out[z]||{},m=a[ch]=a[ch]||{};for(const dv in this.d.votos[k]){const o=this.d.votos[k][dv];m[o]=(m[o]||0)+1}}return out},
 async meus(ed){const out={},pre=ed+'|';for(const k in this.d.votos)if(k.startsWith(pre)&&this.d.votos[k][DEV]!=null){const[,z,ch]=k.split('|');(out[z]=out[z]||{})[ch]=this.d.votos[k][DEV]}return out},
 async votar(ed,z,ch,op){const k=ed+'|'+z+'|'+ch;const v=this.d.votos[k]=this.d.votos[k]||{};if(op==null)delete v[DEV];else v[DEV]=op;this.save()},
 async comentar(c){const mau=/merd|caralh|\bputa|\bfod[aeiu]|\bfdp\b|idiot|estupid|\bburr[oa]s?\b|otari|cabr[ao]/i.test(norm(c.texto+' '+c.nome));
  this.d.coms.push(Object.assign({},c,{id:rid(),estado:mau?'retido':'pendente',criado:new Date().toISOString()}));this.save()},
 async comentarios(f){return this.d.coms.filter(x=>(!f.ed||x.ed===f.ed)&&(!f.art||x.art===f.art)&&(!f.estados||f.estados.includes(x.estado))).sort((a,b)=>a.criado<b.criado?1:-1)},
 async aprovados(ed){return this.d.coms.filter(x=>x.ed===ed&&x.estado==='aprovado').sort((a,b)=>a.criado<b.criado?-1:1)},
 async moderar(id,estado){const c=this.d.coms.find(x=>x.id===id);if(c){c.estado=estado;this.save()}},
 async visita(ed,z,origem){this.d.visitas.push({ed,z,origem,u:DEV,t:new Date().toISOString()});if(this.d.visitas.length>5000)this.d.visitas.splice(0,1000);this.save()},
 async estatisticas(ed){const v=this.d.visitas.filter(x=>x.ed===ed),por={},dias={};v.forEach(x=>{const a=por[x.z]=por[x.z]||{artigo:x.z,visitas:0,u:new Set()};a.visitas++;a.u.add(x.u);const d=x.t.slice(0,10);dias[d]=(dias[d]||0)+1});
  return {visitas:v.length,leitores:new Set(v.map(x=>x.u)).size,partilha:v.filter(x=>x.origem!=='app'&&x.origem!=='qr').length,origens:Object.values(v.filter(x=>x.origem&&x.origem!=='app').reduce((o,x)=>{const a=o[x.origem]=o[x.origem]||{origem:x.origem,visitas:0,u:new Set()};a.visitas++;a.u.add(x.u);return o},{})).map(a=>({origem:a.origem,visitas:a.visitas,leitores:a.u.size})).sort((a,b)=>b.leitores-a.leitores),artigos:Object.values(por).map(a=>({artigo:a.artigo,visitas:a.visitas,leitores:a.u.size})),dias:Object.entries(dias).sort().map(([dia,n])=>({dia,n}))}},
 async subir(blob,ext){const k='p2/'+rid()+'.'+ext;await idb.put(k,blob);return 'idb:'+k},
 async apagarFicheiro(u){if(u&&u.startsWith('idb:'))await idb.del(u.slice(4))},
 async definicao(k){return (this.d.defs||{})[k]??null},
 async setDefinicao(k,v){(this.d.defs=this.d.defs||{})[k]=v;this.save()},
 async professores(){return this.d.profs.map(email=>({email}))},
 async addProfessor(e){if(!this.d.profs.includes(e))this.d.profs.push(e);this.save()},
 async tirarProfessor(e){this.d.profs=this.d.profs.filter(x=>x!==e);this.save()}
};

/* ======== Base de dados: Supabase (online, partilhada) ======== */
function supa(cl){
 const chk=r=>{if(r.error)throw r.error;return r.data};
 const mapC=r=>({id:r.id,ed:r.edicao,art:r.artigo,tipo:r.tipo,nome:r.nome,turma:r.turma,texto:r.texto,estado:r.estado,criado:r.criado});
 return {cl,
  async edicoes(){return chk(await cl.from('edicoes').select('dados').order('numero')).map(r=>r.dados).filter(d=>d&&d.v===2)},
  async guardarEdicao(e){chk(await cl.from('edicoes').upsert({numero:e.n,dados:e,atualizada:new Date().toISOString()}))},
  async apagarEdicao(n){chk(await cl.from('edicoes').delete().eq('numero',n))},
  async numerosUsados(){return chk(await cl.from('edicoes').select('numero')).map(r=>r.numero)},
  /* números ocupados por rascunhos da versão antiga que nunca saíram (sem PDF, sem QR exportados, não postos no ar): podem ser substituídos */
  async rascunhosAntigos(){return chk(await cl.from('edicoes').select('numero,dados')).filter(r=>{const d=r.dados||{};return d.v!==2&&d.pub===false&&!d.qrs&&!d.pdf}).map(r=>r.numero)},
  async contagens(ed){const out={};chk(await cl.rpc('contagens_edicao',{p_edicao:ed})).forEach(r=>{const a=out[r.artigo]=out[r.artigo]||{};(a[r.chave]=a[r.chave]||{})[r.opcao]=Number(r.total)});return out},
  async meus(ed){const out={};chk(await cl.from('votos').select('artigo,chave,opcao').eq('edicao',ed)).forEach(r=>{(out[r.artigo]=out[r.artigo]||{})[r.chave]=r.opcao});return out},
  async votar(ed,z,ch,op){if(op==null)chk(await cl.from('votos').delete().match({edicao:ed,artigo:z,chave:ch}));else chk(await cl.from('votos').upsert({edicao:ed,artigo:z,chave:ch,opcao:String(op)},{onConflict:'edicao,artigo,chave,utilizador'}))},
  async comentar(c){chk(await cl.from('comentarios').insert({edicao:c.ed,artigo:c.art,tipo:c.tipo,nome:c.nome,turma:c.turma,texto:c.texto}))},
  async comentarios(f){let q=cl.from('comentarios').select('*').order('criado',{ascending:false}).limit(500);if(f.ed)q=q.eq('edicao',f.ed);if(f.art)q=q.eq('artigo',f.art);if(f.estados)q=q.in('estado',f.estados);return chk(await q).map(mapC)},
  async aprovados(ed){return chk(await cl.from('comentarios').select('*').eq('edicao',ed).eq('estado','aprovado').order('criado')).map(mapC)},
  async moderar(id,estado){chk(await cl.from('comentarios').update({estado}).eq('id',id))},
  async visita(ed,z,origem){await cl.from('visitas').insert({edicao:ed,artigo:z,origem})},
  async estatisticas(ed){return chk(await cl.rpc('estatisticas_leitura',{p_edicao:ed}))},
  async subir(blob,ext){const path='v2/'+new Date().getFullYear()+'/'+rid()+'.'+ext;chk(await cl.storage.from('publico').upload(path,blob,{contentType:blob.type||undefined,upsert:false}));return cl.storage.from('publico').getPublicUrl(path).data.publicUrl},
  async apagarFicheiro(u){const m=String(u||'').match(/\/object\/public\/publico\/(.+)$/);if(m)await cl.storage.from('publico').remove([decodeURIComponent(m[1])])},
  async definicao(k){const d=chk(await cl.from('definicoes').select('valor').eq('chave',k).maybeSingle());return d?d.valor:null},
  async setDefinicao(k,v){chk(await cl.from('definicoes').upsert({chave:k,valor:v}))},
  async professores(){return chk(await cl.from('professores').select('email').order('email'))},
  async addProfessor(e){chk(await cl.from('professores').upsert({email:e}))},
  async tirarProfessor(e){chk(await cl.from('professores').delete().eq('email',e))}
 };
}

let db=local,modo='demo',prof=false,SAUDE={ok:true};
/* Verifica se o Supabase aceita a sessão deste browser. Quando falha, os pedidos com sessão chegam como anónimos
   (erro 42501 «permission denied») e nada que precise de sessão funciona. Resolve-se a reiniciar o projeto. */
async function verificarServidor(){
 if(modo!=='online'||!db.cl)return SAUDE={ok:true};
 try{const tok=(await db.cl.auth.getSession()).data.session?.access_token;if(!tok)return SAUDE={ok:true,semSessao:true};
  const r=await fetch(CONFIG.supabaseUrl+'/rest/v1/rpc/estado_sessao',{method:'POST',headers:{apikey:CONFIG.supabaseKey,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:'{}'});
  if(r.status===404)return SAUDE={ok:true,semFuncao:true};
  if(!r.ok)return SAUDE={ok:false,motivo:'servidor',det:r.status+' '+(await r.text()).slice(0,100)};
  const d=await r.json();return SAUDE=d.papel==='authenticated'&&d.uid?{ok:true,d}:{ok:false,motivo:'sessao',det:JSON.stringify({papel:d.papel,uid:d.uid?'sim':'não',jwt_role:d.jwt_role,claims:d.tem_claims,alg:(()=>{try{return JSON.parse(atob(tok.split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))).alg}catch(e){return '?'}})()})}}
 catch(e){return SAUDE={ok:false,motivo:'rede',det:e.message}}
}
const AJUDA_SERVIDOR='A sessão não está a chegar ao servidor. Quase sempre é um bloqueador de anúncios (AdGuard, uBlock, Ghostery…): põe este site e pjnuoykywyvnzgwrsftq.supabase.co nas exceções (lista de permissões) do bloqueador e recarrega a página. Se não usares bloqueador, reinicia o projeto no Supabase (Settings → General → Restart project).';
async function ligar(){
 if(DEMO){modo='demo';prof=!!LS.get('p2-prof-demo',false);return}
 try{
  await loadScript('lib/supabase.js?v=2.18.0');
  const cl=window.supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey);
  const {data}=await cl.auth.getSession();
  if(!data.session){const r=await cl.auth.signInAnonymously();if(r.error)throw r.error}
  db=supa(cl);modo='online';
  const u=(await cl.auth.getSession()).data.session?.user;
  verificarServidor().catch(()=>{});
  if(u&&!u.is_anonymous){let ok=await cl.rpc('e_professor');if(ok.error){await sleep(600);ok=await cl.rpc('e_professor')}prof=ok.data===true}
 }catch(e){console.warn('Sem ligação ao Supabase',e);modo='erro';db=local}
}

/* Edição de exemplo (usada no modo demonstração e enquanto não houver edições na versão nova) */
async function edicaoExemplo(){try{const r=await fetch('demo/edicao-demo.json',{cache:'no-cache'});if(!r.ok)return null;const e=await r.json();e.exemplo=true;return e}catch(e){return null}}

/* pdf.js */
async function pdfLib(){if(!window.pdfjsLib){await loadScript('lib/pdf.min.js?v=2.18.0');window.pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js'}return window.pdfjsLib}

function anoLetivo(d){d=d||new Date();const a=d.getFullYear();return d.getMonth()>=8?a+'/'+(a+1):(a-1)+'/'+a}
function periodoDe(t){t=String(t||'');const m=t.match(/\b([123])\s*\.?\s*[º°o]?\s*per[íi]odo\b(?:[^\d]{0,24}(\d{4})\s*[\/–-]\s*(\d{2,4}))?/i);if(!m)return '';const yy=m[2]?[m[2],m[3]]:(t.match(/\b(20\d\d)\s*[\/–-]\s*(\d{2}|20\d\d)\b/)||[]).slice(1);let y='';if(yy[0])y=' '+yy[0]+'/'+(yy[1].length===2?yy[0].slice(0,2)+yy[1]:yy[1]);return m[1]+'.º período'+y}
const MESES_RE='janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro';

/* peças de xadrez (imagem para o Canva e jogo online) */
const PECAS={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
/* Cada peça pode vir de um tipo de letra diferente (e o ♟ sai às vezes como emoji), por isso mede-se o desenho
   de cada uma e encaixa-se na casa com uma altura fixa por tipo de peça, centrada pela base: todas ficam proporcionais. */
const PECA_ALT={k:.78,q:.74,r:.64,b:.72,n:.68,p:.56},PECA_FONTE='"Apple Symbols","Segoe UI Symbol","DejaVu Sans","Noto Sans Symbols2","Noto Sans Symbols",serif';
function desenharPeca(x,p,X,Y,cs){
 const ch=PECAS[p]+'\uFE0E',t=PECA_ALT[p.toLowerCase()]||.7;x.save();x.font=`100px ${PECA_FONTE}`;x.textAlign='left';x.textBaseline='alphabetic';
 const m=x.measureText(ch),w=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)||m.width||60,h=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||70;
 const k=Math.min(t*cs/h,.86*cs/w),bx=X+(cs-w*k)/2+m.actualBoundingBoxLeft*k,by=Y+cs*.9-m.actualBoundingBoxDescent*k;
 x.translate(bx,by);x.scale(k,k);x.fillStyle='#111';x.fillText(ch,0,0);x.restore();
}
async function baixar(blob,nome){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
/* Reduz uma imagem (máx. lado, qualidade) e tira os dados GPS (o canvas não os copia) */
async function reduzir(src,max,q){const bm=await createImageBitmap(src),s=Math.min(1,max/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/jpeg',q||.85))}
function ytId(u){u=String(u||'').trim();const m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(u)?u:'')}
const palavraJogo=w=>norm(w).toUpperCase().replace(/[^A-Z]/g,'');
