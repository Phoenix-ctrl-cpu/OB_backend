export interface AssignmentNotificationEmailData {
  assignmentId: string;
  tutorName: string;
  tutorEmail: string;
  assignmentUrl?: string;
  studentNames: string[];
  subjectNames: string[];
  tutorRate: number;
}

/**
 * Generate HTML template for assignment notification email
 */
export function generateAssignmentNotificationEmailTemplate(
  data: AssignmentNotificationEmailData,
): string {
  const assignmentLink = data.assignmentUrl || `#`;
  const studentNamesText =
    data.studentNames.length > 0
      ? data.studentNames.join(", ")
      : "No students assigned";
  const subjectNamesText =
    data.subjectNames.length > 0
      ? data.subjectNames.join(", ")
      : "No subjects assigned";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Assignment - Cardinal Education</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">New Assignment</h1>
      </div>
      
      <div style="background-color: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #555;">Hello <strong>${data.tutorName}</strong>,</p>
        
        <p style="font-size: 16px; color: #555;">
          A new assignment was created on your account. Please review the details of your assignment below:
        </p>

        <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-left: 4px solid #667eea; border-radius: 5px;">
          <p style="margin: 10px 0; font-size: 16px;"><strong>a. Student Name:</strong> ${studentNamesText}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>b. Subject:</strong> ${subjectNamesText}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>c. Coach Rate:</strong> $${data.tutorRate.toFixed(2)}</p>
          <p style="margin: 10px 0; font-size: 16px;"><strong>d. Please click the link to log a session:</strong> <a href="${assignmentLink}" style="color: #667eea; text-decoration: none; font-weight: bold;">assignment</a></p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 14px;">
            Please log in to your Cardinal Education account to view full details and begin working with your student(s).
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
