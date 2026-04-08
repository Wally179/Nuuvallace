# 🎮 Nuuvallace — Loja Digital de Jogos

Um projeto Full-Front-End de e-commerce digital de video-games, focado em **alta performance**, **arquitetura limpa**, e **experiência do usuário (UX)**. O projeto busca servir como um case prático de portfólio.

Inspirado na usabilidade, estrutura de negócios e design contemporâneo de projetos líderes de mercado como a **Nuuvem**, o *Nuuvallace* foi pensado para impressionar do código ao visual.

> **Nota:** Este é um projeto de simulação profissional para portfólio. As decisões de arquitetura e mitigação de vulnerabilidades foram intencionais e documentadas abaixo.

---

## 🚀 Como Executar Localmente

O projeto não depende de nenhuma chave de API secreta, facilitando o start imediato!

```bash
# Clone este repositório
git clone <url-do-repositorio>
cd nuuvallace

# Instale as dependências
npm install

# Inicie o servidor em ambiente de desenvolvimento (Vite)
npm run dev

# Execute a suíte de testes (Vitest)
npm test

# Verifique o build para produção
npm run build
```

---

## 🧱 Stack Tecnológico & Racional

Para escalar de forma previsível e performática, cada dependência foi escolhida visando o menor ruído possível na bundle final.

| Tecnologia | Motivação |
|---|---|
| **React 19** | Biblioteca de UI padrão do mercado. Uso assíduo de extensões de hooks visando renderizações controladas (`useCallback`, `Suspense`, `lazy`). |
| **Vite 8** | Servidor de desenvolvimento rápido, suportando tree-shaking massivo e separação nativa de chunks (HMR relâmpago). |
| **TypeScript 6** | A espinha dorsal da arquitetura. Tipagem estrita não apenas para ferramentas de log, mas como documentação funcional base. |
| **TailwindCSS v4** | CSS zero-runtime. Uso agressivo do novo motor (alpha/v4) de `@theme` e *CSS Variables* nativas para refatoração de light/dark modes com 0% re-renders via classes condicionais. |
| **Zustand 5** | Selecionado no lugar do *Redux/Context API*. Garantimos gerenciamento de `store` limpo (Carrinho/Lista de Desejos) pesando menos de 1kb, e com persistência via `localStorage` imbutida nativamente. |
| **React Router 7** | Roteamento Client-Side (SPA) focado em lazy-loading. Filtros do catálogo alteram a URL permitindo que Views inteiras sejam favoritadas/compartilhadas. |

---

## 🏗️ Arquitetura Feature-First (Limpa)

O projeto foi dividido pensando não no aspecto visual (Pages vs Widgets), mas através das áreas de funcionalidade / domínio.

```
src/
├── api/                    # "Mock" Inteligente do Backend (com delay na rede)
├── data/                   # JSON estático consumindo Imagens Oficiais da Cloudflare
├── features/               # Módulos restritos ao próprio domínio
│   ├── catalog/            # Lógica e Views do Catálogo (Busca, Filtros, Listagem)
│   ├── game-details/       # Detalhes e UX de Mídia do Jogo
│   ├── cart/               # Workflow de Cesta e Persistência
│   └── wishlist/           # Workflow de Desejos
├── shared/                 # Código transversal partilhado (Design System, Contextos)
│   ├── components/         # Skeletons, ErrorBoundaries, Headers
│   ├── hooks/              # useDebounce, etc.
│   ├── i18n/               # Provider Nativo p/ PT-BR e EN
│   └── theme/              # Dark/Light nativo
└── App.tsx                 # Rotas Base + Error Boundary Central
```

### O Paradigma dos Dados (CDN vs API Rate Limits)

Em vez de bater nas APIs gratuitas (como RAWG ou IGDB) e potencialmente travar o projeto de avaliação nas mãos de um recrutador devido ao limite de créditos no *Rate Limit*, **decidi arquitetar um Backend Sintético**. 
A função `gameApi.ts` é 100% assíncrona, simula falhas e delays de latência, provendo metadados completos de +40 jogos. Tudo isso importando assets e imagens oficiais reais através da cdn pública oficial (`cdn.cloudflare.steamstatic.com`). *Eficiência garantida, apresentação perfeita!*

---

## ⚡ Performance em Destaque

1. **Lazy Loading Total (Code Splitting):** Através de `React.lazy`, acessar o catálogo não exige baixar as rotas de Cart ou Detalhes.
2. **Chunking Estratégico:** No `vite.config.ts`, as bibliotecas de terceiros pesadas (`react-dom`, `react-router`, `zustand`) são aglomeradas em um `vendor.js` e em módulos independentes que o browser guarda permanentemente em disco (Cache).
3. **Observabilidade Ociosa (IntersectionObserver):** Criamos a tag `LazyImage.tsx` com `triggerOnce`. Imagens de capas dos jogos só existem/baixam quando alcançam seu campo de visão no display. (0% layout shift, alto Lighthouse Score).
4. **Sem CSS-in-JS Engine:** TailwindCSS não emite JS que bloqueie o navegador de pintar a tela (TBT nulo). Mudar pro Modo Claro (`.light`) é feito por troca imediata de ponteiros RGB em variáveis CSS `(--color-surface)`.

---

## 🛡️ Segurança & Qualidade (Nível Sênior)

- **Error Boundaries:** A aplicação não trava com a fatídica "White Screen of Death". Se algum `Promise` ou ciclo de `Render` quebrar o React, a nossa arquitetura intercepta e exibe uma tela gentil de *Fallback de Recuperação*.
- **Content Security Policy (CSP):** Empregamos as *Meta Tags de Segurança* no arquivo central para previnir injeções indesejadas (XSS). O navegador literalmente "bloqueia" imagens que não venham de lugares que não confiamos (como Steam/Picsum), demonstrando controle rígido de tráfego de domínio.
- **Segurança de Links:** Todos os componentes estão preparados contra roubos de sessões via `window.opener` exploits através das configurações de no-referrer.

---

## ♿ Acessibilidade (A11y) & UX

Este projeto conta com dezenas de pequenos detalhes que humanizam o App:
* **Dark / Light Premium:** O Modo Claro inverte os tons das paletas *Surface* com inteligência visual, contrastando chumbo com as cores da marca.
* **Leitor de Tela:** Atalhos "Skip To Content" amigáveis, `aria-labels` e tags semânticas `<main>`, `<aside>`, `<nav>`.
* **Motor Automático de Skeletons:** Nenhum Spinner chato! Quando a internet (simulada) falha no tempo, esqueletos brilhantes mostram exatamente o formato exato da div do componente final aguardando o conteúdo, melhorando a *Percepção Visual de Loading*.
* **Busca e Atalhos Intuitivos:** Basta apertar `Ctrl + K` em qualquer lugar para pular para a Busca Principal do Header.

---

## 🧪 Testes de Domínio

Projeto possui testes com foco principal no que realmente importa em um e-commerce: comportamento de componente de Produto!
- Testes cobrindo validação total das mecânicas do **Catálogo**, sync de parâmetros HTTP URL, renders baseados no **GameCard**, lógicas que testam a taxação/abatimento de juros, e exibição condicional de badgets para "Gratuitos" e "Promoções". *(Rode npm test)*.

---

*Desenvolvido focado no detalhe. Código é o pilar que sustenta o design.*
