# 🎮 Nuuvallace — Loja Digital de Jogos

Um projeto Full-Front-End de e-commerce digital de video-games, focado em **alta performance**, **arquitetura limpa**, **resiliência de dados** e **experiência do usuário (UX)**.

Inspirado na usabilidade e estrutura de negócios de lojas líderes como a **Nuuvem**, o *Nuuvallace* combina um catálogo curado de 44 jogos reais (incluindo títulos Free-to-Play) com **integrações reais de APIs públicas em tempo real** e fallback automático para garantir funcionamento contínuo mesmo offline.

---

## 🚀 Como Executar Localmente

O projeto funciona imediatamente sem chaves de API obrigatórias!

```bash
# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento (Vite + Proxies locais)
npm run dev

# Execute o linter (ESLint)
npm run lint

# Execute a suíte de testes automatizados (Vitest)
npm test

# Verifique a checagem de tipos e build de produção
npm run build
```

---

## 🌐 Fontes de Dados & APIs Conectadas (Arquitetura Híbrida)

Para evitar que o projeto quebre por rate-limits ou ausência de chaves secretas, implementamos uma **camada de dados híbrida com cache TTL e fallback gracioso**:

| Fonte / API | Uso no Projeto | Modo de Conexão |
|---|---|---|
| **CheapShark Public API (`v1.0`)** | Radar de ofertas ao vivo (`/deals`), comparador multi-loja na página do jogo e **menor preço histórico**. | CORS nativo no browser (sem API key) + fallback local |
| **AwesomeAPI Economia & Frankfurter (ECB)** | Cotação comercial ao vivo **BRL ↔ USD ↔ EUR** com seletor de moeda no Header. | CORS nativo (sem API key) + cache 30 min + fallback |
| **Steam Multi-CDN** | Capas 16:9, headers e screenshots com failover automático (`fastly` → `cloudflare` → `akamai`). | CDN pública + `LazyImage` com `IntersectionObserver` |
| **Steam Storefront + ProtonDB + GamerPower** | Enriquecimento opcional de screenshots HD, selos **Steam Deck Verified / ProtonDB** e **Giveaways gratuitos**. | Vite Dev/Preview Proxy (`/proxy/*`) com degradação graciosa em builds estáticos |
| **Catálogo Curado Local (`44 jogos`)** | Base completa em PT-BR e EN com especificações técnicas, gêneros, plataformas e títulos F2P. | Assíncrono via `gameApi.ts` |

---

## ✨ Funcionalidades Principais

- **Hero Carousel em Destaque:** Rotação de jogos em destaque com controle de pausa/navegação e compra rápida.
- **Catálogo Inteligente:** Filtros por gênero, plataforma, faixa de preço dinâmica (até R$ 400), presets rápidos (*Grátis*, *Até R$ 50*, *Até R$ 100*), chips removíveis, visualização em **Grade / Lista** e sincronização completa via URL.
- **Command Palette (`Ctrl + K`):** Busca instantânea com debounce por título, estúdio ou tag, histórico de buscas recentes e navegação por teclado (`↑` `↓` `Enter` `Esc`).
- **Radar de Ofertas ao Vivo (`/deals`):** Listagem dinâmica via CheapShark com filtros por loja, desconto mínimo e conversão automática para a moeda ativa.
- **Detalhes do Jogo (`/game/:slug`):** Galeria com **Lightbox** em tela cheia, comparador de preços ao vivo, perfil de hardware (*Leve / Intermediário / High-End*), jogos relacionados e compartilhamento.
- **Carrinho & Checkout Simulado (`/cart`):** Suporte a cupons (`NUUV10`, `GAMER20`, `PRIMEIRACOMPRA`), detalhamento de economia e modal de finalização (PIX / Cartão) que gera chaves digitais de ativação.
- **Minha Biblioteca (`/library`):** Armazena jogos desbloqueados com exibição e cópia segura das chaves digitais (`XXXXX-XXXXX-XXXXX`).

---

## 🧱 Stack Tecnológico

- **React 19** (`lazy`, `Suspense`, hooks customizados)
- **TypeScript 6** (tipagem estrita com `erasableSyntaxOnly` e `verbatimModuleSyntax`)
- **Vite 8** (chunking manual para `vendor`, `router`, `state` e proxy de desenvolvimento)
- **TailwindCSS v4** (`@theme`, Dark Mode e Light Mode editorial WCAG AA+)
- **Zustand 5** (stores persistidas em `localStorage` para Carrinho, Wishlist, Biblioteca e Moeda)
- **React Router 7** (code splitting por rota + página 404 dedicada)
- **Vitest + Testing Library** (testes unitários e de integração)

---

## 🎨 Tipografia & Acessibilidade (A11y)

- **Sistema Tipográfico em 3 Camadas:** `Space Grotesk` (Display/Títulos), `Inter` (Leitura/UI) e `JetBrains Mono` com `tabular-nums` (Preços, Badges e Chaves).
- **Contraste & Tema:** Dark/Light mode via variáveis CSS sem re-renders JS; overlays dedicados sobre imagens garantindo legibilidade em qualquer tema.
- **Navegação & Semântica:** Atalho *Skip to Content*, sincronização automática de `<html lang>`, `aria-live` para notificações Toast e suporte a `prefers-reduced-motion`.
