import { NextRequest, NextResponse } from 'next/server';
import { AdminModel } from '@/lib/models/admin';
import { createToken, setTokenCookie, clearTokenCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, action } = body;

    // Logout
    if (action === 'logout') {
      clearTokenCookie();
      return NextResponse.json({ success: true });
    }

    // Login
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const admin = await AdminModel.findByEmail(email);
    if (!admin) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const valid = await AdminModel.verifyPassword(admin, password);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await AdminModel.updateLastLogin(admin.id);

    const token = await createToken({
      adminId: admin.id,
      email: admin.email,
    });

    setTokenCookie(token);

    return NextResponse.json({
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        created_at: admin.created_at,
        last_login_at: admin.last_login_at,
      },
    });
  } catch (error) {
    console.error('Auth error:', error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: 'Auth failed', detail: msg }, { status: 500 });
  }
}