import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import type { Product } from '../api/client'

interface OrderModalProps {
  product: Product
  submitting: boolean
  error: string | null
  onClose: () => void
  onSubmit: (data: { quantity: number; comment: string }) => void
}

export default function OrderModal({ product, submitting, error, onClose, onSubmit }: OrderModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [comment, setComment] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit({ quantity, comment })
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 md:items-center">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-lg md:rounded-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Оформить заявку</h2>
            <p className="text-sm text-gray-500">{product.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100"
            aria-label="Закрыть"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Количество</label>
            <input
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Комментарий</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
              placeholder="Размер, пожелания к заказу..."
            />
          </div>

          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-brand py-3 text-base font-semibold text-white transition-opacity disabled:opacity-50"
          >
            {submitting ? 'Отправляем…' : 'Отправить заявку'}
          </button>
        </form>
      </div>
    </div>
  )
}
