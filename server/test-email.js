const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
  console.log('🧪 Testing Gmail Email Configuration...\n');

  // Check if environment variables are set
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailAppPassword) {
    console.error('❌ Missing Gmail configuration:');
    console.error('   GMAIL_USER:', gmailUser ? '✅ Set' : '❌ Missing');
    console.error('   GMAIL_APP_PASSWORD:', gmailAppPassword ? '✅ Set' : '❌ Missing');
    console.error('\n📖 Please follow the GMAIL_SETUP_GUIDE.md to configure Gmail');
    process.exit(1);
  }

  console.log('✅ Environment variables found');
  console.log('📧 Gmail User:', gmailUser);

  // Create transporter
  const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  try {
    // Verify connection
    console.log('\n🔍 Verifying Gmail connection...');
    await transporter.verify();
    console.log('✅ Gmail connection verified successfully');

    // Send test email
    console.log('\n📤 Sending test email...');
    const testEmail = {
      from: gmailUser,
      to: gmailUser, // Send to yourself for testing
      subject: '🧪 FoodShare Network - Email Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>🎉 Email Test Successful!</h2>
          <p>Hello there,</p>
          <p>This is a test email from your FoodShare Network application.</p>
          <p>If you're receiving this email, your Gmail configuration is working correctly!</p>
          <hr>
          <p><strong>Test Details:</strong></p>
          <ul>
            <li>Sent at: ${new Date().toLocaleString()}</li>
            <li>From: ${gmailUser}</li>
            <li>Service: Gmail SMTP</li>
          </ul>
          <p>Best regards,<br>FoodShare Network Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(testEmail);
    console.log('✅ Test email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📬 Check your inbox for the test email');

  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('\n🔧 Common solutions:');
      console.error('   1. Ensure 2-Factor Authentication is enabled on your Gmail account');
      console.error('   2. Generate a new App Password from Google Account settings');
      console.error('   3. Verify the GMAIL_APP_PASSWORD is correct (16 characters)');
      console.error('   4. Make sure you\'re using the app password, not your regular password');
    }
    
    process.exit(1);
  }
}

// Run the test
testEmail().catch(console.error);
