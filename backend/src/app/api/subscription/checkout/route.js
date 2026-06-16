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

export async function POST(req) {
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
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }

    const body = await req.json();
    const { plan } = body;

    if (!['plus', 'pro'].includes(plan)) {
      return Response.json({ error: 'Invalid plan selected' }, { status: 400, headers: corsHeaders });
    }

    await dbConnect();
    const user = await User.findById(decoded.userId);
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404, headers: corsHeaders });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    
    const planId = plan === 'plus' 
      ? (process.env.RAZORPAY_PLAN_PLUS || 'plan_plus_dummy')
      : (process.env.RAZORPAY_PLAN_PRO || 'plan_pro_dummy');

    // Return dummy subscription for local testing if API credentials are not set
    if (!keyId || !keySecret || planId.includes('dummy')) {
      console.warn('Razorpay credentials not fully set. Falling back to sandbox checkout ID.');
      return Response.json({
        subscription_id: 'sub_test_' + Math.random().toString(36).substring(7),
        key_id: keyId || 'rzp_test_dummykey123',
        mock: true
      }, { headers: corsHeaders });
    }

    // Call Razorpay Subscriptions API
    const basicAuth = 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': basicAuth
      },
      body: JSON.stringify({
        plan_id: planId,
        total_count: 60, // 5 years max recurring cycles
        quantity: 1,
        customer_notify: 1
      })
    });

    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      console.error('Razorpay Subscription creation error:', errText);
      return Response.json({ error: 'Failed to create subscription at payment gateway.' }, { status: 502, headers: corsHeaders });
    }

    const rzpData = await rzpRes.json();

    return Response.json({
      subscription_id: rzpData.id,
      key_id: keyId
    }, { headers: corsHeaders });
  } catch (err) {
    console.error('Razorpay checkout session error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500, headers: corsHeaders });
  }
}
