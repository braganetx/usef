const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

/**
 * Motor de Avaliação de Viabilidade de Ideias (Product Discovery & Feasibility)
 * Analisa um arquivo Markdown contendo uma ideia de produto ou SaaS e avalia:
 * 1. Clareza da tese vs. Ideia Vaga (ICP, Dor, Alternativas atuais)
 * 2. Filtro da Morte Súbita (Thin-wrapper, GMUD humano, Tolerância a Alucinações)
 * 3. Unit Economics de Tokens de IA (Margem Bruta >= 75%)
 * 4. Sizing de Engenharia, Tempo e Custo de Mão de Obra
 * 5. Veredicto Executivo Formal (GO / PIVOT / KILL / GAP)
 *
 * Palavras-chave só levantam alertas. GO exige, no próprio Markdown, uma linha por filtro
 * no formato '- Dor Real: CONFIRMED — entrevistas.md — "trecho literal"', com o trecho presente na fonte.
 */
const PHASES_TOOL = path.join(__dirname, '../../tools/usef_phases.py');

/** O mesmo verificador do gate: confere se o trecho citado existe na fonte. */
function readViability(file) {
  const res = spawnSync('python3', [PHASES_TOOL, file], { encoding: 'utf-8' });
  if (res.status !== 0) throw new Error(`Filtros de viabilidade não verificados: ${res.stderr || res.error}`);
  return JSON.parse(res.stdout);
}

function hasUnnegatedMatch(text, regex) {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  const globalRegex = new RegExp(regex.source, flags);
  for (const match of text.matchAll(globalRegex)) {
    const before = text.slice(Math.max(0, match.index - 80), match.index);
    const clause = before.split(/[.!?\n;:]/).pop() || '';
    if (!/\b(?:não|nao|sem|nem|nunca|jamais|evita|evitando|longe de|not|no|never)\b/i.test(clause)) {
      return true;
    }
  }
  return false;
}

