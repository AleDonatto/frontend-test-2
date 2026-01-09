import { useState, useEffect } from "react";
import { toast } from "sonner";
import { LoadingOverlay } from "./components/LoadingOverlay";

interface Event {
  id: string | number;
  name: string;
}

interface Availability {
  dates?: {
    [date: string]: {
      [time: string]: {
        available: number;
      };
    };
  };
}

interface ErrorForm {
  event: boolean;
  date: boolean;
  time: boolean;
  tickets: boolean;
}

function EventBooking() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [tickets, setTickets] = useState(1);
  const [availability, setAvailability] = useState<Availability>({});
  const [loading, setLoading] = useState(false);

  // estado para deshabilitar el boton para evitar que se envien datos duplicados
  const [disabledButton, setdisabledButton] = useState<boolean>(false);

  // estado para manejar errores
  const [errors, seterrors] = useState<ErrorForm>({
    event: false,
    date: false,
    time: false,
    tickets: false,
  });

  useEffect(() => {
    // uso de async await
    const handleGetDataEvents = async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();
        setEvents(data);
      } catch (error) {
        console.error(error);
        toast.error("No se pudieron cargar los eventos");
      }
    };
    handleGetDataEvents();
  }, []);

  useEffect(() => {
    // try catch para manejo de errores
    if (!selectedEvent) return;
    setSelectedDate("");
    setSelectedTime("");

    const handleGetAvailability = async () => {
      try {
        setLoading(true);

        const response = await fetch(`/api/availability/${selectedEvent}`);
        if (!response.ok) {
          throw new Error("Error al obtener disponibilidad");
        }

        const data = await response.json();
        // verificar si hay fechas disponibles
        const hasDates = data?.dates && Object.keys(data.dates).length > 0;

        if (hasDates) {
          setAvailability(data);
        } else {
          toast.error("No hay disponibilidad para el evento seleccionado");
          setAvailability({});
        }
      } catch (error) {
        console.error(error);
        toast.error(
          "Error al cargar la disponibilidad, por favor intente nuevamente"
        );
        setAvailability({});
      } finally {
        setLoading(false);
      }
    };

    handleGetAvailability();
  }, [selectedEvent]);

  const getAvailableDates = () => {
    if (!availability || !availability.dates) return [];
    return Object.keys(availability.dates);
  };

  const getAvailableTimes = () => {
    if (!selectedDate || !availability.dates) return [];
    const dateData = availability.dates[selectedDate];
    if (!dateData) return [];
    return Object.keys(dateData);
  };

  const getRemainingSpots = (time: string) => {
    if (!selectedDate || !availability.dates) return 0;
    const timeData = availability.dates[selectedDate]?.[time];
    return timeData ? timeData.available : 0;
  };

  const handleSubmit = async () => {
    if (!selectedEvent || !selectedDate || tickets < 1) {
      toast.error("Por favor completa todos los campos");
      seterrors((prev) => ({
        ...prev,
        event: !selectedEvent ? true : false,
        date: !selectedDate ? true : false,
        tickets: tickets < 1 ? true : false,
      }));
      return;
    }

    // verificar si hay horas disponibles, verificando por separado
    if (!selectedTime) {
      toast.error("Por favor selecciona una hora");
      seterrors((prev) => ({
        ...prev,
        time: true,
      }));
      return;
    }

    // verificar si hay tickets disponibles
    // cambio para usar fucion getRemainingSpots despues de su declaracion
    const remainingSpots = getRemainingSpots(selectedTime);
    if (remainingSpots < tickets) {
      toast.error("No hay suficientes tickets disponibles");
      seterrors((prev) => ({
        ...prev,
        tickets: remainingSpots < tickets ? true : false,
      }));
      return;
    }

    try {
      // deshabilitar el boton para evitar que se envien datos duplicados
      setdisabledButton(true);

      const response = await fetch("/api/book", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event: selectedEvent,
          date: selectedDate,
          time: selectedTime,
          tickets: tickets,
        }),
      });
      if (!response.ok) {
        throw new Error("Error en la reservación");
      }

      await response.json();

      toast.success("¡Reservación exitosa!");

      // limpiar formulario
      setSelectedEvent("");
      setSelectedDate("");
      setSelectedTime("");
      setTickets(1);
      seterrors({
        event: false,
        date: false,
        time: false,
        tickets: false,
      });
    } catch (error) {
      console.error(error);
      toast.error("Error al reservar, por favor intente nuevamente");
    } finally {
      // siempre se ejecuta (éxito o error)
      setdisabledButton(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px" }}>
      <LoadingOverlay visible={loading} text="Cargando..." />

      <h1>Reserva tu visita</h1>
      <div style={{ marginBottom: "15px" }}>
        <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
          Selecciona un evento:
        </div>
        <select
          value={selectedEvent}
          onChange={(e) => {
            setSelectedEvent(e.target.value);
            seterrors((prev) => ({
              ...prev,
              event: false,
            }));
          }}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            border: errors.event ? "1px solid red" : "none",
          }}
        >
          {/* evitar que se seleccione opcion por defecto */}
          <option value="" disabled>
            -- Elige un evento --
          </option>
          {events.map((event, index) => (
            <option key={`${event.id}-${index}`} value={event.id}>
              {event.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <div style={{ fontWeight: "bold", marginBottom: "5px" }}>Fecha:</div>
        <select
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            seterrors((prev) => ({
              ...prev,
              date: false,
            }));
          }}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            border: errors.date ? "1px solid red" : "none",
          }}
          disabled={!selectedEvent || !availability.dates}
        >
          {/* evitar que se seleccione opcion por defecto */}
          <option value="" disabled>
            -- Selecciona fecha --
          </option>
          {getAvailableDates().map((date, idx) => (
            <option key={idx} value={date}>
              {date}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "15px" }}>
        {/* si se selecciona una fecha se muestra el select de horarios */}
        {selectedDate && (
          <div>
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              Horario:
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              {getAvailableTimes().map((time, i) => {
                const remaining = getRemainingSpots(time);
                return (
                  <button
                    // key para evitar errores de renderizado
                    key={`${i}-${time}`}
                    disabled={remaining === 0}
                    // verificar si hay lugares disponibles
                    onClick={() => remaining > 0 && setSelectedTime(time)}
                    style={{
                      padding: "15px 20px",
                      backgroundColor:
                        selectedTime === time ? "#007bff" : "#f0f0f0",
                      color: selectedTime === time ? "white" : "black",
                      border: "none",
                      borderRadius: "4px",
                      cursor: remaining === 0 ? "not-allowed" : "pointer",
                      opacity: remaining === 0 ? 0.5 : 1,
                    }}
                    type="button"
                  >
                    {time}
                    <div style={{ fontSize: "12px", marginTop: "5px" }}>
                      {remaining === 0 ? "Lleno" : `${remaining} lugares`}
                    </div>
                  </button>
                );
              })}
              {getAvailableTimes().length === 0 && (
                <p>No hay horarios disponibles en esta fecha</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginBottom: "15px" }}>
        {/* si se selecciona un horario se muestra el input para los boletos */}
        {selectedTime && (
          <div>
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              Número de boletos:
            </div>
            <input
              type="number"
              value={tickets}
              onChange={(e) => {
                // validacion para verificar que el valor sea un numero y que sea mayor a 0

                const value = parseInt(e.target.value);
                if (!isNaN(value) && value >= 1) {
                  setTickets(value);
                }
              }}
              style={{
                width: "100%",
                padding: "10px",
                fontSize: "16px",
                border: errors.tickets ? "1px solid red" : "none",
              }}
            />
          </div>
        )}
      </div>

      <button
        onClick={handleSubmit}
        style={{
          width: "100%",
          padding: "15px",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          borderRadius: "4px",
          fontSize: "18px",
          cursor: disabledButton ? "not-allowed" : "pointer",
        }}
        disabled={disabledButton}
        type="submit"
      >
        {/* estatus de la reservacion "Reservando..." */}
        {disabledButton ? "Reservando..." : "Confirmar Reservación"}
      </button>
    </div>
  );
}

export default EventBooking;
