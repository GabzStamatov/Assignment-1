import { getDb } from '@/lib/mongo';

export async function GET() {
  try {
    const db = await getDb();
    const products = db.collection('Products');

    const result = await products.find({}).toArray();

    return Response.json(result);
  } catch (err) {
    console.error('getProducts error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}