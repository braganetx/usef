#!/usr/bin/env python3
"""BDD, E2E e ameaças (REQ-007): liga cada cenário, E2E e controle de ameaça a um teste que rodou e passou.

A ligação tem duas partes: o teste leva o título do cenário no nome, e a matriz guarda, em
`scenarios`, a impressão digital dos passos que alguém revisou. Texto alterado vence a ligação.
O E2E é citado na matriz, em `e2e`, como `arquivo#nome do teste`.
O modelo de ameaças é citado em `security`: uma tabela com ao menos uma linha por risco STRIDE e OWASP Agentic.
Limites conhecidos: não prova que o teste verifica cada passo, nem que o E2E usa a entrada real
do produto, nem que o controle cobre a ameaça; não detecta saída forjada.
"""

from __future__ import annotations

import hashlib
import re
import unicodedata
from pathlib import Path

from usef_phases import MATRIX, MIN_QUOTE, as_list, check, is_test, load_requirements, read_evidence, summarize
from usef_review import NOT_RENDERED, UNFILLED, review_problems
from usef_tests import ANSI

FEATURE = re.compile(r"(?:Funcionalidade|Característica|Feature):")
RULE = re.compile(r"(?:Regra|Rule):")
BACKGROUND = re.compile(r"(?:Contexto|Background):")
SCENARIO = re.compile(r"(?:Cenário|Esquema do Cenário|Exemplo|Scenario|Scenario Outline|Example):\s*(.*)")
STEP = re.compile(r"(?:Dado|Dada|Dados|Dadas|Quando|Então|E|Mas|Given|When|Then|And|But)\s+\S|\*\s+\S")
NAME_PREFIX = re.compile(r"^(?:test)?(?:cenario|scenario)?")

SYMBOL = re.compile(r"^(\s*)([▶✔✓✖✕✘×﹣○↓⚠])\s+(.*?)(\s+\([\d.]+ ?m?s\)|\s+[\d.]+ ?m?s)?(\s+# .*)?$")
TAP = re.compile(r"^\s*(not )?ok \d+ - (.*?)(\s+# (?:skip|todo).*)?$", re.I)
TAP_SUITE = re.compile(r"^\s*type: 'suite'")
LINES = (
    re.compile(r"^\((?P<status>pass|fail|skip|todo)\) (?P<name>.*?)(?: \[[\d.]+ms\])?$"),              # bun
    re.compile(r"^(?:\[gw\d+\] \[ *\d+%\] )?(?P<name>\S+::.+?)(?:\[.*\])? (?P<status>PASSED|FAILED|SKIPPED|XFAIL|XPASS|ERROR)\b"),  # pytest -v
    re.compile(r"^\[gw\d+\] \[ *\d+%\] (?P<status>PASSED|FAILED|SKIPPED|XFAIL|XPASS|ERROR) (?P<name>\S+::.+?)(?:\[.*\])?\s*$"),     # pytest-xdist
    re.compile(r"^test (?P<name>\S+)(?: - should panic)? \.\.\. (?P<status>ok|FAILED|ignored)"),       # cargo
    re.compile(r"^\s*--- (?P<status>PASS|FAIL|SKIP): (?P<name>\S+)"),                                  # go -v
)
UNITTEST = re.compile(r"(\w+) \([\w.]+\)(?:\n(.+?))? \.\.\. ", re.M)
UNITTEST_WORD = r"(ok|FAIL|ERROR|expected failure|unexpected success|skipped ['\"].*)"
UNITTEST_LINE = re.compile(rf"^{UNITTEST_WORD}\s*$", re.M)
UNITTEST_END = re.compile(rf"\s{UNITTEST_WORD}\s*$", re.M)  # o teste escreveu sem quebra de linha antes do resultado
STATUS = {"ok": "passed", "pass": "passed", "passed": "passed", "fail": "failed", "failed": "failed", "error": "failed"}
SEVERITY = ("passed", "skipped", "failed")
# STRIDE e OWASP Top 10 for Agentic Applications 2026 (https://genai.owasp.org/top-10-for-agentic-applications-2026/)
RISKS = ("Spoofing", "Tampering", "Repudiation", "Information Disclosure", "Denial of Service", "Elevation of Privilege",
         *(f"ASI{n:02}" for n in range(1, 11)))
