import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import AppRoutes from './routes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: 'var(--surface-alt)',
              color: 'var(--fg)',
              border: '1px solid var(--border)',
              fontSize: '13px',
              borderRadius: '3px',
              padding: '12px 16px',
            },
            success: { iconTheme: { primary: 'var(--gold)', secondary: 'var(--surface-alt)' } },
            error: { iconTheme: { primary: 'var(--rose)', secondary: 'var(--surface-alt)' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
