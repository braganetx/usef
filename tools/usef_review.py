"""Revisão separada: quem revisa o código não é quem o escreveu (REQ-007).

Prova que o registro existe, é completo e vale para o conteúdo atual do código e dos testes.
Quem de fato revisou, e se leu o código, é NOT_VERIFIABLE.
"""

from __future__ import annotations

import hashlib
import re
import unicodedata
from pathlib import Path

from usef_phases import MIN_QUOTE, as_list, project_file, read_evidence

FIELDS = ("Autor", "Revisor", "Veredito", "Impressão digital")
FIELD = re.compile(rf"^[ \t>#|*_+.)0-9-]*({'|'.join(FIELDS)})(?:[*_ \t]*$|[*_ \t]*[:|](.*)$)", re.M | re.I)
WHO = re.compile(r"(?:Outra sessão|Pessoa)\s*:\s*(.*)", re.I)
SECTION = re.compile(r"^## Conferido[ \t]*\n(.*?)(?=^#{1,2}[ \t]|\Z)", re.S | re.M)
CHECKED = re.compile(r"[-*][ \t]+`([^`]+):([0-9]{1,9})`[ \t:—–-]*(.*)")
# Nome com extensão, inteiro entre espaços ou pontuação: endereço (127.0.0.1:80) e proporção (4.5:1) não são arquivo.
CITED = re.compile(r"(?<![^\s`,;\"'*])([\w./@+()\[\]-]+):([0-9]{1,9})(?![0-9])")
EXTENSION = re.compile(r"\.[^\W\d]\w*\Z")
CODE_SPAN = re.compile(r"`[^`\n]*`")
NOT_RENDERED = re.compile(r"<!--.*?(?:-->|\Z)|^(```|~~~).*?(?:^\1|\Z)", re.S | re.M)
UNFILLED = re.compile(r"[\s.—–-]*|\[.*\]")


def ambiguous_comment(text: str) -> bool:
    """Comentário que começa depois de texto e atravessa a linha: uns leitores de Markdown escondem o que segue, outros mostram."""
    return any(m[0].startswith("<!--") and "\n" in m[0] and text[text.rfind("\n", 0, m.start()) + 1:m.start()].strip()
               for m in NOT_RENDERED.finditer(text))


def covered_files(req: dict) -> list[str]:
    """Código e testes do requisito, inclusive os arquivos citados em `e2e`."""
    e2e = [ref.partition("#")[0] for ref in as_list(req.get("e2e"))]
    return sorted({*as_list(req.get("code_files")), *as_list(req.get("tests")), *e2e})


def code_fingerprint(root: Path, req: dict) -> str:
    """Muda se qualquer arquivo coberto mudar, sumir, entrar ou sair da lista."""
    lines = []
    for rel in covered_files(req):
        file = project_file(root, rel)
        lines.append(f"{rel}\0{hashlib.sha256(file.read_bytes()).hexdigest() if file else ''}\n")
    return hashlib.sha256("".join(lines).encode()).hexdigest()[:12]


def identity(who: str) -> str:
    """Nome sem o prefixo e sem diferença de caixa, espaço, pontuação ou codificação do acento."""
    match = WHO.fullmatch(who)
    name = unicodedata.normalize("NFKC", match[1] if match else who).casefold()
    return "".join(c for c in name if c.isalnum())


def line_exists(root: Path, rel: str, line: str) -> bool:
    content = read_evidence(root, rel)
    return content is not None and 1 <= int(line) <= len(content.splitlines())


def spellings(rel: str) -> list[str]:
    """`(a.js` e `[texto](a.js` citam a.js, mas `app/(g)/a.js` e `(g)/a.js` são caminhos inteiros."""
    return [rel, rel.lstrip("(["), rel.rpartition("](")[2].lstrip("([")]


def checked_problems(root: Path, req: dict, text: str) -> list[str]:
    """Toda linha de `## Conferido` é um item que aponta uma linha que existe; ao menos um é do código do requisito."""
    problems, code = [], 0
    lines = [raw.strip() for section in SECTION.findall(text) for raw in section.splitlines()]
    for item in lines:
        if not item or item.startswith("###"):
            continue
        match = CHECKED.fullmatch(item)
        if not match:
            problems.append(f"{item[:60]}: nada conferido; use - `arquivo:linha` — o que foi conferido, uma linha por item")
            continue
        rel, line, note = match.groups()
        cited = [([rel], line), *((spellings(r), n) for r, n in CITED.findall(note) if EXTENSION.search(r))]
        missing = [f"{names[-1]}:{n}: arquivo ou linha inexistente" for names, n in cited if not any(line_exists(root, r, n) for r in names)]
        if missing:
            problems += missing
        elif UNFILLED.fullmatch(note) or len(note) < MIN_QUOTE:
            problems.append(f"{rel}:{line}: falta dizer o que foi conferido")
        elif rel in as_list(req.get("code_files")):
            code += 1
    if not code and not problems:
        problems.append("nada conferido no código do requisito; use, em `## Conferido`, - `arquivo:linha` — o que foi conferido")
    return problems


def review_problem(root: Path, req: dict) -> list[str]:
    current = code_fingerprint(root, req)
    refs = as_list(req.get("review"))
    if len(refs) != 1:
        why = "mais de uma revisão citada" if refs else "nenhuma revisão citada"
        return [f"{why} em `review` (impressão digital atual: {current})"]
    text = read_evidence(root, refs[0])
    if text is None:
        return [f"{refs[0]}: revisão ausente ou vazia (impressão digital atual: {current})"]

    text = CODE_SPAN.sub(lambda m: m[0].replace("<!--", ""), text)
    if ambiguous_comment(text):
        return [f"{refs[0]}: comentário aberto no meio de uma linha e não fechado nela (impressão digital atual: {current})"]
    text = NOT_RENDERED.sub("", text)
    found: dict[str, list[str]] = {}
    for name, value in FIELD.findall(text):
        found.setdefault(name.capitalize(), []).append(value.strip("`*_| \t"))
    problems = [f"{name} aparece mais de uma vez" for name, values in found.items() if len(values) > 1]
    problems += [f"falta preencher {name}" for name in FIELDS if UNFILLED.fullmatch(found.get(name, [""])[0])]
    if problems:
        return [f"{'; '.join(problems)} (impressão digital atual: {current})"]

    author, reviewer, decision, stamp = (found[name][0] for name in FIELDS)
    match = WHO.fullmatch(reviewer)
    if not match or UNFILLED.fullmatch(match[1]):
        problems.append("Revisor deve ser 'Outra sessão: identificação' ou 'Pessoa: nome'")
    elif identity(reviewer) == identity(author):
        problems.append("o revisor é o próprio autor")
    if decision != "APPROVED":
        problems.append(f"veredito '{decision}'; só APPROVED, sem ressalva, aprova")
    if stamp != current:
        problems.append(f"código ou testes mudaram depois da revisão (registrada: {stamp}; atual: {current}); revise de novo")
    return problems + checked_problems(root, req, text)


def review_problems(root: Path, requirements: dict[str, dict]) -> tuple[dict[str, list[str]], int]:
    """Devolve (requisito → problemas, requisitos com código)."""
    owners = {r: req for r, req in requirements.items() if as_list(req.get("code_files"))}
    return {r: why for r, req in owners.items() if (why := review_problem(root, req))}, len(owners)
