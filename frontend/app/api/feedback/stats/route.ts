import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET() {
  const token = cookies().get('token')?.value;

  const res = await fetch(`${API_URL}/feedback/stats`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
