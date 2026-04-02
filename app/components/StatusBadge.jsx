const statusConfig = {
  applied:   { label: 'Applied',   color: 'bg-blue-100 text-blue-700' },
  interview: { label: 'Interview', color: 'bg-yellow-100 text-yellow-700' },
  offer:     { label: 'Offer',     color: 'bg-green-100 text-green-700' },
  rejected:  { label: 'Rejected',  color: 'bg-red-100 text-red-700' },
  wishlist:  { label: 'Wishlist',  color: 'bg-purple-100 text-purple-700' },
}

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.applied
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  )
}