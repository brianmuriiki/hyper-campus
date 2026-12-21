import { useState } from 'react'
import { useComplaints, useSetComplaintStatus } from '../features/admin/useAdmin'

export default function AdminComplaints() {
  const [filter, setFilter] = useState('')
  const { data: complaints, isLoading, isError, error } = useComplaints(filter)
  const updateStatus = useSetComplaintStatus()

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold">Complaints</h1>
          <p className="mt-1 text-sm text-ink-soft">Review support messages sent by students.</p>
        </div>
        <label className="text-sm text-ink-soft">
          Show{' '}
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="input-field ml-1 py-2">
            <option value="">All complaints</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
      </div>
      <div className="mt-5 space-y-3">
        {isLoading && <p className="text-sm text-ink-soft">Loading complaints…</p>}
        {isError && <p role="alert" className="text-sm text-red-600">Could not load complaints: {error.message}</p>}
        {complaints?.length === 0 && <p className="rounded-lg border border-line bg-paper-raised p-5 text-sm text-ink-soft">No complaints to show.</p>}
        {complaints?.map((item) => (
          <article key={item.id} className="rounded-xl border border-line bg-paper-raised p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-medium">{item.user_name}</h2>
                <p className="text-sm text-ink-soft">{item.user_email}{item.campus ? ` · ${item.campus}` : ''}{item.course ? ` · ${item.course}` : ''}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.status === 'resolved' ? 'bg-sage/15 text-sage' : 'bg-highlighter-soft text-ink'}`}>
                {item.status === 'resolved' ? 'Resolved' : 'Open'}
              </span>
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6">{item.message}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <time className="text-xs text-ink-soft">{new Date(item.created_at).toLocaleString()}</time>
              <button
                type="button"
                disabled={updateStatus.isPending}
                onClick={() => updateStatus.mutate({ complaintId: item.id, status: item.status === 'open' ? 'resolved' : 'open' })}
                className="rounded-md border border-line px-3 py-2 text-xs font-medium hover:bg-paper disabled:opacity-60"
              >
                {item.status === 'open' ? 'Mark resolved' : 'Reopen'}
              </button>
            </div>
          </article>
        ))}
        {updateStatus.isError && <p role="alert" className="text-sm text-red-600">Could not update complaint: {updateStatus.error.message}</p>}
      </div>
    </div>
  )
}
