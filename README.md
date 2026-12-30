# USEF — Universal Software Engineering Framework

**English** | [Português (Brasil)](README.pt-BR.md)

[![CLI Version](https://img.shields.io/badge/CLI-v2.3.0-orange.svg)](docs/CLI-REFERENCE.md)
[![License: Elastic 2.0](https://img.shields.io/badge/License-Elastic%202.0-yellow.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-387%20passing%20(Node%20%2B%20Python)-brightgreen.svg)](tests/run_all_tests.js)

USEF is a CLI and spec-driven governance framework for AI-assisted software engineering. It combines three practical workflows in one tool:

1. **Product & Token Unit Economics:** Evaluate a Markdown product spec (`usef product eval`) for LLM token COGS, gross margin ($\ge 75\%$), and thin-wrapper risks before writing code.
2. **Multi-IDE Agent Governance & Handoff:** Generate rules and skills for Claude Code, Cursor, Cline, Gemini/Antigravity, GitHub Copilot, and `AGENTS.md` from a single source of truth (`cli/templates/LLM_RULES.md`), and prevent context rot across sessions with `HANDOFF.md`.
3. **Codebase & M&A Auditing:** Run static anti-pattern/AST checks, secret leak scans, OSS license compliance, dependency lockfile verification (anti-slopsquatting), CycloneDX SBOM generation, and orphan-code detection.

---

## Quick Start

```bash
# Run directly with npx
npx @braganetx/usef audit scan /path/to/project

# Or install globally
npm install -g @braganetx/usef

# 1. Run a static anti-pattern & AST scan on any repository
usef audit scan /path/to/project

# 2. Check token unit economics & viability from a Markdown spec
usef product eval idea.md

# 3. Initialize .usef/ governance, multi-IDE rules, and skills
usef init /path/to/project
```

To activate inside **Cursor, Claude Code, Windsurf, Antigravity, or Cline**, run `usef init .` and point your agent to `.usef/USEF_CONTEXT.md` and `.usef/HANDOFF.md`.

---

## Example Output (`usef audit scan .`)

```text
======================================================================
POG Scanner — Due Diligence Report (AST & Pattern Analysis)
======================================================================
Target Directory:    .
Files Analyzed:      52
Findings Detected:   2
----------------------------------------------------------------------
  MEDIUM [POG-010] tests/unit/test_bdd_links.py:89 — Untracked Technical Debt (TODO without Ticket)
  MEDIUM [POG-010] tests/unit/test_bdd_links.py:95 — Untracked Technical Debt (TODO without Ticket)
----------------------------------------------------------------------
Score: 96/100
Verdict: Enterprise Grade — Approved
======================================================================
```

---

## Core Architecture

| Pillar | Directory | What it does |
| :--- | :--- | :--- |
| **Product & Economics** | [`pillars/product/`](pillars/product/) | Sudden-Death Filters, LLM routing matrix, and token/COGS margin simulator (`simulador_unit_economics.py`). |
| **Engineering & Context** | [`framework/`](framework/) | Spec-driven lifecycle, 14 agent roles, JSON schemas (Draft-07), Gherkin BDD specs, and single-source IDE rule compilation. |
| **Due Diligence & Audit** | [`pillars/audit/`](pillars/audit/) | AST/anti-pattern scanner (`pog_scanner.py`), secret leak scan, license audit, CycloneDX SBOM, and bidirectional RTM. |

---

## CLI Reference

```bash
# Product discovery & token economics
usef product eval idea.md
usef product economics --ticket 350 --modelo deepseek-v3

# Governance & multi-IDE rule sync (.clinerules, CLAUDE.md, GEMINI.md, .cursorrules, AGENTS.md, copilot)
usef init /path/to/project
usef update [dir]
usef update --check                          # Exits 1 on drift or manual edits

# Session handoff (context rot prevention)
usef handoff status [dir]
usef handoff next [dir]                      # Generates a lean prompt for a clean session
usef handoff create [dir]

# Legacy reverse engineering
usef reversa analyze .
usef reversa forward .
usef reversa soul .

# Sizing, debugging & refactoring
usef dev pricing .
usef dev debug triage "<error>"
usef dev refactor analyze .
usef dev docs .                              # Generates .usef/reports/portal.html

# Auditing & compliance
usef audit full .                            # 8-stage pipeline (POG, secrets, licenses, tests, deps, RTM, orphan)
usef audit scan .
usef audit test .
usef audit visual .                          # Playwright visual regression & WCAG 2.2
usef audit deps .                            # Dependency vs lockfile verification
usef audit sbom .                            # CycloneDX SBOM (.usef/reports/sbom.json)
usef audit orphan . --strict
usef audit rtm . --verify
```

Full command documentation is available in [`docs/CLI-REFERENCE.md`](docs/CLI-REFERENCE.md).

---

## Context Budgets

To avoid attention degradation in long LLM sessions, `usef context` injects phase-specific payloads within fixed token budgets:

| Phase | Command | Payload | Max Budget |
| :--- | :--- | :--- | :--- |
| **Product Validation** | `usef context product` | `CONSTITUTION` + `FILTRO-MORTE-SUBITA` + `SCORECARD` | $\le 3,500$ tokens |
| **Planning / Architecture** | `usef context plan [mode]` | `CONSTITUTION` + `AGENTS` + Mode `WORKFLOW` | $\le 4,500$ tokens |
| **Task Coding (TDD)** | `usef context task "<name>"` | TDD + Anti-POG rules + Task Contract | $\le 2,800$ tokens |
| **Due Diligence & Audit** | `usef context audit` | Audit Articles + `SCORING_GUIDE` + `MASTER_CHECKLIST` | $\le 4,500$ tokens |

---

## Repository Layout

```text
usef/
├── README.md                  # English documentation
├── README.pt-BR.md            # Portuguese (Brazil) documentation
├── CONSTITUTION.md            # Engineering rules and epistemic protocol
├── AGENTS.md                  # Generated LLM rules (`usef compile`)
├── LICENSE                    # Elastic License 2.0
├── package.json               # CLI manifest (bin: usef)
├── cli/                       # Node.js CLI engine and rule/skill templates
├── pillars/
│   ├── product/               # Product viability & token unit economics
│   ├── reversa/               # Legacy reverse engineering agents
│   └── audit/                 # Scanners, SBOM, license & secret audits
├── framework/                 # Lifecycle, modes, architecture & quality model
├── agents/                    # Agent role definitions
├── templates/                 # BDD, ADR, Playwright & squad templates
├── schemas/                   # JSON Schema (Draft-07) validators
├── docs/                      # Detailed manuals
└── tests/                     # Node.js (363) + Python (24) test suite
```

---

## Running Tests

```bash
npm test
```

Requires Node.js and Python 3.

---

## References

- **Reversa Framework:** *A Reverse Documentation Engineering Framework for Converting Legacy Software into Operational Specifications for AI Agents* (Macedo & Costa, 2026 — [arXiv:2605.18684v1](https://arxiv.org/abs/2605.18684)).
- **Spec-Driven Development (SpecDD):** Versionable specifications as the single source of truth for agentic coding.

---

## License

Distributed under the **Elastic License 2.0 (ELv2)**. See [`LICENSE`](LICENSE) for full terms.

You may use, copy, modify, and run USEF internally (including in commercial organizations), but you may not provide USEF to third parties as a hosted or managed service, nor circumvent license or feature restrictions.
