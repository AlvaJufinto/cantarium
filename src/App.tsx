import I18nProvider from './i18n/I18nProvider'
import { BrowserRouter } from 'react-router'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </I18nProvider>
  )
}

export default App
