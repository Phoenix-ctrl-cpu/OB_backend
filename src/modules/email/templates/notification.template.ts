/**
 * Generate notification email HTML template
 * @param subject - Email subject
 * @param message - Email message
 * @returns string - HTML template
 */
export const generateNotificationEmailTemplate = (
  subject: string,
  message: string,
): string => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  const formattedMessage = message.replaceAll("\n", "<br>");
  return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #27ae60; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .footer { background-color: #34495e; color: white; padding: 15px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${subject}</h1>
          </div>
          <div class="content">
            <p>${formattedMessage}</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 Cardinal Education. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
};
