import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { SERVER_API_URL as API_URL } from '@/lib/server-api-url';

export async function GET(
  _req: NextRequest,
  { params }: { params: { denunciaId: string } },
) {
  const token = cookies().get('token')?.value;

  const res = await fetch(`${API_URL}/feedback/denuncia/${params.denunciaId}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
