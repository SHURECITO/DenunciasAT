import { NextRequest, NextResponse } from 'next/server';
import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function POST(req: NextRequest) {
  const body = await req.json();

  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json({ message: 'No se pudo conectar con el servidor' }, { status: 503 });
  }

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(
      { message: data.message ?? 'Credenciales inválidas' },
      { status: res.status },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set('token', data.access_token, {
    httpOnly: true,
    // HTTP deployment — activar cuando se configure TLS en el proxy
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8h
  });
  return response;
}
