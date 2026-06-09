import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET(req: NextRequest) {
  const token = cookies().get('token')?.value;
  const search = req.nextUrl.search;
  const res = await fetch(`${API_URL}/estadisticas/por-dependencia${search}`, {
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    cache: 'no-store',
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
