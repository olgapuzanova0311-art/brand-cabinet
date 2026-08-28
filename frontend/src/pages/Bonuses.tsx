import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { ApiError, getMyBonuses, type BonusEvent } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

export default function Bonuses() {
  const navigate = useNavigate()
  const { client } = useAuth()
  const [events, setEvents] = useState<BonusEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getMyBonuses()
      .then(setEvents)
      .catch((err) => {
        if (err instanceof ApiError && err.kind === 'unauthorized') {
          navigate('/login')
          return
        }
        setError(err instanceof ApiError ? err.message : 'Не удалось загрузить историю бонусов')
      })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <PageLayout title="Мои бонусы">
      <div className="mb-5 rounded-2xl bg-brand p-6 text-white">
        <p className="text-sm text-white/70">Текущий баланс</p>
        <p className="text-4xl font-bold text-brand-accent">{client?.bonus_balance ?? '—'}</p>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <p className="py-10 text-center text-gray-400">Загрузка…</p>
      ) : events.length === 0 ? (
        <p className="py-10 text-center text-gray-400">История бонусов пока пуста</p>
      ) : (
        <div className="flex flex-col gap-2">
          {events.map((event) => (
            <div key={event.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
              {event.amount >= 0 ? (
                <ArrowUpCircle className="shrink-0 text-green-500" size={28} />
              ) : (
                <ArrowDownCircle className="shrink-0 text-red-500" size={28} />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{event.reason}</p>
                <p className="text-xs text-gray-500">{new Date(event.created_at).toLocaleDateString('ru-RU')}</p>
              </div>
              <p className={`text-base font-bold ${event.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {event.amount >= 0 ? '+' : ''}
                {event.amount}
              </p>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  )
}
