import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { signAccessToken, verifyPassword } from '@/lib/auth';
import { Counsellor } from '@/models';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const contentType = req.headers.get('content-type') || '';
    let identifier = '';
    let password = '';

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const text = await req.text();
      const params = new URLSearchParams(text);
      identifier = (params.get('username') || params.get('email') || '').trim().toLowerCase();
      password = params.get('password') || '';
    } else {
      const body = await req.json();
      identifier = String(body.username || body.email || '').trim().toLowerCase();
      password = String(body.password || '');
    }

    if (!identifier || !password) {
      return NextResponse.json(
        { detail: 'Email and password are required' },
        { status: 400 }
      );
    }

    const counsellor = await Counsellor.findOne({ email: identifier });
    if (!counsellor || !(await verifyPassword(password, counsellor.passwordHash))) {
      return NextResponse.json(
        { detail: 'Incorrect email or password' },
        { status: 401 }
      );
    }

    if (!counsellor.isActive) {
      return NextResponse.json({ detail: 'Inactive counsellor' }, { status: 403 });
    }

    const accessToken = signAccessToken(counsellor._id.toString());
    return NextResponse.json({
      access_token: accessToken,
      token_type: 'bearer',
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ detail: 'Authentication failed' }, { status: 500 });
  }
}
