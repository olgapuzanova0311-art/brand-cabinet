import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, ClipboardList, Gift, Newspaper, Share2, Sparkles } from 'lucide-react'
import { useEffect } from 'react'
import { ApiError } from '../api/client'
import { useAuth } from '../context/AuthContext'
import PageLayout from '../components/PageLayout'

const quickLinks = [
  { to: '/catalog', label: 'Каталог', icon: ShoppingBag },
  { to: '/orders', label: 'Мои заявки', icon: ClipboardList },
  { to: '/bonuses', label: 'Бонусы', icon: Gift },
  { to: '/content', label: 'Новости бренда', icon: Newspaper },
  { to: '/social', label: 'Соцсети', icon: Share2 },
]

export default function Dashboard() {
  const { client, loading, refresh } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    refresh().catch((err) => {
      if (err instanceof ApiError && err.kind === 'unauthorized') navigate('/login')
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <PageLayout>
      <div className="mb-5 rounded-2xl bg-brand p-6 text-white">
        <p className="text-sm text-white/70">Здравствуйте,</p>
        <h1 className="text-2xl font-bold">{loading ? '…' : client?.name || 'Гость'}</h1>
      </div>

      <div className="mb-5 rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Баланс бонусов</p>
        <p className="mt-1 text-4xl font-bold text-brand-accent">
          {loading ? '…' : client?.bonus_balance ?? 0}
        </p>
        <Link
          to="/bonuses"
          className="mt-3 inline-block text-sm font-medium text-brand-accent underline underline-offset-2"
        >
          История бонусов →
        </Link>
      </div>

      {/* TODO: заменить на реальный баннер акции из CMS/бэкенда */}
      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-brand-accent/90 to-brand-accent p-5 text-white">
        <Sparkles size={28} />
        <div>
          <p className="font-semibold">Специальное предложение</p>
          <p className="text-sm text-white/90">Скидка 15% на новую коллекцию — заглушка баннера</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {quickLinks.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white p-5 text-center shadow-sm transition-transform active:scale-95"
          >
            <Icon size={26} className="text-brand" />
            <span className="text-sm font-medium text-gray-800">{label}</span>
          </Link>
        ))}
      </div>
    </PageLayout>
  )
}
