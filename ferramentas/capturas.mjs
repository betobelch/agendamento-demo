// Gera as capturas de tela (1280, 768 e 375 px) e verifica erros no console.
// Usa o Microsoft Edge (ou Chrome) instalado, em modo headless, via DevTools Protocol.
// Sem dependências: só Node 22+ (WebSocket nativo).
//
// Uso: node ferramentas/capturas.mjs
// Só uma parte (dá para rodar em paralelo): node ferramentas/capturas.mjs desktop|tablet|celular|verificacoes
// Opcional: NAVEGADOR="C:\caminho\chrome.exe" node ferramentas/capturas.mjs

import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = path.join(RAIZ, 'capturas');
const PARTES = ['desktop', 'tablet', 'celular', 'verificacoes'];
const PARTE = process.argv[2];
if (PARTE && !PARTES.includes(PARTE)) throw new Error(`Parte desconhecida: ${PARTE}. Use ${PARTES.join(', ')}.`);
const PORTA_SITE = 8765 + PARTES.indexOf(PARTE) + 1;
const PORTA_DEPURACAO = 9333 + PARTES.indexOf(PARTE) + 1;
const BASE = `http://127.0.0.1:${PORTA_SITE}`;

const CANDIDATOS = [
  process.env.NAVEGADOR,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(Boolean);
const navegadorExe = CANDIDATOS.find((c) => existsSync(c));
if (!navegadorExe) throw new Error('Edge/Chrome não encontrado. Defina NAVEGADOR=caminho\\do\\navegador.exe');

const TAMANHOS = [
  { nome: 'desktop-1280', width: 1280, height: 800, deviceScaleFactor: 1, mobile: false },
  { nome: 'tablet-768', width: 768, height: 1024, deviceScaleFactor: 1.5, mobile: true },
  { nome: 'celular-375', width: 375, height: 812, deviceScaleFactor: 2, mobile: true },
];

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Servidor e navegador ---------- */

const servidor = spawn(process.execPath, [path.join(RAIZ, 'servidor.js')], { env: { ...process.env, PORT: String(PORTA_SITE) }, stdio: 'ignore' });
const perfil = mkdtempSync(path.join(tmpdir(), 'demo-capturas-'));
const navegador = spawn(navegadorExe, [
  '--headless=new', `--remote-debugging-port=${PORTA_DEPURACAO}`, `--user-data-dir=${perfil}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars',
  '--lang=pt-BR', 'about:blank',
], { stdio: 'ignore' });

async function aguardarDepuracao() {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORTA_DEPURACAO}/json/list`);
      const alvos = await r.json();
      const pagina = alvos.find((a) => a.type === 'page');
      if (pagina) return pagina.webSocketDebuggerUrl;
    } catch { /* ainda subindo */ }
    await espera(200);
  }
  throw new Error('Navegador não respondeu ao DevTools Protocol.');
}

/* ---------- Cliente CDP mínimo ---------- */

const ws = new WebSocket(await aguardarDepuracao());
await new Promise((ok, falha) => { ws.onopen = ok; ws.onerror = falha; });
let proximoId = 0;
const pendentes = new Map();
const ouvintes = new Map();
ws.onmessage = ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.id && pendentes.has(msg.id)) {
    const { ok, falha } = pendentes.get(msg.id);
    pendentes.delete(msg.id);
    msg.error ? falha(new Error(`${msg.error.message}`)) : ok(msg.result);
  } else if (msg.method) {
    (ouvintes.get(msg.method) || []).forEach((fn) => fn(msg.params));
  }
};
const enviar = (method, params = {}) => new Promise((ok, falha) => {
  const id = ++proximoId;
  pendentes.set(id, { ok, falha });
  ws.send(JSON.stringify({ id, method, params }));
});
const ouvir = (evento, fn) => ouvintes.set(evento, [...(ouvintes.get(evento) || []), fn]);

/* ---------- Erros do console ---------- */

const problemas = [];
let paginaAtual = '';
ouvir('Runtime.exceptionThrown', (p) => problemas.push(`[${paginaAtual}] exceção: ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`));
ouvir('Runtime.consoleAPICalled', (p) => {
  if (['error', 'warning', 'assert'].includes(p.type)) problemas.push(`[${paginaAtual}] console.${p.type}: ${p.args.map((a) => a.value ?? a.description).join(' ')}`);
});
ouvir('Log.entryAdded', ({ entry }) => {
  if (['error', 'warning'].includes(entry.level)) problemas.push(`[${paginaAtual}] ${entry.level}: ${entry.text} ${entry.url || ''}`);
});

