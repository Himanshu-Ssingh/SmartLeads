import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import Dashboard from './pages/Dashboard.tsx';
import LeadList from './pages/LeadList.tsx';
import Login from './pages/Login.tsx';
import Register from './pages/Register.tsx';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="smart-leads-theme">
        <AuthProvider>
          <BrowserRouter>
          <Toaster 
            position="top-right" 
            toastOptions={{
              style: {
                background: '#141414',
                color: '#E4E3E0',
                borderRadius: '0px',
                fontSize: '11px',
                fontFamily: 'monospace',
                textTransform: 'uppercase',
                border: '1px solid rgba(228, 227, 224, 0.1)',
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/leads" element={
              <ProtectedRoute>
                <LeadList />
              </ProtectedRoute>
            } />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);
}

