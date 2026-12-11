import { ArrowLeft, House } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button, Card } from '../components/ui'

function NotFound() {
  const location = useLocation()

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center py-12">
      <Card className="w-full p-8 text-center sm:p-10">
        <p className="text-sm font-semibold tracking-wide text-brand-600">ERROR 404</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          There is no LexNode page at <span className="break-all font-medium text-text-primary">{location.pathname}</span>.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={() => window.history.back()}>
            <ArrowLeft aria-hidden="true" size={16} /> Go back
          </Button>
          <Button as={Link} to="/">
            <House aria-hidden="true" size={16} /> Home
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default NotFound