await enviar('Page.enable');
await enviar('Runtime.enable');
await enviar('Log.enable');
await enviar('Emulation.setFocusEmulationEnabled', { enabled: true }); // para focus/blur funcionarem no headless

async function avaliar(expressao) {
  const r = await enviar('Runtime.evaluate', { expression: expressao, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`Falha ao avaliar: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  return r.result.value;
}

async function navegar(url) {
  const carregou = new Promise((ok) => {
    const fn = () => { ouvintes.set('Page.loadEventFired', (ouvintes.get('Page.loadEventFired') || []).filter((x) => x !== fn)); ok(); };
    ouvir('Page.loadEventFired', fn);
  });
  await enviar('Page.navigate', { url });
  await carregou;
  await avaliar(`new Promise((ok) => { const t = () => document.querySelector('header.cabecalho') ? ok() : setTimeout(t, 30); t(); })`);
  await espera(250);
}

async function capturar(nome, tamanho) {
  // Imagens com loading="lazy" não carregam numa captura de página inteira sem rolagem.
  await avaliar(`Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })).then(() => document.fonts.ready).then(() => true)`);
  await espera(200);
  const { cssContentSize } = await enviar('Page.getLayoutMetrics');
  const altura = Math.ceil(cssContentSize.height);
  const { data } = await enviar('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: tamanho.width, height: altura, scale: 1 },
  });
  const arquivo = path.join(SAIDA, `${nome}--${tamanho.nome}.png`);
  writeFileSync(arquivo, Buffer.from(data, 'base64'));
  console.log(`  ✓ ${path.relative(RAIZ, arquivo)} (${tamanho.width}×${altura})`);
}

/* ---------- Roteiros ---------- */

const clicarPrimeiroDiaEHorario = `(() => {
  const dias = [...document.querySelectorAll('[data-dias] button:not([disabled])')];
  (dias[1] || dias[0]).click();
  const horarios = document.querySelectorAll('input[name="horario"]');
  horarios[Math.min(2, horarios.length - 1)].click();
  window.scrollTo(0, 0);
  return true;
})()`;

const preencher = (campos) => `(() => {
  const dados = ${JSON.stringify(campos)};
  for (const [id, valor] of Object.entries(dados)) {
    const el = document.getElementById(id);
    if (el.type === 'checkbox') { el.checked = valor; el.dispatchEvent(new Event('change', { bubbles: true })); }
    else { el.focus(); el.value = valor; el.dispatchEvent(new Event('input', { bubbles: true })); el.blur(); }
  }
  return true;
})()`;

const ROTEIROS = [
  { nome: '01-inicio', url: '/index.html' },
  {
    nome: '02-agendar-data-horario',
    url: '/agendar.html?servico=corte-feminino',
    acoes: [clicarPrimeiroDiaEHorario],
  },
  {
    nome: '03-agendar-dados-validacao',
    url: '/agendar.html?servico=manicure-pedicure',
    acoes: [
      clicarPrimeiroDiaEHorario,
      `document.querySelector('[data-avancar="3"]').click(); true`,
      preencher({ nome: 'Ana Exemplo', telefone: '0099', email: 'ana@' }),
      'window.scrollTo(0, 0); true',
    ],
  },
  {
    nome: '04-agendar-confirmacao',
    url: '/agendar.html?servico=escova',
    acoes: [
      clicarPrimeiroDiaEHorario,
      `document.querySelector('[data-avancar="3"]').click(); true`,
      preencher({ nome: 'Ana Exemplo', telefone: '11912345678', email: 'ana@exemplo.example', aceite: true }),
      `document.querySelector('[data-formulario-dados]').requestSubmit(); true`,
      'window.scrollTo(0, 0); true',
    ],
  },
  { nome: '05-contato', url: '/contato.html' },
  {
    nome: '06-admin',
    url: '/admin.html',
    antes: `sessionStorage.setItem('demoAgendamento.adminLogado', 'sim'); true`,
  },
];

/* ---------- Execução ---------- */

mkdirSync(SAIDA, { recursive: true });
try {
  for (const tamanho of TAMANHOS) {
    if (PARTE && !tamanho.nome.startsWith(PARTE)) continue;
    console.log(`\n${tamanho.nome}`);
    await enviar('Emulation.setDeviceMetricsOverride', {
      width: tamanho.width, height: tamanho.height, deviceScaleFactor: tamanho.deviceScaleFactor, mobile: tamanho.mobile,
    });
    // Começa limpo a cada tamanho: só o agendamento criado no roteiro 04 aparece no admin.
    await navegar(`${BASE}/index.html`);
    await avaliar('localStorage.clear(); sessionStorage.clear(); true');

    for (const roteiro of ROTEIROS) {
      paginaAtual = `${roteiro.nome} @ ${tamanho.width}px`;
      if (roteiro.antes) { await navegar(`${BASE}/index.html`); await avaliar(roteiro.antes); }
      await navegar(BASE + roteiro.url);
      for (const acao of roteiro.acoes || []) { await avaliar(acao); await espera(150); }
      await espera(400);
      await capturar(roteiro.nome, tamanho);
    }
  }

  /* ---------- Verificações funcionais rápidas ---------- */
  if (!PARTE || PARTE === 'verificacoes') {
  console.log('\nVerificações');
  paginaAtual = 'verificações';
  await enviar('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await navegar(`${BASE}/agendar.html`);
  const resultado = await avaliar(`(async () => {
    const { gerarICS } = await import('/js/ics.js');
    const agenda = await import('/js/agenda.js');
    const config = await (await fetch('/config.json')).json();
    const r = {};
    const ics = gerarICS({ uid: 'x@y', inicio: new Date(2027, 0, 5, 9, 0), fim: new Date(2027, 0, 5, 10, 0), titulo: 'Teste, com; vírgula', local: 'Rua A, 1', descricao: 'Linha 1\\nLinha 2' });
    r.icsValido = ics.startsWith('BEGIN:VCALENDAR\\r\\n') && ics.includes('DTSTART:') && ics.includes('SUMMARY:Teste\\\\, com\\\\; vírgula') && ics.trim().endsWith('END:VCALENDAR');
    const ctx = agenda.criarContexto(config);
    const servico = config.servicos[0];
    const ontem = agenda.somarDias(agenda.inicioDoDia(new Date()), -1);
    r.semHorarioNoPassado = agenda.gerarHorarios(ctx, servico, ontem).length === 0;
    let domingo = agenda.inicioDoDia(new Date()); while (domingo.getDay() !== 0) domingo = agenda.somarDias(domingo, 1);
    r.domingoFechado = agenda.gerarHorarios(ctx, servico, domingo).length === 0;
    r.natalFechado = agenda.gerarHorarios(ctx, servico, new Date(2026, 11, 25)).length === 0;
    let dia = agenda.somarDias(agenda.inicioDoDia(new Date()), 1); while (!agenda.expedienteDoDia(config, dia)) dia = agenda.somarDias(dia, 1);
    const hs = agenda.gerarHorarios(agenda.criarContexto(config, new Date(1999,0,1)), servico, dia);
    r.dentroDoExpediente = hs.every((h) => { const e = agenda.expedienteDoDia(config, dia); return agenda.paraMinutos(h.inicio) >= e.abre && agenda.paraMinutos(h.fim) <= e.fecha; });
    r.respeitaPausa = hs.every((h) => !(agenda.paraMinutos(h.inicio) < 13*60 && agenda.paraMinutos(h.fim) > 12*60));
    // ocupação real bloqueia horário + intervalo
    localStorage.setItem('demoAgendamento.agendamentos', JSON.stringify([{ id: 't', data: agenda.chaveData(agenda.somarDias(agenda.inicioDoDia(new Date()), 40)), inicio: '09:00', fim: '10:00', status: 'pendente' }]));
    let d40 = agenda.somarDias(agenda.inicioDoDia(new Date()), 40);
    const ctx2 = agenda.criarContexto(config);
    const livres40 = agenda.gerarHorarios(ctx2, servico, d40).map((h) => h.inicio);
    r.bloqueiaOcupado = !agenda.expedienteDoDia(config, d40) || (!livres40.includes('09:00') && !livres40.includes('10:00') && livres40.includes('10:30'));
    localStorage.clear();
    return r;
  })()`);
  for (const [teste, ok] of Object.entries(resultado)) console.log(`  ${ok ? '✓' : '✗'} ${teste}`);
  if (Object.values(resultado).some((v) => !v)) process.exitCode = 1;
  }
} finally {
  console.log(problemas.length ? `\nProblemas no console (${problemas.length}):\n- ${problemas.join('\n- ')}` : '\nNenhum erro ou aviso no console.');
  if (problemas.length) process.exitCode = 1;
  ws.close();
  navegador.kill();
  servidor.kill();
  await espera(500);
  try { rmSync(perfil, { recursive: true, force: true }); } catch { /* o navegador pode ainda segurar arquivos */ }
}
