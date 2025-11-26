import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

type EmailData = {
  giverName: string
  giverEmail: string
  receiverName: string
  eventName: string
}

export async function sendSecretSantaEmail(data: EmailData) {
  const { giverName, giverEmail, receiverName, eventName } = data

  try {
    await resend.emails.send({
      from: 'Secret Santa <onboarding@resend.dev>',
      to: giverEmail,
      subject: `🎅 Your Secret Santa Assignment - ${eventName}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #dc2626 0%, #16a34a 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 32px;">🎅 Secret Santa</h1>
            </div>

            <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
              <p style="font-size: 18px; margin-bottom: 20px;">Hi <strong>${giverName}</strong>!</p>

              <p style="font-size: 16px; margin-bottom: 20px;">
                Your Secret Santa assignment for <strong>${eventName}</strong> is ready!
              </p>

              <div style="background: #f9fafb; border-left: 4px solid #16a34a; padding: 20px; margin: 30px 0; border-radius: 4px;">
                <p style="margin: 0; font-size: 14px; color: #6b7280; text-transform: uppercase; letter-spacing: 1px;">You're getting a gift for:</p>
                <p style="margin: 10px 0 0 0; font-size: 24px; font-weight: bold; color: #16a34a;">${receiverName}</p>
              </div>

              <p style="font-size: 14px; color: #6b7280; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                Remember: Keep it a secret! 🤫
              </p>
            </div>
          </body>
        </html>
      `,
    })
    return { success: true }
  } catch (error) {
    console.error('Error sending email:', error)
    return { success: false, error }
  }
}
