
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

import Product from '@/models/Product';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const { items } = await request.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'No se proporcionaron artículos para el pago' }, { status: 400 });
    }

    // --- VERIFY AVAILABILITY & SCHEDULE ---
    const productIds = items.map(item => item.id);
    const dbProducts = await Product.find({ '_id': { $in: productIds } });

    const dbProductsMap = new Map(dbProducts.map(p => [p._id.toString(), p]));

    const now = new Date();
    // Adjust for local timezone if server is in UTC. Assuming server is in local time for now.
    const currentDay = now.getDay(); // 0=Sunday, 1=Monday, ...
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    for (const item of items) {
      const productInDb = dbProductsMap.get(item.id);

      // Check 1: General availability
      if (!productInDb || !productInDb.isAvailable) {
        return NextResponse.json(
          { error: `El producto "${item.name}" no está disponible actualmente.` },
          { status: 400 }
        );
      }

      // Check 2: Schedule availability
      if (productInDb.schedule && productInDb.schedule.length > 0) {
        const todaysSchedules = productInDb.schedule.filter(s => s.dayOfWeek === currentDay);
        
        if (todaysSchedules.length === 0) {
          return NextResponse.json(
            { error: `El producto "${item.name}" no está disponible hoy.` },
            { status: 400 }
          );
        }

        const isWithinScheduledTime = todaysSchedules.some(
          s => currentTime >= s.startTime && currentTime <= s.endTime
        );

        if (!isWithinScheduledTime) {
          return NextResponse.json(
            { error: `El producto "${item.name}" está fuera de su horario de venta.` },
            { status: 400 }
          );
        }
      }
    }
    // --- END VERIFICATION ---

    const line_items = items.map(item => ({
      price_data: {
        currency: 'mxn',
        product_data: {
          name: item.name,
          images: [item.imageUrl],
          description: item.description,
        },
        unit_amount: Math.round((Number(item.price) || 0) * 100),
      },
      quantity: item.quantity,
    }));

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${request.headers.get('origin')}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.headers.get('origin')}/`,
      metadata: {
        userId: session.user.id,
      },
    });

    return NextResponse.json({ url: stripeSession.url });

  } catch (error) {
    console.error('Error al crear la sesión de Stripe:', error);
    return NextResponse.json({ error: 'Error interno del servidor al crear la sesión de pago' }, { status: 500 });
  }
}
