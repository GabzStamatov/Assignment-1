import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');

    const cookieStore = await cookies();      // await
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return Response.json({ data: 'not_logged_in' }, { status: 401 });
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');

    const result = await cart.deleteOne({ username: userEmail, name });

    return Response.json({ data: 'removed' });
  } catch (err) {
    console.error('removeFromCart error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}