import { useSearchParams, Link } from 'react-router'
import './home.css'

export const ErrorRoute = () => {
  const [searchParams] = useSearchParams()
  const message = searchParams.get('message') || 'Something went wrong'
  const backTo = searchParams.get('backTo') || '/'

  return (
    <main className="page">
      <section className="panel">
        <h1>Error</h1>
        <p className="error">{message}</p>

        <div className="nav-links">
          <Link className="link-button" to={backTo}>
            Go back
          </Link>
          <Link className="link-button" to="/">
            Go to top
          </Link>
        </div>
      </section>
    </main>
  )
}
