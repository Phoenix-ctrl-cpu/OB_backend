export interface PasswordChangeEmailData {
  firstName: string;
  email: string;
  changeType: "user-initiated" | "admin-reset" | "forgot-password";
  changedBy?: string; // Email of admin who changed it
  timestamp: string;
  newPassword?: string; // The new password (optional, for security-sensitive scenarios)
}

export function generatePasswordChangeEmailTemplate(
  data: PasswordChangeEmailData,
): string {
  let changeReason: string;
  if (data.changeType === "admin-reset") {
    changeReason = `by an administrator (${data.changedBy})`;
  } else if (data.changeType === "forgot-password") {
    changeReason = "using the forgot password feature";
  } else {
    changeReason = "by you";
  }

  const passwordSection = data.newPassword
    ? `
          <div class="info-box" style="background-color: #fff3cd; border-left-color: #ffc107;">
            <p><strong>🔐 Your New Password:</strong></p>
            <p style="font-family: 'Courier New', monospace; font-size: 18px; background-color: #f5f5f5; padding: 15px; border-radius: 5px; text-align: center; font-weight: bold; letter-spacing: 1px;">
              ${data.newPassword}
            </p>
          </div>
        `
    : "";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Password Changed - Cardinal Education</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          background-color: #f9f9f9;
          border-radius: 10px;
          padding: 30px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 10px 10px 0 0;
          text-align: center;
          margin: -30px -30px 20px -30px;
        }
        .content {
          background-color: white;
          padding: 20px;
          border-radius: 5px;
          margin-top: 20px;
        }
        .alert-box {
          background-color: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .info-box {
          background-color: #e7f3ff;
          border-left: 4px solid #2196F3;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 14px;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-decoration: none;
          border-radius: 5px;
          margin: 20px 0;
          font-weight: bold;
        }
        .warning {
          color: #d32f2f;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Changed</h1>
        </div>
        <div class="content">
          <p>Hello ${data.firstName},</p>
          
          <div class="alert-box">
            <strong>⚠️ Security Alert</strong><br>
            Your password was recently changed.
          </div>
          
          <div class="info-box">
            <p><strong>Change Details:</strong></p>
            <ul style="margin: 10px 0;">
              <li><strong>Account:</strong> ${data.email}</li>
              <li><strong>Changed:</strong> ${changeReason}</li>
              <li><strong>Time:</strong> ${data.timestamp}</li>
            </ul>
          </div>
          
          ${passwordSection}
          
          ${
            data.changeType === "user-initiated"
              ? `
            <p>If you made this change, no further action is needed. Your account is secure.</p>
          `
              : `
            <p>Your password was changed ${changeReason}. You can now use your new password to log in to your account.</p>
          `
          }
          
          <div class="alert-box">
            <p class="warning">⚠️ Didn't make this change?</p>
            <p>If you did not authorize this password change, please contact our support team immediately to secure your account.</p>
          </div>
          
          <p>For security reasons:</p>
          <ul>
            <li>Never share your password with anyone</li>
            <li>Use a strong, unique password</li>
            <li>Enable two-factor authentication if available</li>
            ${data.newPassword ? "<li><strong>Change this password immediately after logging in</strong></li>" : ""}
          </ul>
        </div>
        
        <div class="footer">
          <p>This is an automated notification from Cardinal Education.</p>
          <p>© ${new Date().getFullYear()} Cardinal Education. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export interface AdminPasswordChangeNotificationData {
  adminFirstName: string;
  targetUserEmail: string;
  targetUserFirstName: string;
  changedByAdminEmail: string;
  timestamp: string;
  newPassword: string; // Always include password for admin notifications
}

export function generateAdminPasswordChangeNotificationTemplate(
  data: AdminPasswordChangeNotificationData,
): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Admin Password Change Notification</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          background-color: #f9f9f9;
          border-radius: 10px;
          padding: 30px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 10px 10px 0 0;
          text-align: center;
          margin: -30px -30px 20px -30px;
        }
        .content {
          background-color: white;
          padding: 20px;
          border-radius: 5px;
          margin-top: 20px;
        }
        .info-box {
          background-color: #e7f3ff;
          border-left: 4px solid #2196F3;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .password-box {
          background-color: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Admin Notification</h1>
          <p>Password Change Activity</p>
        </div>
        <div class="content">
          <p>Hello ${data.adminFirstName},</p>
          
          <p>This is an automated notification that a user password has been changed in the system.</p>
          
          <div class="info-box">
            <p><strong>Change Details:</strong></p>
            <ul style="margin: 10px 0;">
              <li><strong>User Account:</strong> ${data.targetUserEmail}</li>
              <li><strong>User Name:</strong> ${data.targetUserFirstName}</li>
              <li><strong>Changed By:</strong> ${data.changedByAdminEmail}</li>
              <li><strong>Time:</strong> ${data.timestamp}</li>
            </ul>
          </div>
          
          <div class="password-box">
            <p><strong>🔐 New Password:</strong></p>
            <p style="font-family: 'Courier New', monospace; font-size: 16px; background-color: #f5f5f5; padding: 15px; border-radius: 5px; text-align: center; font-weight: bold; letter-spacing: 1px;">
              ${data.newPassword}
            </p>
          </div>
          
          <p>This notification is sent to all administrators for tracking purposes.</p>
        </div>
        
        <div class="footer">
          <p>This is an automated notification from Cardinal Education.</p>
          <p>© ${new Date().getFullYear()} Cardinal Education. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
