const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('Testing Email Configuration...\n');
console.log('SMTP Configuration:');
console.log('- Host:', process.env.SMTP_HOST);
console.log('- Port:', process.env.SMTP_PORT);
console.log('- User:', process.env.SMTP_USER);
console.log('- Password:', process.env.SMTP_PASSWORD ? '***configured***' : 'NOT SET');
console.log('- From:', process.env.EMAIL_FROM);
console.log('');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
  debug: true, // Enable debug output
  logger: true  // Log to console
});

async function testEmail() {
  try {
    console.log('Verifying SMTP connection...\n');
    await transporter.verify();
    console.log('✓ SMTP connection verified successfully!\n');
    
    console.log('Sending test email...\n');
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.SMTP_USER, // Send to yourself for testing
      subject: 'Test Email from FinanSee',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h1 style="color: #667eea;">Email Test Successful!</h1>
          <p>If you're reading this, your email configuration is working correctly.</p>
          <p><strong>Configuration used:</strong></p>
          <ul>
            <li>SMTP Host: ${process.env.SMTP_HOST}</li>
            <li>SMTP Port: ${process.env.SMTP_PORT}</li>
            <li>SMTP User: ${process.env.SMTP_USER}</li>
            <li>Email From: ${process.env.EMAIL_FROM}</li>
          </ul>
          <p>Time: ${new Date().toISOString()}</p>
        </div>
      `
    });
    
    console.log('✓ Test email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('\nCheck your inbox at:', process.env.SMTP_USER);
    console.log('\n✓ Email configuration is working correctly!');
    
  } catch (error) {
    console.error('✗ Email test failed!\n');
    console.error('Error:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('\n❌ AUTHENTICATION FAILED');
      console.error('The username or password is incorrect.');
      console.error('\nFor Gmail, you MUST use an App Password:');
      console.error('1. Go to: https://myaccount.google.com/security');
      console.error('2. Enable 2-Step Verification');
      console.error('3. Go to: https://myaccount.google.com/apppasswords');
      console.error('4. Generate a new App Password for "Mail"');
      console.error('5. Update SMTP_PASSWORD in .env with the 16-character password');
    } else if (error.code === 'ESOCKET') {
      console.error('\n❌ CONNECTION FAILED');
      console.error('Cannot connect to SMTP server.');
      console.error('Check your internet connection and firewall settings.');
    } else if (error.code === 'ECONNECTION') {
      console.error('\n❌ CONNECTION REFUSED');
      console.error('The SMTP server refused the connection.');
      console.error('Check SMTP_HOST and SMTP_PORT in .env');
    }
    
    console.error('\nFull error details:');
    console.error(error);
  }
  
  process.exit();
}

testEmail();
