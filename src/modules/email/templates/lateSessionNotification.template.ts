export interface LateSessionCoachNotificationEmailData {
  coachName: string;
  studentName: string;
  sessionDate: string;
  sessionTime: string;
  daysLate: number;
  hoursLate: number;
  lateDurationTxt?: string;
  defaultValidationHours: number;
}

export interface LateSessionAdminNotificationEmailData {
  coachName: string;
  studentName: string;
  subjectName: string;
  sessionDate: string;
  submissionDate: string;
  daysLate: number;
  hoursLate: number;
  lateDuration?: string;
}

/**
 * Generate HTML template for late session coach notification email
 */
export function generateLateSessionCoachNotificationEmailTemplate(
  data: LateSessionCoachNotificationEmailData,
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Late Session Logging Reminder - Cardinal Education</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Late Logging Reminder</h1>
      </div>
      
      <div style="background-color: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #555;">Hi <strong>${data.coachName}</strong>,</p>
        
        <p style="font-size: 16px; color: #555;">
          Your session for <strong>${data.studentName}</strong> on <strong>${data.sessionDate}</strong> at <strong>${data.sessionTime}</strong> was logged ${data.lateDurationTxt} late.
        </p>

        <p style="font-size: 16px; color: #555;">
          This is a reminder to please log your student sessions within ${data.defaultValidationHours} hours of completion. Late logs can affect your payroll and client invoices.
        </p>

        <div style="margin: 20px 0; padding: 20px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 5px;">
          <p style="margin: 0; font-size: 16px; color: #856404;"><strong>⚠️ Important:</strong> Please ensure future sessions are logged within 24 hours of completion to avoid any issues and disrepancies on your payroll and client billing.</p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 14px;">
            If you have any questions about logging sessions, please contact the Connect Team.
          </p>
        </div>
      </div>

      <div style="margin-top: 20px; padding: 20px; text-align: center; color: #999; font-size: 12px;">
        <p>This is an automated message from Cardinal Education. Please do not reply to this email.</p>
        <p>If you have any questions, please contact your administrator.</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate HTML template for late session admin notification email
 */
export function generateLateSessionAdminNotificationEmailTemplate(
  data: LateSessionAdminNotificationEmailData,
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Late Session Logging Alert - Cardinal Education</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Late Session Logging Alert</h1>
      </div>
      
      <div style="background-color: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #555;">Hi Connect,</p>
        
        <p style="font-size: 16px; color: #555;">
          <strong>${data.coachName}</strong> has logged a session with <strong>${data.studentName}</strong> ${data.lateDuration} late.
        </p>

        <p style="font-size: 16px; color: #555;">Please see the details below:</p>

        <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #e74c3c; border-radius: 5px;">
          <p style="margin: 10px 0; font-size: 16px;"><strong>a. Student Name:</strong> ${data.studentName}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>b. Subject:</strong> ${data.subjectName}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>c. Date of Session:</strong> ${data.sessionDate}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>d. Date of Submission:</strong> ${data.submissionDate}</p>
        </div>

        <p style="font-size: 16px; color: #555;">
          The coach has also been sent a notification about the late submission.
        </p>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 14px;">
            This notification was sent to inform administrators of late session logging for payroll and billing tracking purposes.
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
