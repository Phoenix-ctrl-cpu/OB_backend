import { WelcomeEmailData } from "../email.service";

/**
 * Generate welcome email HTML template
 * @param userData - User data
 * @returns string - HTML template
 */
export const generateWelcomeEmailTemplate = (
  userData: WelcomeEmailData,
): string => {
  return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Cardinal Education</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #2c3e50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .footer { background-color: #34495e; color: white; padding: 15px; text-align: center; }
          .button { background-color: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Cardinal Education!</h1>
          </div>
          <div class="content">
            <h2>Hello ${userData.firstName}!</h2>
            <p>We're excited to have you join the Cardinal Education community. Your account has been successfully created.</p>
            <p><strong>Account Details:</strong></p>
            <ul>
              <li><strong>Email:</strong> ${userData.email}</li>
            </ul>
            <p>You can now access our platform and explore all the educational resources we have to offer.</p>
            <a href="#" class="button">Get Started</a>
          </div>
          <div class="footer">
            <p>&copy; 2025 Cardinal Education. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
};
