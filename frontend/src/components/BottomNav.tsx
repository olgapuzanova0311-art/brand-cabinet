import { NavLink } from 'react-router-dom'
import { Home, ShoppingBag, ClipboardList, Gift, User } from 'lucide-react'

const items = [
  { to: '/dashboard', label: 'Главная', icon: Home },
  { to: '/catalog', label: 'Каталог', icon: ShoppingBag },
  { to: '/orders', label: 'Заявки', icon: ClipboardList },
  { to: '/bonuses', label: 'Бонусы', icon: Gift },
  { to: '/profile', label: 'Профиль', icon: User },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                isActive ? 'text-brand-accent' : 'text-gray-400'
              }`
            }
          >
            <Icon size={22} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
