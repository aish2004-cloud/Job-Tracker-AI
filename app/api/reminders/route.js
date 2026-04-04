import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../lib/authOptions'
import connectDB from '../../lib/mongodb'
import Application from '../../models/Application'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()

    // Find applications with follow-up dates today or past
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const dueApplications = await Application.find({
      userId: session.user.id,
      followUpDate: { $gte: today, $lt: tomorrow },
      status: { $in: ['applied', 'interview'] },
    })

    if (dueApplications.length === 0) {
      return NextResponse.json({ message: 'No follow-ups due today' })
    }

    // Build email
    const appList = dueApplications
      .map(a => `• ${a.company} — ${a.position} (${a.status})`)
      .join('\n')

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: session.user.email,
      subject: `📋 Job Tracker: ${dueApplications.length} follow-up(s) due today`,
      text: `Hi ${session.user.name},\n\nYou have follow-ups due today:\n\n${appList}\n\nLog in at http://localhost:3000/applications to take action.\n\nGood luck! 🚀`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #2563eb;">📋 Follow-up Reminders</h2>
          <p>Hi <strong>${session.user.name}</strong>, you have follow-ups due today:</p>
          <ul style="background: #f8fafc; padding: 16px; border-radius: 8px; list-style: none;">
            ${dueApplications.map(a => `<li style="margin-bottom: 8px;"><strong>${a.company}</strong> — ${a.position} <span style="color: #64748b;">(${a.status})</span></li>`).join('')}
          </ul>
          <a href="http://localhost:3000/applications" style="display: inline-block; margin-top: 16px; background: #2563eb; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">
            View Applications →
          </a>
        </div>
      `,
    })

    return NextResponse.json({
      message: `Reminder sent for ${dueApplications.length} application(s)`
    })
  } catch (error) {
    console.error('Email error:', error)
    return NextResponse.json({ error: 'Failed to send reminder' }, { status: 500 })
  }
}