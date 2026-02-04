import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import App from './App'
import AdminLogin from './AdminLogin'
import AdminMotos from './AdminMotos'
import AdminReservas from './AdminReservas'

import './index.css'

/* =========================
   PROTECCIÓN DE RUTAS ADMIN
========================= */
function AdminRoute({ children }: { children: JSX.Element }) {
  const isAdmin = localStorage.getItem('admin')
  return isAdmin ? children : <Navigate to="/admin/login" replace />
}

/* =========================
   RENDER PRINCIPAL
========================= */
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* OPERACIÓN NORMAL */}
        <Route path="/" element={<App />} />

        {/* LOGIN ADMIN */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ADMIN - MOTOS */}
        <Route
          path="/admin/motos"
          element={
            <AdminRoute>
              <AdminMotos />
            </AdminRoute>
          }
        />

        {/* ADMIN - RESERVAS */}
        <Route
          path="/admin/reservas"
          element={
            <AdminRoute>
              <AdminReservas />
            </AdminRoute>
          }
        />

        {/* CUALQUIER OTRA RUTA */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
