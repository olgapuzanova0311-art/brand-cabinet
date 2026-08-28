import { ExternalLink } from 'lucide-react'
import PageLayout from '../components/PageLayout'

// TODO: заменить заглушку на реальный контент бренда (получать с бэкенда или CMS).
const CONTENT_ITEMS = [
  {
    id: 1,
    title: 'Новая коллекция уже в каталоге',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800',
    description: 'Рассказываем, что вошло в новую коллекцию и почему стоит успеть заказать первыми.',
    link: 'https://example.com/news/1',
  },
  {
    id: 2,
    title: 'Как ухаживать за изделиями бренда',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800',
    description: 'Собрали простые правила ухода, чтобы вещи служили дольше.',
    link: 'https://example.com/news/2',
  },
  {
    id: 3,
    title: 'История бренда',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
    description: 'От первой мастерской до собственного шоурума — путь бренда в деталях.',
    link: 'https://example.com/news/3',
  },
]

export default function Content() {
  return (
    <PageLayout title="Новости бренда">
      <div className="flex flex-col gap-4">
        {CONTENT_ITEMS.map((item) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block overflow-hidden rounded-2xl bg-white shadow-sm transition-transform active:scale-[0.98]"
          >
            <div className="aspect-video w-full bg-gray-100">
              <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
            </div>
            <div className="p-4">
              <h2 className="font-semibold text-gray-900">{item.title}</h2>
              <p className="mt-1 text-sm text-gray-500">{item.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-accent">
                Читать <ExternalLink size={14} />
              </span>
            </div>
          </a>
        ))}
      </div>
    </PageLayout>
  )
}
