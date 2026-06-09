import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
  }

  const res = await fetch(`${API_URL}/denuncias/dependencias`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    return NextResponse.json(
      { message: 'Error fetching dependencias' },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
