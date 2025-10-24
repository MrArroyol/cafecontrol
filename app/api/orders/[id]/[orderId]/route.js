import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
  }

  await dbConnect();

  try {
    const order = await Order.findById(params.orderId)
      .populate('customer', 'name email') // Populate customer details
      .populate('items.product', 'name imageUrl'); // Populate product details

    if (!order) {
      return NextResponse.json({ message: 'Pedido no encontrado' }, { status: 404 });
    }

    // Authorization: Only the customer who placed the order or an admin can view it
    if (order.customer._id.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json({ message: 'No autorizado para ver este pedido' }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error('Error al obtener el pedido:', error);
    return NextResponse.json({ message: 'Error al obtener el pedido', error: error.message }, { status: 500 });
  }
}
