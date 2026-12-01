import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { I18nProvider } from '@/shared/i18n'
import { WishlistPage } from '@/features/wishlist/WishlistPage'
import { useWishlistStore } from '@/features/wishlist/store'
import { useCartStore } from '@/features/cart/store'
import { games } from '@/data/games'

describe('WishlistPage reactivity', () => {
  beforeEach(() => {
    useWishlistStore.getState().clearWishlist()
    useCartStore.getState().clearCart()
  })

  it('updates button state immediately when adding wishlist game to cart', async () => {
    const user = userEvent.setup()
    useWishlistStore.getState().addItem(games[0])

    render(
      <MemoryRouter>
        <I18nProvider>
          <WishlistPage />
        </I18nProvider>
      </MemoryRouter>
    )

    const addBtn = screen.getByRole('button', { name: /Add to Cart|Adicionar ao Carrinho/i })
    expect(addBtn).toBeEnabled()

    await user.click(addBtn)

    expect(useCartStore.getState().items).toHaveLength(1)
    const inCartBtn = screen.getByRole('button', { name: /In Cart|No Carrinho/i })
    expect(inCartBtn).toBeDisabled()
  })
})
