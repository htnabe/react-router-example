import {
  Form,
  Link,
  useLoaderData,
  useNavigation,
  useRevalidator,
  type LoaderFunctionArgs,
} from 'react-router'
import './home.css'

type Product = {
  id: number
  title: string
  description: string
  price: number
  thumbnail: string
}

type LoaderPageData = {
  products: Product[]
  query: string
}

export const loaderPageLoader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url)
  const query = (url.searchParams.get('q') ?? '').trim()

  const endpoint = query
    ? `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=8`
    : 'https://dummyjson.com/products?limit=8'

  const response = await fetch(endpoint)
  if (!response.ok) {
    throw new Response('Failed to load products', { status: response.status })
  }

  const payload = (await response.json()) as { products: Product[] }
  return {
    products: payload.products,
    query,
  } satisfies LoaderPageData
}

export const LoaderRoute = () => {
  const { products, query } = useLoaderData() as LoaderPageData
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  const isSearching = navigation.state === 'loading'
  const isRevalidating = revalidator.state === 'loading'
  const nextQuery = navigation.location
    ? new URLSearchParams(navigation.location.search).get('q') ?? ''
    : query

  return (
    <main className="page">
      <section className="panel">
        <h1>Loader Page</h1>
        <p>This page runs only loader processing.</p>
        <div className="nav-links">
          <Link className="link-button" to="/">
            Back to top
          </Link>
          <Link className="link-button" to="/action">
            Go to Action page
          </Link>
        </div>
      </section>

      <section className="panel" aria-busy={isSearching}>
        <div className="heading-row">
          <h2>Products Loader</h2>
          {isSearching ? <span className="badge">Loading...</span> : null}
        </div>

        <div className="button-row">
          <button
            type="button"
            onClick={() => revalidator.revalidate()}
            disabled={isSearching || isRevalidating}
          >
            {isRevalidating ? 'Refreshing...' : 'Refresh with useRevalidator'}
          </button>
        </div>
        <p className="pending-text">
          Revalidator state: <strong>{revalidator.state}</strong>
        </p>

        <Form method="get" className="search-form">
          <label htmlFor="q">Search products</label>
          <div className="row">
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="iphone, laptop, fragrance..."
            />
            <button type="submit" disabled={isSearching}>
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>
          {isSearching ? (
            <p className="pending-text">Loading results for "{nextQuery}"...</p>
          ) : null}
        </Form>

        <ul className="product-list">
          {products.map((product) => (
            <li key={product.id} className="card">
              <img src={product.thumbnail} alt={product.title} />
              <div>
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <strong>${product.price}</strong>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