RISK = re.compile(rf"({'|'.join(RISKS)})\b", re.I)
CITED_TESTS = re.compile(r"`[^`]+`(?:\s*[,;]\s*`[^`]+`)*")
WAIVER = re.compile(r"(Não se aplica|Risco aceito pelo usuário)\b\s*:?\s*(.*)", re.I)
NOT_PASSED = {None: "nenhum teste aprovado com esse nome na saída da suíte", "failed": "o teste falhou", "skipped": "o teste foi pulado"}


def parse_feature(text: str) -> list[dict]:
    """Cenários com título e passos. Comentários e etiquetas não contam; contexto e exemplos contam."""
    found: list[dict] = []
    feature_context: list[str] = []
    context: list[str] = []
    target: list[str] | None = None
    in_rule, quote = False, ""
    for raw in text.splitlines():
        line = " ".join(raw.split())
        if quote or line.startswith(('"""', "```")):
            if target is not None:
                target.append(line)
            quote = "" if quote and line.startswith(quote) else quote or line[:3]
            continue
        if not line or line.startswith(("#", "@")):
            continue
        if FEATURE.match(line):
            target = None
        elif RULE.match(line):
            in_rule, context, target = True, list(feature_context), None
        elif BACKGROUND.match(line):
            target = context
        elif title := SCENARIO.match(line):
            if not in_rule:
                feature_context = list(context)
            target = []
            found.append({"title": title[1], "context": list(context), "steps": target})
        elif target is not None:
            target.append(line)
            if target is context and not in_rule:
                feature_context = list(context)
    return found


def fingerprint(scenario: dict) -> str:
    return hashlib.sha256("\n".join([*scenario["context"], *scenario["steps"]]).encode()).hexdigest()[:12]


def normalize(name: str) -> str:
    """Sem acento, caixa, espaço ou pontuação: `test_dois_numeros` equivale a "Dois números"."""
    plain = unicodedata.normalize("NFKD", name)
    return "".join(c for c in plain.casefold() if c.isalnum())


def name_keys(name: str) -> set[str]:
    """Formas aceitas de um nome de teste: inteiro ou só o último trecho (`grupo > nome`, `mod::nome`)."""
    parts = {name, *(name.rsplit(sep, 1)[-1] for sep in (" > ", " › ", "::", "/"))}
    whole = {normalize(p) for p in parts}
    return (whole | {NAME_PREFIX.sub("", w) for w in whole}) - {""}


def symbol_results(lines: list[str]) -> list[tuple[str, str]]:
    """node:test, jest, vitest e mocha. Um grupo só vale se tem teste aprovado e nenhum pulado."""
    results: list[tuple[str, str]] = []
    groups: list[dict] = []
    for line in lines:
        match = SYMBOL.match(line)
        if not match:
            continue
        indent, symbol, name, took, note = len(match[1]), match[2], match[3], match[4] or "", match[5]
        if symbol == "⚠" and not (took and note):  # aviso no log; o `todo` que falha traz tempo e diretiva
            continue
        if symbol == "▶":
            groups.append({"indent": indent, "name": name, "passed": 0, "skipped": 0})
            continue
        while groups and groups[-1]["indent"] > indent:
            groups.pop()
        status = "failed" if symbol in "✖✕✘×" else "skipped" if note or symbol in "﹣○↓⚠" else "passed"
        if groups and groups[-1]["indent"] == indent and groups[-1]["name"] == name:
            group = groups.pop()
            if status == "passed" and (group["skipped"] or not group["passed"]):
                status = "skipped"
        if status in ("passed", "skipped"):
            parent = next((g for g in reversed(groups) if g["indent"] < indent), None)
            if parent:
                parent[status] += 1
        results.append((name, status))
        if took:  # "Responde em 5 s": o tempo pode ser parte do título
            results.append((name + took, status))
    return results


