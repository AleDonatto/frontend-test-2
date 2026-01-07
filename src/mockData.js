
export const mockEvents = [
  { id: 'maya', name: 'Exposición Maya' },
  { id: 'azteca', name: 'Arte Azteca' },
  { id: 'moderno', name: 'Arte Moderno Mexicano' }
];

export const mockAvailability = {
  maya: {
    dates: {
      '2024-12-20': {
        '10:00': { available: 15, total: 50 },
        '13:00': { available: 45, total: 50 },
        '16:00': { available: 0, total: 50 }
      },
      '2024-12-21': null, // Cerrado
      '2024-12-22': {
        '10:00': { available: 50, total: 50 },
        '13:00': { available: 30, total: 50 },
        '16:00': { available: 5, total: 50 } // Casi lleno
      },
      '2024-12-23': {
        '10:00': { available: 20, total: 50 },
        '13:00': { available: 25, total: 50 },
        '16:00': { available: 10, total: 50 }
      }
    }
  },
  azteca: {
    dates: {
      '2024-12-20': {
        '10:00': { available: 8, total: 30 },
        '13:00': { available: 0, total: 30 },
        '16:00': { available: 12, total: 30 }
      }
    }
  }
};

// Mock fetch
window.fetch = (url, options) => {
    return new Promise((resolve) => {
        setTimeout(() => {
        if (url === '/api/events') {
            resolve({
            json: () => Promise.resolve(mockEvents)
            });
        } else if (url.includes('/api/availability/')) {
            const eventId = url.split('/').pop();
            resolve({
            json: () => Promise.resolve(mockAvailability[eventId] || { dates: {} })
            });
        } else if (url === '/api/book') {
            resolve({
            json: () => Promise.resolve({ success: true, bookingId: '12345' })
            });
        }
        }, 1000); // Simula latencia
    });
};
