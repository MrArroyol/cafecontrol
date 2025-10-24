import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';

export async function GET(req) {
  await dbConnect();

  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ message: 'Token no proporcionado.' }, { status: 400 });
  }

  try {
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return NextResponse.json(
        { message: 'Token inválido o expirado. Por favor, intenta registrarte de nuevo.' },
        { status: 400 }
      );
    }

    user.emailVerified = new Date();
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save({ validateBeforeSave: false }); // Evita re-validar campos no modificados

    // Redirect user to a success page or login page
    const url = new URL('/login?verified=true', req.nextUrl.origin);
    return NextResponse.redirect(url);

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { message: 'Error en el servidor durante la verificación.' },
      { status: 500 }
    );
  }
}
