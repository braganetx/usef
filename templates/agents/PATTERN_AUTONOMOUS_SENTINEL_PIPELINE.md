# 🏛️ PADRÃO ARQUITETURAL CANÔNICO: AUTONOMOUS SENTINEL PIPELINE PATTERN (ASPP)
## Framework Universal de Sentinelas Multimodais Autônomos com Curadoria Cognitiva e Entrega Headless

> **Versão:** 1.0.0  
> **Status:** NORMATIVO / PADRÃO OFICIAL DO FRAMEWORK  
> **Classificação:** Padrão Arquitetural de Engenharia (USEF v1.0.0)  
> **Escopo:** Todo e qualquer agente sentinela, minerador de inteligência ou monitorador autônomo do ecossistema.  
> **Conformidade Constitucional:** Artigos I a XV da Constituição USEF ([`CONSTITUTION.md`](file:///home/adao/Dev/infra/engineering-framework/CONSTITUTION.md)).

---

## 1. PREÂMBULO & DECLARAÇÃO DO PADRÃO

O **Autonomous Sentinel Pipeline Pattern (ASPP)** é o padrão de engenharia obrigatório para a construção de agentes de inteligência competitiva, monitoramento de fontes externas e vigilância de dados não estruturados.

### 🎯 O Problema que este Padrão Resolve:
Monitorar plataformas dinâmicas da web (Instagram, TikTok, YouTube, Meta Ads Library, Portais de Notícias, Podcasts) frequentemente falha em produção por quatro armadilhas clássicas de IA:
1. **Falso Positivo de Captura de Texto (DOM Drift):** Plataformas modernas não expõem áudio ou imagens em texto no DOM HTML. O scraping ingênuo salva registros vazios.
2. **Sobrecarga de Custo de Inferência (Thin-Wrapper Syndrome):** Transcrever ou analisar tudo com modelos caros e lentos esgota cotas e inviabiliza os *unit economics* (violação do Artigo XI).
3. **Alucinação e Falta de Rastreabilidade:** Processar dados sem esquemas rígidos de validação permite que a LLM invente dados ou contamine a base analítica.
4. **Acoplamento à Máquina Local do Desenvolvedor:** Se o agente exige o computador do operador ligado, o monitoramento quebra nas janelas noturnas críticas.

O ASPP resolve esses problemas estabelecendo uma esteira desacoplada em **6 Camadas Rígidas**, operando 24/7 na nuvem com **Custo Marginal Zero** e **Zero-Trust Delivery**.

---

## 🏗️ 2. AS 6 CAMADAS ARQUITETURAIS DO ASPP

```mermaid
flowchart TD
    subgraph L1["CAMADA 1: INGESTION & INTERCEPTION (Playwright / Webhooks / API)"]
        SOURCE["Fonte Externa<br>(Instagram, YouTube, TikTok, Portais, Meta Ads)"] --> CAPTURE["Worker Headless com Sessão Persistente<br>(Zero-Leak de Cookies & Auth)"]
        CAPTURE --> SNIFFER{"Sniffer de Rede Reativo<br>(page.on 'response')"}
    end

    subgraph L2["CAMADA 2: MULTIMODAL EXTRACTION & NORMALIZATION"]
        SNIFFER -->|Fluxo de Vídeo .mp4| VIDEO_BUF["Buffer Temporário de Vídeo (/tmp)"]
        SNIFFER -->|Fluxo de Imagem .jpg| IMG_BUF["Buffer Temporário de Imagem (/tmp)"]
        SNIFFER -->|Texto / JSON / RSS| RAW_TEXT["Stream de Texto Estruturado"]
        
        VIDEO_BUF --> FFMPEG["🎵 Normalizador FFmpeg<br>(Áudio Mono 16kHz mp3 32k - ~150KB)"]
        FFMPEG --> WHISPER["⚡ Whisper Neural STT (Groq Whisper Turbo)<br>Latência < 0.8s | Custo R$ 0,00"]
        IMG_BUF --> OCR["👁️ Vision / OCR Pipeline<br>(Gemini Flash / Vision Llama)"]
    end

    subgraph L3["CAMADA 3: DETERMINISTIC DEDUPLICATION & STATE"]
        WHISPER --> HASH_ENG["Calculador SHA-256 Canônico<br>(hash = sha256(clean_content))"]
        OCR --> HASH_ENG
        RAW_TEXT --> HASH_ENG
        
        HASH_ENG --> DEDUP{Já existe no SQLite WAL?}
        DEDUP -->|SIM: Hash duplicado| DISCARD_DUP["Descarte Imediato (Zero Custo LLM)"]
        DEDUP -->|NÃO: Inédito| STORE_RAW["Persistência do Registro Bruto"]
    end

    subgraph L4["CAMADA 4: COGNITIVE EVALUATION & CURATION GATE"]
        STORE_RAW --> PROMPT_GATE["🧠 Prompt Curador de Alta Precisão<br>(Groq Llama 3.3 70B / Gemini Flash)"]
        PROMPT_GATE --> PYDANTIC["🛡️ Barreira Pydantic v2 (Strict Schema)<br>is_relevant, urgency, topics, executive_summary"]
        PYDANTIC --> FILTER{Relevante para o Negócio?}
        FILTER -->|NÃO: Ruído / Vida Pessoal| ARCHIVE["Arquivado com is_relevant=False"]
        FILTER -->|SIM: Ouro Acionável| APPROVED["Persistido no SQLite + Vetorizado no Qdrant"]
    end

    subgraph L5["CAMADA 5: HEADLESS SYNDICATION & DELIVERY"]
        APPROVED --> RSS_FEED["🌐 Feed RSS 2.0 / Atom Privado<br>(Protegido por Token Bearer/Query)"]
        APPROVED --> REST_API["🔌 REST JSON API: /api/v1/sentinel/entries"]
        APPROVED -->|urgency == CRITICAL| EMERGENCY["🚨 Webhook de Emergência<br>(WhatsApp / Telegram / Slack)"]
    end

    subgraph L6["CAMADA 6: PACKAGING & 24/7 CLOUD HOSTING"]
        CONTAINER["🐳 Container Docker Autônomo<br>(Playwright + FFmpeg + Cron)"] --> DOKPLOY["☁️ Dokploy VPS (GCP) com SSL Cloudflare<br>Operação 24/7 independente de máquina local"]
    end

    L1 --> L2 --> L3 --> L4 --> L5
```

---

## 📋 3. ESPECIFICAÇÃO DETALHADA POR CAMADA

### 3.1. Camada 1: Ingestão e Interceptação de Rede
* **Regra de Ouro:** Nunca confie no DOM HTML para conteúdos de áudio/vídeo.
* **Mecanismo:** Utilize Playwright com interceptação reativa de rede:
  ```python
  def setup_network_interceptor(page):
      captured_media = []
      def handle_response(response):
          url = response.url
          content_type = response.headers.get("content-type", "")
          if "video/mp4" in content_type or url.endswith(".mp4"):
              captured_media.append({"type": "video", "buffer": response.body()})
          elif "image/" in content_type and "story" in url:
              captured_media.append({"type": "image", "buffer": response.body()})
      page.on("response", handle_response)
      return captured_media
  ```
* **Sessão:** Persistida exclusivamente em volume criptografado/montado (`/app/data/session.json`).

### 3.2. Camada 2: Extração Multimodal e Normalização
* **Regra de Ouro:** Extraia apenas o fluxo estritamente necessário para economizar banda e tempo.
* **Áudio:** Se o conteúdo for vídeo, converta imediatamente para áudio mono ultra-leve via FFmpeg antes de qualquer requisição de rede:
  ```bash
  ffmpeg -y -i input.mp4 -vn -acodec libmp3lame -ac 1 -ar 16000 -b:a 32k /tmp/audio.mp3
  ```
* **Transcrição:** Utilizar **Groq Whisper** (`whisper-large-v3-turbo`) via API gratuita. Tempo de transcrição de 15 segundos de fala: **~600 milissegundos**. Custo: **R$ 0,00**.

### 3.3. Camada 3: Deduplicação Determinística Perpétua
* **Regra de Ouro:** A LLM nunca deve ser chamada para avaliar conteúdo duplicado.
* **Algoritmo de Hash:**
  ```python
  def compute_content_hash(text: str) -> str:
      normalized = " ".join(text.strip().lower().split())
      return hashlib.sha256(normalized.encode("utf-8")).hexdigest()
  ```
* **Banco:** SQLite operando em modo WAL (`journal_mode=WAL`), com índice único no campo `content_hash`. Se o hash existir, o pipeline é encerrado imediatamente.

### 3.4. Camada 4: Portão de Curadoria Cognitiva (Zero Alucinação)
* **Regra de Ouro:** Nenhuma saída da LLM atinge o banco de dados sem validação rigorosa de schema Pydantic v2.
* **Contrato de Curadoria Canônico:**
  ```python
  from pydantic import BaseModel, Field
  from typing import List, Literal, Optional

  class SentinelCurationResult(BaseModel):
      is_relevant: bool = Field(description="Indica se o conteúdo possui valor estratégico/técnico direto.")
      urgency: Literal["NORMAL", "HIGH", "CRITICAL"] = Field(description="Nível de prioridade de alerta.")
      topics: List[str] = Field(description="Tags taxonômicas do conteúdo (ex: #andromeda, #leilao).")
      executive_summary: str = Field(description="Resumo acionável em tópicos concisos (máx 300 chars).")
      actionable_insight: Optional[str] = Field(default=None, description="Diretriz explícita para os operadores.")
  ```
* **Modelo:** Groq (`llama-3.3-70b-versatile` com `temperature=0.0`) ou Gemini 2.5 Flash.

### 3.5. Camada 5: Entrega Headless (RSS Privado com Token & API)
* **Regra de Ouro:** Não construa interfaces pesadas no backend. Entregue feeds padronizados que qualquer aplicativo de celular ou agente possa assinar.
* **Segurança Zero-Trust:** O feed RSS só é servido mediante token válido:
  - Formato: `GET /feed/sentinel.xml?token=SECRET_ACCESS_TOKEN`
  - Headers aceitos: `Authorization: Bearer SECRET_ACCESS_TOKEN`
  - Rejeição: `401 Unauthorized` imediato com log de tentativa suspeita.
* **Formato RSS:** Compatível com especificação W3C RSS 2.0 com elementos Atom e enclosures para reprodução de áudio.

### 3.6. Camada 6: Empacotamento Docker e Hospedagem 24/7 (Dokploy)
* **Regra de Ouro:** O agente deve ser imune a desligamento de computadores pessoais.
* **Container:** Dockerfile baseado em Debian/Ubuntu contendo:
  - Python 3.11+
  - Playwright Chromium com dependências de sistema (`playwright install chromium --with-deps`)
  - FFmpeg nativo
  - Cron daemon interno ou agendador `APScheduler` em segundo plano
* **Hospedagem:** VPS no Dokploy (GCP `faleoficial.com.br`) com certificado SSL automático via Cloudflare e Traefik.

---

## 🧠 4. GUIA DE ENSINO PARA OUTRAS LLMS (COMO INSTANCIAR UM NOVO SENTINELA)

> [!IMPORTANT]
> **Instrução Mandatória para Agentes de IA:**  
> Quando você for solicitado a criar um novo sentinela (ex: YouTube, TikTok, Threads, Notícias, Concorrentes), siga rigorosamente o checklist de 5 passos abaixo. É expressamente proibido pular etapas.

```
┌────────────────────────────────────────────────────────────────────────┐
│  PASSO 1: Declarar o Contrato da Fonte (Origem, Tipo e Frequência)    │
├────────────────────────────────────────────────────────────────────────┤
│  PASSO 2: Implementar o Interceptor & Extrator Multimodal (Playwright)  │
├────────────────────────────────────────────────────────────────────────┤
│  PASSO 3: Criar o Schema Pydantic v2 e o Curador Cognitivo (Groq)       │
├────────────────────────────────────────────────────────────────────────┤
│  PASSO 4: Criar o Endpoint do Feed RSS Privado com Token (Zero-Trust)  │
├────────────────────────────────────────────────────────────────────────┤
│  PASSO 5: Escrever os Testes Automatizados (BDD + TDD) e Dockerfile     │
└────────────────────────────────────────────────────────────────────────┘
```

### Regras Invioláveis de Código para a LLM:
1. **Zero `print()`:** Use sempre `logging.getLogger(__name__)`.
2. **Zero Hardcode de Credenciais:** Tokens e cookies vêm de variáveis de ambiente (`os.getenv(...)`).
3. **Zero Acoplamento Frontend:** O servidor de sentinela é 100% Python puro (FastAPI / Uvicorn). Interfaces (Next.js, Kaeslia) consomem via REST/RSS.
4. **Zero Gastos com APIs Pagas:** Priorize sempre o tier gratuito da Groq API para Whisper e Llama 3.3.

---

## 📌 5. TEMPLATE CANÔNICO DE ESPECIFICAÇÃO
Para instanciar uma nova implementação deste padrão, crie o documento correspondente utilizando o modelo oficial:
👉 [`templates/agents/SENTINEL_SPECIFICATION_TEMPLATE.md`](file:///home/adao/Dev/infra/engineering-framework/templates/agents/SENTINEL_SPECIFICATION_TEMPLATE.md)
