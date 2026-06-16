import { dbConnect } from '../../db';
import User from '../../models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function OPTIONS(req) {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': req.headers.get('origin') || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}

export async function GET(req) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': req.headers.get('origin') || '*',
    'Access-Control-Allow-Credentials': 'true',
  };

  try {
    let token = '';
    const authHeader = req.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      const cookieHeader = req.headers.get('cookie') || '';
      const tokenCookie = cookieHeader.split(';').find(c => c.trim().startsWith('token='));
      if (tokenCookie) {
        token = tokenCookie.split('=')[1];
      }
    }
    
    if (!token) {
      return Response.json({ user: null }, { status: 200, headers: corsHeaders });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return Response.json({ user: null }, { status: 200, headers: corsHeaders });
    }

    await dbConnect();
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return Response.json({ user: null }, { status: 200, headers: corsHeaders });
    }

    // Check and update subscription usage resets
    const { getUpdatedUsage } = require('../../subscriptionHelper');
    const usage = getUpdatedUsage(user);
    if (usage.updated) {
      user.searchesUsed = usage.searchesUsed;
      user.lastResetDate = usage.lastResetDate;
      await user.save();
    }

    return Response.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan || 'free',
        searchesUsed: usage.searchesUsed,
        maxSearches: usage.maxSearches,
        nextResetDate: usage.nextResetDate.toISOString(),
      }
    }, { status: 200, headers: corsHeaders });
  } catch (err) {
    console.error('Session verify error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500, headers: corsHeaders });
  }
}
