import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    // must be logged in
    if (!userEmail) {
      return Response.json({ data: 'not_logged_in' }, { status: 401 });
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');
    const orders = db.collection('Orders'); // matches DB collection name

    // get all cart items for this user
    const items = await cart.find({ username: userEmail }).toArray();

    if (items.length === 0) {
      return Response.json({ data: 'empty_cart' }, { status: 400 });
    }

    // calculate total for the order
    const total = items.reduce((sum, item) => {
      const priceNum = Number(item.price);
      const qty = item.quantity ?? 1;
      if (isNaN(priceNum)) return sum;
      return sum + priceNum * qty;
    }, 0);

    const createdAt = new Date();

    // build order document
    const orderDoc = {
      username: userEmail,
      items,
      total: Number(total.toFixed(2)),
      createdAt,
    };

    // insert order into Orders collection
    const result = await orders.insertOne(orderDoc);

    // clear this user's cart
    await cart.deleteMany({ username: userEmail });

    // send back confirmation to frontend
    return Response.json({
      data: 'success',
      orderId: result.insertedId,
      email: userEmail,
      items,
      total: orderDoc.total,
      createdAt,
    });
  } catch (err) {
    console.error('checkout error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
