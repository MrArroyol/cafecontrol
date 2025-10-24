import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ message: 'No autorizado' }, { status: 403 });
  }

  await dbConnect();

  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay()); // Sunday
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // --- Daily Sales ---
    const dailySales = await Order.aggregate([
      { $match: { createdAt: { $gte: startOfDay }, status: { $ne: 'cancelado' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);

    // --- Monthly Sales ---
    const monthlySales = await Order.aggregate([
      { $match: { createdAt: { $gte: startOfMonth }, status: { $ne: 'cancelado' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);

    // --- Top Products ---
    const topProducts = await Order.aggregate([
      { $match: { status: { $ne: 'cancelado' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', totalQuantity: { $sum: '$items.quantity' }, totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.priceAtOrder'] } } } },
      { $sort: { totalQuantity: -1 } },
      { $limit: 5 },
      { $lookup: { from: Product.collection.name, localField: '_id', foreignField: '_id', as: 'productDetails' } },
      { $unwind: '$productDetails' },
      { $project: { _id: 0, productName: '$productDetails.name', totalQuantity: 1, totalRevenue: 1 } },
    ]);

    return NextResponse.json({
      success: true,
      data: {
        dailySales: dailySales.length > 0 ? dailySales[0].total : 0,
        monthlySales: monthlySales.length > 0 ? monthlySales[0].total : 0,
        topProducts,
      },
    });
  } catch (error) {
    console.error('Error al generar reportes de ventas:', error);
    return NextResponse.json({ message: 'Error al generar reportes de ventas', error: error.message }, { status: 500 });
  }
}