def tap_results(lines: list[str]) -> list[tuple[str, str]]:
    """TAP 13 (node --test): um grupo só vale se tem teste aprovado e nenhum pulado."""
    results: list[tuple[str, str]] = []
    groups: list[dict] = []
    subtest = re.compile(r"^(\s*)# Subtest: (.+)$")
    for i, line in enumerate(lines):
        if m_sub := subtest.match(line):
            indent = len(m_sub[1])
            while groups and groups[-1]["indent"] >= indent:
                groups.pop()
            groups.append({"indent": indent, "name": m_sub[2], "passed": 0, "skipped": 0, "failed": 0})
            continue
        match = TAP.match(line)
        if not match:
            continue
        indent = len(line) - len(line.lstrip())
        is_suite = any(TAP_SUITE.match(after) for after in lines[i + 1:i + 4])
        status = "failed" if match[1] else "skipped" if match[3] else "passed"
        while groups and groups[-1]["indent"] > indent:
            groups.pop()
        if groups and groups[-1]["indent"] == indent and groups[-1]["name"] == match[2]:
            group = groups.pop()
            if is_suite and status == "passed" and (group["failed"] or group["skipped"] or not group["passed"]):
                status = "failed" if group["failed"] else "skipped"
        elif is_suite and status == "passed":
            status = "skipped"
        parent = next((g for g in reversed(groups) if g["indent"] < indent), None)
        if parent:
            parent[status] += 1
        results.append((match[2], status))
    return results


def unittest_results(text: str) -> list[tuple[str, str]]:
    """O teste e a classe podem escrever em volta do resultado: vale o pior, e resultado ilegível não aprova."""
    results = []
    heads = list(UNITTEST.finditer(text))
    for head, following in zip(heads, [*heads[1:], None]):
        body = text[head.end():following.start() if following else len(text)]
        body = re.split(r"^[-=]{20,}$", body, maxsplit=1, flags=re.M)[0]
        alone, after_text = UNITTEST_LINE.findall(body), UNITTEST_END.findall(body)
        # "cache ERROR" no log não é resultado; se fosse, a suíte inteira teria falhado
        words = alone + [w for w in after_text if not alone or w not in ("FAIL", "ERROR")]
        found = [STATUS.get(w.lower(), "failed" if w == "unexpected success" else "skipped") for w in words]
        status = max(found or ["skipped"], key=SEVERITY.index)
        results += [(name, status) for name in head.groups() if name]
    return results


def test_results(output: str) -> dict[str, str]:
    """Nome normalizado → pior resultado visto. Um teste verde não encobre outro vermelho de mesmo nome."""
    text = ANSI.sub("", output)
    lines = text.splitlines()
    results = [*symbol_results(lines), *tap_results(lines), *unittest_results(text)]
    for line in lines:
        match = next((m for pattern in LINES if (m := pattern.match(line))), None)
        if match:
            results.append((match["name"], STATUS.get(match["status"].lower(), "skipped")))
    worst: dict[str, str] = {}
    for name, status in results:
        for key in name_keys(name):
            worst[key] = max(worst.get(key, "passed"), status, key=SEVERITY.index)
    return worst


def scenario_problems(root: Path, requirements: dict[str, dict], output: str) -> tuple[dict[str, list[str]], int]:
    """Devolve (requisito → problemas, total de cenários distintos)."""
    results = test_results(output)
    features: dict[str, list[dict] | None] = {}
    for req in requirements.values():
        for spec in as_list(req.get("specifications")):
            text = read_evidence(root, spec)
            features[spec] = None if text is None else parse_feature(text)
    titles = [normalize(s["title"]) for found in features.values() for s in found or []]

    problems: dict[str, list[str]] = {}
    for req_id, req in requirements.items():
        mine: list[str] = []
        specs = as_list(req.get("specifications"))
        reviewed = req.get("scenarios") if isinstance(req.get("scenarios"), dict) else {}
        known = set()
        if not specs:
            mine.append("nenhuma especificação ligada")
        for spec in specs:
            if features[spec] is None:
                mine.append(f"especificação ausente: {spec}")
            elif not features[spec]:
                mine.append(f"especificação sem cenário: {spec}")
            for scenario in features[spec] or []:
                title, key = scenario["title"], normalize(scenario["title"])
                known.add(title)
                why = []
                if not key:
                    why.append("sem título")
                elif titles.count(key) > 1:
                    why.append("título repetido; o nome do teste não diz qual é")
                if not any(STEP.match(step) for step in scenario["steps"]):
                    why.append("sem passos")
                status = results.get(key)
                if status != "passed":
                    why.append(NOT_PASSED[status])
                stamp = fingerprint(scenario)
                if reviewed.get(title) != stamp:
                    why.append(f'texto novo ou alterado: confira o teste e registre "{title}": "{stamp}" em `scenarios`')
                if why:
                    mine.append(f'cenário "{title}": {"; ".join(why)}')
        mine += [f'cenário "{t}" está em `scenarios`, mas não existe na especificação' for t in reviewed if t not in known]
        if mine:
            problems[req_id] = mine
    return problems, len(titles)


