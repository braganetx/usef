#!/usr/bin/env python3
"""Runner mínimo de Trajectory & Schema Evals para qualquer endpoint OpenAI-compatível."""

from __future__ import annotations

import argparse
import json
import os
import time
import urllib.request
from pathlib import Path

WEATHER_TOOL = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Obtém o clima atual de uma cidade.",
            "parameters": {
                "type": "object",
                "properties": {"city": {"type": "string"}},
                "required": ["city"],
            },
        },
    }
]


def call_llm(base_url: str, api_key: str, model: str, prompt: str, use_tools: bool) -> tuple[dict, float]:
    payload: dict = {"model": model, "messages": [{"role": "user", "content": prompt}], "max_tokens": 200}
    if use_tools:
        payload["tools"] = WEATHER_TOOL
    req = urllib.request.Request(
        f"{base_url.rstrip('/')}/chat/completions",
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
    )
    t0 = time.time()
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode()), (time.time() - t0) * 1000


def evaluate(dataset_path: Path, base_url: str, api_key: str, model: str) -> int:
    passed = total = 0
    for line in dataset_path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        case = json.loads(line)
        total += 1
        use_tools = "expect_tool" in case
        try:
            resp, ms = call_llm(base_url, api_key, model, case["prompt"], use_tools)
            msg = resp["choices"][0]["message"]
            ok = False
            if use_tools:
                calls = msg.get("tool_calls") or []
                ok = any(c.get("function", {}).get("name") == case["expect_tool"] for c in calls)
            elif case.get("expect_json"):
                parsed = json.loads((msg.get("content") or "").strip())
                ok = all(k in parsed for k in case.get("required_keys", []))
            if ok:
                passed += 1
            print(f"[{'PASS' if ok else 'FAIL'}] {case['id']} ({ms:.0f}ms)")
        except Exception as e:
            print(f"[FAIL] {case['id']}: {e}")
    print(f"Evals: {passed}/{total}")
    if total == 0:
        print("REPROVADO: dataset sem casos; nada foi avaliado.")
        return 1
    return 0 if passed == total else 1


def main() -> None:
    p = argparse.ArgumentParser(description="USEF LLMOps Eval Runner")
    p.add_argument("--dataset", default=str(Path(__file__).parent / "golden_dataset.jsonl"))
    p.add_argument("--base-url", default=os.environ.get("LITELLM_BASE_URL"))
    p.add_argument("--api-key", default=os.environ.get("LITELLM_API_KEY", ""))
    p.add_argument("--model", default="rapido-gratis")
    args = p.parse_args()
    if not args.base_url:
        p.error("informe --base-url ou defina LITELLM_BASE_URL")
    raise SystemExit(evaluate(Path(args.dataset), args.base_url, args.api_key, args.model))


if __name__ == "__main__":
    main()
