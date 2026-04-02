import { getServerSession } from 'next-auth'
import { authOptions } from '../lib/authOptions'
import { redirect } from 'next/navigation'
import connectDB from '../lib/mongodb'
import Application from '../models/Application'
import Navbar from '../components/Navbar'
import AnalyticsCharts from '../components/AnalyticsCharts'

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  await connectDB()

  const applications = await Application.find({ userId: session.user.id })

  // Build monthly data (last 6 months)
  const monthlyData = {}
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = d.toLocaleString('default', { month: 'short', year: '2-digit' })
    monthlyData[key] = 0
  }

  applications.forEach((app) => {
    const d = new Date(app.appliedDate)
    const key = d.toLocaleString('default', { month: 'short', year: '2-digit' })
    if (monthlyData[key] !== undefined) {
      monthlyData[key]++
    }
  })

  const chartData = Object.entries(monthlyData).map(([month, count]) => ({ month, count }))

  const statusData = [
    { name: 'Applied', value: applications.filter(a => a.status === 'applied').length, color: '#3b82f6' },
    { name: 'Interview', value: applications.filter(a => a.status === 'interview').length, color: '#f59e0b' },
    { name: 'Offer', value: applications.filter(a => a.status === 'offer').length, color: '#10b981' },
    { name: 'Rejected', value: applications.filter(a => a.status === 'rejected').length, color: '#ef4444' },
    { name: 'Wishlist', value: applications.filter(a => a.status === 'wishlist').length, color: '#8b5cf6' },
  ]

  const total = applications.length
  const successRate = total > 0
    ? Math.round((applications.filter(a => ['interview', 'offer'].includes(a.status)).length / total) * 100)
    : 0
  const offerRate = total > 0
    ? Math.round((applications.filter(a => a.status === 'offer').length / total) * 100)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Analytics</h1>

        {/* Summary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Applications', value: total },
            { label: 'Response Rate', value: `${successRate}%` },
            { label: 'Offer Rate', value: `${offerRate}%` },
            { label: 'Active Applications', value: applications.filter(a => ['applied','interview'].includes(a.status)).length },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="text-3xl font-bold text-gray-900">{s.value}</div>
              <div className="text-sm text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <AnalyticsCharts chartData={chartData} statusData={statusData} />
      </div>
    </div>
  )
}