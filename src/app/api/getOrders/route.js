import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accountType = cookieStore.get('accountType')?.value;

    // Only managers allowed
    if (accountType !== 'manager') {
      return Response.json(
        { data: 'forbidden' },
        { status: 403 }
      );
    }

    const db = await getDb();
    const orders = db.collection('Orders');

    // Get all orders, newest first
    const list = await orders.find({}).sort({ createdAt: -1 }).toArray();

    return Response.json(list);
  } catch (err) {
    console.error('getOrders error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
