import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'


type Reserva = {
  id: number
  cliente: string
  precio: string
  pagado: number
  start: string
  end: string
}

export default function AdminReservas() {
  const [reservas, setReservas] = useState<Reserva[]>([])
  const [filtro, setFiltro] = useState<'todas' | 'pagadas' | 'pendientes'>(
    'todas'
  )
  const navigate = useNavigate()

  // 🔐 Protección admin
  useEffect(() => {
    const isAdmin = localStorage.getItem('admin')
    if (!isAdmin) navigate('/admin/login')
    else loadReservas()
  }, [])

  const loadReservas = async () => {
    const res = await fetch('http://localhost:4000/reservas')
    const data = await res.json()
    setReservas(data)
  }

  const cambiarPago = async (id: number, pagado: boolean) => {
    await fetch(`http://localhost:4000/reservas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pagado: pagado ? 1 : 0 })
    })

    loadReservas()
  }

  const reservasFiltradas = reservas.filter((r) => {
    if (filtro === 'pagadas') return r.pagado === 1
    if (filtro === 'pendientes') return r.pagado === 0
    return true
  })

  const total = reservasFiltradas.reduce(
    (sum, r) => sum + Number(r.precio || 0),
    0
  )

  return (
    <div style={{ padding: 30 }}>
      <h2>📋 Administración de Reservas</h2>

      {/* Filtros */}
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setFiltro('todas')}>Todas</button>{' '}
        <button onClick={() => setFiltro('pagadas')}>Pagadas</button>{' '}
        <button onClick={() => setFiltro('pendientes')}>Pendientes</button>
      </div>

      {/* Total */}
      <h3>Total: ${total}</h3>

      {/* Tabla */}
      <table width="100%" border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Fechas</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {reservasFiltradas.map((r) => (
            <tr key={r.id}>
              <td>{r.cliente}</td>
              <td>
                {r.start} → {r.end}
              </td>
              <td>${r.precio}</td>
              <td>{r.pagado ? 'Pagado' : 'Pendiente'}</td>
              <td>
                <button
                  onClick={() => cambiarPago(r.id, !r.pagado)}
                  style={{
                    background: r.pagado ? '#e67e22' : '#2ecc71',
                    color: '#fff',
                    border: 'none',
                    padding: '5px 10px',
                    cursor: 'pointer'
                  }}
                >
                  {r.pagado ? 'Marcar Pendiente' : 'Marcar Pagado'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}