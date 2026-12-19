# O que ficou de fora e o que é preciso para produção

🇧🇷 Português · [🇺🇸 English](PRODUCAO.en.md)

A demo prova a experiência do cliente final. Para virar um produto em uso, faltam as peças abaixo.

## 1. Backend real (obrigatório)

Hoje tudo roda no navegador; os pedidos ficam no `localStorage` de cada aparelho.

- **API e banco de dados** (ex.: Node/Express, Python/FastAPI ou PHP + PostgreSQL/MySQL; ou um BaaS como Supabase/Firebase) para guardar serviços, agenda, clientes e pedidos.
- **Cálculo de horários no servidor**, com **trava contra agendamento duplo** (transação ou restrição única no banco). Hoje dois visitantes poderiam pegar o mesmo horário.
- **Fuso horário fixo do negócio** (ex.: `America/Sao_Paulo`), em vez do fuso do navegador.
- **Login de verdade no painel** (senha com hash, sessão segura, HTTPS, limite de tentativas) e níveis de acesso. A senha da demo está no `config.json` e não protege nada.
- **Painel completo:** confirmar, remarcar e cancelar; bloquear horários; cadastrar folgas; editar serviços e preços sem mexer em arquivo.
- **Vários profissionais/salas** com agendas próprias (a demo considera um atendimento por vez).
- **Cancelamento e remarcação pelo próprio cliente** (link seguro no e-mail/WhatsApp), com regras de prazo.
- **Proteção contra spam e abuso:** CAPTCHA invisível ou honeypot e limite de requisições por IP.
- **Hospedagem com HTTPS**, domínio próprio, backups automáticos e monitoramento de erros.

## 2. Pagamento (opcional, conforme o negócio)

- Sinal ou pagamento antecipado via **Pix, cartão ou link de pagamento** (ex.: Mercado Pago, PagSeguro, Stripe, Asaas).
- Confirmação automática por webhook, política de reembolso e no-show, emissão de recibo/nota fiscal.
- Nenhum dado de cartão passa pelo nosso servidor (checkout do provedor), para não exigir certificação PCI.

## 3. Envio de e-mail e SMS/WhatsApp

- **E-mail transacional** de confirmação, lembrete e cancelamento (ex.: Amazon SES, Resend, SendGrid), com domínio autenticado (SPF, DKIM, DMARC) para não cair no spam.
- **Lembretes por WhatsApp ou SMS** 24 h / 2 h antes. WhatsApp automático exige a **API oficial do WhatsApp Business** (Meta ou um parceiro como Twilio/Zenvia), com modelos de mensagem aprovados e custo por conversa.
- Formulário de contato enviando para o e-mail do negócio (hoje fica só no navegador).

## 4. Integração com Google Agenda

- Hoje: o cliente baixa um `.ics` e adiciona ao próprio calendário (funciona com Google, Outlook e Apple).
- Produção: **sincronização em duas vias** com a agenda do negócio via Google Calendar API (OAuth): novos pedidos viram eventos, e compromissos marcados direto no Google bloqueiam horários no site. Alternativa: Microsoft Graph para Outlook.
- Links "Adicionar ao Google Agenda" e "Adicionar ao Outlook" além do `.ics`.

## 5. LGPD (Lei 13.709/2018)

- **Política de privacidade** publicada: quais dados são coletados (nome, telefone, e-mail, observações), para quê, por quanto tempo, com quem são compartilhados (e-mail, WhatsApp, pagamento, hospedagem).
- **Base legal** definida (execução de contrato para o agendamento; consentimento separado e opcional para marketing). A caixa de aceite da demo é ilustrativa.
- **Mínimo de dados** e **prazo de retenção** (ex.: apagar ou anonimizar pedidos antigos após X meses).
- **Direitos do titular:** canal para acesso, correção e exclusão dos dados; identificação do encarregado (DPO) ou contato responsável.
- **Segurança:** HTTPS, banco com acesso restrito, senhas com hash, registro de acessos ao painel, contratos com os fornecedores (operadores).
- **Observações de saúde** (alergias etc.) podem ser dados sensíveis: avaliar se o campo é necessário e tratá-lo com cuidado extra.
- Aviso de cookies apenas se houver cookies não essenciais (ex.: análise de tráfego).

## 6. Conteúdo e marca (pendências do cliente)

- Nome real do negócio, logotipo, cores e fontes da marca.
- Fotos reais do espaço e dos serviços (otimizadas em WebP/AVIF, com tamanhos responsivos).
- Serviços, preços, durações e horários reais; endereço e **mapa real** (Google Maps/OpenStreetMap embutido ou imagem estática da API).
- Telefone e WhatsApp reais; avaliações reais (com autorização) ou integradas ao Google Meu Negócio.

## 7. Outros itens fora do escopo da demo

- SEO local: dados estruturados `LocalBusiness` (schema.org), `sitemap.xml`, metatags Open Graph para compartilhamento.
- Análise de acessos (ex.: Plausible ou GA4, respeitando a LGPD) e funil de conversão do agendamento.
- Testes automatizados (unitários das regras de agenda e ponta a ponta do fluxo), auditoria de acessibilidade com leitor de tela real (NVDA/VoiceOver).
- Painel em PWA para o dono do negócio receber notificações no celular.
- Termos de uso e política de cancelamento visíveis antes de confirmar.
