'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import StatusBadge from '../../components/StatusBadge'
import AIAnalyzer from '../../components/AIAnalyzer'

export default function ApplicationDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchApplication = async () => {
      const res = await fetch(`/api/applications/${id}`)
      const data = await res.json()
      setApplication(data.application)
      setFormData(data.application)
      setLoading(false)
    }
    fetchApplication()
  }, [id])

  const handleSave = async () => {
    setSaving(true)
    const res = await fetch(`/api/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
    const data = await res.json()
    setApplication(data.application)
    setEditing(false)
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirm('Delete this application permanently?')) return
    await fetch(`/api/applications/${id}`, { method: 'DELETE' })
    router.push('/applications')
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  if (!application) return <div className="min-h-screen flex items-center justify-center text-gray-400">Not found</div>

  const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-8">
        
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{application.company}</h1>
              <StatusBadge status={application.status} />
            </div>
            <p className="text-gray-500">{application.position}</p>
          </div>
          <div className="flex gap-2">
            {editing ? (
              <>
                <button onClick={() => setEditing(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                  Cancel
                </button>
                <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setEditing(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                  Edit
                </button>
                <button onClick={handleDelete} className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm hover:bg-red-100">
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {/* Main Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 grid grid-cols-2 gap-4">
            {[
              { label: 'Status', field: 'status', type: 'select', options: ['wishlist','applied','interview','offer','rejected'] },
              { label: 'Applied Date', field: 'appliedDate', type: 'date' },
              { label: 'Location', field: 'location', type: 'text' },
              { label: 'Salary Range', field: 'salary', type: 'text' },
              { label: 'Job URL', field: 'jobUrl', type: 'url' },
              { label: 'Follow-up Date', field: 'followUpDate', type: 'date' },
            ].map(({ label, field, type, options }) => (
              <div key={field}>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</label>
                {editing ? (
                  type === 'select' ? (
                    <select
                      value={formData[field] || ''}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                      className={inputClass}
                    >
                      {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={type}
                      value={formData[field] ? (type === 'date' ? new Date(formData[field]).toISOString().split('T')[0] : formData[field]) : ''}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                      className={inputClass}
                    />
                  )
                ) : (
                  <p className="text-sm text-gray-800 mt-1">
                    {application[field] ? (
                      field === 'appliedDate' || field === 'followUpDate'
                        ? new Date(application[field]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : field === 'jobUrl'
                        ? <a href={application[field]} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Open Link</a>
                        : application[field]
                    ) : '—'}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Notes</label>
            {editing ? (
              <textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={4}
                className={`${inputClass} mt-1`}
                placeholder="Interview notes, recruiter info, references..."
              />
            ) : (
              <p className="text-sm text-gray-700 mt-2 whitespace-pre-line">
                {application.notes || 'No notes yet.'}
              </p>
            )}
          </div>

          {/* Job Description */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Job Description</label>
            {editing ? (
              <textarea
                value={formData.jobDescription || ''}
                onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                rows={6}
                className={`${inputClass} mt-1`}
                placeholder="Paste job description..."
              />
            ) : (
              <p className="text-sm text-gray-700 mt-2 whitespace-pre-line line-clamp-6">
                {application.jobDescription || 'No job description added.'}
              </p>
            )}
          </div>

          {/* AI Analyzer */}
          <AIAnalyzer
            jobDescription={application.jobDescription}
            position={application.position}
            company={application.company}
            applicationId={id}
          />

          {/* Saved AI Suggestions */}
          {application.aiSuggestions && !editing && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Saved AI Suggestions
              </label>
              <p className="text-sm text-gray-700 mt-2 whitespace-pre-line">{application.aiSuggestions}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}