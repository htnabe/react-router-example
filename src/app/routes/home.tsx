import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
  redirect,
  type ActionFunctionArgs,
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

type CreatedProduct = {
  id: number
  title: string
  description: string
  price: number
  thumbnail?: string
}

type HomeLoaderData = {
  products: Product[]
  query: string
}

type HomeActionData = {
  createdProduct?: CreatedProduct
}

export const homeLoader = async ({ request }: LoaderFunctionArgs) => {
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
  } satisfies HomeLoaderData
}

// eslint-disable-next-line react-refresh/only-export-components
export const homeAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData()
  const title = String(formData.get('title') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const priceValue = Number(formData.get('price'))

  if (!title) {
    return redirect('/error?message=Product title is required.')
  }

  if (!description) {
    return redirect('/error?message=Product description is required.')
  }

  if (!Number.isFinite(priceValue) || priceValue < 0) {
    return redirect('/error?message=Price must be a valid non-negative number.')
  }

  const response = await fetch('https://dummyjson.com/products/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title,
      description,
      price: priceValue,
    }),
  })

  if (!response.ok) {
    return redirect('/error?message=Failed to create product. Please try again.')
  }

  const createdProduct = (await response.json()) as HomeActionData['createdProduct']
  return { createdProduct } satisfies HomeActionData
}

export const HomeRoute = () => {
  const { products, query } = useLoaderData() as HomeLoaderData
  const actionData = useActionData() as HomeActionData | undefined
  const navigation = useNavigation()

  const isSearching = navigation.state === 'loading'
  const isSubmittingProduct =
    navigation.state === 'submitting' &&
    navigation.formMethod?.toUpperCase() === 'POST'

  const nextQuery = navigation.location
    ? new URLSearchParams(navigation.location.search).get('q') ?? ''
    : query

  return (
    <main className="page">
      <section className="panel">
        <h1>React Router v7 Data Mode Demo</h1>
        <p>
          This page uses <code>loader</code>, <code>action</code>, and{' '}
          <code>useNavigation</code> with DummyJSON.
        </p>
      </section>

      <section className="panel" aria-busy={isSearching}>
        <div className="heading-row">
          <h2>Products Loader</h2>
          {navigation.state !== 'idle' ? (
            <span className="badge">
              {navigation.state === 'submitting' ? 'Submitting...' : 'Loading...'}
            </span>
          ) : null}
        </div>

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

      <section className="panel">
        <h2>Product Action</h2>
        <Form method="post" className="product-form">
          <p>Add a product with a POST action.</p>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="title">Product title</label>
              <input id="title" name="title" type="text" placeholder="Wireless headphones" />
            </div>

            <div className="field">
              <label htmlFor="price">Price</label>
              <input id="price" name="price" type="number" min="0" step="0.01" placeholder="129.99" />
            </div>

            <div className="field field-full">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Lightweight over-ear headphones with active noise cancellation."
              />
            </div>
          </div>

          <button type="submit" disabled={isSubmittingProduct}>
            {isSubmittingProduct ? 'Creating...' : 'Create product'}
          </button>
        </Form>

        {actionData?.createdProduct ? (
          <p className="success">
            Created product #{actionData.createdProduct.id}: {actionData.createdProduct.title} ($
            {actionData.createdProduct.price})
          </p>
        ) : null}
      </section>

      <section className="panel">
        <div>
          <h2>How to test pending UI</h2>
          <ol>
            <li>Type a keyword and submit search to trigger loader pending state.</li>
            <li>Submit a product to trigger action submitting state.</li>
          </ol>
        </div>
      </section>

      <div className="source-links">
        <a href="https://dummyjson.com/" target="_blank" rel="noreferrer">
          DummyJSON API
        </a>
        <a href="https://reactrouter.com/" target="_blank" rel="noreferrer">
          React Router Docs
        </a>
      </div>
    </main>
  )
}