def e2e_problems(root: Path, requirements: dict[str, dict], output: str) -> tuple[dict[str, list[str]], int]:
    """Devolve (requisito → problemas, total de E2E citados). Cada um é citado como `arquivo#nome do teste`."""
    results = test_results(output)
    problems: dict[str, list[str]] = {}
    total = 0
    for req_id, req in requirements.items():
        cited = as_list(req.get("e2e"))
        total += len(cited)
        mine = [f'E2E "{ref}": {why}' for ref in cited if (why := cited_test_problem(root, ref, results))]
        if not cited and as_list(req.get("code_files")):
            mine.append("nenhum E2E citado em `e2e`")
        if mine:
            problems[req_id] = mine
    return problems, total


def cited_test_problem(root: Path, ref: str, results: dict[str, str]) -> str:
    rel, _, name = ref.partition("#")
    key = normalize(name)
    if not key:
        return "cite como `arquivo#nome do teste`"
    text = read_evidence(root, rel)
    if text is None:
        return "arquivo inexistente ou vazio"
    if not is_test(rel):
        return "não é arquivo de teste"
    if key not in normalize(text):
        return "o arquivo não contém esse nome de teste"
    return NOT_PASSED.get(results.get(key), "")


def threat_rows(text: str) -> list[tuple[str, list[str]]]:
    """(risco, demais colunas) de cada linha de tabela que começa com um risco conhecido."""
    rows = []
    for line in NOT_RENDERED.sub("", text).splitlines():
        if not line.lstrip().startswith("|"):
            continue
        cells = [c.replace("\\|", "|").strip() for c in re.split(r"(?<!\\)\|", line.strip().removeprefix("|").removesuffix("|"))]
        if found := RISK.match(cells[0].lstrip("*` ")):
            rows.append((next(risk for risk in RISKS if risk.casefold() == found[1].casefold()), cells[1:]))
    return rows


def threat_problem(root: Path, cells: list[str], results: dict[str, str]) -> tuple[str, bool]:
    """Devolve (problema ou "", risco aceito pelo usuário)."""
    if len(cells) != 3:
        return "a linha precisa de 4 colunas: risco, ameaça, controle e prova", False
    threat, control, proof = cells
    waiver = WAIVER.fullmatch(proof)
    if waiver:
        accepted = waiver[1].casefold().startswith("risco")
        if UNFILLED.fullmatch(waiver[2]) or len(waiver[2]) < MIN_QUOTE:
            return f"'{waiver[1]}' sem motivo", accepted
        return ("falta descrever a ameaça" if accepted and UNFILLED.fullmatch(threat) else ""), accepted
    for text, label in ((threat, "a ameaça"), (control, "o controle")):
        if UNFILLED.fullmatch(text):
            return f"falta descrever {label}", False
    if not CITED_TESTS.fullmatch(proof):
        return "prova inválida; use só `arquivo#nome do teste`, 'Não se aplica: motivo' ou 'Risco aceito pelo usuário: motivo'", False
    found = [f'teste "{ref}": {why}' for ref in re.findall(r"`([^`]+)`", proof) if (why := cited_test_problem(root, ref, results))]
    return "; ".join(found), False


def threat_problems(root: Path, requirements: dict[str, dict], output: str) -> tuple[dict[str, list[str]], int, list[str]]:
    """Devolve (requisito → problemas, requisitos com código, riscos aceitos pelo usuário)."""
    results = test_results(output)
    problems: dict[str, list[str]] = {}
    accepted: set[str] = set()
    owners = {r: as_list(req.get("security")) for r, req in requirements.items() if as_list(req.get("code_files"))}
    for req_id, refs in owners.items():
        mine = [] if refs else ["nenhum modelo de ameaças citado em `security`"]
        rows = []
        for ref in refs:
            text = read_evidence(root, ref)
            if text is None:
                mine.append(f"{ref}: arquivo ausente, vazio ou sem a âncora citada")
            else:
                rows += threat_rows(text)
        missing = [risk for risk in RISKS if risk not in {found for found, _ in rows}]
        if missing and not mine:
            mine.append(f"modelo de ameaças sem linha para: {', '.join(missing)}")
        for risk, cells in rows:
            why, waived = threat_problem(root, cells, results)
            if why:
                mine.append(f"{risk}: {why}")
            elif waived:
                accepted.add(risk)
        if mine:
            problems[req_id] = mine
    return problems, len(owners), [risk for risk in RISKS if risk in accepted]


