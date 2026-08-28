import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { ApiError, createOrder, getProducts, type Product } from '../api/client'
import PageLayout from '../components/PageLayout'
import OrderModal from '../components/OrderModal'

// TODO: заменить на актуальную ссылку на менеджера, если понадобится другой аккаунт.
const TELEGRAM_MANAGER_URL = 'https://t.me/puzanovateam'

export default function Catalog() {
  const navigate = useNavigate()

  const [products, setProducts] = useState<Product[]>([])
  const [collections, setCollections] = useState<string[]>([])
  const [activeCollection, setActiveCollection] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [orderSubmitting, setOrderSubmitting] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  async function loadAllForCollections() {
    try {
      const all = await getProducts()
      const unique = Array.from(new Set(all.map((p) => p.collection).filter((c): c is string => Boolean(c))))
      setCollections(unique)
    } catch {
      // collections are a nice-to-have filter — ignore failures silently
    }
  }

  async function loadProducts(collection: string | null) {
    setLoading(true)
    setError(null)
    try {
      const data = await getProducts(collection ?? undefined)
      setProducts(data)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') {
        navigate('/login')
        return
      }
      setError(err instanceof ApiError ? err.message : 'Не удалось загрузить каталог')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllForCollections()
    loadProducts(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleFilterClick(collection: string | null) {
    setActiveCollection(collection)
    loadProducts(collection)
  }

  async function handleOrderSubmit(data: { quantity: number; comment: string }) {
    if (!selectedProduct) return
    setOrderSubmitting(true)
    setOrderError(null)
    try {
      await createOrder({
        product_id: selectedProduct.id,
        quantity: data.quantity,
        comment: data.comment || undefined,
      })
      setSelectedProduct(null)
      setSuccessMessage('Заявка отправлена! Переводим в Telegram для связи с менеджером…')
      window.open(TELEGRAM_MANAGER_URL, '_blank', 'noopener,noreferrer')
      setTimeout(() => setSuccessMessage(null), 8000)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') {
        navigate('/login')
        return
      }
      setOrderError(err instanceof ApiError ? err.message : 'Не удалось отправить заявку')
    } finally {
      setOrderSubmitting(false)
    }
  }

  return (
    <PageLayout title="Каталог">
      {successMessage && (
        <div className="mb-4 flex flex-col gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          <p>{successMessage}</p>
          <a
            href={TELEGRAM_MANAGER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-2"
          >
            Открыть Telegram вручную →
          </a>
        </div>
      )}

      {collections.length > 0 && (
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => handleFilterClick(null)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              activeCollection === null ? 'bg-brand text-white' : 'bg-white text-gray-600'
            }`}
          >
            Все
          </button>
          {collections.map((c) => (
            <button
              key={c}
              onClick={() => handleFilterClick(c)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
                activeCollection === c ? 'bg-brand text-white' : 'bg-white text-gray-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <p className="py-10 text-center text-gray-400">Загрузка…</p>
      ) : products.length === 0 ? (
        <p className="py-10 text-center text-gray-400">Товаров пока нет</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {products.map((product) => (
            <div key={product.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="aspect-square w-full bg-gray-100">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-300">
                    Нет фото
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1 p-3">
                <p className="line-clamp-2 text-sm font-medium text-gray-900">{product.title}</p>
                <p className="text-base font-bold text-brand">{product.price.toLocaleString('ru-RU')} ₽</p>
                <button
                  disabled={!product.in_stock}
                  onClick={() => {
                    setOrderError(null)
                    setSelectedProduct(product)
                  }}
                  className="mt-auto rounded-xl bg-brand py-2 text-sm font-semibold text-white disabled:bg-gray-300"
                >
                  {product.in_stock ? 'Оформить заявку' : 'Нет в наличии'}
                </button>
                {product.external_url && (
                  <a
                    href={product.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 rounded-xl border border-brand-accent py-2 text-sm font-semibold text-brand-accent"
                  >
                    Смотреть на Ozon
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProduct && (
        <OrderModal
          product={selectedProduct}
          submitting={orderSubmitting}
          error={orderError}
          onClose={() => setSelectedProduct(null)}
          onSubmit={handleOrderSubmit}
        />
      )}
    </PageLayout>
  )
}
