import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: `"Resort Management" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Password Reset Code - Resort Management',
        html: `<div style="font-family:sans-serif;padding:20px;">
          <h2>Reset Password Code</h2>
          <p>Koodhkaaga xaqiijinta waa:</p>
          <h1 style="color:#ea580c;letter-spacing:4px;">${code}</h1>
          <p>Ha la wadaagin qof kale.</p>
        </div>`,
      });

      return NextResponse.json({ sent: true });
    }

    // Haddii EMAIL_USER/PASS aysan ku jirin .env.local -> Demo Mode
    return NextResponse.json({ sent: false, demoCode: code });
  } catch {
    return NextResponse.json({ error: 'Code-ka lama diri karin' }, { status: 500 });
  }
}