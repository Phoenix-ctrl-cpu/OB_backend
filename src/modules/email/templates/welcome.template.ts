import { WelcomeEmailData } from "../email.service";

/**
 * Generate welcome email HTML template
 * @param userData - User data
 * @returns string - HTML template
 */
export const generateWelcomeEmailTemplate = (
  userData: WelcomeEmailData,
): string => {
  const fullName = userData.lastName
    ? `${userData.firstName} ${userData.lastName}`
    : userData.firstName;

  return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Cardinal Education</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
          .content { padding: 30px; background-color: #ffffff; border-radius: 5px; }
          .info-table { width: 100%; margin: 20px 0; border-collapse: collapse; }
          .info-table td { padding: 8px; border-bottom: 1px solid #e0e0e0; }
          .info-table td:first-child { font-weight: bold; width: 120px; }
          .link { color: #3498db; text-decoration: none; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="content">
            <p>Hello ${fullName},</p>
            <p>Welcome to <a href="https://cardinaleducation.com" class="link">Cardinal Education</a>, you can access your account by signing into our portal with the following info:</p>
            
            <table class="info-table">
              ${
                userData.loginUrl
                  ? `<tr>
                <td>Login page</td>
                <td><a href="${userData.loginUrl}" class="link">${userData.loginUrl}</a></td>
              </tr>`
                  : ""
              }
              <tr>
                <td>Username</td>
                <td>${userData.email}</td>
              </tr>
              ${
                userData.password
                  ? `<tr>
                <td>Password</td>
                <td>${userData.password}</td>
              </tr>`
                  : ""
              }
            </table>

            <div class="footer">
              <p>Thank you,<br>- Cardinal Education</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
};
