export interface SessionDeletionNotificationEmailData {
  coachName: string;
  studentName: string;
  subjectName: string;
  sessionDate: string;
  deletionDate: string;
}

/**
 * Generate HTML template for session deletion notification email to admin
 */
export function generateSessionDeletionNotificationEmailTemplate(
  data: SessionDeletionNotificationEmailData,
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Session Deletion Notification - Cardinal Education</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Session Deletion Notification</h1>
      </div>
      
      <div style="background-color: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #555;">Hi Connect,</p>
        
        <p style="font-size: 16px; color: #555;">
          <strong>${data.coachName}</strong> has deleted a session with <strong>${data.studentName}</strong>.
        </p>

        <p style="font-size: 16px; color: #555;">Please see the details below:</p>

        <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #dc3545; border-radius: 5px;">
          <p style="margin: 10px 0; font-size: 16px;"><strong>a. Student Name:</strong> ${data.studentName}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>b. Subject:</strong> ${data.subjectName}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>c. Date of Session:</strong> ${data.sessionDate}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>d. Date of Deletion:</strong> ${data.deletionDate}</p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 14px;">
            This notification is sent to inform administrators of session deletions for record-keeping purposes.
          </p>
        </div>
      </div>

      <div style="margin-top: 20px; padding: 20px; text-align: center; color: #999; font-size: 12px;">
        <p>This is an automated message from Cardinal Education. Please do not reply to this email.</p>
        <p>If you have any questions, please contact the system administrator.</p>
      </div>
    </body>
    </html>
  `;
}
