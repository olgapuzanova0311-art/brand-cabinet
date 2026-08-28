import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { ApiError, updateMe } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

export default function Profile() {
  const navigate = useNavigate()
  const { client, refresh, logout } = useAuth()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (client) {
      setName(client.name)
      setPhone(client.phone ?? '')
    }
  }, [client])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setSubmitting(true)
    try {
      await updateMe({ name, phone })
      await refresh()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') {
        navigate('/login')
        return
      }
      setError(err instanceof ApiError ? err.message : 'Не удалось сохранить изменения')
    } finally {
      setSubmitting(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <PageLayout title="Профиль">
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <p className="mb-4 text-sm text-gray-500">{client?.email}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Имя</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Телефон</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
              placeholder="+7 900 000-00-00"
            />
          </div>

          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
          {success && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">Изменения сохранены</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-brand py-3 text-base font-semibold text-white disabled:opacity-50"
          >
            {submitting ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </form>
      </div>

      <button
        onClick={handleLogout}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white p-4 text-sm font-semibold text-red-600 shadow-sm"
      >
        <LogOut size={18} />
        Выйти из аккаунта
      </button>
    </PageLayout>
  )
}
