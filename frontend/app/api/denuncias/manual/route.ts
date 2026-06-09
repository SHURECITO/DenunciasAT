import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function POST(req: NextRequest) {
  const token = cookies().get('token')?.value;
  const body = await req.json();

  const res = await fetch(`${API_URL}/denuncias/manual`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
