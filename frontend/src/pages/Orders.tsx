import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, getMyOrders, type Order } from '../api/client'
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from '../orderStatus'
import PageLayout from '../components/PageLayout'

export default function Orders() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((err) => {
        if (err instanceof ApiError && err.kind === 'unauthorized') {
          navigate('/login')
          return
        }
        setError(err instanceof ApiError ? err.message : 'Не удалось загрузить заявки')
      })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <PageLayout title="Мои заявки">
      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <p className="py-10 text-center text-gray-400">Загрузка…</p>
      ) : orders.length === 0 ? (
        <p className="py-10 text-center text-gray-400">У вас пока нет заявок</p>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-gray-900">{order.product?.title ?? `Товар #${order.product_id}`}</p>
                  <p className="text-sm text-gray-500">
                    {order.quantity} шт. · {new Date(order.created_at).toLocaleDateString('ru-RU')}
                  </p>
                  {order.comment && <p className="mt-1 text-sm text-gray-500">«{order.comment}»</p>}
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  )
}
