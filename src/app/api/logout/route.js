import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();

  // Remove cookies by setting expired date
  cookieStore.set('userEmail', '', { expires: new Date(0) });
  cookieStore.set('accountType', '', { expires: new Date(0) });

  return Response.json({ data: 'logged_out' });
}