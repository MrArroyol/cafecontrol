import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);

  // Solo administradores o receptores pueden ver pedidos activos
  if (!session || (session.user.role !== 'admin' && session.user.role !== 'receptor')) {
    return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
  }

  await dbConnect();

  try {
    const activeOrders = await Order.find({
      status: { $nin: ['entregado', 'cancelado'] } // Pedidos que no han sido entregados o cancelados
    })
      .populate('customer', 'name email') // Populate customer details
      .populate('items.product', 'name imageUrl customizationGroups') // Populate product details including customizationGroups
      .sort({ createdAt: -1 }); // Ordenar por los más recientes primero

    return NextResponse.json({ success: true, data: activeOrders });
  } catch (error) {
    console.error('Error fetching active orders:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}