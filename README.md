# Demo — Landing page com agendamento online

Protótipo navegável de site com agendamento para pequenos negócios de serviços locais (salão, estúdio, clínica, barbearia etc.), feito para **apresentar a clientes potenciais**.

**Ver online:** https://any.bittracos.workers.dev/demos/agendamento/ (no portfólio [Bit & Traço](https://any.bittracos.workers.dev/#cases))

> ⚠️ **Projeto de demonstração.** O negócio, as pessoas, os telefones, os e-mails e o endereço são **fictícios**. Os pedidos ficam salvos só no navegador de quem testa. **Não é uma versão de produção.**

---

## Como abrir a demo

Você precisa do [Node.js](https://nodejs.org) instalado (qualquer versão recente). Não há dependências para instalar.

**Opção 1 — dois cliques (Windows):** abra `abrir-demo.bat`. Ele inicia o servidor e abre o navegador em `http://localhost:8080`.

**Opção 2 — terminal:**

```bash
node servidor.js
# acesse http://localhost:8080
```

Para mudar a porta: `set PORT=3000` (Windows) ou `PORT=3000 node servidor.js` (macOS/Linux).

**Por que um servidor?** Abrir o `index.html` direto do disco (`file://`) faz o navegador bloquear a leitura do `config.json`. Se isso acontecer, a página mostra um aviso explicando como abrir corretamente.

**Mostrar no celular ou tablet de verdade:** rode `set HOST=0.0.0.0` e depois `node servidor.js`, e no aparelho (na mesma rede Wi-Fi) acesse `http://IP-DO-COMPUTADOR:8080`. O firewall do Windows pode pedir permissão.

### Roteiro sugerido para a apresentação

1. **Início** → mostre o cartão "Próximo horário livre" (é calculado na hora) e clique em **Reservar este horário**.
2. **Agendar** → troque de data no calendário: dias riscados não têm horários (fechado, feriado, lotado ou passado).
3. **Seus dados** → digite um telefone incompleto para mostrar a validação em tempo real; depois preencha certo.
4. **Confirmação** → baixe o arquivo `.ics` e abra no calendário do celular/computador.
5. **Admin** (link no rodapé) → senha **`demo2026`** → o pedido aparece na lista. Cancele-o e mostre que o horário volta a ficar livre.

---

## Estrutura de arquivos

```
agendamento-demo/
├── index.html            Página inicial (landing)
├── agendar.html          Agendamento em 4 etapas
├── contato.html          Formulário de contato + WhatsApp
├── admin.html            Lista de agendamentos e mensagens (senha de demo)
├── config.json           ← TODO o conteúdo editável fica aqui
├── css/
│   └── estilo.css        Estilos; cores e fontes em variáveis CSS
├── js/
│   ├── nucleo.js         Carrega o config, aplica o tema, monta cabeçalho e rodapé
│   ├── agenda.js         Regras de horários livres (expediente, pausas, intervalos, ocupações)
│   ├── armazenamento.js  Salva agendamentos/mensagens no localStorage
│   ├── validacao.js      Validação em tempo real e máscara de telefone
│   ├── ics.js            Gera o arquivo de calendário (.ics)
│   └── pagina-*.js       Lógica de cada página
├── img/
│   ├── mapa-placeholder.svg   Mapa ilustrativo (placeholder, 2 KB)
│   └── favicon.svg
├── capturas/             Capturas de tela: 6 telas × 3 tamanhos (1280, 768, 375 px)
├── ferramentas/
│   ├── capturas.mjs      Gera as capturas e verifica erros no console
│   └── contraste.js      Confere o contraste WCAG AA das cores do config
├── servidor.js           Servidor local mínimo (sem dependências)
├── abrir-demo.bat        Atalho para Windows
├── PRODUCAO.md           O que ficou de fora e o que é preciso para produção
└── README.md
```

Sem frameworks nem bibliotecas: HTML, CSS e JavaScript puro (módulos ES). O site inteiro (HTML, CSS, JS, config e imagens) soma cerca de 120 KB sem compressão, sem fontes externas nem imagens pesadas.

---

## Como trocar o conteúdo pelo `config.json`

Edite o `config.json` e recarregue a página. Nada no HTML/JS precisa mudar.

| Bloco | O que controla |
|---|---|
| `negocio` | Nome, segmento e descrição curta (cabeçalho, rodapé, título da aba). |
| `contato` | Telefone, número do WhatsApp (só dígitos, com 55 + DDD), mensagem padrão do WhatsApp, e-mail e endereço. |
| `tema.cores` | Cores da identidade visual. Cada chave vira uma variável CSS: `primariaEscura` → `--cor-primaria-escura`. |
| `tema.fontes` | Pilhas de fontes para títulos e corpo. |
| `textos` | Títulos e frases das seções (hero, serviços, avaliações, contato, confirmação…). |
| `agenda.horarioSemanal` | Abertura, fechamento e pausas de cada dia. Use `null` para dia fechado. |
| `agenda.intervaloEntreAtendimentosMinutos` | Folga de preparo entre um cliente e outro. |
| `agenda.passoDaGradeMinutos` | De quanto em quanto tempo os horários são oferecidos (ex.: 30 → 09:00, 09:30…). |
| `agenda.antecedenciaMinimaMinutos` | Quanto tempo antes é possível agendar para hoje. |
| `agenda.diasDisponiveisAFrente` | Até quantos dias no futuro a agenda abre. |
| `agenda.datasFechadas` | Feriados e folgas (`"AAAA-MM-DD"`). |
| `agenda.ocupacoesSimuladas` | Horários já "ocupados" para a demo (ver abaixo). |
| `servicos` | Lista de serviços: `id`, `nome`, `descricao`, `duracaoMinutos`, `preco`. |
| `avaliacoes` | Depoimentos fictícios: `nome`, `servico`, `nota` (1–5) e `texto`. |
| `mapa` | Caminho da imagem do mapa e sua descrição (texto alternativo). |
| `admin.senhaDemo` | Senha da área administrativa de demonstração. |

**Ocupações simuladas:** são definidas por "dia de funcionamento" relativo a hoje (`0` = hoje, se aberto; `1` = próximo dia aberto; …), para que a demo sempre tenha horários ocupados, em qualquer data em que for apresentada. Use `"diaInteiro": true` para lotar um dia inteiro.

**Depois de trocar as cores**, rode `node ferramentas/contraste.js` para confirmar que tudo continua no contraste mínimo WCAG AA.

**Para regenerar as capturas de tela:** `node ferramentas/capturas.mjs` (usa o Edge ou o Chrome instalado, em modo invisível). O mesmo script confere que nenhuma página gera erro ou aviso no console e testa as regras de agenda e o arquivo `.ics`.

---

## Como funciona o agendamento (simulado)

- Os horários livres são calculados no navegador a partir do `config.json`: expediente do dia, pausas, duração do serviço, intervalo entre atendimentos, datas fechadas, ocupações simuladas e pedidos já salvos.
- Um atendimento só é oferecido se **começa e termina dentro do expediente**, **não cruza a pausa** e **respeita o intervalo** antes e depois de outros atendimentos.
- Datas passadas, horários de hoje que já passaram (mais a antecedência mínima) e dias fechados ficam bloqueados.
- Antes de gravar, o horário é conferido de novo; se tiver sido ocupado nesse meio-tempo, a pessoa volta para escolher outro.
- Modelo da demo: **um profissional atende um cliente por vez**. Horários usam o fuso do navegador.

## Acessibilidade e qualidade

- Contraste WCAG AA conferido por script (`ferramentas/contraste.js`) para textos, botões e bordas de campos.
- Formulários com rótulos, dicas, mensagens de erro claras ligadas ao campo (`aria-describedby`/`aria-invalid`); o erro aparece ao sair do campo e some assim que é corrigido.
- Navegação completa por teclado: link "Pular para o conteúdo", menu fecha com Esc, calendário navegável com setas, Home/End e PageUp/PageDown, foco movido para o título de cada etapa, avisos para leitores de tela.
- Respeita "reduzir movimento" do sistema. Áreas de toque de no mínimo 44 px.
- Testado em 1280, 768 e 375 px de largura, sem erros no console.

---

## O que é fictício ou provisório

| Item | Situação |
|---|---|
| **Nome do negócio** | "Estúdio Exemplo" é **placeholder** — o nome real não foi informado. Troque em `negocio.nome`. |
| Logotipo | Não há logo: usa a inicial do nome em um quadrado colorido. Pendente da identidade visual do cliente. |
| Cores e fontes | Paleta provisória (verde-petróleo + terracota) e fontes do sistema. Pendente da identidade do cliente. |
| Serviços, preços e horários | Inventados, de um estúdio de beleza genérico. |
| Telefone / WhatsApp | `(00) 00000-0000` / `5500000000000` — **número inválido de propósito**. O botão de WhatsApp abre o site do WhatsApp, que avisará que o número não existe. |
| E-mail | `contato@estudio.example` — domínio reservado para exemplos, não entrega mensagens. |
| Endereço | Rua das Amostras, Bairro Fictício, Cidade Exemplo – UF, CEP 00000-000. |
| Mapa | Imagem ilustrativa, não é um mapa real. |
| Avaliações | Três depoimentos com nomes inventados (Marina T., Rogério A., Lúcia P.). |
| Ocupações da agenda | Simuladas para a demo. |
| Senha do admin | `demo2026`. **Não protege nada:** fica no `config.json`, que qualquer pessoa pode abrir. |
| Pedidos e mensagens | Ficam só no `localStorage` do navegador usado; outra pessoa/aparelho não os vê. |

Veja em **[PRODUCAO.md](PRODUCAO.md)** o que ficou de fora e o que seria necessário para colocar em produção.
