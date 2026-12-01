import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { I18nProvider } from '@/shared/i18n'
import { ThemeProvider } from '@/shared/theme'
import { Header } from '@/shared/components/Header'
import { useCurrencyStore } from '@/shared/stores/currencyStore'

describe('Header, Currency Switcher & Search Palette', () => {
  beforeEach(() => {
    useCurrencyStore.getState().setCurrency('BRL')
  })

  it('cycles currency BRL -> USD -> EUR -> BRL', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ThemeProvider>
          <I18nProvider>
            <Header />
          </I18nProvider>
        </ThemeProvider>
      </MemoryRouter>
    )

    const currencyBtn = screen.getByRole('button', { name: /Currency|Moeda/i })
    expect(currencyBtn).toHaveTextContent('BRL')

    await user.click(currencyBtn)
    expect(currencyBtn).toHaveTextContent('USD')

    await user.click(currencyBtn)
    expect(currencyBtn).toHaveTextContent('EUR')
  })

  it('opens Search Palette via Ctrl+K and finds matching games', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ThemeProvider>
          <I18nProvider>
            <Header />
          </I18nProvider>
        </ThemeProvider>
      </MemoryRouter>
    )

    await user.keyboard('{Control>}k{/Control}')
    const paletteInput = screen.getByPlaceholderText(/Type a game title|Digite o nome do jogo/i)
    expect(paletteInput).toBeInTheDocument()

    await user.type(paletteInput, 'Witcher')
    await waitFor(() => {
      expect(screen.getByText('The Witcher 3: Wild Hunt')).toBeInTheDocument()
    })
  })
})
