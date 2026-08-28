import { Instagram, Send, Youtube, MessageCircle, Music2 } from 'lucide-react'
import PageLayout from '../components/PageLayout'

// TODO: заменить плейсхолдеры на реальные ссылки на соцсети бренда.
const SOCIAL_LINKS = [
  { name: 'Instagram', url: 'https://instagram.com/your-brand', icon: Instagram, color: 'bg-pink-500' },
  { name: 'Telegram', url: 'https://t.me/your-brand', icon: Send, color: 'bg-sky-500' },
  { name: 'VKontakte', url: 'https://vk.com/your-brand', icon: MessageCircle, color: 'bg-blue-600' },
  { name: 'YouTube', url: 'https://youtube.com/@your-brand', icon: Youtube, color: 'bg-red-600' },
  { name: 'TikTok', url: 'https://tiktok.com/@your-brand', icon: Music2, color: 'bg-gray-900' },
]

export default function Social() {
  return (
    <PageLayout title="Мы в соцсетях">
      <div className="flex flex-col gap-3">
        {SOCIAL_LINKS.map(({ name, url, icon: Icon, color }) => (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition-transform active:scale-[0.98]"
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${color}`}>
              <Icon size={24} />
            </span>
            <span className="text-base font-medium text-gray-900">{name}</span>
          </a>
        ))}
      </div>
    </PageLayout>
  )
}
