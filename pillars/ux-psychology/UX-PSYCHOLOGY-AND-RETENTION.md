# 🧠 PILAR 5: UX PSYCHOLOGY, RETENÇÃO & PERSUASÃO ÉTICA

> **Versão:** 2.0.0 (Setembro 2026)
> **Status:** Normativo
> **Base científica:** Cialdini (Influência), Nielsen Norman Group, BJ Fogg (Fogg Behavior Model)

---

## 1. Os 3 Motores de Retenção em 2026

Retenção não é sobre "hooks infinitos" (dark patterns). É sobre entregar valor rápido.

```
MOTOR 1: Momento "Aha!" Rápido
  → Usuário experimenta o valor CENTRAL do produto em < 60 segundos
  → Reduce o tempo para o primeiro sucesso (TTFV — Time to First Value)

MOTOR 2: Redução de Carga Cognitiva
  → Cada tela tem UMA ação primária clara
  → Formulários progressivos (não mostrar tudo de uma vez)
  → Feedback imediato a cada ação (< 100ms visual)

MOTOR 3: Confiança como Produto
  → Transparência sobre dados coletados (LGPD)
  → Explicar por que cada informação é solicitada
  → Defaults honestos (opt-out visível)
```

---

## 2. Técnicas de Persuasão Ética (Cialdini Aplicado)

### 2.1. Reciprocidade
- Oferecer valor genuíno ANTES de pedir ação (email, cadastro, pagamento)
- Exemplos: checklist gratuito, trial sem cartão, preview de funcionalidade premium
- ❌ Proibido: Forçar cadastro antes de mostrar qualquer valor

### 2.2. Social Proof (Prova Social)
- Mostrar contadores reais de usuários/vendas (nunca inflados)
- Depoimentos com foto, nome completo e contexto verificável
- "Fulano de [Cidade] comprou há 5 minutos" — APENAS se verdadeiro
- ❌ Proibido: Contadores falsos, depoimentos genéricos sem identidade

### 2.3. Autoridade
- Certificações, prêmios e associações reais e verificáveis
- Expertise demonstrada em conteúdo (não apenas declarada)
- ❌ Proibido: "Especialistas recomendam" sem nomear quem

### 2.4. Escassez e Urgência (com Ética)
- Estoques reais: "3 unidades disponíveis" (baseado em dado real)
- Prazo de oferta: "Promoção até sexta-feira" (data real)
- ❌ Proibido: Countdown timers que reiniciam ao recarregar a página

### 2.5. Compromisso e Consistência
- Micro-compromissos progressivos (ex: "Qual é sua maior dificuldade?")
- Gamificação baseada em progresso real (barra de completude do perfil)
- ❌ Proibido: Sunk-cost manipulation ("Você já investiu tanto...")

---

## 3. As 10 Heurísticas de Nielsen (Checklist Obrigatório)

| # | Heurística | Verificação Prática |
|---|---|---|
| 1 | Visibilidade do status do sistema | Feedback < 100ms para toda ação; loading states visuais |
| 2 | Correspondência com o mundo real | Linguagem do usuário, não jargão técnico |
| 3 | Controle e liberdade do usuário | Botão "Desfazer" em ações destrutivas; escape fácil |
| 4 | Consistência e padrões | Um componente = um comportamento em toda a interface |
| 5 | Prevenção de erros | Validação em tempo real; confirmação antes de deletar |
| 6 | Reconhecimento em vez de recordação | Itens recentes visíveis; contexto sempre presente |
| 7 | Flexibilidade e eficiência | Atalhos de teclado; ações frequentes acessíveis |
| 8 | Design estético e minimalista | Uma ação primária por tela; hierarquia clara |
| 9 | Ajuda no reconhecimento/recuperação de erros | Mensagens de erro em linguagem humana + como resolver |
| 10 | Ajuda e documentação | Tooltips contextuais; documentação acessível de dentro do app |

---

## 4. Psicologia de Cores por Contexto

| Cor | Emoção/Gatilho | Uso Correto | Uso Incorreto |
|---|---|---|---|
| Vermelho/Laranja | Urgência, energia, ação | CTAs de conversão, alertas, preços promocionais | Backgrounds de tela inteira, botões secundários |
| Verde | Sucesso, segurança, permissão | Confirmações, status "ativo", preço abaixo do esperado | Alertas de erro |
| Azul | Confiança, calma, profissionalismo | Links, elementos de navegação, bancos/fintech | Botões de ação urgente |
| Amarelo | Atenção, cuidado | Alertas de aviso (não erro), destaques informativos | Texto longo (legibilidade baixa) |
| Roxo/Violeta | Criatividade, luxo, premium | Badges de produto premium, elementos de destaque | UI de trabalho/ferramenta (distração) |
| Preto/Escuro | Autoridade, elegância, foco | Ferramentas de trabalho, modo noturno, luxury brands | Apps de saúde, interfaces para crianças |

---

## 5. Fluxo de Onboarding de Alto Impacto

```
PASSO 1 — Welcome Screen (máx. 3 segundos de duração)
  Mensagem: "O que você vai conseguir aqui"
  NÃO: Lista de funcionalidades técnicas
  SIM: Resultado que o usuário vai obter

PASSO 2 — Pergunta de Segmentação (1 pergunta, max 4 opções)
  "O que melhor descreve você?"
  Adaptará a experiência e aumentará a relevância percebida

PASSO 3 — Micro-Compromisso (1 ação fácil)
  Ex: "Configure seu perfil em 30 segundos"
  Gera comprometimento e reduz taxa de abandono

PASSO 4 — Primeiro Sucesso (TTFV < 5 minutos)
  Guiar até a ação que entrega o valor central
  Celebrar: animação de sucesso, mensagem positiva

PASSO 5 — Habituação (loop de retorno)
  Notificação de progresso/conquista após 24h
  Email de "próximo passo" após 48h sem retorno
```

---

## 6. Métricas de UX que Importam (2026)

| Métrica | Fórmula/Ferramenta | Meta Típica |
|---|---|---|
| TTFV (Time to First Value) | Tempo até 1ª ação de valor | < 5 minutos |
| Task Completion Rate | Tarefas concluídas / Tentativas | > 85% |
| Error Rate | Erros / Ações totais | < 5% |
| System Usability Scale (SUS) | Questionário 10 perguntas (0-100) | > 68 (acima da média) |
| Net Promoter Score (NPS) | % Promotores - % Detratores | > 40 |
| Feature Adoption Rate | Usuários que usam feature / Total | > 30% em 30 dias |
| Session Duration | Analytics | Depende do produto |
| Rage Clicks | Hotjar/FullStory | < 2% das sessões |

---

## 7. Dark Patterns — Lista de Proibições Absolutas (LGPD/GDPR)

Os seguintes padrões são ilegais no Brasil (LGPD) e na Europa (GDPR), e proibidos pelo USEF:

- ❌ **Roach Motel:** Fácil de entrar, difícil de sair (ex: cancelamento em 12 passos)
- ❌ **Confirmshaming:** "Não, prefiro perder dinheiro" como opção de recusa
- ❌ **Hidden Subscription:** Teste gratuito que cobra sem aviso claro
- ❌ **Privacy Zuckering:** Configurações de privacidade confusas que induzem ao compartilhamento
- ❌ **Misdirection:** Botão chamativo para opção que beneficia a empresa, botão tênue para a que beneficia o usuário
- ❌ **Countdown falso:** Timer que reinicia ao atualizar a página
- ❌ **Pre-checked boxes:** Caixas de opt-in pré-marcadas para newsletters/publicidade
