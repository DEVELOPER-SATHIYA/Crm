import { BrowserRouter } from 'react-router-dom'
import { DataProvider } from './context/DataProvider'
import { AppRoutes } from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <DataProvider>
        <AppRoutes />
      </DataProvider>
    </BrowserRouter>
  )
}

export default App
