export const generateResetPasswordTemplate = (otp: string): string => `
<!DOCTYPE html>
<html>
<head>
  <style>
    .container {
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      padding: 20px;
      background-color: #f8f9fa;
      border-radius: 5px;
    }
    .otp-container {
      text-align: center;
      margin: 20px 0;
      padding: 20px;
      background-color: #f1f1f1;
      border-radius: 5px;
    }
    .otp-code {
      font-size: 32px;
      letter-spacing: 5px;
      font-weight: bold;
      color: #333;
    }
    .footer {
      text-align: center;
      color: #666;
      font-size: 12px;
      margin-top: 30px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Reset Your Password</h2>
    </div>
    
    <p>Hi,</p>
    <p>We received a request to reset your password. Use the following code to reset your password:</p>
    
    <div class="otp-container">
      <div class="otp-code">${otp}</div>
    </div>
    
    <p>If you didn't request this password reset, please ignore this email.</p>
    <p>This code will expire in 10 minutes.</p>
    
    <div class="footer">
      <p>This is an automated email, please do not reply.</p>
    </div>
  </div>
</body>
</html>
`;