def accepted_note(accepted: list[str]) -> str:
    return f"; risco aceito pelo usuário: {', '.join(accepted)}" if accepted else ""


def verdict(check_id: str, requirements: dict[str, dict], problems: dict[str, list[str]], changed: list[str], fields: tuple[str, ...], ok: str) -> dict:
    """Problema nunca convive com CONFIRMED; bloqueia se o commit mexe no código do requisito ou nos arquivos de `fields`."""
    if not problems:
        return check(check_id, "PASS", ok)
    touched = [r for r in problems if set(changed) & {
        *as_list(requirements[r].get("code_files")), *(ref.partition("#")[0] for field in fields for ref in as_list(requirements[r].get(field)))}]
    order = touched + [r for r in problems if r not in touched]
    return check(check_id, "FAIL" if touched else "GAP", summarize([f"{r}: {why}" for r in order for why in problems[r]]))


def check_links(root: Path, output: str, changed: list[str]) -> list[dict]:
    """Verificações do `gate` que dependem da saída da suíte: cenários BDD, E2E e modelo de ameaças; e a revisão separada."""
    if not (root / MATRIX).is_file():
        return []
    requirements = load_requirements(root)
    if requirements is None:
        return [check(check_id, "FAIL", f"{MATRIX} ilegível") for check_id in ("CENARIOS_BDD", "E2E_EXECUTADO", "MODELO_AMEACAS", "REVISAO_SEPARADA")]
    scenarios, total = scenario_problems(root, requirements, output)
    e2e, cited = e2e_problems(root, requirements, output)
    threats, modeled, accepted = threat_problems(root, requirements, output)
    reviews, reviewed = review_problems(root, requirements)
    return [
        verdict("CENARIOS_BDD", requirements, scenarios, changed, ("specifications",),
                f"{total} cenários ligados a teste aprovado; que o teste verifica cada passo é NOT_VERIFIABLE"),
        verdict("E2E_EXECUTADO", requirements, e2e, changed, ("e2e",),
                f"{cited} E2E citados rodaram e passaram; que usam a entrada real do produto é NOT_VERIFIABLE"),
        verdict("MODELO_AMEACAS", requirements, threats, changed, ("security",),
                f"{modeled} requisitos com modelo completo; que o controle cobre a ameaça é NOT_VERIFIABLE{accepted_note(accepted)}"),
        verdict("REVISAO_SEPARADA", requirements, reviews, changed, ("tests", "e2e", "review"),
                f"{reviewed} requisitos com revisão aprovada do código atual; a identidade de quem revisou é NOT_VERIFIABLE"),
    ]


def report(root: Path, output: str) -> tuple[bool, str]:
    """`usef audit test` e `audit full`: (aprovado, texto com todos os problemas)."""
    if not (root / MATRIX).is_file():
        return True, "Cenários BDD, E2E, modelo de ameaças e revisão separada: não examinados (projeto sem matriz de requisitos)"
    requirements = load_requirements(root)
    if requirements is None:
        return False, f"❌ Cenários BDD, E2E, modelo de ameaças e revisão separada: {MATRIX} ilegível"
    lines = []
    scenarios, total = scenario_problems(root, requirements, output)
    e2e, cited = e2e_problems(root, requirements, output)
    threats, modeled, accepted = threat_problems(root, requirements, output)
    reviews, reviewed = review_problems(root, requirements)
    for label, problems, count, done in (("Cenários BDD", scenarios, total, "ligados a teste aprovado"),
                                         ("E2E", e2e, cited, "citados rodaram e passaram"),
                                         ("Modelo de ameaças", threats, modeled, f"requisitos com modelo completo{accepted_note(accepted)}"),
                                         ("Revisão separada", reviews, reviewed, "requisitos com revisão aprovada do código atual")):
        if problems:
            lines += [f"❌ {label} com problema:", *(f"   {req_id}: {why}" for req_id, mine in problems.items() for why in mine)]
        else:
            lines.append(f"✅ {label}: {count} de {count} {done}")
    return not (scenarios or e2e or threats or reviews), "\n".join(lines)
