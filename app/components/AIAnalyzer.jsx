'use client'
import { useState } from 'react'

export default function AIAnalyzer({ jobDescription, position, company, applicationId }) {
  const [suggestions, setSuggestions] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    if (!jobDescription) {
      setError('Please add a job description first to get AI suggestions.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription, position, company }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Analysis failed')
        return
      }

      setSuggestions(data.suggestions)

      // Save suggestions to this application
      if (applicationId) {
        await fetch(`/api/applications/${applicationId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ aiSuggestions: data.suggestions }),
        })
      }
    } catch (err) {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <span>✨</span> AI Resume Advisor
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Claude AI analyzes the job description and suggests resume improvements
          </p>
        </div>
        <button
          onClick={analyze}
          disabled={loading}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Analyze JD'}
        </button>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg mt-2">
          {error}
        </div>
      )}

      {suggestions && (
        <div className="mt-3 bg-white rounded-lg p-4 text-sm text-gray-700 whitespace-pre-line border border-purple-100">
          {suggestions}
        </div>
      )}
    </div>
  )
}