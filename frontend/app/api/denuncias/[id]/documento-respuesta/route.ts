import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const token = cookies().get('token')?.value;
  const res = await fetch(`${API_URL}/denuncias/${params.id}/documento-respuesta`, {
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    cache: 'no-store',
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const token = cookies().get('token')?.value;
  const formData = await req.formData();
  const res = await fetch(`${API_URL}/denuncias/${params.id}/documento-respuesta`, {
    method: 'POST',
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: formData,
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
