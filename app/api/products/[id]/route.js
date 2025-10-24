import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/models/Product';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET a single product by ID
export async function GET(req, { params }) {
  await dbConnect();
  try {
    const product = await Product.findById(params.id);
    if (!product) {
      return NextResponse.json({ success: false, message: 'Producto no encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// PUT to update a product by ID (Admin only)
export async function PUT(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
  }

  await dbConnect();
  try {
    const body = await req.json();
    const product = await Product.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return NextResponse.json({ success: false, message: 'Producto no encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    const errors = Object.values(error.errors || {}).map(el => el.message);
    return NextResponse.json({ success: false, error: errors.length > 0 ? errors : error.message }, { status: 400 });
  }
}

// DELETE a product by ID (Admin only)
export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
  }

  await dbConnect();
  try {
    const deletedProduct = await Product.deleteOne({ _id: params.id });
    if (deletedProduct.deletedCount === 0) {
      return NextResponse.json({ success: false, message: 'Producto no encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
