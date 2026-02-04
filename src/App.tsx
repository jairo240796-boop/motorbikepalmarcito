import { useEffect, useState } from "react"
import FullCalendar from "@fullcalendar/react"
import resourceTimelinePlugin from "@fullcalendar/resource-timeline"
import interactionPlugin from "@fullcalendar/interaction"
import ReservaModal from "./ReservaModal"

type Moto = {
  id: string
  title: string
}

type Reserva = {
  id?: string
  resourceId: string
  start: string
  end: string
  cliente: string
  whatsapp: string
  precio: string
  pagado: number // 0 = pendiente | 1 = pagado | 2 = finalizado
  title?: string
  color?: string
}

export default function App() {
  const [motos, setMotos] = useState<Moto[]>([])
  const [reservas, setReservas] = useState<Reserva[]>([])
  const [reservaActiva, setReservaActiva] = useState<Reserva | null>(null)
  const [modoCreacion, setModoCreacion] = useState(false)

  const today = new Date().toISOString().split("T")[0]

  /* =======================
     CARGAR MOTOS
  ======================= */
  const loadMotos = async () => {
    const res = await fetch("http://localhost:4000/motos")
    const data = await res.json()

    setMotos(
      data
        .filter((m: any) => m.activa === 1)
        .map((m: any) => ({
          id: m.id.toString(),
          title: m.nombre,
        }))
    )
  }

  /* =======================
     CARGAR RESERVAS
  ======================= */
  const loadReservas = async () => {
    const res = await fetch("http://localhost:4000/reservas")
    const data = await res.json()

    const hoy = new Date(today)

    setReservas(
      data.map((r: any) => {
        const endDate = new Date(r.end)
        let estado = r.pagado

        // auto finalizado si ya terminó
        if (endDate < hoy) estado = 2

        return {
          id: r.id.toString(),
          resourceId: r.moto_id.toString(),
          start: r.start,
          end: r.end,
          cliente: r.cliente,
          whatsapp: r.whatsapp,
          precio: r.precio,
          pagado: estado,
          title: `${r.cliente} ($${r.precio || 0})`,
          color:
            estado === 1
              ? "#22c55e" // pagado
              : estado === 2
              ? "#9ca3af" // finalizado
              : "#fb923c", // pendiente
        }
      })
    )
  }

  useEffect(() => {
    loadMotos()
    loadReservas()
  }, [])

  /* =======================
     CREAR RESERVA
  ======================= */
  const handleSelect = (info: any) => {
    setModoCreacion(true)
    setReservaActiva({
      resourceId: info.resource.id,
      start: info.startStr,
      end: info.endStr,
      cliente: "",
      whatsapp: "",
      precio: "",
      pagado: 0,
    })
  }

  /* =======================
     CLICK EN RESERVA
  ======================= */
  const handleEventClick = (info: any) => {
    const r = reservas.find(x => x.id === info.event.id)
    if (!r) return
    setModoCreacion(false)
    setReservaActiva(r)
  }

  /* =======================
     GUARDAR
  ======================= */
  const saveReserva = async (data: any) => {
    if (!reservaActiva) return

    if (modoCreacion) {
      await fetch("http://localhost:4000/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moto_id: reservaActiva.resourceId,
          start: reservaActiva.start,
          end: reservaActiva.end,
          ...data,
        }),
      })
    } else {
      await fetch(`http://localhost:4000/reservas/${reservaActiva.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
    }

    setReservaActiva(null)
    setModoCreacion(false)
    loadReservas()
  }

  /* =======================
     TOGGLE PAGADO
  ======================= */
  const toggleEstado = async () => {
    if (!reservaActiva?.id) return

    await fetch(
      `http://localhost:4000/reservas/${reservaActiva.id}/${
        reservaActiva.pagado === 1 ? "pendiente" : "pagado"
      }`,
      { method: "PUT" }
    )

    setReservaActiva(null)
    loadReservas()
  }

  /* =======================
     ELIMINAR
  ======================= */
  const deleteReserva = async () => {
    if (!reservaActiva?.id) return
    if (!confirm("¿Eliminar esta reserva?")) return

    await fetch(`http://localhost:4000/reservas/${reservaActiva.id}`, {
      method: "DELETE",
    })

    setReservaActiva(null)
    loadReservas()
  }

  return (
    <div style={{ height: "100vh", background: "#ffffff", color: "#000" }}>
      <FullCalendar
        plugins={[resourceTimelinePlugin, interactionPlugin]}
        initialView="resourceTimeline"
        initialDate={today}          // 👈 HOY pegado a motos
        nowIndicator={true}
        selectable
        resources={motos}
        events={reservas}
        select={handleSelect}
        eventClick={handleEventClick}
        height="100%"
        resourceAreaWidth="260px"

        // 🔹 365 días hacia adelante
        duration={{ days: 365 }}

        slotDuration={{ days: 1 }}
        slotLabelFormat={[
          { month: "long", year: "numeric" },
          { day: "2-digit", weekday: "short" },
        ]}
      />

      {reservaActiva && (
        <ReservaModal
          reserva={reservaActiva}
          modoCreacion={modoCreacion}
          onClose={() => {
            setReservaActiva(null)
            setModoCreacion(false)
          }}
          onSave={saveReserva}
          onDelete={deleteReserva}
          onToggleEstado={toggleEstado}
        />
      )}
    </div>
  )
}
