# 🤖 SPEC-SENT-XXX: [Nome do Sentinela Autônomo]
## Especificação Técnica Canônica baseada no ASPP (Autonomous Sentinel Pipeline Pattern)

> **ID da Especificação:** `SPEC-SENT-XXX`  
> **Requisito Associado:** `REQ-XXX`  
> **Padrão Arquitetural de Referência:** [`framework/patterns/PATTERN_AUTONOMOUS_SENTINEL_PIPELINE.md`](file:///home/adao/Dev/infra/engineering-framework/framework/patterns/PATTERN_AUTONOMOUS_SENTINEL_PIPELINE.md)  
> **Status:** PROPOSED | APPROVED | IMPLEMENTED | VERIFIED  
> **Framework:** USEF v1.0.0  

---

## 1. DECLARAÇÃO DE ESCOPO & FONTE-ALVO

| Parâmetro | Definição | Exemplo |
| :--- | :--- | :--- |
| **Identificador da Fonte** | `[target_platform_username_or_url]` | `@luizeugeniofagundes` / `@antonioventre` / `g1.globo.com/rss` |
| **Tipo de Conteúdo** | Vídeo curto / Post feed / Podcast / Artigo / HTML | Stories Instagram (.mp4) |
| **Janelas de Agendamento** | Horários críticos em BRT | `11:15` e `23:15` diariamente |
| **Método de Captura** | Playwright Network Sniffer / Webhook / RSS Poller | Playwright com `page.on("response")` |
| **Mecanismo de Auth** | Session JSON / Bearer Token / Anônimo | Storage state autenticado em `/data/session.json` |

---

## 2. CONTRATO DE CURADORIA COGNITIVA (PYDANTIC V2)

Todo sentinela DEVE definir seu schema de validação semântica com herança ou compatibilidade com o padrão ASPP:

```python
from pydantic import BaseModel, Field
from typing import List, Literal, Optional

class SentinelPayload(BaseModel):
    source_id: str = Field(description="Identificador único da publicação na fonte")
    published_at: str = Field(description="Timestamp ISO-8601 da publicação original")
    raw_transcript: str = Field(description="Transcrição bruta de áudio gerada pelo Whisper ou OCR")
    
class SentinelCurationDecision(BaseModel):
    is_relevant: bool = Field(description="True se o conteúdo agrega inteligência ao negócio")
    urgency: Literal["NORMAL", "HIGH", "CRITICAL"] = Field(description="Nível de gravidade/ação")
    tags: List[str] = Field(description="Lista de tópicos/hashtags de classificação")
    executive_summary: str = Field(description="Resumo executivo de até 280 caracteres")
    actionable_directive: Optional[str] = Field(default=None, description="Diretriz explícita para ações imediatas")
```

---

## 3. PROMPT DO SISTEMA PARA A LLM CURADORA (GROQ / LLAMA 3.3)

```text
Você é o Agente Curador Especialista de Inteligência do Sentinela [{Nome do Sentinela}].
Sua missão é filtrar com precisão cirúrgica o conteúdo bruto transcrito da fonte [{Fonte Alvo}].

CRITÉRIOS DE APROVAÇÃO (is_relevant = True):
- {Critério 1: Ex: Contém insights de leilão, bugs na plataforma, estratégias de escala}
- {Critério 2: Ex: Mudanças em algoritmos, novas regras de contingência}

CRITÉRIOS DE DESCARTE (is_relevant = False):
- {Descarte 1: Conteúdo puramente pessoal, academia, refeições, memes}
- {Descarte 2: Frases motivacionais genéricas sem tática aplicável}

NÍVEIS DE URGÊNCIA:
- NORMAL: Insight estratégico padrão para compor a base de conhecimento.
- HIGH: Oportunidade com janela de tempo de poucas horas.
- CRITICAL: Falha estrutural, leilão travado, bloqueios em massa ou bugs urgentes.

RESPONDA EXCLUSIVAMENTE NO SCHEMA JSON SOLICITADO. ZERO INTRODUÇÕES OU CONCLUSÕES.
```

---

## 4. CONTRATO DE SAÍDA: FEED RSS PRIVADO COM TOKEN

* **Rota Primária:** `GET /feed/{sentinela_slug}.xml?token={FEED_ACCESS_TOKEN}`
* **Exemplo de Item XML Gerado:**
```xml
<item>
  <title>[{URGENCY}] {executive_summary}</title>
  <link>https://{seu-dominio}/sentinel/item/{source_id}</link>
  <description><![CDATA[{raw_transcript}]]></description>
  <pubDate>{timestamp_rfc822}</pubDate>
  <guid isPermaLink="false">{content_hash}</guid>
  <category>{tags}</category>
</item>
```

---

## 5. ESPECIFICAÇÃO DE TESTES (BDD GHERKIN)

Arquivo obrigatório: `tests/features/SPEC-SENT-XXX.feature`

```gherkin
Funcionalidade: Sentinela Autônomo para [Nome da Fonte]
  Como operador de inteligência
  Quero que o sentinela intercepte e filtre publicações de [Nome da Fonte]
  Para que eu receba apenas conteúdo de alto valor no feed RSS privado

  Cenário: Captura de publicação de áudio relevante com Whisper e aprovação no RSS
    Dado que uma nova publicação em vídeo é disponibilizada na fonte
    Quando o Playwright interceptar o fluxo .mp4
    E o FFmpeg extrair o áudio mono em /tmp
    E o Groq Whisper transcrever o áudio
    E o curador Groq classificar como "is_relevant = True"
    Então o item deve ser gravado no banco de dados SQLite
    E o feed RSS em "/feed/{slug}.xml?token=VALIDO" deve incluir o novo item

  Cenário: Descarte automático de publicação irrelevante (Zero poluição)
    Dado que uma nova publicação sobre vida pessoal é transcrita
    Quando o curador Groq avaliar o conteúdo
    Então a decisão deve ter "is_relevant = False"
    E o feed RSS NÃO deve conter o item

  Cenário: Proteção do Feed contra acessos não autorizados
    Quando um cliente requisitar "/feed/{slug}.xml" sem token válido
    Então o servidor deve responder status 401 Unauthorized
```

---

## 6. DOCKERFILE PADRÃO PARA DEPLOY NO DOKPLOY

```dockerfile
FROM python:3.11-slim-bullseye

# Dependências de sistema: FFmpeg para áudio + bibliotecas para Playwright Chromium
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    curl \
    git \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libxcomposite1 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpangocairo-1.0-0 \
    libpango-1.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN playwright install chromium

COPY . .

# Volumes persistentes para SQLite e Cookies de Sessão
VOLUME ["/app/data"]

EXPOSE 8000

CMD ["uvicorn", "api_server:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 7. DEFINITION OF DONE (DOD) DO SENTINELA

Para que a implementação deste Sentinela seja dada como concluída:
- [ ] Teste unitário de interceptação de rede passando (`pytest`).
- [ ] Teste unitário do curador Pydantic v2 passando com mock da Groq.
- [ ] Teste de integração do Feed RSS com validação de token (401 sem token, 200 com token).
- [ ] Zero `print()` em código de produção (apenas `logging`).
- [ ] Nenhuma credencial em texto plano (tudo em `.env`).
- [ ] Container Docker compilando sem erros localmente.
- [ ] Deploy validado no Dokploy na VPS GCP (`faleoficial.com.br`).
