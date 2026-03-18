import { Link } from 'react-router'
import './home.css'

export const IndexRoute = () => {
  return (
    <main className="page">
      <section className="panel">
        <h1>React Router v7 Data Mode Demo</h1>
        <p>
          Loader and Action examples are split into separate pages for easier
          testing.
        </p>
      </section>

      <section className="panel">
        <h2>Examples</h2>
        <div className="nav-links">
          <Link className="link-button" to="/loader">
            Open Loader page
          </Link>
          <Link className="link-button" to="/action">
            Open Action page
          </Link>
        </div>
      </section>
    </main>
  )
}
