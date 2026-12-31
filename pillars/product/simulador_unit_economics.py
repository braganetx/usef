#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Simulador Avançado de Unit Economics para Produtos e Startups de IA
===================================================================
USEF — Pilar 1: Produto & Viabilidade
Calcula margem bruta, COGS, impacto de semantic caching, custos de RAG
e ponto de equilíbrio (break-even).
"""

import argparse
import json
import math
import sys

MODEL_PRICING = {
    'gemini-2.0-flash': {
        'name': 'Google Gemini 2.0 Flash',
        'input': 0.10,
        'output': 0.40,
        'cached_input': 0.025,
        'desc': 'Ultra rápido e de altíssimo custo-benefício'
    },
    'deepseek-v3': {
        'name': 'DeepSeek V3',
        'input': 0.14,
        'output': 0.28,
        'cached_input': 0.035,
        'desc': 'Líder open-weight econômico'
    },
    'deepseek-r1': {
        'name': 'DeepSeek R1',
        'input': 0.55,
        'output': 2.19,
        'cached_input': 0.14,
        'desc': 'Raciocínio lógico estruturado acessível'
    },
    'gpt-4o-mini': {
        'name': 'OpenAI GPT-4o-mini',
        'input': 0.15,
        'output': 0.60,
        'cached_input': 0.075,
        'desc': 'Padrão compacto da OpenAI'
    },
    'openai-o3-mini': {
        'name': 'OpenAI o3-mini',
        'input': 1.10,
        'output': 4.40,
        'cached_input': 0.55,
        'desc': 'Raciocínio matemático/lógico avançado'
    },
    'claude-3.7-sonnet': {
        'name': 'Anthropic Claude 3.7 Sonnet',
        'input': 3.00,
        'output': 15.00,
        'cached_input': 0.75,
        'desc': 'Alta persuasão e engenharia de software de ponta'
    }
}

def calcular_unit_economics(
    ticket=297.0,
    dolar=5.80,
    conversas_dia=20,
    msgs_conversa=4,
    in_tok=600,
    out_tok=150,
    cache_hit_rate=0.40,
    rag_enabled=False,
    rag_cost_mes=10.0,
    zap_cost_msg=0.0,
    infra_cost=15.0,
    fixos=500.0,
    modelo='gemini-2.0-flash'
):
    if modelo not in MODEL_PRICING:
        raise ValueError(f"Modelo '{modelo}' não catalogado.")

    for nome, valor in [
        ("ticket", ticket),
        ("dolar", dolar),
        ("conversas_dia", conversas_dia),
        ("msgs_conversa", msgs_conversa),
        ("in_tok", in_tok),
        ("out_tok", out_tok),
        ("cache_hit_rate", cache_hit_rate),
        ("rag_cost_mes", rag_cost_mes),
        ("zap_cost_msg", zap_cost_msg),
        ("infra_cost", infra_cost),
        ("fixos", fixos),
    ]:
        if not isinstance(valor, (int, float)) or isinstance(valor, bool) or not math.isfinite(valor):
            raise ValueError(f"Parâmetro '{nome}' deve ser um número finito (recebido: {valor}).")

    if ticket <= 0:
        raise ValueError(f"Parâmetro 'ticket' deve ser maior que zero (recebido: {ticket}).")
    if dolar <= 0:
        raise ValueError(f"Parâmetro 'dolar' deve ser maior que zero (recebido: {dolar}).")
    if not (0.0 <= cache_hit_rate <= 1.0):
        raise ValueError(f"Parâmetro 'cache_hit_rate' deve estar entre 0.0 e 1.0 (recebido: {cache_hit_rate}).")
    for nome, valor in [
        ("conversas_dia", conversas_dia),
        ("msgs_conversa", msgs_conversa),
        ("in_tok", in_tok),
        ("out_tok", out_tok),
        ("rag_cost_mes", rag_cost_mes),
        ("zap_cost_msg", zap_cost_msg),
        ("infra_cost", infra_cost),
        ("fixos", fixos),
    ]:
        if valor < 0:
            raise ValueError(f"Parâmetro '{nome}' não pode ser negativo (recebido: {valor}).")

    m = MODEL_PRICING[modelo]
    dias_mes = 30
    total_msgs = conversas_dia * msgs_conversa * dias_mes

    tot_in_raw = total_msgs * in_tok
    tot_out = total_msgs * out_tok

    # Impacto do Context Caching
    cached_in = tot_in_raw * cache_hit_rate
    uncached_in = tot_in_raw * (1.0 - cache_hit_rate)

    custo_in_usd = (uncached_in / 1_000_000.0) * m['input'] + (cached_in / 1_000_000.0) * m['cached_input']
    custo_out_usd = (tot_out / 1_000_000.0) * m['output']
    custo_tokens_usd = custo_in_usd + custo_out_usd
    custo_tokens_brl = custo_tokens_usd * dolar

    custo_zap = total_msgs * zap_cost_msg
    custo_rag = rag_cost_mes if rag_enabled else 0.0

    cogs_total = custo_tokens_brl + custo_zap + infra_cost + custo_rag
    lucro_bruto = ticket - cogs_total
    margem_bruta = (lucro_bruto / ticket) * 100.0 if ticket > 0 else 0.0

    break_even_clientes = int(fixos / lucro_bruto) + 1 if lucro_bruto > 0 else -1

    return {
        'modelo': m['name'],
        'ticket_mensal': ticket,
        'mensagens_mes': total_msgs,
        'tokens_entrada': tot_in_raw,
        'tokens_saida': tot_out,
        'caching_hit_rate': cache_hit_rate,
        'custo_tokens_usd': round(custo_tokens_usd, 4),
        'custo_tokens_brl': round(custo_tokens_brl, 2),
        'cogs_total_brl': round(cogs_total, 2),
        'lucro_bruto_brl': round(lucro_bruto, 2),
        'margem_bruta_pct': round(margem_bruta, 2),
        'break_even_clientes': break_even_clientes,
        'status_viabilidade': 'VIÁVEL (Margem >= 75%)' if margem_bruta >= 75.0 else 'INVIÁVEL / ALTO RISCO (Margem < 75%)'
    }

def main():
    parser = argparse.ArgumentParser(description="Simulador de Unit Economics de IA — USEF")
    parser.add_argument('--ticket', type=float, default=297.0, help="Assinatura mensal por cliente em R$")
    parser.add_argument('--conversas-dia', type=int, default=20, help="Média de atendimentos/conversas por dia")
    parser.add_argument('--modelo', type=str, default='gemini-2.0-flash', choices=list(MODEL_PRICING.keys()))
    parser.add_argument('--cache', type=float, default=0.40, help="Taxa estimada de Cache Hit (ex: 0.40 = 40%%)")
    parser.add_argument('--rag', action='store_true', help="Habilitar custos de banco vetorial / RAG")
    parser.add_argument('--json', action='store_true', help="Exportar resultado como JSON")

    args = parser.parse_args()

    try:
        res = calcular_unit_economics(
            ticket=args.ticket,
            conversas_dia=args.conversas_dia,
            modelo=args.modelo,
            cache_hit_rate=args.cache,
            rag_enabled=args.rag
        )
    except ValueError as exc:
        print(f"❌ Erro de entrada: {exc}", file=sys.stderr)
        sys.exit(2)

    if args.json:
        print(json.dumps(res, indent=2, ensure_ascii=False))
    else:
        print("=" * 72)
        print("  USEF — SIMULADOR DE UNIT ECONOMICS PARA PRODUTOS DE IA")
        print("=" * 72)
        print(f" Modelo Avaliado:       {res['modelo']}")
        print(f" Ticket Médio Mensal:   R$ {res['ticket_mensal']:.2f}")
        print(f" Mensagens por Mês:     {res['mensagens_mes']:,}")
        print(f" Custo Tokens (BRL):    R$ {res['custo_tokens_brl']:.2f} (USD ${res['custo_tokens_usd']:.4f})")
        print(f" Custo Total COGS/mês:  R$ {res['cogs_total_brl']:.2f}")
        print(f" Lucro Bruto / Cliente: R$ {res['lucro_bruto_brl']:.2f}")
        print(f" Margem Bruta:          {res['margem_bruta_pct']:.2f}%")
        print(f" Clientes p/ Break-even:{res['break_even_clientes']}")
        print(f" Diagnóstico:           {res['status_viabilidade']}")
        print("=" * 72)

if __name__ == '__main__':
    main()
