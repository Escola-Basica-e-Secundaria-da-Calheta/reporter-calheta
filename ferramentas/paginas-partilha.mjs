// Repórter da Calheta · Participa — páginas de partilha (corre na GitHub Action «Páginas de partilha»)
// Os crawlers do WhatsApp, Facebook, etc. não correm JavaScript nem leem o que vem depois do «#».
// Por isso cria-se uma página estática por edição (e/<N>/) e por zona (e/<N>/<zona>/), só com as
// etiquetas Open Graph (título, descrição, imagem) e um salto para o jornal. Lê as edições no ar
// no Supabase com a chave pública (a tabela edicoes é de leitura pública).
// Uso: node ferramentas/paginas-partilha.mjs [pasta-de-saída]   (por omissão, a raiz do repositório)
import {readFileSync, writeFileSync, mkdirSync, rmSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const RAIZ = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..');
const comum = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'js', 'comum.js'), 'utf8');
const pega = k => (comum.match(new RegExp(k + ":'([^']+)'")) || [])[1];
const URL_SB = pega('supabaseUrl'), CHAVE = pega('supabaseKey'), BASE = pega('base');
if (!URL_SB || !CHAVE || !BASE) throw new Error('Não encontrei a configuração em js/comum.js');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const curto = (s, n) => {s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(' '), n - 20)).replace(/[,;:.\s]+$/, '') + '…'};
const ID_OK = /^[\w-]{1,80}$/;
const TIPOS = ['artigo', 'sondagem', 'jogo', 'galeria', 'media', 'ligjogo', 'imagem'];
const NOME_JOGO = {sopa: 'Sopa de letras', cruzadas: 'Palavras cruzadas', xadrez: 'Mate num lance', termo: 'Termo', sudoku: 'Sudoku'};
const IMG_GERAL = BASE + 'og-capa.jpg';

function pagina({titulo, descricao, imagem, alt, url, destino, rotulo}) {
  return `<!DOCTYPE html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="Repórter da Calheta">
<meta property="og:locale" content="pt_PT">
<meta property="og:type" content="article">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:image" content="${esc(imagem)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt || titulo)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16181d">
<link rel="icon" href="${BASE}icone-192.png">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f1ea;color:#16181d;font:18px/1.4 system-ui,sans-serif;text-align:center}a{color:#16181d;font-weight:700}main{padding:24px;max-width:34em}</style>
<script>(function(){var h=location.hash.slice(1),d=${JSON.stringify(destino)};if(/^p\\d+$/.test(h)&&d.indexOf('/')<0)d+='/'+h;location.replace(${JSON.stringify(rotulo)}+location.search+'#'+d)})();</script>
</head>
<body><main><p>A abrir o jornal…</p><p><a href="${esc(BASE + '#' + destino)}">${esc(titulo)}</a></p></main></body>
</html>
`;
}

// PARTILHA_JSON=ficheiro.json usa um ficheiro com [{numero,dados}] em vez do Supabase (para testar)
let linhas;
if (process.env.PARTILHA_JSON) linhas = JSON.parse(readFileSync(process.env.PARTILHA_JSON, 'utf8'));
else {
  const r = await fetch(URL_SB + '/rest/v1/edicoes?select=numero,dados&order=numero', {headers: {apikey: CHAVE, Authorization: 'Bearer ' + CHAVE}});
  if (!r.ok) throw new Error('Supabase respondeu ' + r.status + ': ' + (await r.text()).slice(0, 200));
  linhas = await r.json();
}
const eds = linhas.map(x => x.dados).filter(d => d && d.v === 2 && d.pub !== false && d.pdf && Number.isInteger(d.n) && d.n > 0);

const pasta = join(RAIZ, 'e');
if (existsSync(pasta)) rmSync(pasta, {recursive: true, force: true});
let total = 0;
mkdirSync(pasta, {recursive: true});
writeFileSync(join(pasta, 'index.html'), `<!DOCTYPE html><html lang="pt-PT"><head><meta charset="utf-8"><title>Repórter da Calheta</title><meta http-equiv="refresh" content="0;url=../#arquivo"><link rel="canonical" href="${BASE}"></head><body><a href="../#arquivo">Repórter da Calheta</a></body></html>\n`);
const escreve = (rel, html) => {const f = join(pasta, rel, 'index.html'); mkdirSync(dirname(f), {recursive: true}); writeFileSync(f, html); total++};

for (const e of eds) {
  const og = e.og || {}, ogz = og.z || {}, capa = og.capa || IMG_GERAL;
  const zonas = (e.zonas || []).filter(z => z && ID_OK.test(z.id || '') && TIPOS.includes(z.t));
  const arts = zonas.filter(z => z.t === 'artigo' && z.ti).sort((a, b) => a.p - b.p);
  const nomeEd = 'Repórter da Calheta · n.º ' + e.n + (e.titulo ? ' · ' + e.titulo : '');
  const descEd = arts.length ? curto('Nesta edição: ' + arts.slice(0, 4).map(z => z.ti).join(' · ') + '. Lê, comenta, vota e joga online.', 200)
    : 'O jornal da Escola Básica e Secundária da Calheta: lê, comenta, vota e joga online.';
  escreve(String(e.n), pagina({titulo: nomeEd, descricao: descEd, imagem: capa, alt: 'Capa do Repórter da Calheta n.º ' + e.n, url: BASE + 'e/' + e.n + '/', destino: 'n' + e.n, rotulo: '../../'}));
  for (const z of zonas) {
    let t, d;
    if (z.t === 'sondagem') {t = z.q || 'Sondagem'; d = 'Vota na sondagem do Repórter da Calheta n.º ' + e.n + ' e vê os resultados.'}
    else if (z.t === 'jogo') {t = (z.ti || NOME_JOGO[z.j] || 'Passatempo'); d = 'Joga online o passatempo do Repórter da Calheta n.º ' + e.n + '.'}
    else if (z.t === 'galeria') {t = z.ti || 'Galeria de fotos'; d = 'Vê as fotos no Repórter da Calheta n.º ' + e.n + '.'}
    else if (z.t === 'ligjogo') {t = z.ti || 'Jogo'; d = 'Joga no Repórter da Calheta.'}
    else {t = z.ti || 'Repórter da Calheta'; d = z.tx ? curto(z.tx, 190) : 'No Repórter da Calheta n.º ' + e.n + ': lê, reage e comenta online.'}
    escreve(e.n + '/' + z.id, pagina({titulo: curto(t, 110) + ' · Repórter da Calheta', descricao: d, imagem: ogz[z.id] || capa, alt: t,
      url: BASE + 'e/' + e.n + '/' + z.id + '/', destino: 'n' + e.n + '/p' + (z.p || 1) + '/' + z.id, rotulo: '../../../'}));
  }
}
console.log(`${eds.length} edições no ar, ${total} páginas de partilha em ${pasta}`);
