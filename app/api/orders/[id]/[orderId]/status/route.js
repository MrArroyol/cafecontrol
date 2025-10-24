import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function PUT(req, { params }) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user.role !== 'receptor' && session.user.role !== 'admin')) {
    return NextResponse.json({ message: 'No autorizado' }, { status: 403 });
  }

  await dbConnect();

  try {
    const { status: newStatus } = await req.json();
    const { orderId } = params;

    // Validate newStatus against allowed enum values
    const allowedStatuses = ['recibido', 'en preparación', 'entregado', 'cancelado'];
    if (!allowedStatuses.includes(newStatus)) {
      return NextResponse.json({ message: 'Estado de pedido inválido' }, { status: 400 });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status: newStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return NextResponse.json({ message: 'Pedido no encontrado' }, { status: 404 });
    }

    // Emit Socket.IO event for real-time update
    if (global.io) {
      global.io.emit('orderStatusUpdated', { orderId: order._id, newStatus: order.status });
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error('Error al actualizar el estado del pedido:', error);
    return NextResponse.json({ message: 'Error al actualizar el estado del pedido', error: error.message }, { status: 500 });
  }
}
