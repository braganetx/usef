# ⚖️ Checklist — IP, Legal & Licenças OSS

## 1. Propriedade Intelectual (Chain of Title)

- [ ] Todo o código-fonte tem autoria clara (colaboradores registrados)
- [ ] Contratos de trabalho dos desenvolvedores incluem cláusula de cessão de IP
- [ ] Freelancers/contractors assinaram contrato com cessão explícita de IP
- [ ] Uso de código de IA (GitHub Copilot, Claude, ChatGPT) documentado e revisado
- [ ] Nenhum código copiado de StackOverflow/fóruns sem verificação de licença

## 2. Auditoria de Licenças OSS

### Licenças Permissivas (✅ Geralmente seguras para SaaS proprietário)
- MIT, Apache 2.0, BSD 2-Clause, BSD 3-Clause, ISC

### Licenças Copyleft Fraco (⚠️ Verificar caso a caso)
- LGPL: ok se usada como biblioteca dinâmica, não modificada
- MPL 2.0: ok para arquivos separados, não para todo o projeto

### Licenças Copyleft Forte (🔴 BLOQUEANTE — contamina código proprietário)
- GPL v2, GPL v3: qualquer código linkado deve ser GPL
- AGPL: pior caso — aplicações web que expõem funcionalidade devem ser abertas

- [ ] SBOM (Software Bill of Materials) gerado com todas as dependências e licenças
- [ ] Nenhuma dependência com licença GPL/AGPL em uso em código proprietário
- [ ] Análise de licenças de transitive dependencies (dependências das dependências)

### Ferramentas de Auditoria
```bash
# Node.js
npx license-checker --production --onlyAllow "MIT;Apache-2.0;BSD-2-Clause;BSD-3-Clause;ISC"

# Python
pip install pip-licenses
pip-licenses --format=markdown

# Gerar SBOM com CycloneDX
npm install -g @cyclonedx/cyclonedx-npm
cyclonedx-npm --output-format json --output-file sbom.json
```

## 3. Patentes

- [ ] Análise de patentes realizada para tecnologias core do produto
- [ ] Nenhuma patente conhecida violada nos algoritmos implementados
- [ ] Freedom to Operate (FTO) assessment realizado (para projetos de alto risco)

## 4. Marcas Registradas

- [ ] Nome do produto verificado no INPI (Brasil) para as classes NCL relevantes
- [ ] Domínio registrado e renovado
- [ ] Redes sociais com username do produto (@kaeslia) registradas
- [ ] Processo de registro de marca iniciado nas classes corretas (NCL 42 para SaaS)

## 5. Contratos e Termos

- [ ] Terms of Service (ToS) redigidos por advogado e publicados
- [ ] Privacy Policy (Política de Privacidade) conforme LGPD/GDPR publicada
- [ ] DPA (Data Processing Agreement) para clientes que processam dados de terceiros
- [ ] SLA (Service Level Agreement) definido com penalidades por downtime
- [ ] Contrato de licença de uso (EULA) para clientes enterprise
