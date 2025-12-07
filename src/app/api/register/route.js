    import bcrypt from 'bcrypt';
    import { getDb } from '@/lib/mongo';

    export async function GET(req) {
      try {
        const { searchParams } = new URL(req.url);

        const email = searchParams.get('email');
        const pass = searchParams.get('pass');
        const tel = searchParams.get('tel');
        const addr = searchParams.get('addr');

        console.log('Register API:', email);

        const db = await getDb();
        const users = db.collection('Users');

        const exists = await users.findOne({ email });
        if (exists) {
          return Response.json({ data: 'exists' });
        }

        const hash = bcrypt.hashSync(pass, 10);

        await users.insertOne({
          email,
          pass: hash,
          telephone: tel,
          address: addr,
          account_type: 'customer',
        });

        return Response.json({ data: 'registered' });
      } catch (err) {
        console.error(err);
        return Response.json({ data: 'error' }, { status: 500 });
      }
    }  //
