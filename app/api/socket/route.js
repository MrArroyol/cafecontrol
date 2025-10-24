import { Server } from 'socket.io';
import { NextResponse } from 'next/server';

// Store the Socket.IO server instance globally to prevent re-initialization
// This is a common pattern for Next.js API routes acting as a Socket.IO server
if (!global.io) {
  const io = new Server({
    path: '/api/socket_io', // Custom path for Socket.IO client to connect to
    addTrailingSlash: false,
  });

  global.io = io;
}

export async function GET(req) {
  // This API route is primarily for initializing the Socket.IO server.
  // Clients will connect to the /api/socket_io path directly.
  return NextResponse.json({ message: 'Socket.IO server initialized' });
}
