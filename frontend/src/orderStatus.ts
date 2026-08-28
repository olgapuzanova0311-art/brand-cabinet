import type { OrderStatus } from './api/client'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Новая',
  processing: 'В обработке',
  confirmed: 'Подтверждена',
  shipped: 'Отправлена',
  done: 'Выполнена',
  cancelled: 'Отменена',
}

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  new: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-amber-100 text-amber-700',
  done: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}
