import { NextResponse } from 'next/server';
import mercadopago from 'mercadopago';

export async function POST(request) {
  const { items, paymentMethod } = await request.json();

  // TODO: Get MERCADO_PAGO_ACCESS_TOKEN from environment variables
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;

  if (!accessToken) {
    return NextResponse.json({ error: 'Mercado Pago access token not configured.' }, { status: 500 });
  }

  mercadopago.configure({
    access_token: accessToken,
  });

  const preference = {
    items: items.map(item => ({
      title: item.name,
      unit_price: item.price,
      quantity: item.quantity,
    })),
    back_urls: {
      success: `${process.env.NEXTAUTH_URL}/order-confirmation`,
      failure: `${process.env.NEXTAUTH_URL}/`,
      pending: `${process.env.NEXTAUTH_URL}/`,
    },
    auto_return: 'approved',
  };

  try {
    const response = await mercadopago.preferences.create(preference);
    return NextResponse.json({ url: response.body.init_point });
  } catch (error) {
    console.error('Error creating Mercado Pago preference:', error);
    return NextResponse.json({ error: 'Error al crear la preferencia de pago.' }, { status: 500 });
  }
}
