import { dbConnect } from '../../db';
import User from '../../models/User';
import crypto from 'crypto';

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const rzpSignature = req.headers.get('x-razorpay-signature');
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!rzpSignature) {
      return Response.json({ error: 'Missing webhook signature header' }, { status: 400 });
    }

    if (secret) {
      // Validate signature
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== rzpSignature) {
        return Response.json({ error: 'Signature mismatch' }, { status: 400 });
      }
    }

    const eventData = JSON.parse(rawBody);
    const eventType = eventData.event;
    const subscriptionId = eventData.payload?.subscription?.entity?.id;
    const planId = eventData.payload?.subscription?.entity?.plan_id;

    if (!subscriptionId) {
      return Response.json({ received: true });
    }

    await dbConnect();

    // Map plan_id back to 'plus' or 'pro' plan name
    let plan = 'free';
    if (planId === process.env.RAZORPAY_PLAN_PLUS) plan = 'plus';
    if (planId === process.env.RAZORPAY_PLAN_PRO) plan = 'pro';

    if (eventType === 'subscription.charged') {
      // Find user by subscriptionId (we should match their subscriptions)
      // For production simplicity, we look up who has this subscriptionId or matches billing records.
      // In this setup, we look up the user by email or customer id if saved, or by user plan history.
      const customerEmail = eventData.payload?.payment?.entity?.email;
      let user = null;
      if (customerEmail) {
        user = await User.findOne({ email: customerEmail });
      }
      
      if (user) {
        user.plan = plan !== 'free' ? plan : user.plan;
        user.lastResetDate = new Date();
        user.searchesUsed = 0; // reset searches on charging renewal
        await user.save();
      }
    } else if (['subscription.cancelled', 'subscription.halted'].includes(eventType)) {
      const customerEmail = eventData.payload?.payment?.entity?.email;
      let user = null;
      if (customerEmail) {
        user = await User.findOne({ email: customerEmail });
      }
      
      if (user) {
        user.plan = 'free';
        await user.save();
      }
    }

    return Response.json({ status: 'ok' }, { status: 200 });
  } catch (err) {
    console.error('Razorpay Webhook handler error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
