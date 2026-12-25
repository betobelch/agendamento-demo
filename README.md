<div align="center">

# Agendamento online para pequenos negócios

**Landing page com agenda de verdade para salões, estúdios, clínicas e barbearias: o cliente escolhe serviço, dia e horário em quatro passos, e todo o conteúdo vem de um único `config.json`.**

[![Demo ao vivo](https://img.shields.io/badge/demo-ao%20vivo-0F5C55?style=flat-square)](https://any.bittracos.workers.dev/demos/agendamento/)
![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript%20(ES%20modules)-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![WCAG AA](https://img.shields.io/badge/contraste-WCAG%20AA-2EA043?style=flat-square)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue?style=flat-square)](LICENSE)

🇧🇷 Português · [🇺🇸 English](README.en.md)

**[Abrir a demo](https://any.bittracos.workers.dev/demos/agendamento/)** · senha da área administrativa: `demo2026`

</div>

![Etapa "Data e horário": calendário de dezembro com os dias livres destacados, horários separados por manhã, tarde e noite e o resumo do pedido ao lado](docs/2-data-e-horario.webp)

> **Projeto de demonstração.** O negócio ("Estúdio Exemplo"), as pessoas, os telefones e o endereço são fictícios. Os pedidos ficam salvos só no navegador de quem testa.

## O problema

Pequenos negócios de serviço ainda marcam horário pelo WhatsApp, num vai e vem de mensagens ("tem às 15h?", "não,
só às 17h"). O dono perde tempo respondendo, o cliente desiste no meio da conversa e horários ficam vazios. Os
sistemas de agendamento prontos cobram mensalidade, têm a cara da plataforma e não a do negócio, e quase nunca
respeitam regras simples do dia a dia: pausa para almoço, folga entre um cliente e outro, feriados.

## A solução

Um site completo com agendamento em quatro etapas (serviço → data e horário → dados → confirmação), sem
frameworks e sem dependências, pensado para ser apresentado a clientes e adaptado a cada negócio:

- **Horários livres calculados de verdade:** expediente do dia, pausas, duração de cada serviço, intervalo de preparo entre atendimentos, antecedência mínima, feriados e horários já ocupados. Um atendimento só aparece se começa e termina dentro do expediente e não cruza a pausa.
- **"Próximo horário livre"** calculado na hora, logo na página inicial, com botão para reservar.
- **Proteção contra conflito:** antes de gravar, o horário é conferido de novo; se foi ocupado nesse meio-tempo, a pessoa volta para escolher outro.
- **Validação em tempo real** com máscara de telefone e mensagens de erro ligadas ao campo.
- **Arquivo `.ics`** na confirmação, para o cliente adicionar ao Google Agenda, Outlook ou Apple Calendar.
- **Área administrativa** que lista pedidos e mensagens e permite cancelar (o horário volta a ficar livre).
- **Tudo configurável por um único `config.json`:** nome, contato, cores, fontes, textos, serviços, preços, horário semanal, feriados e depoimentos. Nenhuma linha de HTML ou JavaScript precisa mudar para atender outro cliente.

| | | |
|---|---|---|
| ![Confirmação do agendamento com botão para baixar o arquivo de calendário](docs/4-confirmacao.webp) | ![Área administrativa com a lista de pedidos](docs/5-admin.webp) | ![Três telas do site no celular](docs/6-celular.webp) |

## Tecnologias

| Área | O que foi usado |
|---|---|
| Interface | HTML semântico, CSS com variáveis (as cores do `config.json` viram variáveis CSS), JavaScript puro em módulos ES |
| Regras de agenda | `js/agenda.js`, sem bibliotecas de data |
| Dados da demo | `localStorage` do navegador |
| Calendário | Geração de arquivos `.ics` (iCalendar) |
| Servidor local | Node.js sem dependências (`servidor.js`) |
| Qualidade | Script de contraste WCAG AA e script de capturas que testa as regras da agenda e confere o console (Edge/Chrome headless) |

## Resultado

- **No ar** como demo no portfólio [Bit & Traço](https://any.bittracos.workers.dev/demos/agendamento/).
- **Leve:** o site inteiro (HTML, CSS, JS, config e imagens) tem cerca de 180 KB sem compressão, dos quais 57 KB são as duas fontes, hospedadas no próprio projeto. Sem bibliotecas.
- **Contraste WCAG AA conferido por script** (`ferramentas/contraste.js`) em textos, botões e bordas de campo, inclusive depois de trocar as cores no `config.json`.
- **Regras da agenda testadas automaticamente:** sem horário no passado, domingo fechado, feriado fechado, atendimento dentro do expediente, pausa respeitada e horário ocupado bloqueado. As 6 telas são capturadas em 1280, 768 e 375 px, sem nenhum erro ou aviso no console.
- **Acessível por teclado:** link "Pular para o conteúdo", calendário navegável com setas, Home/End e PageUp/PageDown, foco levado ao título de cada etapa, avisos para leitores de tela, áreas de toque de 44 px e respeito a "reduzir movimento".

## Como rodar

Precisa do [Node.js](https://nodejs.org) (qualquer versão recente). Não há dependências para instalar.

```bash
node servidor.js
# acesse http://localhost:8080
```

No Windows, dá para abrir com dois cliques em `abrir-demo.bat`. Outra porta: `PORT=3000 node servidor.js`
(macOS/Linux) ou `set PORT=3000` antes (Windows). Para mostrar num celular na mesma rede Wi-Fi, defina
`HOST=0.0.0.0` e acesse `http://IP-DO-COMPUTADOR:8080`.

> O servidor é necessário porque o navegador bloqueia a leitura do `config.json` quando a página é aberta direto do disco (`file://`). Nesse caso, a página mostra um aviso explicando como abrir.

Ferramentas de qualidade:

```bash
node ferramentas/contraste.js   # confere o contraste WCAG AA das cores do config
node ferramentas/capturas.mjs   # gera as capturas, testa a agenda e confere o console
```

### Roteiro para apresentar

1. **Início:** mostre o cartão "Próximo horário livre" e clique em **Reservar este horário**.
2. **Agendar:** troque de data no calendário. Dias riscados não têm horários (fechado, feriado, lotado ou passado).
3. **Seus dados:** digite um telefone incompleto para mostrar a validação; depois preencha certo.
4. **Confirmação:** baixe o `.ics` e abra no calendário.
5. **Admin** (link no rodapé, senha `demo2026`): o pedido aparece na lista. Cancele e mostre que o horário volta a ficar livre.

## Como adaptar para um cliente

Edite o `config.json` e recarregue a página.

| Bloco | O que controla |
|---|---|
| `negocio` | Nome, segmento e descrição curta (cabeçalho, rodapé, título da aba) |
| `contato` | Telefone, WhatsApp (55 + DDD), mensagem padrão do WhatsApp, e-mail e endereço |
| `tema.cores` / `tema.fontes` | Cores (cada chave vira uma variável CSS: `primariaEscura` → `--cor-primaria-escura`) e fontes |
| `textos` | Títulos e frases das seções |
| `agenda.horarioSemanal` | Abertura, fechamento e pausas de cada dia (`null` = fechado) |
| `agenda.intervaloEntreAtendimentosMinutos` | Folga de preparo entre um cliente e outro |
| `agenda.passoDaGradeMinutos` | De quanto em quanto tempo os horários são oferecidos |
| `agenda.antecedenciaMinimaMinutos` | Quanto tempo antes é possível agendar para hoje |
| `agenda.diasDisponiveisAFrente` | Até quantos dias no futuro a agenda abre |
| `agenda.datasFechadas` | Feriados e folgas (`"AAAA-MM-DD"`) |
| `agenda.ocupacoesSimuladas` | Horários já ocupados na demo, relativos a hoje (`0` = hoje, `1` = próximo dia aberto…) |
| `servicos` | `id`, `nome`, `descricao`, `duracaoMinutos`, `preco` |
| `avaliacoes` | Depoimentos: `nome`, `servico`, `nota` (1–5) e `texto` |
| `mapa` | Imagem do mapa e texto alternativo |
| `admin.senhaDemo` | Senha da área administrativa de demonstração |

Depois de trocar as cores, rode `node ferramentas/contraste.js`.

## Limites e próximos passos

Esta é uma demo de front-end: os pedidos ficam no `localStorage`, a senha do admin está no `config.json` e não
protege nada, e o modelo considera um profissional atendendo um cliente por vez, no fuso do navegador. Backend com
trava contra agendamento duplo, login real, pagamento, lembretes por e-mail/WhatsApp, sincronização com o Google
Agenda e adequação à LGPD estão detalhados em **[PRODUCAO.md](PRODUCAO.md)**.

<details>
<summary><strong>O que é fictício ou provisório na demo</strong></summary>

| Item | Situação |
|---|---|
| Nome do negócio | "Estúdio Exemplo" é placeholder. Troque em `negocio.nome` |
| Logotipo | Não há logo: usa a inicial do nome num quadrado colorido |
| Cores e fontes | Paleta provisória (verde-petróleo + terracota); fontes Fraunces e Figtree, de licença aberta |
| Serviços, preços e horários | Inventados, de um estúdio de beleza genérico |
| Telefone / WhatsApp | `(00) 00000-0000` / `5500000000000`, inválidos de propósito |
| E-mail | `contato@estudio.example`, domínio reservado para exemplos |
| Endereço e mapa | Rua das Amostras, Cidade Exemplo; o mapa é uma imagem ilustrativa |
| Avaliações | Três depoimentos com nomes inventados |
| Senha do admin | `demo2026`, visível no `config.json` |
| Pedidos e mensagens | Só no `localStorage` do navegador usado |

</details>

## Estrutura

```
index.html            página inicial (landing)
agendar.html          agendamento em 4 etapas
contato.html          formulário de contato + WhatsApp
admin.html            pedidos e mensagens (senha de demo)
config.json           todo o conteúdo editável
css/estilo.css        estilos; cores e fontes em variáveis CSS
fontes/               Fraunces e Figtree (licença SIL OFL)
js/nucleo.js          carrega o config, aplica o tema, monta cabeçalho e rodapé
js/agenda.js          regras de horários livres
js/armazenamento.js   salva pedidos e mensagens no localStorage
js/validacao.js       validação em tempo real e máscara de telefone
js/ics.js             gera o arquivo de calendário (.ics)
js/pagina-*.js        lógica de cada página
capturas/             6 telas × 3 larguras (1280, 768, 375 px)
ferramentas/          capturas, testes da agenda e contraste
servidor.js           servidor local mínimo (sem dependências)
PRODUCAO.md           o que falta para produção
```

## Licença

[MIT](LICENSE).

---

<div align="center">

Feito por **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

</div>
