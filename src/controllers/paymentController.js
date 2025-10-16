import axios from 'axios';
import Booking from '../models/Booking.js';

const base = process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co';

export async function initPayment(req, res) {
  try {
    const { email, amount, reference, bookingId, callback_url } = req.body;  // ADD callback_url
    
    if (!email) return res.status(400).json({ message: 'email required' });
    if (amount == null) return res.status(400).json({ message: 'amount required' });
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) return res.status(400).json({ message: 'amount must be greater than zero' });
    if (!bookingId) return res.status(400).json({ message: 'bookingId required' });
    
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'confirmed') return res.status(400).json({ message: 'Booking must be confirmed before payment' });

    const headers = { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` };
    const payload = {
      email,
      amount: Math.round(amt * 100),
      reference,
      callback_url  // ADD THIS LINE
    };
    
    const { data } = await axios.post(`${base}/transaction/initialize`, payload, { headers });
    booking.paymentReference = reference;
    booking.amount = amt;
    booking.paymentStatus = 'initiated';
    await booking.save();
    return res.json(data);
    
  } catch (error) {
    console.error('Payment init error:', error);
    return res.status(500).json({ message: 'Payment initialization failed' });
  }
}

export async function verifyPayment(req, res) {
  try {
    const { reference, bookingId } = req.query;
    
    if (!reference) return res.status(400).json({ message: 'reference required' });
    
    const headers = { 
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json'
    };
    
    const { data } = await axios.get(
      `${base}/transaction/verify/${reference}`, 
      { headers }
    );
    
    // Update booking if bookingId provided
    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (booking) {
        const status = data?.data?.status;
        booking.paymentStatus = status === 'success' ? 'success' : 'failed';
        
        // Additional info
        if (status === 'success') {
          booking.paidAt = new Date();
          booking.paymentChannel = data?.data?.channel;
        }
        
        await booking.save();
      }
    }
    
    return res.json({
      success: data?.data?.status === 'success',
      data: data.data,
      message: data?.message
    });
    
  } catch (error) {
    console.error('Paystack verification error:', error.response?.data || error.message);
    return res.status(error.response?.status || 500).json({
      success: false,
      message: error.response?.data?.message || 'Payment verification failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// Webhook handler for payment notifications
export async function paystackWebhook(req, res) {
  try {
    const hash = req.headers['x-paystack-signature'];
    const secret = process.env.PAYSTACK_SECRET_KEY;
    
    // Verify webhook signature
    const crypto = await import('crypto');
    const expectedHash = crypto
      .createHmac('sha512', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');
    
    if (hash !== expectedHash) {
      return res.status(401).json({ message: 'Invalid signature' });
    }
    
    const event = req.body;
    
    // Handle different event types
    if (event.event === 'charge.success') {
      const { reference, metadata } = event.data;
      const bookingId = metadata?.bookingId;
      
      if (bookingId) {
        const booking = await Booking.findById(bookingId);
        if (booking && booking.paymentReference === reference) {
          booking.paymentStatus = 'success';
          booking.paidAt = new Date();
          booking.paymentChannel = event.data.channel;
          await booking.save();
        }
      }
    }
    
    return res.sendStatus(200);
    
  } catch (error) {
    console.error('Webhook error:', error);
    return res.sendStatus(500);
  }
}