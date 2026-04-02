import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../lib/authOptions'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { jobDescription, position, company } = await request.json()

    if (!jobDescription) {
      return NextResponse.json({ error: 'Job description is required' }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const prompt = `You are a professional career coach. Analyze this job description and provide specific, actionable resume improvement tips.

Job Position: ${position}
Company: ${company}
Job Description:
${jobDescription}

Please provide:
1. Top 5 keywords/skills to add to resume
2. 3 specific resume improvements for this role
3. Key requirements to highlight
4. One sentence on what makes this role unique

Keep your response concise and actionable.`

    const result = await model.generateContent(prompt)
    const suggestions = result.response.text()

    return NextResponse.json({ suggestions })

  } catch (error) {
    console.error('ERROR:', error?.message)
    return NextResponse.json({ error: 'AI analysis failed' }, { status: 500 })
  }
}