import { useState } from "react"

export default function ReservaModal({
  reserva,
  modoCreacion,
  onClose,
  onSave,
  onDelete,
  onToggleEstado,
}: any) {
  const [cliente, setCliente] = useState(reserva.cliente || "")
  const [whatsapp, setWhatsapp] = useState(reserva.whatsapp || "")
  const [precio, setPrecio] = useState(reserva.precio || "")
  const [error, setError] = useState("")

  const handleSave = () => {
    if (!cliente.trim()) {
      setError("El nombre del cliente es obligatorio")
      return
    }
    if (!precio || isNaN(Number(precio))) {
      setError("El precio debe ser un número válido")
      return
    }
    if (!whatsapp.trim()) {
      setError("El WhatsApp es obligatorio")
      return
    }

    setError("")
    onSave({ cliente, whatsapp, precio })
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={{ marginBottom: 12 }}>📋 Reserva</h2>

        {error && <div style={errorStyle}>{error}</div>}

        <div style={field}>
          <label>Cliente</label>
          <input
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
          />
        </div>

        <div style={field}>
          <label>WhatsApp</label>
          <input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
          />
        </div>

        <div style={field}>
          <label>Precio</label>
          <input
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
          />
        </div>

        <div style={{ marginTop: 10 }}>
          📅 {reserva.start} → {reserva.end}
        </div>

        {!modoCreacion && (
          <div style={{ marginTop: 6 }}>
            Estado: <b>{reserva.pagado ? "PAGADO" : "PENDIENTE"}</b>
          </div>
        )}

        <div style={buttons}>
          {!modoCreacion && (
            <button onClick={onToggleEstado}>
              {reserva.pagado ? "Marcar pendiente" : "Marcar pagado"}
            </button>
          )}

          {!modoCreacion && (
            <button style={danger} onClick={onDelete}>
              Eliminar
            </button>
          )}

          <button onClick={handleSave}>
            {modoCreacion ? "Crear" : "Guardar"}
          </button>

          <button onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}

/* =======================
   ESTILOS
======================= */
const overlay: any = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
}

const modal: any = {
  background: "#1e1e1e",
  padding: 20,
  width: 380,
  borderRadius: 8,
  color: "#ffffff",
}

const field: any = {
  display: "flex",
  flexDirection: "column",
  marginBottom: 8,
}

const buttons: any = {
  display: "flex",
  gap: 8,
  marginTop: 15,
  flexWrap: "wrap",
}

const danger: any = {
  background: "#dc2626",
  color: "#ffffff",
}

const errorStyle: any = {
  background: "#7f1d1d",
  padding: 8,
  marginBottom: 10,
  borderRadius: 4,
}
