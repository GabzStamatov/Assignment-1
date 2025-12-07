import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, quantity } = body;

    const qty = Number(quantity);

    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return Response.json({ data: 'not_logged_in' }, { status: 401 });
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');

    if (!name) {
      return Response.json({ data: 'missing_name' }, { status: 400 });
    }

    if (isNaN(qty)) {
      return Response.json({ data: 'bad_quantity' }, { status: 400 });
    }

    // if quantity <= 0 → delete item
    if (qty <= 0) {
      await cart.deleteOne({ username: userEmail, name });
      return Response.json({ data: 'removed' });
    }

    // otherwise update quantity
    await cart.updateOne(
      { username: userEmail, name },
      { $set: { quantity: qty } }
    );

    return Response.json({ data: 'updated', quantity: qty });
  } catch (err) {
    console.error('updateCartQuantity error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
