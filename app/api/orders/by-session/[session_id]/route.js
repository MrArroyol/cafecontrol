
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function GET(request, { params }) {
  const { session_id } = params;

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    const paymentIntent = session.payment_intent;

    await dbConnect();

    const order = await Order.findOne({ stripePaymentIntentId: paymentIntent }).populate('customer').populate('items.product');

    if (!order) {
      return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 });
    }

    return NextResponse.json(order);

  } catch (error) {
    console.error('Error al recuperar el pedido por session_id:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
