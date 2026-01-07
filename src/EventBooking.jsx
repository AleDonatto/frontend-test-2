
import React, { useState, useEffect } from 'react';

function EventBooking() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [tickets, setTickets] = useState(1);
  const [availability, setAvailability] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/events')
      .then(res => res.json())
      .then(data => setEvents(data));
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      setLoading(true);
      fetch(`/api/availability/${selectedEvent}`)
        .then(res => res.json())
        .then(data => {
          setAvailability(data);
          setLoading(false);
        });
    }
  }, [selectedEvent]);

  const handleSubmit = () => {
    if (!selectedEvent || !selectedDate || !selectedTime || tickets < 1) {
      alert('Por favor completa todos los campos');
      return;
    }

    fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: selectedEvent,
        date: selectedDate,
        time: selectedTime,
        tickets: tickets
      })
    })
    .then(res => res.json())
    .then(data => {
      alert('¡Reservación exitosa!');
    });
  };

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

  const getRemainingSpots = (time) => {
    if (!selectedDate || !availability.dates) return 0;
    const timeData = availability.dates[selectedDate]?.[time];
    return timeData ? timeData.available : 0;
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px' }}>
      <h1>Reserva tu visita</h1>
      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Selecciona un evento:</div>
        <select
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
          style={{ width: '100%', padding: '10px', fontSize: '16px' }} 
        >
          <option value="">-- Elige un evento --</option>
          {events.map((event, index) => (
            <option key={index} value={event.id}>{event.name}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Fecha:</div>
        <select
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{ width: '100%', padding: '10px', fontSize: '16px' }}
        >
          <option value="">-- Selecciona fecha --</option>
          {getAvailableDates().map((date, idx) => (
            <option key={idx} value={date}>
              {date}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Horario:</div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {getAvailableTimes().map((time, i) => {
            const remaining = getRemainingSpots(time);
            return (
              <button
                key={i}
                onClick={() => setSelectedTime(time)}
                style={{
                  padding: '15px 20px',
                  backgroundColor: selectedTime === time ? '#007bff' : '#f0f0f0',
                  color: selectedTime === time ? 'white' : 'black',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: remaining === 0 ? 'not-allowed' : 'pointer',
                  opacity: remaining === 0 ? 0.5 : 1
                }}
              >
                {time}
                <div style={{ fontSize: '12px', marginTop: '5px' }}>
                  {remaining === 0 ? 'Lleno' : `${remaining} lugares`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Número de boletos:</div>
        <input
          type="number"
          value={tickets}
          onChange={(e) => setTickets(parseInt(e.target.value))}
          style={{ width: '100%', padding: '10px', fontSize: '16px' }}
        />
      </div>

      <button
        onClick={handleSubmit}
        style={{
          width: '100%',
          padding: '15px',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          fontSize: '18px',
          cursor: 'pointer'
        }}
      >
        Confirmar Reservación
      </button>

    </div>
  );
}

export default EventBooking;
