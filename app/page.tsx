import { getServerSession } from 'next-auth'
import { authOptions } from './lib/authOptions'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (session) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-gradiend from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-xl text-center">
        <div className="text-6xl mb-6">🎯</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI Job Application Tracker
        </h1>
        <p className="text-gray-600 text-lg mb-8">
          Track every application, get AI-powered resume tips from Claude, and never miss a follow-up again.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/register"
            className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Get Started Free
          </Link>
          <Link
            href="/login"
            className="bg-white text-gray-700 border border-gray-300 px-8 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-6 text-sm text-gray-500">
          <div>✅ Track all applications</div>
          <div>🤖 AI resume analysis</div>
          <div>📧 Email reminders</div>
        </div>
      </div>
    </div>
  )
}