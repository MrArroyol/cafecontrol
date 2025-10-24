import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import crypto from 'crypto';

export async function POST(req) {
  await dbConnect();

  try {
    const { name, email, password } = await req.json();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: 'El email ya está en uso.' },
        { status: 400 }
      );
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date(Date.now() + 3600000); // 1 hour from now

    const user = await User.create({
      name,
      email,
      password,
      verificationToken,
      verificationTokenExpires,
    });

    // In a real app, you'd send an email here.
    // For now, we'll just log the verification link.
    const verificationUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${verificationToken}`;
    console.log('--- ENLACE DE VERIFICACIÓN DE EMAIL ---');
    console.log(verificationUrl);
    console.log('--------------------------------------');

    return NextResponse.json(
      {
        message:
          'Usuario registrado con éxito. Por favor, revisa tu email (o la consola del servidor) para verificar tu cuenta.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { message: 'Error en el servidor durante el registro.', error: error.message },
      { status: 500 }
    );
  }
}
