# 🎨 PILAR 4: DESIGN SYSTEM, MOCKUP & APROVAÇÃO VISUAL

> **Versão:** 2.0.0 (Setembro 2026)
> **Status:** Normativo e Mandatório
> **Aplicação:** Qualquer projeto que envolva interface visual (web, mobile, desktop)

---

## ⚠️ REGRA ABSOLUTA — Gate Obrigatório

> **PROIBIÇÃO TOTAL:** Nenhum agente de IA pode escrever código de interface visual antes que um **mockup interativo** seja **gerado, apresentado e aprovado pelo solicitante humano**.

Esta regra existe por razão empírica: interfaces sem aprovação prévia exigem 3x mais tempo de refatoração.

---

## 1. Processo Mandatório Design-First

```
DISCOVERY (Personas + Jornada)
     │
     ▼
PESQUISA DE REFERÊNCIAS (30min mínimo — Internet obrigatória)
     │
     ▼
CRIAÇÃO DO MOCKUP INTERATIVO (HTML estático ou geração de imagem)
     │
     ▼
APRESENTAÇÃO AO SOLICITANTE
     │
     ▼
CICLO DE ITERAÇÃO (máximo 3 rodadas)
     │
     ▼
APROVAÇÃO FORMAL → .engineering/design/DESIGN-APPROVAL.md
     │
     ▼
[SOMENTE AGORA] IMPLEMENTAÇÃO DE PRODUÇÃO
```

---

## 2. Protocolo de Pesquisa Anti-Clichê (Obrigatório)

Antes de criar qualquer interface, pesquisar e documentar:

- [ ] Tendências visuais 2026 para o nicho específico
- [ ] Paletas reais dos líderes de mercado (não inventar)
- [ ] Fontes recomendadas: Inter, Geist, IBM Plex Sans (não Outfit/Poppins/Plus Jakarta automaticamente)
- [ ] Componentes existentes: shadcn/ui, Radix, Park UI, Origin UI
- [ ] 3+ screenshots de interfaces reais bem-avaliadas do nicho

### Checklist Anti-Clichê de IA (Violações Proibidas)

| Padrão Proibido | Substituto Autêntico |
|---|---|
| Paleta #6366f1 (indigo) + #06b6d4 (cyan) Tailwind-padrão | Cor de acento única do nicho real |
| Múltiplos gradientes radiais no background | Background sólido + máximo 1 gradiente sutil |
| border-radius: 16px em tudo | Raio contextual por tipo de componente |
| Outfit/Poppins/Plus Jakarta como padrão automático | Inter (ferramentas), Geist (tech), Fraunces (editorial) |
| 5+ cores de acento simultâneas | 1 acento + success/danger/warning + neutros |
| Glassmorphism em todos os cards | Glassmorphism apenas em elementos sobre backgrounds vivos |
| Animações bounce excessivas em tudo | Micro-animações cirúrgicas apenas em pontos de conversão |
| Padding uniforme 24px em tudo | Escala semântica de espaçamento (4, 8, 12, 16, 24, 32, 48, 64) |

---

## 3. Criação de Mockup

### Opção A — Geração de Imagem (mais rápido)
Use generate_image com prompt detalhado: paleta exata, layout, contexto (SaaS dashboard, landing page, etc.)
Peça aprovação da imagem antes de codar.

### Opção B — HTML Estático Mockup (interativo)
Arquivo mockup.html com:
- Componentes visuais sem lógica
- Design system completo (tokens CSS)
- Estados: Default, Hover, Loading, Error, Success
- Servido com: python3 -m http.server

### O Mockup DEVE incluir:
- [ ] Tela principal (estado default)
- [ ] Estados vazios (empty states) e de erro
- [ ] Layout mobile E desktop
- [ ] Paleta de cores documentada (hex codes)
- [ ] Tipografia (família, pesos, tamanhos)
- [ ] Componentes-chave: botões, inputs, cards, navegação

### Registro de Aprovação (OBRIGATÓRIO)
```
.engineering/design/DESIGN-APPROVAL.md:
- Data de Aprovação
- Aprovado por (nome)
- Paleta Aprovada (hex codes)
- Fontes Aprovadas
- Observações
- Status: APROVADO PARA IMPLEMENTAÇÃO
```

---

## 4. Design Tokens — Arquitetura de 3 Camadas

```css
/* CAMADA 1 — Primitivos (não usar diretamente) */
--color-brand-500: #ff6b00;
--space-4: 4px;

/* CAMADA 2 — Alias Semântico */
--color-action: var(--color-brand-500);

/* CAMADA 3 — Componente (uso no CSS) */
.btn { background: var(--color-action); }
```

### Tokens Mínimos Obrigatórios
```css
:root {
  /* Fundos */
  --bg-base; --bg-surface; --bg-elevated; --bg-overlay;
  /* Bordas */
  --border-subtle; --border-default; --border-strong;
  /* Texto */
  --text-primary; --text-secondary; --text-disabled; --text-inverse;
  /* Ações */
  --color-action; --color-action-hover; --color-action-muted;
  /* Estados */
  --color-success; --color-warning; --color-danger; --color-info;
  /* Espaçamento (escala 4px) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px; --space-16: 64px;
  /* Raio */
  --radius-sm: 4px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px;
  /* Tipografia */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

---

## 5. Responsividade Mobile-First (Mandatório)

**Princípio:** Todo CSS começa pelo mobile. Desktop é aprimoramento progressivo.

```css
/* CORRETO — Mobile-first */
.container { padding: 16px; }
@media (min-width: 640px)  { .container { padding: 24px; } }
@media (min-width: 1024px) { .container { max-width: 1200px; } }

/* PROIBIDO — Desktop-first */
.container { max-width: 1200px; padding: 32px; }
@media (max-width: 768px) { .container { padding: 16px; } }
```

**Breakpoints Canônicos USEF:**
| Token | Tamanho | Alvo |
|---|---|---|
| sm | 640px | Tablets pequenos, smartphones paisagem |
| md | 768px | Tablets |
| lg | 1024px | Laptops |
| xl | 1280px | Desktops |
| 2xl | 1536px | Monitores wide |

**Teste mínimo obrigatório:** 375px, 768px, 1440px.

---

## 6. Dark Mode — Além da Inversão

Dark mode em 2026 é expectativa básica, não diferencial.

- Evitar preto puro (#000000) — causa fadiga visual em telas LCD
- Definir dark mode por tokens de componente, não inversão global
- Usar CSS `prefers-color-scheme` + override manual sempre
- Testar em OLED (preto absoluto é OK) e LCD (usar #0a0a0a ou #111111)

---

## 7. Referências de Design Autêntico (2026)

**Ferramentas de referência para pesquisa:**
- dribbble.com (filtrar por "2026 trends")
- mobbin.com (patterns de apps reais)
- screenlane.com (inspiração mobile)
- pageflows.com (fluxos completos)

**Paletas de nicho por setor:**
- E-commerce/Marketplace: Laranja (#ff6b00), Vermelho (#e31e3f)
- Fintech/Banking: Azul Marinho (#1a3a5c), Verde (#00b37e)
- SaaS/Tools: Neutro escuro + 1 acento funcional
- Health/Bem-estar: Verde suave (#2ec4b6), Azul calmo (#4a90d9)
- Gaming/Entertainment: Gradientes vibrantes, tipografia expressiva
