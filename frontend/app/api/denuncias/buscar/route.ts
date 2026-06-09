import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET(req: NextRequest) {
  const token = cookies().get('token')?.value;
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') ?? '';
  const estado = searchParams.get('estado') ?? '';

  const params = new URLSearchParams({ q });
  if (estado) params.set('estado', estado);

  const res = await fetch(`${API_URL}/denuncias/buscar?${params}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