function evaluateIdea(filePath, opts = {}) {
  const resolvedPath = path.resolve(filePath);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`❌ Arquivo de ideia não encontrado: ${resolvedPath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(resolvedPath, 'utf-8');
  const fileName = path.basename(resolvedPath, path.extname(resolvedPath));
  console.log(`\n💡 [USEF Product Discovery] Avaliando viabilidade da ideia: "${fileName}"...`);
  console.log(`📄 Arquivo fonte: ${resolvedPath}\n`);

  const lower = content.toLowerCase();

  // 1. Análise de Clareza vs. Ideia Vaga
  const hasIcp = /(público|cliente|persona|icp|b2b|b2c|usuário|segmento|nicho|advogado|médico|contador|empresa)/i.test(content);
  const hasPain = /(dor|problema|gargalo|fricção|perda|ineficiência|manual|demora|custo)/i.test(content);
  const hasSolution = /(solução|plataforma|automação|sistema|app|saas|software|agente|pipeline)/i.test(content);
  const hasPricing = /(preço|ticket|mensalidade|assinatura|r\$|\$|cobrança|plano)/i.test(content);

  const vaguenessScore = [hasIcp, hasPain, hasSolution, hasPricing].filter(Boolean).length;
  const { filters, problems } = readViability(resolvedPath);
  const hasTicket = Number.isFinite(opts.ticket) && opts.ticket > 0;
  const isVague = vaguenessScore <= 2;

  // 2. Filtro da Morte Súbita (com verificação de negação no enunciado)
  const isThinWrapperRisk = hasUnnegatedMatch(content, /(wrapper|apenas prompt|chama chatgpt|camada fina|apenas openai)/i) ||
                            (hasUnnegatedMatch(content, /\bopenai\b/i) && !lower.includes('rag') && !lower.includes('banco') && !lower.includes('workflow'));

  const highGmudRisk = hasUnnegatedMatch(content, /(mudar cultura|mudar hábito|treinamento extensivo|adoção complexa)/i);

  const zeroToleranceHallucination = /(jurídico|medicina|diagnóstico|compliance fiscal|tributário|cirurgia|contrato vital)/i.test(content) &&
                                     !/(humano no loop|revisão humana|human-in-the-loop|supervisão)/i.test(content);

  // 3. Estimativa de Consumo de Tokens & IA (ticket em BRL, alinhado a simulador_unit_economics.py)
  let estimatedTokensPerUserMonth = 250000; // Baseline padrão SaaS
  if (lower.includes('rag') || lower.includes('documentos') || lower.includes('pdf')) estimatedTokensPerUserMonth = 600000;
  if (lower.includes('áudio') || lower.includes('vídeo') || lower.includes('transcrição')) estimatedTokensPerUserMonth = 1200000;
  if (lower.includes('agente') || lower.includes('autônomo') || lower.includes('multi-agente')) estimatedTokensPerUserMonth = 1500000;

  // Estimativa de custo de inferência (~$0.25 por 1M tokens) convertida para BRL (câmbio padrão 5.80)
  const usdToBrl = 5.80;
  const cogsPerUserUsd = (estimatedTokensPerUserMonth / 1000000) * 0.25;
  const cogsPerUserBrl = cogsPerUserUsd * usdToBrl;
  const suggestedTicketBrl = hasTicket ? opts.ticket : (cogsPerUserBrl > usdToBrl ? 297 : 99);
  const grossMargin = ((suggestedTicketBrl - cogsPerUserBrl) / suggestedTicketBrl) * 100;

  // 4. Sizing de Engenharia para o MVP
  const wordsCount = content.split(/\s+/).length;
  const estimatedStoryPoints = Math.max(15, Math.min(60, Math.round(wordsCount / 30) + 15));
  const humanDevHours = estimatedStoryPoints * 8;
  const aiDevHours = Math.round(humanDevHours / 3.8); // 3.8x aceleração USEF
  const hourlyRate = opts.rate || 65;
  const estimatedDevCostTraditional = humanDevHours * hourlyRate;
  const estimatedDevCostAi = aiDevHours * hourlyRate;
  const estimatedWeeksToMvp = Math.max(1, Math.round(aiDevHours / 40));

  // 5. Veredicto Executivo
  let verdict = 'GO';
  let verdictLabel;
  const flags = [];

  const gaps = filters.filter(f => f.status !== 'CONFIRMED').map(f => `Filtro "${f.name}" (${f.status}): ${f.detail}`);
  gaps.push(...problems.filter(p => !filters.some(f => p.startsWith(`${f.name}: `))));
  if (!hasTicket) gaps.push('Preço não informado: use --ticket <valor> (em R$); a margem abaixo usa um preço suposto.');

  // Texto curto não impede o GO quando os quatro filtros têm evidência.
  if (isVague && gaps.length > 0) {
    verdict = 'PIVOT';
    flags.push('⚠️ Ideia Vaga: Faltam definições claras de ICP pagador, dor quantificável ou modelo de receita.');
  }
  if (isThinWrapperRisk) {
    verdict = 'PIVOT';
    flags.push('⚠️ Risco de Thin-Wrapper: Projeto aparenta ser apenas uma interface sobre OpenAI sem retenção/moat de dados.');
  }
  if (highGmudRisk) {
    verdict = 'PIVOT';
    flags.push('⚠️ Risco Alto de GMUD (Fator Humano): Projeto exige mudança cultural ou treinamento extensivo sem mitigação de adoção.');
  }
  if (zeroToleranceHallucination) {
    verdict = 'PIVOT';
    flags.push('⚠️ Risco Extremo de Alucinação: Área crítica sem mecanismo explícito de Human-in-the-Loop.');
  }
  if (verdict === 'GO' && gaps.length > 0) verdict = 'GAP';
  flags.push(...gaps.map(g => `⚪ GAP: ${g}`));
  if (hasTicket && grossMargin < 75) {
    verdict = 'KILL';
    flags.push(`🔴 Margem Bruta de Tokens Insuficiente (${grossMargin.toFixed(1)}% < 75%). Modelo econômico insustentável.`);
  }

  verdictLabel = {
    GO: '🟢 GO (4 filtros com evidência; prossiga para especificação)',
    GAP: '⚪ GAP (Sem evidência suficiente para decidir)',
    PIVOT: '🟡 PIVOT (Ajustes obrigatórios antes de codar)',
    KILL: '🔴 KILL (Inviável no formato atual)'
  }[verdict];

  const unitEconPassed = grossMargin >= 75;

  // Gera Relatório em Markdown
  const report = `# 💡 Relatório de Avaliação de Viabilidade & Descoberta

> **Ideia / Produto:** ${fileName}  
> **Arquivo Base:** \`${resolvedPath}\`  
> **Data:** ${new Date().toISOString().slice(0, 10)}  
> **Metodologia:** USEF Product Engine (Pilar 1: Filtro da Morte Súbita + Unit Economics)

---

## 1. Veredicto Executivo

### ${verdictLabel}

${flags.length > 0 ? flags.map(f => `- ${f}`).join('\n') : '- Nenhum alerta.'}

| Filtro de Evidência | Estado | Evidência |
|---|:---:|---|
${filters.map(f => `| ${f.name} | \`${f.status}\` | ${f.detail} |`).join('\n')}

