import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET() {
  const token = cookies().get('token')?.value;
  const res = await fetch(`${API_URL}/whatsapp/estado`, {
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    cache: 'no-store',
  });

  if (!res.ok) {
    return NextResponse.json({ estado: 'close' }, { status: 200 });
  }

  const data = await res.json() as unknown;
  return NextResponse.json(data);
}
