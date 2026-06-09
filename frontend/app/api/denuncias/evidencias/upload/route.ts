import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ message: 'No autenticado' }, { status: 401 });

  // Reenviar el FormData al dashboard-api conservando el archivo binario
  const formData = await req.formData();
  const res = await fetch(`${API_URL}/denuncias/evidencias/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return NextResponse.json(
      { message: (err as Record<string, unknown>).message ?? 'Error al subir imagen' },
      { status: res.status },
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
