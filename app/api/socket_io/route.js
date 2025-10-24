import { Server } from 'socket.io';

// Almacenar la instancia del servidor Socket.IO globalmente
// Esto es necesario para que no se cree una nueva instancia en cada hot-reload de Next.js
let io;

const initializeSocketIo = (res) => {
  if (!io) {
    const httpServer = res.socket.server;
    io = new Server(httpServer, {
      path: '/api/socket_io',
      addTrailingSlash: false, // Importante para la compatibilidad con Next.js
      cors: {
        origin: process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000", // Ajusta esto a tu dominio de producción
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    io.on('connection', socket => {
      console.log('Cliente Socket.IO conectado:', socket.id);

      socket.on('disconnect', () => {
        console.log('Cliente Socket.IO desconectado:', socket.id);
      });

      // Puedes añadir más listeners aquí para eventos específicos
      // Por ejemplo, para que el receptor se una a una sala de pedidos
      // socket.on('joinOrderRoom', (orderId) => {
      //   socket.join(orderId);
      // });
    });
  }
  return io;
};

export async function GET(req, res) {
  if (!res.socket.server.io) {
    initializeSocketIo(res);
  }
  res.end();
}

export async function POST(req, res) {
  if (!res.socket.server.io) {
    initializeSocketIo(res);
  }
  res.end();
}
