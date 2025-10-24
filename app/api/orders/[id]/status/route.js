import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function PUT(req, { params }) {
  const session = await getServerSession(authOptions);

  // Solo administradores o receptores pueden actualizar el estado
  if (!session || (session.user.role !== 'admin' && session.user.role !== 'receptor')) {
    return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
  }

  await dbConnect();

  try {
    const { status } = await req.json();
    const { id } = params; // Usamos 'id' aquí

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 });
    }

    // Opcional: Emitir un evento de Socket.IO si tienes un servidor de sockets
    // global.io.emit('orderStatusUpdated', { orderId: updatedOrder._id, newStatus: updatedOrder.status });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
