import bcrypt from 'bcrypt';
import { getDb } from '@/lib/mongo';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    const pass = searchParams.get('pass');

    const db = await getDb();
    const users = db.collection('Users');

    const user = await users.findOne({ email });
    if (!user) {
      return NextResponse.json({ data: 'invalid' });
    }

    const ok = bcrypt.compareSync(pass, user.pass);
    if (!ok) {
      return NextResponse.json({ data: 'invalid' });
    }

    const accountType = user.account_type || 'customer';

    const res = NextResponse.json({
      data: 'valid',
      account_type: accountType,
    });

    res.cookies.set('userEmail', email, { httpOnly: true, path: '/' });
    res.cookies.set('accountType', accountType, { httpOnly: true, path: '/' });

    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ data: 'error' }, { status: 500 });
  }
}