| Filtro da Morte Súbita (\`FILTRO-MORTE-SUBITA.md\`) | Resultado | Critério |
|---|:---:|---|
| **1. Thin Wrapper** | ${isThinWrapperRisk ? '🔴 Reprovado' : '🟢 Aprovado'} | Sem dependência pura de prompt/API sem moat |
| **2. Fator Humano (GMUD)** | ${highGmudRisk ? '🔴 Reprovado' : '🟢 Aprovado'} | Sem barreira crítica de mudança cultural/treinamento |
| **3. Tolerância à Alucinação** | ${zeroToleranceHallucination ? '🔴 Reprovado' : '🟢 Aprovado'} | Human-in-the-loop quando área crítica |
| **4. Unit Economics** | ${unitEconPassed ? '🟢 Aprovado' : '🔴 Reprovado'} | Margem bruta projetada >= 75% (${grossMargin.toFixed(1)}%) |

---

## 2. Clareza da Proposta

> \`INFERRED\`: busca por palavras-chave no texto. Não comprova mercado.

| Critério | Diagnóstico | Observação |
|---|---|---|
| **Definição de ICP (Comprador)** | ${hasIcp ? '✅ Detectado' : '❌ Vago'} | Quem assina o cheque precisa ser evidente |
| **Dor / Fricção Quantificada** | ${hasPain ? '✅ Detectada' : '❌ Fraca'} | Deve resolver um problema caro, não um "seria legal ter" |
| **Arquitetura da Solução** | ${hasSolution ? '✅ Estruturada' : '❌ Conceitual'} | Escopo de engenharia delineado |
| **Tese de Precificação** | ${hasPricing ? '✅ Presente' : '⚠️ Não especificada'} | Sugestão base: R$ ${suggestedTicketBrl.toFixed(2)}/mês |

---

## 3. Projeção de Unit Economics & Tokens de IA

> \`INFERRED\`: consumo e custo são suposições do USEF. Simule com \`usef product economics\`.

\`\`\`text
Ticket Mensal Projetado:      R$ ${suggestedTicketBrl.toFixed(2)} / usuário
Consumo Estimado de Tokens:    ~${(estimatedTokensPerUserMonth / 1000).toFixed(0)}k tokens/mês por usuário ativo
COGS de Inferência (LLM):     ~R$ ${cogsPerUserBrl.toFixed(2)} (USD $${cogsPerUserUsd.toFixed(2)}) / usuário/mês
Margem Bruta Projetada:        ${grossMargin.toFixed(1)}%  (Meta Constitucional: >= 75%)
\`\`\`

- **Modelo de IA:** consulte \`usef product matrix\`.

---

## 4. Estimativa de Esforço, Prazo e Custo de Desenvolvimento

> \`INFERRED\`: derivada do tamanho do texto e de uma aceleração suposta de 3,8x, sem medição.

| Dimensão | Equipe Humana Tradicional | USEF + Agentes de IA | Ganho / Aceleração |
|---|---|---|---|
| **Complexidade Estimada** | **${estimatedStoryPoints} Story Points** | **${estimatedStoryPoints} Story Points** | — |
| **Horas de Engenharia** | **${humanDevHours} horas** | **${aiDevHours} horas** | **3.8x mais rápido** |
| **Prazo até MVP Funcional** | ~${Math.round(humanDevHours / 40)} semanas | **~${estimatedWeeksToMvp} semanas** | Deploy em tempo recorde |
| **Custo de Mão de Obra ($65/h)** | **$${estimatedDevCostTraditional.toLocaleString()}** | **$${estimatedDevCostAi.toLocaleString()}** | **Economia de $${(estimatedDevCostTraditional - estimatedDevCostAi).toLocaleString()}** |

---

## 5. Próximos Passos Obrigatórios (Sob Governança USEF)

1. **Se o Veredicto for GO:**
   \`\`\`bash
   # 1. Crie a pasta do projeto e inicialize o USEF com auto-injeção de contexto
   mkdir ${fileName.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}
   usef init ${fileName.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}

   # 2. Conduza o detalhamento das especificações BDD via comando conversacional
   /usef-new "${fileName}"
   \`\`\`
2. **Se o Veredicto for PIVOT:**
   - Resolva as pendências listadas na Seção 1 (mitigação de alucinação, Human-in-the-Loop, GMUD ou definição de ICP) antes de escrever qualquer código.
`;

  console.log('═'.repeat(60));
  console.log(`VEREDICTO: ${verdictLabel}`);
  console.log('═'.repeat(60));
  console.log(`📊 Palavras-chave da tese: ${vaguenessScore}/4 (INFERRED)`);
  console.log(`💵 Margem Bruta Suposta (INFERRED): ${grossMargin.toFixed(1)}% (COGS: ~R$ ${cogsPerUserBrl.toFixed(2)}/usuário/mês)`);
  console.log(`⏱️ Prazo até MVP com USEF: ~${estimatedWeeksToMvp} semanas (~${aiDevHours}h de desenvolvimento)`);
  console.log(`💰 Custo Estimado com IA: $${estimatedDevCostAi.toLocaleString()} (vs $${estimatedDevCostTraditional.toLocaleString()} tradicional)`);
  
  if (flags.length > 0) {
    console.log(`\n⚠️ Atenção aos Alertas:`);
    flags.forEach(f => console.log(`   ${f}`));
  }

  // Se estiver dentro de um projeto com .usef ou .usef, grava o relatório
  const localUsef = fs.existsSync('.usef') ? path.resolve('.usef') : null;
  if (localUsef) {
    const reportPath = path.join(localUsef, 'reports', 'VIABILITY_ANALYSIS.md');
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, report, 'utf-8');
    console.log(`\n📄 Relatório formal gravado em: ${reportPath}`);
  }

  if (verdict !== 'GO') return { verdict, grossMargin, aiDevHours, report };

  console.log('\n💡 Para criar este projeto e seguir a esteira:');
  console.log(`   mkdir ${fileName.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}`);
  console.log(`   usef init ${fileName.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}\n`);

  return { verdict, grossMargin, aiDevHours, report };
}

module.exports = { evaluateIdea };
