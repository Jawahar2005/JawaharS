// netlify/functions/contact.js
// Serverless backend that:
// 1. Saves messages to Firebase Realtime Database
// 2. Sends you an email via Resend
// 3. Returns confirmation to the user

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push } from 'firebase/database';
import { v4 as uuidv4 } from 'uuid';

// Firebase config (add these as environment variables in Netlify)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  databaseURL: process.env.FIREBASE_DATABASE_URL,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export async function handler(event) {
  // Only accept POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  let data;
  try {
    data = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const { firstName, lastName, email, subject, message } = data;

  // Validation
  if (!firstName || !email || !subject || !message) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing required fields' }) };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid email' }) };
  }

  try {
    // 1. Save to Firebase Realtime Database
    const messagesRef = ref(db, 'messages');
    const messageData = {
      id: uuidv4(),
      firstName,
      lastName,
      email,
      subject,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };

    await push(messagesRef, messageData);
    console.log('Message saved to Firebase:', messageData.id);

    // 2. Send email to yourself
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: 'jawahara.ece2023@citchennai.net',
        reply_to: email,
        subject: `📬 New Portfolio Message: ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #00e5ff;">New Message from Your Portfolio</h2>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>From:</strong> ${firstName} ${lastName}</p>
              <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
              <p><strong>Subject:</strong> ${subject}</p>
            </div>
            <div style="background: #fff; padding: 20px; border-left: 4px solid #00e5ff; margin: 20px 0;">
              <h3>Message:</h3>
              <p style="line-height: 1.6; white-space: pre-wrap;">${String(message).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
            </div>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
            <p style="color: #666; font-size: 12px;">
              Sent on ${new Date().toLocaleString()} | 
              <a href="https://jawahars.netlify.app/contact">View in Dashboard</a>
            </p>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errText = await emailResponse.text();
      console.error('Resend error:', errText);
      // Don't fail if email fails — message is still in DB
    }

    return { 
      statusCode: 200, 
      body: JSON.stringify({ 
        success: true,
        message: 'Message saved and email sent!',
        id: messageData.id 
      }) 
    };

  } catch (err) {
    console.error('Error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error: ' + err.message }) };
  }
}
