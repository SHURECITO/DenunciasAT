import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function POST() {
  const token = cookies().get('token')?.value;
  const res = await fetch(`${API_URL}/whatsapp/reconectar`, {
    method: 'POST',
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });

  if (!res.ok) {
    return NextResponse.json({ ok: false }, { status: res.status });
  }

  const data = await res.json() as unknown;
  return NextResponse.json(data);
}
