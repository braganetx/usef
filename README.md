# 🌐 USEF — Universal Software Engineering Framework
## Unified Operating System for Spec-Driven AI Engineering, Token Unit Economics & M&A Auditing

> **Language:** **English** | [Português (Brasil)](README.pt-BR.md)

> **Mission:** Empower human engineering teams and autonomous AI agents (LLMs) to design, specify, build, audit, and migrate software with mathematical precision, bidirectional traceability, financial viability, and zero readiness hallucinations.

[![Standard](https://img.shields.io/badge/Architecture-Specification--Driven-blue.svg)](#)
[![Constitution](https://img.shields.io/badge/Norm-CONSTITUTION.md%20(19%20Articles)-red.svg)](CONSTITUTION.md)
[![Agent Protocol](https://img.shields.io/badge/Protocol-AGENTS.md-green.svg)](AGENTS.md)
[![CLI Version](https://img.shields.io/badge/CLI-v2.3.0-orange.svg)](docs/CLI-REFERENCE.md)
[![IV&V Status](https://img.shields.io/badge/IV%26V%20Audit-DO--178C%20Level%20A-success.svg)](pillars/audit/scripts/pog_scanner.py)
[![Empirical Base](https://img.shields.io/badge/Reference-Reversa%20arXiv%3A2605.18684v1-purple.svg)](https://arxiv.org/abs/2605.18684)
[![License: Elastic 2.0](https://img.shields.io/badge/License-Elastic%202.0-yellow.svg)](LICENSE)

---

## ⚡ 60-Second Quick Start

Try USEF immediately on any repository without changing your workflow:

```bash
# Option 1: Install globally from source
git clone https://github.com/braganetx/usef.git
cd usef && npm link

# 1) Audit an existing codebase (anti-patterns, secrets, licenses, SBOM, orphan code)
usef audit scan /path/to/your/project

# 2) Validate a SaaS/AI product idea in Markdown before writing code (COGS & token margins)
usef product eval idea.md

# 3) Initialize unified AI agent governance (.usef/ + multi-IDE rules & skills)
usef init /path/to/your/project
```

Or simply open **Cursor, Claude Code, Windsurf, Antigravity, or Cline** and prompt:

```text
Use the USEF framework in this project (run `usef init .`).
```

### What happens automatically on `usef init .`
1. Instantiates `.usef/` with `USEF_CONTEXT.md` (~2.5k-token epistemic core), `USEF_AGENTS.md`, and `HANDOFF.md`.
2. Generates `.clinerules`, `GEMINI.md`, `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, and `.github/copilot-instructions.md` from a **single source of truth** (`cli/templates/LLM_RULES.md`) and installs 12 skills into `.claude/skills/` and `.agents/skills/`.
3. Enforces the **19 Constitutional Laws** (Session Hygiene, Context Rot Prevention, Zero-Trust Guardrails) and the **4-State Epistemic Protocol** (`CONFIRMED`, `INFERRED`, `GAP`, `NOT_VERIFIABLE`).

---

## 🔄 The Tripartite Architecture (3 Pillars)

USEF unifies **three critical dimensions** of the software lifecycle into a single CLI and governance system:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               USEF OPERATING SYSTEM (Tripartite)                       │
├──────────────────────────┬──────────────────────────────┬──────────────────────────────┤
│ 💡 PILLAR 1: PRODUCT/AI  │ ⚙️ PILLAR 2: CORE ENGINEERING│ 🔬 PILLAR 3: DUE DILIGENCE   │
├──────────────────────────┼──────────────────────────────┼──────────────────────────────┤
│ • Sudden-Death Filters   │ • Formal Elicitation (REQ)   │ • Automated POG Scanner      │
│ • Unit Economics (>=75%) │ • DDD Domain Modeling        │ • Secret Leak Detection      │
│ • Dynamic Engine Matrix  │ • BDD & Parity Scenarios     │ • OSS License Compliance     │
│ • 7-Day Validation Track │ • Dynamic Test Matrix        │ • 12 M&A Checklists          │
│ • Change Mgmt (GMUD)     │ • Bidirectional Traceability │ • 0–100 Objective Scorecard  │
└──────────────────────────┴──────────────────────────────┴──────────────────────────────┘
```

1. **[Pillar 1: Product & Unit Economics](pillars/product/)**: Prevents building unviable AI products using 4 Sudden-Death Filters, an LLM token/COGS simulator (requiring Gross Margin $\ge 75\%$), and dynamic model routing.
2. **[Pillar 2: Core Software Engineering](framework/)**: Governs end-to-end delivery with 14 cognitive agent roles, formal JSON schemas, executable Gherkin BDD specs, and Context-Rot-proof `HANDOFF.md` sprints.
3. **[Pillar 3: Due Diligence & M&A](pillars/audit/)**: Automates technical auditing, anti-pattern (*POG*) detection, anti-slopsquatting dependency verification, CycloneDX SBOM generation, and dead/orphan code checks.

---

## 🧰 Essential CLI Commands

```bash
# 1. Evaluate a product idea from Markdown (viability, token COGS, engineering sizing)
usef product eval idea.md
usef product economics --ticket 350 --modelo deepseek-v3

# 2. Initialize & sync unified AI governance (.usef/, multi-IDE rules, skills)
usef init /path/to/project
usef update [dir]
usef update --check                          # Exits 1 on drift or manual edits

# 3. Sprint Handoff Protocol (Context Rot Prevention — Article XVII)
usef handoff status [dir]
usef handoff next [dir]                      # Generates lean prompt for a clean session
usef handoff create [dir]

# 4. Legacy Reverse Engineering (SDD Reverse Parity)
usef reversa analyze .                       # 8-agent excavation pipeline
usef reversa forward .                       # BDD/TDD-driven evolution
usef reversa soul .                          # Displays business invariants (SOUL.md)

# 5. Effort Sizing, Refactoring & Causal Debugging
usef dev pricing .
usef dev debug triage "<error>"
usef dev refactor analyze .
usef dev docs .                              # Interactive HTML portal (.usef/reports/portal.html)

# 6. Full M&A & Zero-Trust Audit Pipeline (DO-178C Level A + NIST SP 800-218A + SLSA)
usef audit full .                            # 8-stage pipeline (POG + Secrets + Licenses + Tests + Deps + RTM + Orphan)
usef audit scan .                            # 12 anti-patterns & Python AST scanner
usef audit test .                            # Executes real project tests
usef audit visual .                          # Playwright visual regression & WCAG 2.2
usef audit deps .                            # Anti-slopsquatting lockfile verification
usef audit sbom .                            # Generates CycloneDX SBOM (.usef/reports/sbom.json)
usef audit orphan . --strict                 # Orphan & dead code detection
usef audit rtm . --verify                    # Bidirectional Traceability Matrix (ISO 29148)
```

---

## 🧠 Surgical Context Engine (Anti-"Lost in the Middle")

> [!IMPORTANT]
> LLMs suffer attention degradation when overloaded with giant prompts. USEF enforces **strict token budgets per phase**:

| Operational Phase | CLI Command | Injected Payload | Token Budget |
|---|---|---|---|
| **Product Validation** | `usef context product` | `CONSTITUTION` + `FILTRO-MORTE-SUBITA` + `SCORECARD` | $\le \mathbf{3,500}$ tokens |
| **Planning / Architecture** | `usef context plan [mode]` | `CONSTITUTION` + `AGENTS` + Mode `WORKFLOW` | $\le \mathbf{4,500}$ tokens |
| **Task Coding (TDD)** | `usef context task "<name>"` | TDD + Anti-POG rules + Task Contract | $\le \mathbf{2,800}$ tokens |
| **Due Diligence & M&A** | `usef context audit` | Audit Constitution Articles + `SCORING_GUIDE` + `MASTER_CHECKLIST` | $\le \mathbf{4,500}$ tokens |

---

## 🧭 Repository Structure

```text
usef/
├── README.md                        ← English entry point
├── README.pt-BR.md                  ← Portuguese (Brazil) documentation
├── CONSTITUTION.md                  ← 19 non-negotiable engineering laws
├── AGENTS.md                        ← Generated LLM rules (`usef compile`)
├── LICENSE                          ← Elastic License 2.0
├── package.json                     ← CLI package manifest (bin: usef)
├── cli/                             ← Node.js CLI engine & templates
├── pillars/
│   ├── product/                     ← Product viability, Sudden-Death Filters & Token Economics
│   ├── reversa/                     ← Legacy reverse engineering & 8 excavation agents
│   └── audit/                       ← M&A Due Diligence, POG scanner, SBOM, license & secret scans
├── framework/                       ← Lifecycle, modes, architecture patterns & quality model
├── agents/                          ← 14 specialized cognitive agent roles
├── templates/                       ← Formal BDD, ADR, Playwright & squad templates
├── schemas/                         ← JSON Schema (Draft-07) validators
├── docs/                            ← Detailed CLI, Human, LLM & Engineering manuals
└── tests/                           ← Unified Node.js (363) + Python (24) test suite
```

---

## 🔬 Scientific & Empirical Foundations

USEF builds on established software engineering and agentic AI research:
1. **Reversa Framework:** *A Reverse Documentation Engineering Framework for Converting Legacy Software into Operational Specifications for AI Agents* (Macedo & Costa, 2026 — [arXiv:2605.18684v1](https://arxiv.org/abs/2605.18684)).
2. **Spec-Driven Development (SpecDD):** Versionable specifications as the single source of truth for agentic coding.
3. **Hexagonal Architecture & DDD:** Infrastructure-agnostic Domain-Driven Design.
4. **SWE-bench & SWE-agent:** Atomic engineering problem-solving with reproducible test evidence.

---

## 📄 License

Distributed under the **Elastic License 2.0 (ELv2)**. See [`LICENSE`](LICENSE) for full terms.

* In short: you are free to use, copy, modify, and use USEF internally (including in commercial organizations), **but you may not provide USEF to third parties as a hosted/managed service or circumvent license/feature restrictions.**
