# 🎨 Checklist — UX, IHC, Acessibilidade & PWA

> Referência: WCAG 2.2, Nielsen 10 Heuristics, ISO 9241-210 (Human-Centered Design)

## 1. Acessibilidade (WCAG 2.2 — Nível AA mínimo)

- [ ] Todos os elementos interativos acessíveis via teclado (Tab, Enter, Space, Esc)
- [ ] Imagens com `alt` texto descritivo (não "image" ou vazio para imagens decorativas: `alt=""`)
- [ ] Contraste de cor mínimo 4.5:1 para texto normal, 3:1 para texto grande
- [ ] Labels associados a todos os inputs de formulário (`<label for>` ou `aria-label`)
- [ ] Estrutura de headings hierárquica (H1 → H2 → H3, sem saltos)
- [ ] Sem conteúdo que pisca mais de 3 vezes por segundo
- [ ] Mensagens de erro descritivas e associadas ao campo via `aria-describedby`
- [ ] Focus visible em todos os elementos interativos (não remover outline)
- [ ] ARIA roles usados corretamente (não substituir HTML semântico sem necessidade)

## 2. Design System & Temas

- [ ] Design tokens definidos centralmente (cores, tipografia, espaçamentos, bordas)
- [ ] Mínimo 2 temas suportados: modo claro + modo escuro
- [ ] Preferência de tema **persistida no banco de dados** (não localStorage)
- [ ] Troca de tema sem reload da página (CSS variables ou BroadcastChannel)
- [ ] Tema sincronizado entre abas e dispositivos via banco/cookie

## 3. Responsividade & Mobile

- [ ] Layout responsivo: testado em 320px (mobile), 768px (tablet), 1440px (desktop)
- [ ] Touch targets mínimo 44x44px (iOS HIG / Google Material)
- [ ] Sem scroll horizontal em nenhuma breakpoint
- [ ] Formulários usáveis no mobile (zoom automático desabilitado via `font-size: 16px`)

## 4. PWA (Progressive Web App)

- [ ] `manifest.json` com nome, ícones (192x192, 512x512), `theme_color`, `display: standalone`
- [ ] Service Worker registrado (cache de assets, offline básico)
- [ ] HTTPS obrigatório (PWA requirement)
- [ ] Score Lighthouse PWA ≥ 90
- [ ] Installable: botão "Adicionar à tela inicial" funcional

## 5. Performance Web (Core Web Vitals)

| Métrica | Target | Ferramenta |
|---------|--------|------------|
| LCP (Largest Contentful Paint) | ≤ 2.5s | Lighthouse |
| INP (Interaction to Next Paint) | ≤ 200ms | Lighthouse |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | Lighthouse |
| FCP (First Contentful Paint) | ≤ 1.8s | Lighthouse |
| TTFB (Time to First Byte) | ≤ 800ms | WebPageTest |

## 6. Heurísticas de Nielsen (UX)

| # | Heurística | Status |
|---|-----------|--------|
| 1 | Visibilidade do status do sistema (loading, success, error) | ⬜ |
| 2 | Correspondência com o mundo real (linguagem do usuário) | ⬜ |
| 3 | Controle e liberdade do usuário (desfazer, cancelar) | ⬜ |
| 4 | Consistência e padrões (mesma ação, mesmo resultado) | ⬜ |
| 5 | Prevenção de erros (validação antes do submit) | ⬜ |
| 6 | Reconhecimento em vez de lembrança (contexto visível) | ⬜ |
| 7 | Flexibilidade e eficiência de uso (atalhos para experts) | ⬜ |
| 8 | Design estético e minimalista | ⬜ |
| 9 | Ajuda a reconhecer, diagnosticar e recuperar de erros | ⬜ |
| 10 | Ajuda e documentação contextual | ⬜ |

## 7. Internacionalização (i18n) se aplicável

- [ ] Strings de UI externalizadas (não hardcoded no JSX)
- [ ] Datas formatadas conforme locale do usuário
- [ ] Números e moedas formatados conforme locale
- [ ] Suporte a RTL (right-to-left) planejado
