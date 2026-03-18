import {
  Form,
  Link,
  redirect,
  useActionData,
  useNavigation,
  type ActionFunctionArgs,
} from 'react-router'
import './home.css'

type CreatedProduct = {
  id: number
  title: string
  description: string
  price: number
  thumbnail?: string
}

type ActionPageData = {
  createdProduct?: CreatedProduct
}

export const actionPageAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData()
  const title = String(formData.get('title') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const priceValue = Number(formData.get('price'))
  const intent = String(formData.get('intent') ?? 'create')

  if (!title) {
    return redirect(
      '/error?message=Product title is required.&backTo=/action'
    )
  }

  if (!description) {
    return redirect(
      '/error?message=Product description is required.&backTo=/action'
    )
  }

  if (!Number.isFinite(priceValue) || priceValue < 0) {
    return redirect(
      '/error?message=Price must be a valid non-negative number.&backTo=/action'
    )
  }

  const endpoint =
    intent === 'force-fail'
      ? 'https://dummyjson.com/products/force-fail'
      : 'https://dummyjson.com/products/add'

  const response = await fetch(endpoint, {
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
    const message =
      intent === 'force-fail'
        ? 'Forced failure: request intentionally failed.'
        : 'Failed to create product. Please try again.'
    return redirect(`/error?message=${encodeURIComponent(message)}&backTo=/action`)
  }

  const createdProduct = (await response.json()) as ActionPageData['createdProduct']
  return { createdProduct } satisfies ActionPageData
}

export const ActionRoute = () => {
  const actionData = useActionData() as ActionPageData | undefined
  const navigation = useNavigation()
  const isSubmitting =
    navigation.state === 'submitting' &&
    navigation.formMethod?.toUpperCase() === 'POST'

  const nextIntent =
    navigation.formData &&
    navigation.formMethod?.toUpperCase() === 'POST' &&
    String(navigation.formData.get('intent') ?? 'create')

  return (
    <main className="page">
      <section className="panel">
        <h1>Action Page</h1>
        <p>This page runs only action processing.</p>
        <div className="nav-links">
          <Link className="link-button" to="/">
            Back to top
          </Link>
          <Link className="link-button" to="/loader">
            Go to Loader page
          </Link>
        </div>
      </section>

      <section className="panel">
        <h2>Create Product (POST)</h2>
        <Form method="post" className="product-form">
          <p>Use the second button to intentionally reproduce request failure.</p>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="title">Product title</label>
              <input
                id="title"
                name="title"
                type="text"
                defaultValue="Wireless headphones"
                placeholder="Wireless headphones"
              />
            </div>

            <div className="field">
              <label htmlFor="price">Price</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                defaultValue="129.99"
                placeholder="129.99"
              />
            </div>

            <div className="field field-full">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                defaultValue="Lightweight over-ear headphones with active noise cancellation."
                placeholder="Lightweight over-ear headphones with active noise cancellation."
              />
            </div>
          </div>

          <div className="button-row">
            <button
              type="submit"
              name="intent"
              value="create"
              disabled={isSubmitting}
            >
              {isSubmitting && nextIntent === 'create'
                ? 'Creating...'
                : 'Create product'}
            </button>

            <button
              type="submit"
              name="intent"
              value="force-fail"
              disabled={isSubmitting}
              className="danger"
            >
              {isSubmitting && nextIntent === 'force-fail'
                ? 'Failing...'
                : 'Create product (force failure)'}
            </button>
          </div>
        </Form>

        {actionData?.createdProduct ? (
          <p className="success">
            Created product #{actionData.createdProduct.id}: {actionData.createdProduct.title} ($
            {actionData.createdProduct.price})
          </p>
        ) : null}
      </section>
    </main>
  )
}
