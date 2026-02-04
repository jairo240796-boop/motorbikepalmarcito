import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = () => {
    // contraseña simple (luego se mejora)
    if (password === 'admin123') {
      localStorage.setItem('admin', 'true')
      navigate('/admin/motos')
    } else {
      alert('Contraseña incorrecta')
    }
  }

  return (
    <div style={styles.container}>
      <h2>🔐 Acceso Administrativo</h2>

      <input
        type="password"
        placeholder="Contraseña admin"
        value={password}
        onChange={e => setPassword(e.target.value)}
        style={styles.input}
      />

      <button onClick={handleLogin} style={styles.button}>
        Entrar
      </button>
    </div>
  )
}

const styles: any = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#111',
    color: '#fff'
  },
  input: {
    padding: 12,
    marginBottom: 10,
    width: 250,
    borderRadius: 6,
    border: 'none'
  },
  button: {
    padding: 12,
    width: 250,
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    background: '#4f46e5',
    color: '#fff',
    fontWeight: 'bold'
  }
}
