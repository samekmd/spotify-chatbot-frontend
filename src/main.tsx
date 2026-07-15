import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import './index.css'
import Chatbot from './pages/chatbot.tsx'

const router = createBrowserRouter([
  {
    path: '/chat',
    element: <Chatbot />,
  },
  {
    path: '*',
    element: <Navigate to="/chat" replace />,
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
