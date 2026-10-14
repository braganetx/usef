# 📖 Glossário — Due Diligence Framework

> Para uso por perfis não-técnicos: advogados, investidores, product owners.

---

**RBAC** (Role-Based Access Control)  
Sistema de controle de acesso onde cada usuário tem um papel (ex: Admin, Editor, Leitor) e só pode fazer o que seu papel permite.

**JWT** (JSON Web Token)  
"Crachá digital" que o servidor emite após login. Contém dados do usuário criptografados (nome, papel, empresa). Sem JWT válido, nenhuma API responde.

**Multi-tenant**  
Quando vários clientes ("tenants") usam o mesmo software mas com dados completamente isolados. Como um prédio com apartamentos: mesma estrutura, portas separadas.

**RLS** (Row Level Security)  
Segurança no banco de dados que garante que uma consulta retorna APENAS dados do cliente correto. Mesmo que um bug "esqueça" de filtrar, o banco recusa.

**POG** (Programação Orientada a Gambiarras)  
Código de baixa qualidade, "remendado" em vez de projetado. Inclui dados falsos em produção, senhas no código, e soluções que "funcionam mas não deveria".

**localStorage**  
Armazenamento temporário no navegador do usuário. Problemático para dados persistentes porque: desaparece se o usuário limpar o cache, não sincroniza entre dispositivos, não tem controle de acesso.

**Mock / Fake Data**  
Dados fabricados para testes. Aceitável em ambiente de desenvolvimento. Inaceitável em produção.

**LGPD / GDPR**  
Leis de proteção de dados pessoais (Lei Geral de Proteção de Dados - Brasil / General Data Protection Regulation - EU). Violações geram multas de até 2% do faturamento (LGPD) ou 4% (GDPR).

**DPIA** (Data Protection Impact Assessment)  
Análise de impacto que deve ser feita antes de processar dados pessoais de alto risco. Exigida pela LGPD e GDPR.

**ROPA** (Records of Processing Activities)  
Registro obrigatório de todas as operações com dados pessoais: o que coleta, por quê, por quanto tempo guarda.

**Soft Delete**  
Deletar "virtualmente" um registro (marcando como deletado) sem removê-lo do banco. Permite recuperação posterior e conformidade com LGPD (direito ao esquecimento controlado).

**Bus Factor**  
Número de pessoas que, se saíssem da empresa, paralisariam o desenvolvimento. Bus Factor = 1 é alto risco em M&A.

**CVE** (Common Vulnerability Exposure)  
Código de identificação de vulnerabilidade de segurança conhecida. CVE com CVSS ≥ 9.0 = crítico.

**SBOM** (Software Bill of Materials)  
Lista completa de todos os componentes de software usados, com versões e licenças. Como a lista de ingredientes de um produto.

**DDD** (Domain-Driven Design)  
Abordagem de software onde o código espelha o vocabulário e as regras do negócio. Facilita manutenção por times que crescem.

**Ubiquitous Language**  
Vocabulário compartilhado entre desenvolvedores e especialistas de negócio. "Cliente" no código significa exatamente o que o time de vendas chama de "Cliente".

**BDD** (Behavior-Driven Development)  
Escrita de testes em linguagem de negócio ("Dado que... Quando... Então..."). Permite que não-técnicos validem se o software se comporta como esperado.

**PBT** (Property-Based Testing)  
Testes que verificam propriedades matemáticas do código usando milhares de inputs aleatórios. Encontra bugs impossíveis de descobrir manualmente.

**Zero Trust**  
Arquitetura de segurança onde NADA é confiável por padrão — nem redes internas, nem serviços, nem usuários. Tudo precisa ser autenticado e autorizado.

**12-Factor App**  
Conjunto de 12 princípios para construir software escalável e manutenível na nuvem. Inclui: configuração via variáveis de ambiente, logs como fluxo de eventos, processos stateless.

**DORA Metrics**  
4 métricas que medem a excelência de um time de engenharia: frequência de deploy, tempo de ciclo de mudança, taxa de falha em mudanças, tempo de restauração de serviço.

**Conventional Commits**  
Padrão de mensagens de commit que facilita geração automática de changelogs e versionamento semântico. Ex: `feat: adicionar login com Google`.

**Chain-of-Title (IP)**  
Cadeia de propriedade intelectual: prova documentada de que todo o código do produto pertence à empresa (não a freelancers ou ex-funcionários).
