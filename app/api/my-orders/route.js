import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
  }

  await dbConnect();

  try {
    const orders = await Order.find({ customer: session.user.id })
      .populate('items.product', 'name imageUrl') // Populate product details
      .sort({ createdAt: -1 }); // Sort by newest first

    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error('Error al obtener los pedidos del usuario:', error);
    return NextResponse.json({ message: 'Error al obtener los pedidos', error: error.message }, { status: 500 });
  }
}
