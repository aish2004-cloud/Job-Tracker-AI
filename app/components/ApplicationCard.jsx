import Link from 'next/link'
import StatusBadge from './StatusBadge'

export default function ApplicationCard({ application, onDelete }) {
  const appliedDate = new Date(application.appliedDate).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{application.company}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{application.position}</p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
        {application.location && <span>📍 {application.location}</span>}
        {application.salary && <span>💰 {application.salary}</span>}
        <span>📅 {appliedDate}</span>
      </div>

      {application.notes && (
        <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-2 mb-4 line-clamp-2">
          {application.notes}
        </p>
      )}

      <div className="flex gap-2">
        <Link
          href={`/applications/${application._id}`}
          className="flex-1 text-center text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg transition-colors"
        >
          View Details
        </Link>
        <Link
          href={`/applications/${application._id}?edit=true`}
          className="flex-1 text-center text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg transition-colors"
        >
          Edit
        </Link>
        <button
          onClick={() => onDelete(application._id)}
          className="flex-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-lg transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  )
}