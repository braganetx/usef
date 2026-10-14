# 🏃 PILAR 6: GESTÃO ÁGIL, PRODUCT OWNER & ENTREGAS INCREMENTAIS

> **Versão:** 2.0.0 (Setembro 2026)
> **Metodologias Base:** Scrum, Shape Up (Basecamp), Kanban híbrido
> **Filosofia:** Outcome > Output. Valor entregue > Tickets fechados.

---

## 1. O Role do Product Owner em 2026

O PO não é um gerente de backlog. É um **guardião de valor**: garante que cada linha de código entregue impacto mensurável para o usuário real.

**Responsabilidades Chave:**
- Definir e comunicar a visão do produto de forma clara
- Priorizar o backlog por **valor de negócio**, não por facilidade técnica
- Ser o "veto" final em trade-offs de escopo
- Medir sucesso por outcomes (conversão, retenção, NPS), não output (features lançadas)

---

## 2. User Stories — Padrão USEF

### Formato Mandatório
```
Como [PERSONA específica],
Quero [AÇÃO concreta],
Para [RESULTADO de negócio mensurável].

CRITÉRIOS DE ACEITE:
  DADO [contexto/estado inicial]
  QUANDO [ação do usuário]
  ENTÃO [resultado esperado e mensurável]

DEFINIÇÃO DE PRONTO (DoD):
  [ ] Código implementado e revisado
  [ ] Testes unitários passando (cobertura > 80%)
  [ ] Testes E2E cobrindo o caminho principal
  [ ] Documentação atualizada
  [ ] Design aprovado pelo PO
  [ ] Sem regressões no build de CI/CD
```

### Checklist INVEST para User Stories
- **I**ndependente: pode ser desenvolvida sem depender de outra story
- **N**egociável: não é um contrato rígido, pode ser ajustada
- **V**aliosa: entrega valor mensurável ao usuário ou negócio
- **E**stimável: a equipe consegue estimar o esforço
- **S**mall: cabe em um sprint (máximo 5 dias de trabalho)
- **T**estável: possui critérios de aceite objetivos e verificáveis

---

## 3. Cerimônias Ágeis — Guia Prático

### Sprint Planning (2-4 horas, início do sprint)
1. Revisão da velocidade histórica da equipe
2. PO apresenta as top stories com critérios claros
3. Equipe estima (planning poker ou t-shirt sizing)
4. Definir Sprint Goal: "No final deste sprint, o usuário conseguirá [X]"
5. Quebrar stories em tasks técnicas de no máximo 1 dia

### Daily Stand-up (15 minutos, todo dia)
- **Formato anti-status-report:** Foco no GOAL do sprint, não em tarefas individuais
- 3 perguntas: O que avancei para o Sprint Goal? O que vou avançar hoje? Há algum bloqueio?
- Bloqueios são resolvidos DEPOIS do stand-up, não durante

### Sprint Review (1-2 horas, fim do sprint)
- Demonstrar software FUNCIONANDO (não slides)
- Colher feedback real de stakeholders e usuários
- Atualizar métricas de outcome (não de output)

### Sprint Retrospective (1 hora, fim do sprint)
- Formato: Start / Stop / Continue
- 1-3 ações de melhoria concretas por retro
- Acompanhar ações da retro anterior

---

## 4. Priorização de Backlog — Matriz RICE

Para cada item, calcular:
```
RICE Score = (Reach × Impact × Confidence) / Effort

Reach:       Quantos usuários são impactados por sprint?
Impact:      0.25 (mínimo) → 0.5 → 1 (médio) → 2 → 3 (máximo)
Confidence:  100% (alta certeza) → 80% → 50% (baixa)
Effort:      Pessoa-meses de trabalho

Exemplo:
  Nova feature X:  (500 × 2 × 0.8) / 2 = 400
  Bug Y crítico:   (2000 × 3 × 1.0) / 0.5 = 12000  ← Prioridade maior
```

---

## 5. Gestão de Dívida Técnica

### Regra 20% (Boy Scout Rule)
- Reservar 20% de cada sprint para dívida técnica e refatoração
- Nunca acumular por mais de 3 sprints consecutivos
- Registrar dívida técnica como item de backlog com impacto documentado

### Critérios para Priorizar Dívida
1. Bloqueia novas features? → Urgente
2. Causa instabilidade em produção? → Crítico
3. Aumenta o tempo de onboarding de novos devs? → Moderado
4. É apenas "feiura de código"? → Baixo (resolver em oportunidade)

---

## 6. Definition of Done (DoD) Universal USEF

Todo item de backlog é "Done" somente quando:
- [ ] Código implementado, revisado e merged na branch principal
- [ ] Testes automatizados passando: unit + integration + E2E (caminho principal)
- [ ] Sem violações de POG (zero print(), zero segredos, zero gambiarras)
- [ ] Acessibilidade: sem violações críticas (axe-core)
- [ ] Responsividade: testado em 375px, 768px e 1440px
- [ ] Documentação atualizada (README, API docs, CHANGELOG)
- [ ] Deploy em ambiente de staging validado
- [ ] PO ou solicitante validou a entrega

---

## 7. Roadmap de Produto — Formato NOW / NEXT / LATER

```
NOW (Sprint Atual — Comprometido)
├── [x] Feature A (Em andamento)
├── [ ] Feature B (A iniciar)
└── [ ] Bug crítico C (Urgente)

NEXT (Próximo Sprint — Planejado)
├── Feature D (Refinada, estimada, pronta)
├── Feature E (Refinada, estimada, pronta)
└── Dívida Técnica F

LATER (Backlog — Apenas direção)
├── Ideia G (Validar hipótese antes)
├── Integração H (Depende de parceiro)
└── Melhoria I (Baixa prioridade atual)
```
