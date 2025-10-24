
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import User from '@/models/User';
import Product from '@/models/Product';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request) {
  const sig = request.headers.get('stripe-signature');
  const body = await request.text();

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    try {
      await dbConnect();

      const customer = await User.findById(session.metadata.userId);
      if (!customer) {
        throw new Error('Usuario no encontrado');
      }

      const lineItems = await stripe.checkout.sessions.listLineItems(session.id);

      const orderItems = await Promise.all(lineItems.data.map(async (item) => {
        const product = await Product.findOne({ name: item.description });
        return {
          product: product._id,
          quantity: item.quantity,
          priceAtOrder: item.price.unit_amount / 100,
        };
      }));

      const newOrder = new Order({
        customer: customer._id,
        items: orderItems,
        totalPrice: session.amount_total / 100,
        status: 'recibido',
        stripePaymentIntentId: session.payment_intent,
        paymentStatus: 'paid',
      });

      await newOrder.save();

    } catch (error) {
      console.error('Error al procesar el webhook de Stripe y crear la orden:', error);
      return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
