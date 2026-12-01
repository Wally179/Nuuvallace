import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { I18nProvider } from '@/shared/i18n'
import { CartPage } from '@/features/cart/CartPage'
import { LibraryPage } from '@/features/library/LibraryPage'
import { useCartStore } from '@/features/cart/store'
import { useLibraryStore } from '@/features/library/store'
import { games } from '@/data/games'

function renderWithRouter(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <I18nProvider>{ui}</I18nProvider>
    </MemoryRouter>
  )
}

describe('Cart, Coupon, Simulated Checkout & Library', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart()
    useLibraryStore.getState().clearLibrary()
  })

  it('applies valid coupons and rejects invalid ones in CartPage', async () => {
    const user = userEvent.setup()
    useCartStore.getState().addItem(games[0]) // The Witcher 3: 129.90 with 75% off = 32.475

    renderWithRouter(<CartPage />)

    const couponInput = screen.getByPlaceholderText(/NUUV10/i)
    await user.type(couponInput, 'BADCODE')
    await user.click(screen.getByRole('button', { name: /Apply|Aplicar/i }))
    expect(screen.getByText(/Invalid coupon|Cupom inválido/i)).toBeInTheDocument()

    await user.clear(couponInput)
    await user.type(couponInput, 'GAMER20')
    await user.click(screen.getByRole('button', { name: /Apply|Aplicar/i }))
    expect(screen.getByText(/GAMER20 \(-20%\)/i)).toBeInTheDocument()
  })

  it('completes simulated checkout, clears cart, and unlocks key in LibraryPage', async () => {
    const user = userEvent.setup()
    useCartStore.getState().addItem(games[3]) // Hollow Knight

    const { unmount } = renderWithRouter(<CartPage />)

    await user.click(screen.getByRole('button', { name: /Proceed to Checkout|Finalizar Compra/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Confirm Purchase|Confirmar Compra/i }))

    await waitFor(
      () => {
        expect(screen.getByText(/Order Confirmed|Pedido Confirmado/i)).toBeInTheDocument()
      },
      { timeout: 2000 }
    )

    expect(useCartStore.getState().items).toHaveLength(0)
    expect(useLibraryStore.getState().entries).toHaveLength(1)

    unmount()

    // Render LibraryPage and toggle reveal activation key
    renderWithRouter(<LibraryPage />)
    expect(screen.getByText(games[3].title)).toBeInTheDocument()

    const revealBtn = screen.getByRole('button', { name: /Reveal key|Revelar chave/i })
    await user.click(revealBtn)
    expect(screen.getByText(useLibraryStore.getState().entries[0].activationKey)).toBeInTheDocument()
  })
})
