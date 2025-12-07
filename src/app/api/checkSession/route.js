import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();      //await here
    const userEmail = cookieStore.get('userEmail')?.value;
    const accountType = cookieStore.get('accountType')?.value;

    if (!userEmail) {
      return Response.json({ loggedIn: false });
    }

    return Response.json({
      loggedIn: true,
      email: userEmail,
      accountType: accountType || 'customer',
    });
  } catch (err) {
    console.error('checkSession error:', err);
    return Response.json({ loggedIn: false });
  }
}