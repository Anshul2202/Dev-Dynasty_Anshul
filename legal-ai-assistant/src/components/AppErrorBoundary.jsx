import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button, Card } from './ui'

class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6 py-12">
          <Card className="w-full p-8 text-center">
            <AlertTriangle aria-hidden="true" className="mx-auto size-8 text-amber-700" />
            <h1 className="mt-4 text-xl font-semibold text-text-primary">Something went wrong</h1>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              LexNode could not display this page. Reload it to try again.
            </p>
            <Button className="mt-6" onClick={() => window.location.reload()}>
              Reload page
            </Button>
          </Card>
        </main>
      )
    }

    return this.props.children
  }
}

export default AppErrorBoundary
