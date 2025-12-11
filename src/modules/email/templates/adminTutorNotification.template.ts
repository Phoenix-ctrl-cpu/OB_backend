export interface AdminTutorNotificationData {
  tutorFirstName: string;
  tutorLastName: string;
  tutorEmail: string;
  tutorPassword: string;
  timestamp: string;
}

/**
 * Generate admin notification email HTML template for new tutor joining
 * @param data - Admin and tutor data
 * @returns string - HTML template
 */
export const generateAdminTutorNotificationTemplate = (
  data: AdminTutorNotificationData,
): string => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Tutor Joined - Cardinal Education</title>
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
          background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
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
        .tutor-details {
          background-color: #f5f5f5;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎓 New Tutor Joined</h1>
          <p>Cardinal Education Platform</p>
        </div>
        <div class="content">
          <p>Hello Admin,</p>
          
          <p>A new tutor has successfully joined the Cardinal Education platform. Below are the details of the new tutor account.</p>
          
          <div class="tutor-details">
            <h3 style="margin-top: 0;">New Tutor Information:</h3>
            <p><strong>Name:</strong> ${data.tutorFirstName} ${data.tutorLastName}</p>
            <p><strong>Email:</strong> ${data.tutorEmail}</p>
            <p><strong>Account Type:</strong> Tutor</p>
            <p><strong>Joined On:</strong> ${data.timestamp}</p>
          </div>
          
          <div class="password-box">
            <p><strong>🔐 Tutor Login Credentials:</strong></p>
            <p style="margin: 10px 0;"><strong>Email:</strong> ${data.tutorEmail}</p>
            <p style="margin: 10px 0;"><strong>Password:</strong></p>
            <p style="font-family: 'Courier New', monospace; font-size: 16px; background-color: #f5f5f5; padding: 15px; border-radius: 5px; text-align: center; font-weight: bold; letter-spacing: 1px;">
              ${data.tutorPassword}
            </p>
            <p style="font-size: 12px; color: #666; margin-top: 10px;">
              Note: The tutor has been sent their login credentials via email.
            </p>
          </div>
          
          <div class="info-box">
            <p><strong>📋 Action Items:</strong></p>
            <ul style="margin: 10px 0;">
              <li>Review the tutor's profile once they complete it</li>
              <li>Verify their qualifications and certifications</li>
              <li>Assign subjects and students as needed</li>
              <li>Monitor their activity and performance</li>
            </ul>
          </div>
          
          <p>This notification is sent to all administrators for tracking and management purposes.</p>
          
          <p>You can view and manage all tutors from the admin dashboard.</p>
        </div>
        
        <div class="footer">
          <p>This is an automated notification from Cardinal Education.</p>
          <p>© ${new Date().getFullYear()} Cardinal Education. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
