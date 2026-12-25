// Servidor local mínimo para abrir a demo (sem dependências).
// Uso: node servidor.js   (porta padrão 8080; para mudar: set PORT=3000)
// Necessário porque o navegador bloqueia a leitura do config.json quando a página é aberta direto do disco (file://).

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = __dirname;
const PORTA = Number(process.env.PORT) || 8080;
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const servidor = http.createServer((req, res) => {
  let caminho;
  try {
    caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Requisição inválida');
    return;
  }
  if (caminho.endsWith('/')) caminho += 'index.html';
  const arquivo = path.join(RAIZ, path.normalize(caminho));

  // Bloqueia acesso fora da pasta do projeto.
  if (!arquivo.startsWith(RAIZ + path.sep)) {
    res.writeHead(403).end('Acesso negado');
    return;
  }

  fs.readFile(arquivo, (erro, conteudo) => {
    if (erro) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Arquivo não encontrado');
      return;
    }
    res.writeHead(200, {
      'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(conteudo);
  });
});

// Escuta só no próprio computador. Para testar no celular pela rede local, rode: set HOST=0.0.0.0
const HOST = process.env.HOST || '127.0.0.1';
servidor.listen(PORTA, HOST, () => {
  console.log(`Demo rodando em http://localhost:${PORTA}  (Ctrl+C para encerrar)`);
});
