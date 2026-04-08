/**
 * Simple i18n system using React Context.
 * 
 * Design decision: We use a flat key-value structure with dot-notation keys
 * instead of nested objects. This makes lookups O(1) and avoids deep object traversal.
 * 
 * For a production app at scale, we'd use a library like react-i18next.
 * For this project scope, a simple context-based approach is cleaner and demonstrates
 * understanding of the pattern without adding a 30kb dependency.
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

export type Locale = 'en' | 'pt'

type TranslationRecord = Record<string, string>

const translations: Record<Locale, TranslationRecord> = {
  en: {
    // Navigation
    'nav.store': 'Store',
    'nav.wishlist': 'Wishlist',
    'nav.cart': 'Cart',
    'nav.search': 'Search games...',
    'nav.searchShortcut': 'Ctrl+K',

    // Catalog
    'catalog.title': 'Game Catalog',
    'catalog.subtitle': 'Discover your next adventure',
    'catalog.showing': 'Showing {count} of {total} games',
    'catalog.loadMore': 'Load More',
    'catalog.noResults': 'No games found',
    'catalog.noResultsDesc': 'Try adjusting your filters or search terms',
    'catalog.clearFilters': 'Clear all filters',
    'catalog.featured': 'Featured',

    // Filters
    'filter.title': 'Filters',
    'filter.genres': 'Genres',
    'filter.platforms': 'Platforms',
    'filter.priceRange': 'Price Range',
    'filter.onSale': 'On Sale Only',
    'filter.clear': 'Clear',
    'filter.apply': 'Apply Filters',
    'filter.active': '{count} active',

    // Sort
    'sort.label': 'Sort by',
    'sort.relevance': 'Relevance',
    'sort.priceAsc': 'Price: Low to High',
    'sort.priceDesc': 'Price: High to Low',
    'sort.rating': 'Rating',
    'sort.name': 'Name',
    'sort.releaseDate': 'Release Date',

    // Game details
    'game.addToCart': 'Add to Cart',
    'game.inCart': 'In Cart',
    'game.addToWishlist': 'Add to Wishlist',
    'game.removeFromWishlist': 'Remove from Wishlist',
    'game.description': 'Description',
    'game.screenshots': 'Screenshots',
    'game.systemRequirements': 'System Requirements',
    'game.minimum': 'Minimum',
    'game.recommended': 'Recommended',
    'game.developer': 'Developer',
    'game.publisher': 'Publisher',
    'game.releaseDate': 'Release Date',
    'game.genres': 'Genres',
    'game.platforms': 'Platforms',
    'game.metacritic': 'Metacritic',
    'game.free': 'Free',
    'game.os': 'OS',
    'game.processor': 'Processor',
    'game.memory': 'Memory',
    'game.graphics': 'Graphics',
    'game.storage': 'Storage',
    'game.buyNow': 'Buy Now',
    'game.backToCatalog': 'Back to catalog',

    // Cart
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.emptyDesc': 'Add some games to get started!',
    'cart.total': 'Total',
    'cart.checkout': 'Checkout',
    'cart.remove': 'Remove',
    'cart.continueShopping': 'Continue Shopping',
    'cart.items': '{count} item(s)',

    // Wishlist
    'wishlist.title': 'My Wishlist',
    'wishlist.empty': 'Your wishlist is empty',
    'wishlist.emptyDesc': 'Browse games and add them to your wishlist!',

    // Common
    'common.loading': 'Loading...',
    'common.error': 'Something went wrong',
    'common.retry': 'Try Again',
    'common.close': 'Close',
    'common.darkMode': 'Dark Mode',
    'common.lightMode': 'Light Mode',
    'common.language': 'Language',

    // Platforms
    'platform.pc': 'PC',
    'platform.playstation': 'PlayStation',
    'platform.xbox': 'Xbox',
    'platform.nintendo': 'Nintendo',
    'platform.mac': 'Mac',
    'platform.linux': 'Linux',

    // Genres
    'genre.action': 'Action',
    'genre.adventure': 'Adventure',
    'genre.rpg': 'RPG',
    'genre.strategy': 'Strategy',
    'genre.simulation': 'Simulation',
    'genre.sports': 'Sports',
    'genre.racing': 'Racing',
    'genre.puzzle': 'Puzzle',
    'genre.horror': 'Horror',
    'genre.indie': 'Indie',
    'genre.shooter': 'Shooter',
    'genre.open-world': 'Open World',
    'genre.platformer': 'Platformer',
    'genre.fighting': 'Fighting',
    'genre.survival': 'Survival',

    // Footer
    'footer.rights': '© 2026 Nuuvallace. All rights reserved.',
    'footer.tagline': 'Your next game awaits.',
    'footer.about': 'About',
    'footer.contact': 'Contact',
    'footer.terms': 'Terms',
    'footer.privacy': 'Privacy',
  },
  pt: {
    // Navigation
    'nav.store': 'Loja',
    'nav.wishlist': 'Lista de Desejos',
    'nav.cart': 'Carrinho',
    'nav.search': 'Buscar jogos...',
    'nav.searchShortcut': 'Ctrl+K',

    // Catalog
    'catalog.title': 'Catálogo de Jogos',
    'catalog.subtitle': 'Descubra sua próxima aventura',
    'catalog.showing': 'Mostrando {count} de {total} jogos',
    'catalog.loadMore': 'Carregar Mais',
    'catalog.noResults': 'Nenhum jogo encontrado',
    'catalog.noResultsDesc': 'Tente ajustar seus filtros ou termos de busca',
    'catalog.clearFilters': 'Limpar todos os filtros',
    'catalog.featured': 'Destaque',

    // Filters
    'filter.title': 'Filtros',
    'filter.genres': 'Gêneros',
    'filter.platforms': 'Plataformas',
    'filter.priceRange': 'Faixa de Preço',
    'filter.onSale': 'Apenas em Promoção',
    'filter.clear': 'Limpar',
    'filter.apply': 'Aplicar Filtros',
    'filter.active': '{count} ativo(s)',

    // Sort
    'sort.label': 'Ordenar por',
    'sort.relevance': 'Relevância',
    'sort.priceAsc': 'Preço: menor para maior',
    'sort.priceDesc': 'Preço: maior para menor',
    'sort.rating': 'Avaliação',
    'sort.name': 'Nome',
    'sort.releaseDate': 'Data de Lançamento',

    // Game details
    'game.addToCart': 'Adicionar ao Carrinho',
    'game.inCart': 'No Carrinho',
    'game.addToWishlist': 'Adicionar à Lista de Desejos',
    'game.removeFromWishlist': 'Remover da Lista de Desejos',
    'game.description': 'Descrição',
    'game.screenshots': 'Capturas de Tela',
    'game.systemRequirements': 'Requisitos do Sistema',
    'game.minimum': 'Mínimo',
    'game.recommended': 'Recomendado',
    'game.developer': 'Desenvolvedor',
    'game.publisher': 'Editora',
    'game.releaseDate': 'Data de Lançamento',
    'game.genres': 'Gêneros',
    'game.platforms': 'Plataformas',
    'game.metacritic': 'Metacritic',
    'game.free': 'Grátis',
    'game.os': 'Sistema Operacional',
    'game.processor': 'Processador',
    'game.memory': 'Memória',
    'game.graphics': 'Placa de Vídeo',
    'game.storage': 'Armazenamento',
    'game.buyNow': 'Comprar Agora',
    'game.backToCatalog': 'Voltar ao catálogo',

    // Cart
    'cart.title': 'Carrinho de Compras',
    'cart.empty': 'Seu carrinho está vazio',
    'cart.emptyDesc': 'Adicione alguns jogos para começar!',
    'cart.total': 'Total',
    'cart.checkout': 'Finalizar Compra',
    'cart.remove': 'Remover',
    'cart.continueShopping': 'Continuar Comprando',
    'cart.items': '{count} item(ns)',

    // Wishlist
    'wishlist.title': 'Minha Lista de Desejos',
    'wishlist.empty': 'Sua lista de desejos está vazia',
    'wishlist.emptyDesc': 'Navegue pelos jogos e adicione à sua lista!',

    // Common
    'common.loading': 'Carregando...',
    'common.error': 'Algo deu errado',
    'common.retry': 'Tentar Novamente',
    'common.close': 'Fechar',
    'common.darkMode': 'Modo Escuro',
    'common.lightMode': 'Modo Claro',
    'common.language': 'Idioma',

    // Platforms
    'platform.pc': 'PC',
    'platform.playstation': 'PlayStation',
    'platform.xbox': 'Xbox',
    'platform.nintendo': 'Nintendo',
    'platform.mac': 'Mac',
    'platform.linux': 'Linux',

    // Genres
    'genre.action': 'Ação',
    'genre.adventure': 'Aventura',
    'genre.rpg': 'RPG',
    'genre.strategy': 'Estratégia',
    'genre.simulation': 'Simulação',
    'genre.sports': 'Esportes',
    'genre.racing': 'Corrida',
    'genre.puzzle': 'Puzzle',
    'genre.horror': 'Terror',
    'genre.indie': 'Indie',
    'genre.shooter': 'Tiro',
    'genre.open-world': 'Mundo Aberto',
    'genre.platformer': 'Plataforma',
    'genre.fighting': 'Luta',
    'genre.survival': 'Sobrevivência',

    // Footer
    'footer.rights': '© 2026 Nuuvallace. Todos os direitos reservados.',
    'footer.tagline': 'Seu próximo jogo te espera.',
    'footer.about': 'Sobre',
    'footer.contact': 'Contato',
    'footer.terms': 'Termos',
    'footer.privacy': 'Privacidade',
  },
}

interface I18nContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, params?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function getInitialLocale(): Locale {
  const stored = localStorage.getItem('nuuvallace-locale')
  if (stored === 'en' || stored === 'pt') return stored
  const browserLang = navigator.language.slice(0, 2)
  return browserLang === 'pt' ? 'pt' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem('nuuvallace-locale', newLocale)
  }, [])

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let text = translations[locale][key] || key

      if (params) {
        Object.entries(params).forEach(([paramKey, paramValue]) => {
          text = text.replace(`{${paramKey}}`, String(paramValue))
        })
      }

      return text
    },
    [locale]
  )

  return (
    <I18nContext value={{ locale, setLocale, t }}>
      {children}
    </I18nContext>
  )
}

export function useTranslation() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider')
  }
  return context
}
