import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
  
  const body = await req.json();
  const res = await fetch(`${API_URL}/denuncias/generar-manual`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(body),
    cache: 'no-store'
  });
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    return NextResponse.json({ message: errorData.message || 'Error generando documento' }, { status: res.status });
  }
  
  const data = await res.json();
  return NextResponse.json(data);
}
