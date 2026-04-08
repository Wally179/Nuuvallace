import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCcw } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-accent-rose/10 flex items-center justify-center mb-6">
            <AlertTriangle className="w-8 h-8 text-accent-rose" />
          </div>
          <h2 className="text-xl font-bold text-surface-100 mb-2">
            Oops! Algo deu errado.
          </h2>
          <p className="text-surface-400 max-w-md mb-8">
            Nossa aplicação encontrou um erro inesperado. O time de suporte já foi notificado.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-medium transition-colors"
          >
            <RefreshCcw className="w-4 h-4" />
            Tentar novamente
          </button>
          
          {import.meta.env.DEV && this.state.error && (
            <div className="mt-8 p-4 bg-surface-900 rounded-lg text-left max-w-2xl w-full overflow-auto">
              <p className="text-accent-rose font-mono text-sm mb-2 font-bold">{this.state.error.message}</p>
              <pre className="text-surface-400 font-mono text-xs whitespace-pre-wrap">
                {this.state.error.stack}
              </pre>
            </div>
          )}
        </div>
      )
    }

    return this.props.children
  }
}
