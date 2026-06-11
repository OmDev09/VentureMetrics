import { dbConnect } from '../db';
import Report from '../models/Report';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function GET(req) {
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

    await dbConnect();
    const User = require('../models/User').default;
    const user = await User.findById(decoded.userId);
    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const reports = await Report.find({ userId: decoded.userId }).sort({ createdAt: -1 });

    const { stripPremiumReportData } = require('../subscriptionHelper');
    const cleanedReports = reports.map(r => {
      const doc = r.toObject();
      doc.data = stripPremiumReportData(doc.data, user.plan);
      return doc;
    });

    return Response.json({ reports: cleanedReports }, { status: 200 });
  } catch (err) {
    console.error('Fetch reports error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
