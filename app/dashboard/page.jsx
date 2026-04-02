import { getServerSession } from 'next-auth'
import { authOptions } from '../lib/authOptions'
import { redirect } from 'next/navigation'
import connectDB from '../lib/mongodb'
import Application from '../models/Application'
import Navbar from '../components/Navbar'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  await connectDB()

  const applications = await Application.find({ userId: session.user.id })

  const stats = {
    total: applications.length,
    applied: applications.filter(a => a.status === 'applied').length,
    interview: applications.filter(a => a.status === 'interview').length,
    offer: applications.filter(a => a.status === 'offer').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  }

  const recentApps = await Application.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(5)

  const successRate = stats.total > 0
    ? Math.round((stats.interview + stats.offer) / stats.total * 100)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {session.user.name} 👋
          </h1>
          <p className="text-gray-500 mt-1"> Here's your job search overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Applied', value: stats.total, color: 'bg-blue-50 text-blue-600' },
            { label: 'Applied', value: stats.applied, color: 'bg-blue-50 text-blue-600' },
            { label: 'Interviews', value: stats.interview, color: 'bg-yellow-50 text-yellow-600' },
            { label: 'Offers', value: stats.offer, color: 'bg-green-50 text-green-600' },
            { label: 'Rejected', value: stats.rejected, color: 'bg-red-50 text-red-600' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-xl p-5 ${stat.color}`}>
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="text-sm mt-1 opacity-80">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Success rate + Quick action */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Response Rate</h2>
            <div className="text-4xl font-bold text-green-600">{successRate}%</div>
            <p className="text-sm text-gray-400 mt-1">
              {stats.interview + stats.offer} responses from {stats.total} applications
            </p>
            <div className="mt-3 bg-gray-100 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${successRate}%` }}
              />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white flex flex-col justify-between">
            <div>
              <h2 className="font-semibold mb-2">Track a new application</h2>
              <p className="text-blue-100 text-sm">Add jobs from LinkedIn, Naukri, or any site</p>
            </div>
            <Link
              href="/applications/new"
              className="mt-4 bg-white text-blue-600 font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-blue-50 transition-colors inline-block w-fit"
            >
              + Add Application
            </Link>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link href="/applications" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>

          {recentApps.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-3">📋</p>
              <p>No applications yet. Add your first one!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentApps.map((app) => (
                <Link
                  key={app._id.toString()}
                  href={`/applications/${app._id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <span className="font-medium text-gray-900">{app.company}</span>
                    <span className="text-gray-400 mx-2">—</span>
                    <span className="text-gray-600 text-sm">{app.position}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      app.status === 'offer' ? 'bg-green-100 text-green-700' :
                      app.status === 'interview' ? 'bg-yellow-100 text-yellow-700' :
                      app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}