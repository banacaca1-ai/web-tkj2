import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { username, password } = await request.json();

  const validUser = process.env.ADMIN_USERNAME || 'tkj2';
  const validPass = process.env.ADMIN_PASSWORD || 'pascal';

  if (username === validUser && password === validPass) {
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false, message: 'Username atau password salah' }, { status: 401 });
}
