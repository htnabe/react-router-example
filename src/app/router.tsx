import { createBrowserRouter } from 'react-router'

import { ErrorRoute } from './routes/error'
import { IndexRoute } from './routes'
import { actionPageAction, ActionRoute } from './routes/action-page'
import { loaderPageLoader, LoaderRoute } from './routes/loader-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <IndexRoute />,
  },
  {
    path: '/loader',
    loader: loaderPageLoader,
    element: <LoaderRoute />,
  },
  {
    path: '/action',
    action: actionPageAction,
    element: <ActionRoute />,
  },
  {
    path: '/error',
    element: <ErrorRoute />,
  },
])
