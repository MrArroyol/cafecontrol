import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import Product from '@/models/Product'; // To fetch product details for priceAtOrder
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(req) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
  }

  await dbConnect();

  try {
    const { cartItems, cartTotal } = await req.json();

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ message: 'El carrito está vacío' }, { status: 400 });
    }

    // Check if user already has an active order
    const activeOrder = await Order.findOne({
      customer: session.user.id,
      status: { $in: ['recibido', 'en preparación'] },
    });

    if (activeOrder) {
      return NextResponse.json(
        { message: 'Ya tienes un pedido activo. Por favor, espera a que se complete antes de realizar uno nuevo.' },
        { status: 400 }
      );
    }

    // Prepare order items, ensuring we store priceAtOrder and selected customizations
    const orderItems = await Promise.all(cartItems.map(async (item) => {
      const product = await Product.findById(item.product._id);
      if (!product) {
        throw new Error(`Producto con ID ${item.product._id} no encontrado.`);
      }
      return {
        product: item.product._id,
        quantity: item.quantity,
        priceAtOrder: item.unitPrice, // Store the unit price at the time of order
        selectedCustomizations: {
          removedIngredients: item.removedIngredients,
          selectedCustomizations: item.selectedCustomizations,
        },
      };
    }));

    const order = await Order.create({
      customer: session.user.id,
      items: orderItems,
      totalPrice: cartTotal,
      status: 'recibido',
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error) {
    console.error('Error al crear el pedido:', error);
    return NextResponse.json({ message: 'Error al crear el pedido', error: error.message }, { status: 500 });
  }
}
