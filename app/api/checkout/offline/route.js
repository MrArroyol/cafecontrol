import { NextResponse } from 'next/server';
import Order from '@/models/Order';
import { connectDB } from '@/lib/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request) {
  await connectDB();

  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { items, paymentMethod, cartTotal } = await request.json();

  if (paymentMethod === 'cash' && cartTotal > 150) {
    return NextResponse.json({ error: 'El pago en efectivo no puede exceder los $150.' }, { status: 400 });
  }

  const customerId = session.user.id;

  try {
    const order = new Order({
      customer: customerId,
      items: items.map(item => ({
        product: item.id,
        quantity: item.quantity,
        priceAtOrder: item.price,
        selectedCustomizations: item.selectedCustomizations,
      })),
      totalPrice: cartTotal,
      status: 'recibido',
      paymentMethod,
      paymentStatus: 'pending',
    });

    await order.save();

    return NextResponse.json({ orderId: order._id });

  } catch (error) {
    console.error('Error creating offline order:', error);
    return NextResponse.json({ error: 'Error al crear el pedido.' }, { status: 500 });
  }
}
