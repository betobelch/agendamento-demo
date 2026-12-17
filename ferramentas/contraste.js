// Confere o contraste (WCAG 2.x) das combinações de cores usadas na demo.
// Uso: node ferramentas/contraste.js
const { tema: { cores: c } } = require('../config.json');

const lum = (hex) => {
  const [r, g, b] = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// [descrição, frente, fundo, mínimo]  (4.5 = texto normal AA; 3 = componentes de interface)
const pares = [
  ['Texto sobre fundo', c.texto, c.fundo, 4.5],
  ['Texto sobre superfície', c.texto, c.superficie, 4.5],
  ['Texto suave sobre fundo', c.textoSuave, c.fundo, 4.5],
  ['Texto suave sobre superfície', c.textoSuave, c.superficie, 4.5],
  ['Botão primário', c.textoSobrePrimaria, c.primaria, 4.5],
  ['Botão primário (hover) / faixa final', c.textoSobrePrimaria, c.primariaEscura, 4.5],
  ['Link / botão secundário', c.primaria, c.superficie, 4.5],
  ['Link sobre fundo', c.primaria, c.fundo, 4.5],
  ['Etiqueta / dia livre no calendário', c.primariaEscura, c.primariaClara, 4.5],
  ['Preço', c.destaque, c.superficie, 4.5],
  ['Preço em opção selecionada', c.destaque, c.primariaClara, 4.5],
  ['Mensagem de erro', c.erro, c.superficie, 4.5],
  ['Erro em campo inválido', c.erro, '#FFF8F7', 4.5],
  ['Aviso de sucesso', c.sucesso, '#EAF5EE', 4.5],
  ['Botão WhatsApp', '#FFFFFF', c.whatsapp, 4.5],
  ['Rodapé (texto)', '#E8ECEC', c.texto, 4.5],
  ['Faixa de demonstração', '#FFFFFF', c.texto, 4.5],
  ['Dia indisponível', '#6E7779', c.superficie, 4.5],
  ['Placeholder de campo', '#6B7476', c.superficie, 4.5],
  ['Borda de campo (componente)', c.bordaCampo, c.superficie, 3],
  ['Borda de campo sobre fundo', c.bordaCampo, c.fundo, 3],
];

let falhas = 0;
for (const [nome, frente, fundo, minimo] of pares) {
  const r = razao(frente, fundo);
  const ok = r >= minimo;
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${r.toFixed(2).padStart(5)}:1 (mín. ${minimo}) ${nome}  ${frente} / ${fundo}`);
}
console.log(falhas ? `\n${falhas} combinação(ões) abaixo do mínimo.` : '\nTodas as combinações atendem WCAG AA.');
process.exitCode = falhas ? 1 : 0;
