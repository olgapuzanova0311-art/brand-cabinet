const BASE_URL = import.meta.env.VITE_API_URL

export type ApiErrorKind = 'unauthorized' | 'network' | 'server'

export class ApiError extends Error {
  kind: ApiErrorKind
  status?: number

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message)
    this.kind = kind
    this.status = status
  }
}

function getToken(): string | null {
  return localStorage.getItem('token')
}

export function setToken(token: string) {
  localStorage.setItem('token', token)
}

export function clearToken() {
  localStorage.removeItem('token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError('network', 'Не удалось связаться с сервером. Проверьте подключение к интернету.')
  }

  if (!response.ok) {
    let detail = 'Что-то пошло не так. Попробуйте ещё раз.'
    try {
      const body = await response.json()
      if (body?.detail) detail = body.detail
    } catch {
      // no JSON body — keep default message
    }

    if (response.status === 401) {
      throw new ApiError('unauthorized', detail, response.status)
    }
    throw new ApiError('server', detail, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

// ---------- Auth ----------

export interface TokenResponse {
  access_token: string
  token_type: string
}

export function register(payload: { name: string; email: string; password: string; phone?: string }) {
  return request<TokenResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function login(payload: { email: string; password: string }) {
  return request<TokenResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

// ---------- Client ----------

export interface Client {
  id: number
  name: string
  email: string
  phone: string | null
  bonus_balance: number
  created_at: string
}

export function getMe() {
  return request<Client>('/me')
}

export function updateMe(payload: { name?: string; phone?: string }) {
  return request<Client>('/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

// ---------- Products ----------

export interface Product {
  id: number
  title: string
  description: string | null
  price: number
  collection: string | null
  image_url: string | null
  external_url: string | null
  in_stock: boolean
}

export function getProducts(collection?: string) {
  const query = collection ? `?collection=${encodeURIComponent(collection)}` : ''
  return request<Product[]>(`/products${query}`)
}

// ---------- Orders ----------

export type OrderStatus = 'new' | 'processing' | 'confirmed' | 'shipped' | 'done' | 'cancelled'

export interface Order {
  id: number
  client_id: number
  product_id: number
  quantity: number
  status: OrderStatus
  comment: string | null
  created_at: string
  product: Product | null
}

export function getMyOrders() {
  return request<Order[]>('/me/orders')
}

export function createOrder(payload: { product_id: number; quantity: number; comment?: string }) {
  return request<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

// ---------- Bonuses ----------

export interface BonusEvent {
  id: number
  client_id: number
  amount: number
  reason: string
  created_at: string
}

export function getMyBonuses() {
  return request<BonusEvent[]>('/me/bonuses')
}
