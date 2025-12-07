import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      // not logged in = empty cart
      return Response.json([]);
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');

    const items = await cart.find({ username: userEmail }).toArray();

    // make sure quantity is always set (default 1)
    const normalized = items.map((item) => ({
      ...item,
      quantity: item.quantity ?? 1,
    }));

    return Response.json(normalized);
  } catch (err) {
    console.error('view_cart error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
