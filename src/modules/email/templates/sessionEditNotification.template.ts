export interface SessionEditNotificationEmailData {
  coachName: string;
  assignmentNumber: string;
  assignmentName: string;
  editDateTime: string;
  studentName: string;
  previousSessionDate: string;
  previousSessionTime: string;
  previousSessionDuration: string;
  updatedSessionDate: string;
  updatedSessionTime: string;
  updatedSessionDuration: string;
}

/**
 * Generate HTML template for session edit notification email to admin
 */
export function generateSessionEditNotificationEmailTemplate(
  data: SessionEditNotificationEmailData,
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Session Edit Notification - Cardinal Education</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #007bff 0%, #0056b3 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Session Edit Notification</h1>
      </div>
      
      <div style="background-color: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #555;">Hi Connect,</p>
        
        <p style="font-size: 16px; color: #555;">
          This is to notify you that <strong>${data.coachName}</strong> has edited a session log for <strong>${data.assignmentNumber} – ${data.assignmentName}</strong> on <strong>${data.editDateTime}</strong>.
        </p>

        <p style="font-size: 16px; color: #555;">Please see the details below for reference:</p>

        <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #007bff; border-radius: 5px;">
          <p style="margin: 10px 0; font-size: 16px;"><strong>Student Name:</strong> ${data.studentName}</p>
        </div>

        <div style="margin: 20px 0;">
          <h3 style="color: #dc3545; font-size: 18px; margin-bottom: 10px;">Previous Log Entry:</h3>
          <div style="padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 5px;">
            <p style="margin: 8px 0; font-size: 15px;"><strong>Session Date:</strong> ${data.previousSessionDate}</p>
            <p style="margin: 8px 0; font-size: 15px;"><strong>Session Time:</strong> ${data.previousSessionTime}</p>
            <p style="margin: 8px 0; font-size: 15px;"><strong>Session Duration:</strong> ${data.previousSessionDuration}</p>
          </div>
        </div>

        <div style="margin: 20px 0;">
          <h3 style="color: #28a745; font-size: 18px; margin-bottom: 10px;">Updated Log Entry:</h3>
          <div style="padding: 15px; background-color: #d4edda; border-left: 4px solid #28a745; border-radius: 5px;">
            <p style="margin: 8px 0; font-size: 15px;"><strong>Session Date:</strong> ${data.updatedSessionDate}</p>
            <p style="margin: 8px 0; font-size: 15px;"><strong>Session Time:</strong> ${data.updatedSessionTime}</p>
            <p style="margin: 8px 0; font-size: 15px;"><strong>Session Duration:</strong> ${data.updatedSessionDuration}</p>
          </div>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 14px;">
            This notification is sent to inform administrators of session log edits for record-keeping purposes.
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
