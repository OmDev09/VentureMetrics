import { dbConnect } from '../../db';
import User from '../../models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function POST(req) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenCookie = cookieHeader.split(';').find(c => c.trim().startsWith('token='));
    
    if (!tokenCookie) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = tokenCookie.split('=')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { plan } = body;

    if (!['free', 'plus', 'pro'].includes(plan)) {
      return Response.json({ error: 'Invalid plan selected' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findById(decoded.userId);
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    user.plan = plan;
    user.subscriptionDate = new Date();
    user.lastResetDate = new Date();
    user.searchesUsed = 0; // reset quota on upgrade/change as requested
    await user.save();

    return Response.json({
      success: true,
      message: `Successfully updated to ${plan} plan`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        searchesUsed: user.searchesUsed,
      }
    });
  } catch (err) {
    console.error('Upgrade plan error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
