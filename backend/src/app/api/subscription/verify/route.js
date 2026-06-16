import { dbConnect } from '../../db';
import User from '../../models/User';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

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
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature, plan } = body;

    if (!['plus', 'pro'].includes(plan)) {
      return Response.json({ error: 'Invalid plan selected' }, { status: 400, headers: corsHeaders });
    }

    await dbConnect();
    const user = await User.findById(decoded.userId);
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404, headers: corsHeaders });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Handle mock signature verification for local testing
    if (razorpay_subscription_id.startsWith('sub_test_') || !keySecret) {
      console.warn('Sandbox verification approved directly.');
      user.plan = plan;
      user.subscriptionDate = new Date();
      user.lastResetDate = new Date();
      user.searchesUsed = 0;
      await user.save();

      return Response.json({
        success: true,
        message: `Simulated checkout verified. Plan updated to ${plan}`
      }, { headers: corsHeaders });
    }

    // Verify production cryptographic signature
    const signatureBody = razorpay_payment_id + '|' + razorpay_subscription_id;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(signatureBody)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return Response.json({ error: 'Payment signature mismatch. Tampering detected.' }, { status: 400, headers: corsHeaders });
    }

    // Update plan in DB
    user.plan = plan;
    user.subscriptionDate = new Date();
    user.lastResetDate = new Date();
    user.searchesUsed = 0;
    await user.save();

    return Response.json({
      success: true,
      message: `Signature verified successfully. Plan updated to ${plan}`
    }, { headers: corsHeaders });
  } catch (err) {
    console.error('Razorpay verification error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500, headers: corsHeaders });
  }
}
