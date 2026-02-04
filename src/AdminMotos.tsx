import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

type Moto = {
  id: number
  nombre: string
  activa: boolean
}

export default function AdminMotos() {
  const [motos, setMotos] = useState<Moto[]>([])
  const [nuevaMoto, setNuevaMoto] = useState('')
  const navigate = useNavigate()

  // 🔐 Protección simple por login
  useEffect(() => {
    const isAdmin = localStorage.getItem('admin')
    if (!isAdmin) {
      navigate('/admin/login')
    }
  }, [])

  // 🔄 Cargar motos
  const loadMotos = async () => {
    const res = await fetch('http://localhost:4000/motos')
    const data = await res.json()
    setMotos(data)
  }

  useEffect(() => {
    loadMotos()
  }, [])

  // ➕ Agregar moto
  const agregarMoto = async () => {
    if (!nuevaMoto.trim()) return

    await fetch('http://localhost:4000/motos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: nuevaMoto })
    })

    setNuevaMoto('')
    loadMotos()
  }

  // ❌ Eliminar moto
  const eliminarMoto = async (id: number) => {
    if (!confirm('¿Eliminar esta moto?')) return

    await fetch(`http://localhost:4000/motos/${id}`, {
      method: 'DELETE'
    })

    loadMotos()
  }

  // 🔁 Activar / desactivar moto ✅ (YA FUNCIONA)
  const toggleMoto = async (id: number, activa: boolean) => {
    await fetch(`http://localhost:4000/motos/${id}/estado`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activa })
    })

    loadMotos()
  }

  return (
    <div style={{ padding: 30 }}>
      <h2>🔧 Administración de Motos</h2>

      {/* Agregar moto */}
      <div style={{ marginBottom: 20 }}>
        <input
          value={nuevaMoto}
          onChange={(e) => setNuevaMoto(e.target.value)}
          placeholder="Nombre de la moto"
          style={{ padding: 8, marginRight: 10 }}
        />
        <button onClick={agregarMoto}>Agregar</button>
      </div>

      {/* Lista de motos */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {motos.map((moto) => (
          <li
            key={moto.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: 10,
              gap: 10
            }}
          >
            <strong style={{ minWidth: 220 }}>
              {moto.nombre}
            </strong>

            <button
              onClick={() => toggleMoto(moto.id, !moto.activa)}
              style={{
                background: moto.activa ? '#444' : '#2ecc71',
                color: 'white',
                border: 'none',
                padding: '6px 10px',
                cursor: 'pointer'
              }}
            >
              {moto.activa ? 'Desactivar' : 'Activar'}
            </button>

            <button
              onClick={() => eliminarMoto(moto.id)}
              style={{
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                padding: '6px 10px',
                cursor: 'pointer'
              }}
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
