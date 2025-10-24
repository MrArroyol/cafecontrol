import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import Inventory from '@/models/Inventory';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET inventory for a specific date
export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ message: 'No autorizado' }, { status: 403 });
  }

  await dbConnect();
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date'); // YYYY-MM-DD

  if (!date) {
    return NextResponse.json({ error: 'Date parameter is required' }, { status: 400 });
  }

  try {
    const products = await Product.find({});
    const inventoryRecords = await Inventory.find({ date });

    const inventoryMap = new Map();
    inventoryRecords.forEach(record => {
      const key = `${record.product.toString()}-${record.variantName}`;
      inventoryMap.set(key, record.stock);
    });

    const responseData = products.map(product => {
      const variants = [];
      if (product.customizationGroups && product.customizationGroups.length > 0) {
        product.customizationGroups.forEach(group => {
          group.choices.forEach(choice => {
            const key = `${product._id.toString()}-${choice.name}`;
            variants.push({
              name: choice.name,
              stock: inventoryMap.get(key) || 0,
            });
          });
        });
      } else {
        const key = `${product._id.toString()}-default`;
        variants.push({
          name: 'default',
          stock: inventoryMap.get(key) || 0,
        });
      }
      return {
        productId: product._id,
        productName: product.name,
        variants,
      };
    });

    return NextResponse.json(responseData);

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST (update/create) inventory for a specific date
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ message: 'No autorizado' }, { status: 403 });
  }

  await dbConnect();
  const { date, inventoryData } = await request.json();

  if (!date || !inventoryData) {
    return NextResponse.json({ error: 'Date and inventory data are required' }, { status: 400 });
  }

  try {
    const bulkOps = inventoryData.map(item => ({
      updateOne: {
        filter: { 
          product: item.productId, 
          variantName: item.variantName, 
          date 
        },
        update: { 
          $set: { stock: item.stock }
        },
        upsert: true, // Creates the document if it doesn't exist
      }
    }));

    await Inventory.bulkWrite(bulkOps);

    return NextResponse.json({ success: true, message: 'Inventario actualizado exitosamente.' });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
