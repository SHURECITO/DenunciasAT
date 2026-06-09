import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET() {
  const token = cookies().get('token')?.value;
  if (!token) return NextResponse.json(null, { status: 401 });

  const res = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!res.ok) return NextResponse.json(null, { status: res.status });
  const data = await res.json();
  return NextResponse.json(data);
}
