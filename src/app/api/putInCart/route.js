import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');
    const price = searchParams.get('price');

    console.log('putInCart API:', name, price);

    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return Response.json({ data: 'not_logged_in' }, { status: 401 });
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');

    const products = db.collection('Products');
    const product = await products.findOne({ name });

    if (!product) {
      return Response.json({ data: 'product_not_found' }, { status: 404 });
    }

    const image = product.image;
    const category = product.category;

    await cart.updateOne(
      { username: userEmail, name },
      {
        $set: {
          price,
          image,
          category,
          username: userEmail,
        },
        $inc: { quantity: 1 },
      },
      { upsert: true }
    );

    return Response.json({ data: 'inserted' });
  } catch (err) {
    console.error('putInCart error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
