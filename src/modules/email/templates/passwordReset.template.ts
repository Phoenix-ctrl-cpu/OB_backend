import { PasswordResetEmailData } from "../email.service";

/**
 * Generate password reset email template
 * @param userData - User data for password reset email
 * @returns string - HTML template
 */
export const generatePasswordResetEmailTemplate = (
  userData: PasswordResetEmailData,
): string => {
  return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset - Cardinal Education</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #2c3e50; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { display: inline-block; padding: 12px 30px; background-color: #3498db; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Cardinal Education</h1>
          </div>
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello ${userData.firstName},</p>
            <p>We received a request to reset your password for your Cardinal Education account.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${userData.resetLink}" class="button">Reset Password</a>
            <p>This link will expire in ${userData.expiryTime}.</p>
            <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
            <p>For security reasons, this link can only be used once.</p>
          </div>
          <div class="footer">
            <p>© 2024 Cardinal Education. All rights reserved.</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
};
