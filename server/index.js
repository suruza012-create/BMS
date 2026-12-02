import cors from 'cors'
import 'dotenv/config'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'
import * as webpush from 'web-push'

const app = express()
const port = process.env.PORT || 3001
const rootDir = path.dirname(fileURLToPath(import.meta.url))
const dataDir = process.env.BMS_DATA_DIR || path.join(rootDir, 'data')
const uploadsDir = path.join(dataDir, 'uploads')
const productsFile = path.join(dataDir, 'products.json')
const ordersFile = path.join(dataDir, 'orders.json')
const payoutsFile = path.join(dataDir, 'seller-payouts.json')
const usersFile = path.join(dataDir, 'users.json')
const settingsFile = path.join(dataDir, 'settings.json')
const chatsFile = path.join(dataDir, 'chats.json')
const couponsFile = path.join(dataDir, 'coupons.json')
const vouchersFile = path.join(dataDir, 'vouchers.json')
const campaignsFile = path.join(dataDir, 'campaigns.json')
const reviewsFile = path.join(dataDir, 'reviews.json')
const addressesFile = path.join(dataDir, 'addresses.json')
const returnsFile = path.join(dataDir, 'returns.json')
const alertsFile = path.join(dataDir, 'alerts.json')
const loyaltyFile = path.join(dataDir, 'loyalty.json')
const giftCardsFile = path.join(dataDir, 'gift-cards.json')
const digitalCodesFile = path.join(dataDir, 'digital-codes.json')
const offersFile = path.join(dataDir, 'product-offers.json')
const groupBuysFile = path.join(dataDir, 'group-buys.json')
const creatorStoresFile = path.join(dataDir, 'creator-stores.json')
const questionsFile = path.join(dataDir, 'product-questions.json')
const bundlesFile = path.join(dataDir, 'bundles.json')
const subscriptionsFile = path.join(dataDir, 'subscriptions.json')
const warrantyClaimsFile = path.join(dataDir, 'warranty-claims.json')
const priceHistoryFile = path.join(dataDir, 'price-history.json')
const wishlistsFile = path.join(dataDir, 'wishlists.json')
const auditFile = path.join(dataDir, 'audit-log.json')
const sellerMessagesFile = path.join(dataDir, 'seller-messages.json')
const shopFollowsFile = path.join(dataDir, 'shop-follows.json')
const sponsoredListingsFile = path.join(dataDir, 'sponsored-listings.json')
const pushSubscriptionsFile = path.join(dataDir, 'push-subscriptions.json')
const newsletterSubscribersFile = path.join(dataDir, 'newsletter-subscribers.json')
const privateKycDir = path.join(dataDir, 'private-kyc')
const sslCommerzStoreId = process.env.SSLCOMMERZ_STORE_ID?.trim()
const sslCommerzStorePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim()
const sslCommerzBaseUrl = process.env.SSLCOMMERZ_LIVE === 'true'
  ? 'https://securepay.sslcommerz.com'
  : 'https://sandbox.sslcommerz.com'
const appUrl = (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '')
const storefrontThemes = ['classic', 'night', 'forest', 'rose']
const campaignTypes = ['flash-sale', 'campaign']
const defaultCommissionPercent = 10
const lowStockThreshold = 5
const defaultPickupPoints = [
  { id: 'dhaka-gulshan', name: 'Gulshan Pickup Hub', address: 'House 12, Road 45, Gulshan 2, Dhaka', city: 'Dhaka' },
  { id: 'dhaka-dhanmondi', name: 'Dhanmondi Pickup Hub', address: 'House 8, Road 7, Dhanmondi, Dhaka', city: 'Dhaka' },
  { id: 'ctg-agrabad', name: 'Agrabad Pickup Hub', address: 'Plot 21, Sheikh Mujib Road, Agrabad, Chattogram', city: 'Chattogram' },
]
const defaultCategories = [
  { name: 'Mobile', icon: '⌚', labelEn: 'Gadgets', labelBn: 'গ্যাজেট' },
  { name: 'Fashion', icon: '👔', labelEn: 'Clothing', labelBn: 'পোশাক' },
  { name: 'Beauty', icon: '💄', labelEn: 'Cosmetics', labelBn: 'কসমেটিকস' },
  { name: 'Home', icon: '🛋️', labelEn: 'Home Decor', labelBn: 'হোম ডেকর' },
  { name: 'Electronics', icon: '🎧', labelEn: 'Electronics', labelBn: 'ইলেকট্রনিক্স' },
  { name: 'Grocery', icon: '🛒', labelEn: 'Grocery', labelBn: 'মুদিপণ্য' },
  { name: 'Sports', icon: '⚽', labelEn: 'Sports', labelBn: 'খেলাধুলা' },
  { name: 'Kids', icon: '🧸', labelEn: 'Kids', labelBn: 'শিশু' },
]
const defaultHeroSlides = [
  {
    id: 'mega-sale',
    eyebrow: 'MEGA SALE',
    eyebrowBn: 'মেগা সেল',
    title: 'Unmissable offers for you',
    titleBn: 'আপনার জন্য বিশেষ অফার',
    offer: 'Up to 50% off',
    offerBn: 'সর্বোচ্চ ৫০% ছাড়',
    discount: '50%',
    category: 'Mobile',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=720&q=90',
    imageAlt: 'Featured smartphone',
    imageAltBn: 'বিশেষ স্মার্টফোন',
  },
  {
    id: 'fashion-week',
    eyebrow: 'FASHION WEEK',
    eyebrowBn: 'ফ্যাশন উইক',
    title: 'Style Your Everyday',
    titleBn: 'প্রতিদিনের স্টাইল',
    offer: 'Up to 60% off',
    offerBn: 'সর্বোচ্চ ৬০% ছাড়',
    discount: '60%',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=720&q=90',
    imageAlt: 'Fashion collection',
    imageAltBn: 'ফ্যাশন কালেকশন',
  },
  {
    id: 'home-living',
    eyebrow: 'SUPER SAVERS',
    eyebrowBn: 'সুপার সেভার',
    title: 'Home & Living',
    titleBn: 'ঘর ও জীবনযাপন',
    offer: 'Free delivery',
    offerBn: 'ফ্রি ডেলিভারি',
    discount: 'FREE',
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=720&q=90',
    imageAlt: 'Home and living collection',
    imageAltBn: 'হোম ও লিভিং কালেকশন',
  },
]
const defaultDeliveryZones = [
  { area: 'Dhaka', fee: 60 },
  { area: 'Chattogram', fee: 100 },
  { area: 'Other', fee: 120 },
]
const getDeliveryZones = (settings) => Array.isArray(settings.deliveryZones) && settings.deliveryZones.length
  ? settings.deliveryZones
  : defaultDeliveryZones
const deliveryWindows = ['09:00-12:00', '12:00-15:00', '15:00-18:00']
const addDaysToDhakaDate = (offset) => {
  const date = new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date())}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}
const defaultBundles = [
  { id: 'audio-pair', name: 'Audio companion bundle', productIds: [2, 9], discountPercent: 10, status: 'Active' },
  { id: 'home-pair', name: 'Home essentials bundle', productIds: [5, 11], discountPercent: 10, status: 'Active' },
]
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY?.trim() || ''
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY?.trim() || ''
const vapidSubject = process.env.VAPID_SUBJECT?.trim() || 'mailto:support@bms.com'
const webPushConfigured = Boolean(vapidPublicKey && vapidPrivateKey)
if (webPushConfigured) webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)
const steadfastApiKey = process.env.STEADFAST_API_KEY?.trim() || ''
const steadfastSecretKey = process.env.STEADFAST_SECRET_KEY?.trim() || ''
const steadfastApiBaseUrl = (process.env.STEADFAST_API_BASE_URL || 'https://portal.packzy.com/api/v1').replace(/\/+$/, '')
const steadfastBookingLocks = new Set()

const requestSteadfast = async (endpoint, { method = 'GET', body } = {}) => {
  const response = await fetch(`${steadfastApiBaseUrl}/${endpoint}`, {
    method,
    headers: {
      'Api-Key': steadfastApiKey,
      'Secret-Key': steadfastSecretKey,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000),
  })
  const responseText = await response.text()
  let payload
  try {
    payload = responseText ? JSON.parse(responseText) : {}
  } catch {
    throw new Error('Steadfast returned an invalid response')
  }
  if (!response.ok || Number(payload.status) >= 400) {
    throw new Error(`Steadfast request failed (${response.status})`)
  }
  return payload
}

const getSteadfastPayload = (response) => response?.data?.consignment
  || response?.consignment
  || response?.data
  || response

app.use(cors())
app.use(express.json({ limit: '8mb' }))
app.use(express.text({ type: ['text/csv', 'text/plain'], limit: '1mb' }))
app.use(express.urlencoded({ extended: false }))
fs.mkdirSync(dataDir, { recursive: true })
fs.mkdirSync(uploadsDir, { recursive: true })
fs.mkdirSync(privateKycDir, { recursive: true })
app.use('/api/uploads', express.static(uploadsDir, { dotfiles: 'deny', fallthrough: false, index: false }))

const fallbackProducts = [
  { id: 1, name: 'Smartphone 5G 128GB', category: 'Mobile', price: 18999, oldPrice: 22999, discount: 17, rating: 4.8, stock: 24, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80' },
  { id: 2, name: 'Wireless Noise-Cancelling Headphones', category: 'Electronics', price: 2499, oldPrice: 3999, discount: 38, rating: 4.6, stock: 48, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80' },
  { id: 3, name: 'Premium Casual Sneakers', category: 'Fashion', price: 1299, oldPrice: 1999, discount: 35, rating: 4.7, stock: 31, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
  { id: 4, name: 'Smart Watch Series 8', category: 'Electronics', price: 3499, oldPrice: 4999, discount: 30, rating: 4.5, stock: 19, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80' },
  { id: 5, name: 'Minimalist Table Lamp', category: 'Home', price: 899, oldPrice: 1499, discount: 40, rating: 4.4, stock: 42, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80' },
  { id: 6, name: 'Hydrating Skincare Gift Set', category: 'Beauty', price: 1599, oldPrice: 2199, discount: 27, rating: 4.9, stock: 36, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80' },
  { id: 7, name: 'Classic Leather Backpack', category: 'Fashion', price: 1799, oldPrice: 2499, discount: 28, rating: 4.6, stock: 27, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80' },
  { id: 8, name: 'Professional Gaming Controller', category: 'Electronics', price: 2199, oldPrice: 2999, discount: 27, rating: 4.8, stock: 15, image: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=600&q=80' },
  { id: 9, name: 'Portable Bluetooth Speaker', category: 'Electronics', price: 1899, oldPrice: 2799, discount: 32, rating: 4.5, stock: 28, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80' },
  { id: 10, name: 'Men Premium Cotton Polo', category: 'Fashion', price: 699, oldPrice: 999, discount: 30, rating: 4.4, stock: 40, image: 'https://images.unsplash.com/photo-1625910513413-5fc45f132b67?auto=format&fit=crop&w=600&q=80' },
  { id: 11, name: 'Automatic Drip Coffee Maker', category: 'Home', price: 2299, oldPrice: 3299, discount: 30, rating: 4.7, stock: 14, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80' },
  { id: 12, name: 'Natural Vitamin C Serum', category: 'Beauty', price: 549, oldPrice: 799, discount: 31, rating: 4.8, stock: 55, image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80' },
  { id: 13, name: 'Pro Training Football', category: 'Sports', price: 999, oldPrice: 1499, discount: 33, rating: 4.6, stock: 32, image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80' },
  { id: 14, name: 'Organic Family Grocery Box', category: 'Grocery', price: 1199, oldPrice: 1499, discount: 20, rating: 4.9, stock: 21, image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80' },
  { id: 15, name: 'Kids Educational Learning Set', category: 'Kids', price: 849, oldPrice: 1299, discount: 35, rating: 4.7, stock: 17, image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80' },
  { id: 16, name: 'Dual Camera Action Cam', category: 'Electronics', price: 4999, oldPrice: 6999, discount: 29, rating: 4.6, stock: 9, image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80' },
]

if (!fs.existsSync(productsFile)) {
  fs.writeFileSync(productsFile, JSON.stringify(fallbackProducts, null, 2))
}
if (!fs.existsSync(ordersFile)) {
  fs.writeFileSync(ordersFile, '[]')
}
if (!fs.existsSync(payoutsFile)) {
  fs.writeFileSync(payoutsFile, '[]')
}
if (!fs.existsSync(usersFile)) {
  const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex')
  const createdAt = new Date().toISOString()
  if (process.env.NODE_ENV === 'production') {
    const adminEmail = process.env.BMS_INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
    const adminPassword = process.env.BMS_INITIAL_ADMIN_PASSWORD || ''
    if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(adminEmail) || adminPassword.length < 12) {
      throw new Error('Production startup requires a valid BMS_INITIAL_ADMIN_EMAIL and a BMS_INITIAL_ADMIN_PASSWORD of at least 12 characters.')
    }
    fs.writeFileSync(usersFile, JSON.stringify([
      { id: 1, name: 'BMS Admin', email: adminEmail, password: hashPassword(adminPassword), role: 'admin', status: 'Active', createdAt },
    ], null, 2))
  } else {
    fs.writeFileSync(usersFile, JSON.stringify([
      { id: 1, name: 'BMS Admin', email: 'admin@bms.com', password: hashPassword('admin123'), role: 'admin', status: 'Active', createdAt },
      { id: 2, name: 'BMS Test User', email: 'user@bms.com', password: hashPassword('user123'), role: 'customer', status: 'Active', createdAt },
      { id: 3, name: 'BMS Seller', email: 'seller@bms.com', password: hashPassword('seller123'), role: 'seller', status: 'Active', commissionPercent: defaultCommissionPercent, storefrontTheme: 'classic', storefrontTagline: '', createdAt },
    ], null, 2))
  }
}
if (!fs.existsSync(settingsFile)) {
  fs.writeFileSync(settingsFile, JSON.stringify({
    storeName: 'BMS',
    supportEmail: 'support@bms.com',
    supportPhone: '09600-000000',
    currency: 'BDT',
    deliveryFee: 60,
    freeDeliveryMinimum: 2000,
    deliveryZones: defaultDeliveryZones,
    categories: defaultCategories,
    heroSlides: defaultHeroSlides,
    pickupPoints: defaultPickupPoints,
    openBoxDeliveryEnabled: true,
    sponsoredListingRatePerDay: 100,
    maintenanceMode: false,
  }, null, 2))
}
if (!fs.existsSync(chatsFile)) {
  fs.writeFileSync(chatsFile, '[]')
}
if (!fs.existsSync(couponsFile)) {
  fs.writeFileSync(couponsFile, JSON.stringify([
    { code: 'BMS10', discountPercent: 10, minimumSubtotal: 0, status: 'Active', claimRequired: false },
  ], null, 2))
}
if (!fs.existsSync(campaignsFile)) {
  const startsAt = new Date(Date.now() - 60 * 1000)
  fs.writeFileSync(campaignsFile, JSON.stringify([{
    id: crypto.randomUUID(),
    title: 'Flash Sale',
    subtitle: 'Limited-time prices on selected products',
    type: 'flash-sale',
    productIds: [2, 3, 4, 5, 6, 9],
    startsAt: startsAt.toISOString(),
    endsAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    status: 'Active',
  }], null, 2))
}
for (const [file, initialValue] of [
  [reviewsFile, []],
  [addressesFile, []],
  [returnsFile, []],
  [alertsFile, []],
  [loyaltyFile, { balances: {}, giftBalances: {}, transactions: [] }],
  [giftCardsFile, []],
  [digitalCodesFile, []],
  [offersFile, []],
  [groupBuysFile, []],
  [creatorStoresFile, []],
  [questionsFile, []],
  [subscriptionsFile, []],
  [warrantyClaimsFile, []],
  [priceHistoryFile, []],
  [vouchersFile, []],
  [wishlistsFile, []],
  [auditFile, []],
  [sellerMessagesFile, []],
  [shopFollowsFile, []],
  [sponsoredListingsFile, []],
  [pushSubscriptionsFile, []],
  [newsletterSubscribersFile, []],
]) {
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(initialValue, null, 2))
}
if (!fs.existsSync(bundlesFile)) fs.writeFileSync(bundlesFile, JSON.stringify(defaultBundles, null, 2))

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2))
const sendPushToUser = async (userId, notification) => {
  if (!webPushConfigured || !userId) return
  const subscriptions = readJson(pushSubscriptionsFile, [])
  const userSubscriptions = subscriptions.filter((item) => item.userId === userId)
  let changed = false
  for (const entry of userSubscriptions) {
    try {
      await webpush.sendNotification(entry.subscription, JSON.stringify(notification))
    } catch (error) {
      if (error.statusCode === 404 || error.statusCode === 410) {
        const index = subscriptions.findIndex((item) => item.id === entry.id)
        if (index >= 0) {
          subscriptions.splice(index, 1)
          changed = true
        }
      } else {
        console.error(`Could not send web push notification to user ${userId}:`, error.message)
      }
    }
  }
  if (changed) writeJson(pushSubscriptionsFile, subscriptions)
}
const notifyShopFollowers = async (sellerId, productName) => {
  const followers = readJson(shopFollowsFile, [])
    .filter((item) => item.sellerId === sellerId)
  await Promise.all(followers.map((item) => sendPushToUser(item.customerId, {
    title: 'New product from a followed shop',
    body: productName,
    url: '/',
  })))
}
const parseCsv = (source) => {
  source = source.replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]
    if (quoted && character === '"' && source[index + 1] === '"') {
      field += '"'
      index += 1
    } else if (character === '"') {
      quoted = !quoted
    } else if (character === ',' && !quoted) {
      row.push(field)
      field = ''
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && source[index + 1] === '\n') index += 1
      row.push(field)
      if (row.some((cell) => cell.trim())) rows.push(row)
      row = []
      field = ''
    } else {
      field += character
    }
  }
  if (quoted) return { rows: [], error: 'CSV contains an unclosed quoted field' }
  row.push(field)
  if (row.some((cell) => cell.trim())) rows.push(row)
  return { rows, error: null }
}
const escapeCsvField = (value) => {
  let field = String(value ?? '')
  if (/^[=+\-@]/.test(field)) field = `'${field}`
  return /[",\r\n]/.test(field) ? `"${field.replaceAll('"', '""')}"` : field
}
const saveImageDataUrl = (imageData) => {
  if (!imageData) return { image: null, error: null }
  if (typeof imageData !== 'string' || imageData.length > 7_100_000) {
    return { image: null, error: 'Choose an image smaller than 5 MB' }
  }
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(imageData)
  if (!match) return { image: null, error: 'Choose a JPG, PNG, or WebP image' }
  const buffer = Buffer.from(match[2], 'base64')
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
    return { image: null, error: 'Choose an image smaller than 5 MB' }
  }
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[match[1]]
  const hasValidSignature = {
    'image/jpeg': buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    'image/png': buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    'image/webp': buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP',
  }[match[1]]
  if (!hasValidSignature) return { image: null, error: 'The selected file is not a valid image' }
  const filename = `${crypto.randomUUID()}.${extension}`
  fs.writeFileSync(path.join(uploadsDir, filename), buffer, { flag: 'wx' })
  return { image: `/api/uploads/${filename}`, error: null }
}
const savePrivateKycDocument = (document, sellerId) => {
  const kind = String(document?.kind || '')
  if (!['nid', 'trade-license'].includes(kind)) {
    return { error: 'Choose an NID or trade-license document' }
  }
  const data = document?.data
  if (typeof data !== 'string' || data.length > 7_100_000) {
    return { error: 'Choose a KYC document smaller than 5 MB' }
  }
  const match = /^data:(image\/(?:jpeg|png)|application\/pdf);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data)
  if (!match) return { error: 'KYC documents must be JPG, PNG, or PDF files' }
  const buffer = Buffer.from(match[2], 'base64')
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
    return { error: 'Choose a KYC document smaller than 5 MB' }
  }
  const validSignature = {
    'application/pdf': buffer.subarray(0, 5).toString() === '%PDF-',
    'image/jpeg': buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    'image/png': buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  }[match[1]]
  if (!validSignature) return { error: 'The selected KYC file does not match its file type' }
  const extension = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' }[match[1]]
  const filename = `seller-${sellerId}-${kind}-${crypto.randomUUID()}.${extension}`
  fs.writeFileSync(path.join(privateKycDir, filename), buffer, { flag: 'wx', mode: 0o600 })
  return { document: { kind, filename, contentType: match[1], status: 'Pending', submittedAt: new Date().toISOString() } }
}
const productFeatureFields = (input, previous = {}) => {
  const getBoolean = (field, fallback = false) => input[field] === undefined
    ? Boolean(previous[field] ?? fallback)
    : input[field] === true || input[field] === 'true' || input[field] === 'on'
  const preOrderEnabled = getBoolean('preOrderEnabled')
  const preOrderLimit = input.preOrderLimit === undefined
    ? Number(previous.preOrderLimit || 0)
    : Number(input.preOrderLimit)
  if (preOrderEnabled && (!Number.isInteger(preOrderLimit) || preOrderLimit < 1 || preOrderLimit > 10000)) {
    return { error: 'Pre-order quantity limit must be between 1 and 10,000' }
  }
  const preOrderReleaseDate = input.preOrderReleaseDate === undefined
    ? String(previous.preOrderReleaseDate || '')
    : String(input.preOrderReleaseDate || '').trim()
  if (preOrderReleaseDate && !/^\d{4}-\d{2}-\d{2}$/u.test(preOrderReleaseDate)) {
    return { error: 'Enter a valid pre-order release date' }
  }
  const mediaUrl = (value) => {
    if (!value) return ''
    try {
      const url = new URL(value)
      return ['http:', 'https:'].includes(url.protocol) ? url.toString() : null
    } catch {
      return value.startsWith('/api/uploads/') ? value : null
    }
  }
  const videoUrl = input.videoUrl === undefined ? String(previous.videoUrl || '') : String(input.videoUrl || '').trim()
  if (videoUrl && !mediaUrl(videoUrl)) return { error: 'Use an HTTP(S) URL or a BMS upload for the product video' }
  let galleryImages = previous.galleryImages || []
  if (input.galleryImages !== undefined) {
    const raw = Array.isArray(input.galleryImages)
      ? input.galleryImages
      : String(input.galleryImages || '').split(/\r?\n/u)
    galleryImages = raw.map((url) => String(url).trim()).filter(Boolean)
    if (galleryImages.length > 12 || galleryImages.some((url) => !mediaUrl(url))) {
      return { error: 'Add up to 12 valid HTTP(S) or BMS-upload gallery image URLs' }
    }
  }
  let sizeChart = previous.sizeChart || []
  if (input.sizeChart !== undefined) {
    try {
      sizeChart = typeof input.sizeChart === 'string'
        ? JSON.parse(input.sizeChart || '[]')
        : input.sizeChart
    } catch {
      return { error: 'Enter the size chart as valid JSON' }
    }
    if (!Array.isArray(sizeChart) || sizeChart.length > 12 ||
        sizeChart.some((row) => !row || typeof row.size !== 'string' || !row.size.trim() ||
          !Number.isFinite(Number(row.minHeight)) || !Number.isFinite(Number(row.maxHeight)) ||
          !Number.isFinite(Number(row.minWeight)) || !Number.isFinite(Number(row.maxWeight)) ||
          Number(row.minHeight) > Number(row.maxHeight) || Number(row.minWeight) > Number(row.maxWeight))) {
      return { error: 'Each size-chart row needs a size and valid height/weight ranges' }
    }
    sizeChart = sizeChart.map((row) => ({
      size: row.size.trim().slice(0, 20),
      minHeight: Number(row.minHeight),
      maxHeight: Number(row.maxHeight),
      minWeight: Number(row.minWeight),
      maxWeight: Number(row.maxWeight),
    }))
  }
  const digital = getBoolean('digital')
  if (digital && preOrderEnabled) return { error: 'Digital products cannot also be pre-orders' }
  return {
    fields: {
      preOrderEnabled,
      preOrderLimit: preOrderEnabled ? preOrderLimit : 0,
      preOrderReserved: Number(previous.preOrderReserved || 0),
      preOrderReleaseDate,
      digital,
      videoUrl: mediaUrl(videoUrl) || '',
      galleryImages: galleryImages.map(mediaUrl),
      sizeChart,
      makeOfferEnabled: getBoolean('makeOfferEnabled'),
      groupBuyEnabled: getBoolean('groupBuyEnabled'),
    },
  }
}
const recordPriceHistory = (productId, price) => {
  const history = readJson(priceHistoryFile, [])
  const lastEntry = history.filter((entry) => entry.productId === productId).at(-1)
  if (lastEntry?.price === price) return
  history.push({ id: crypto.randomUUID(), productId, price, recordedAt: new Date().toISOString() })
  writeJson(priceHistoryFile, history)
}
for (const product of readJson(productsFile, fallbackProducts)) recordPriceHistory(product.id, Number(product.price))
const withReviewSummary = (product) => {
  const allReviews = readJson(reviewsFile, [])
  const reviews = allReviews.filter((review) => review.productId === product.id)
  const seller = product.sellerId
    ? readJson(usersFile, []).find((user) => user.id === product.sellerId && user.role === 'seller')
    : null
  const sellerReviews = allReviews.filter((review) => review.sellerId === product.sellerId)
  return {
    ...product,
    rating: reviews.length
      ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
      : Number(product.rating || 0),
    reviewCount: reviews.length,
    sellerName: seller?.name || '',
    sellerRating: sellerReviews.length
      ? Number((sellerReviews.reduce((sum, review) => sum + review.rating, 0) / sellerReviews.length).toFixed(1))
      : 0,
    sellerReviewCount: sellerReviews.length,
    trustedSeller: sellerReviews.length >= 5 && sellerReviews.reduce((sum, review) => sum + review.rating, 0) / sellerReviews.length >= 4.5,
    sellerOnVacation: Boolean(seller?.vacationMode),
    sellerMallVerified: Boolean(seller?.mallVerified),
  }
}
const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex')
const createReferralCode = () => `BMS${crypto.randomBytes(4).toString('hex').toUpperCase()}`
const normalizePhone = (value) => {
  let phone = String(value || '').trim().replace(/[^\d+]/g, '')
  if (/^01[3-9]\d{8}$/.test(phone)) phone = `+880${phone.slice(1)}`
  else if (/^8801[3-9]\d{8}$/.test(phone)) phone = `+${phone}`
  if (!/^\+?[1-9]\d{7,14}$/.test(phone)) return ''
  return phone.startsWith('+') ? phone : `+${phone}`
}
const sessions = new Map()
const getRequestSession = (req) => {
  const authorization = req.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  return sessions.get(token)
}

const safeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email || '',
  phone: user.phone || user.contactPhone || '',
  contactPhone: user.contactPhone || user.phone || '',
  shopName: user.shopName || '',
  shopAddress: user.shopAddress || '',
  role: user.role,
  status: user.status,
  approvalStatus: user.role === 'seller' ? user.approvalStatus || 'approved' : undefined,
  createdAt: user.createdAt,
  referralCode: user.referralCode || '',
  kycStatus: user.kyc?.status || '',
  kycType: user.kyc?.kind || '',
  vacationMode: Boolean(user.vacationMode),
  mallVerified: Boolean(user.mallVerified),
  storefrontTheme: storefrontThemes.includes(user.storefrontTheme) ? user.storefrontTheme : 'classic',
  storefrontTagline: String(user.storefrontTagline || ''),
})

const createSession = (user) => {
  const token = crypto.randomBytes(24).toString('hex')
  const publicUser = safeUser(user)
  sessions.set(token, publicUser)
  return { token, user: publicUser }
}

const requireRole = (...allowedRoles) => (req, res, next) => {
  const authorization = req.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  const session = sessions.get(token)
  if (!session) return res.status(401).json({ message: 'Login required' })
  if (session.status !== 'Active') {
    sessions.delete(token)
    return res.status(403).json({ message: 'This account is blocked' })
  }
  if (!allowedRoles.includes(session.role)) return res.status(403).json({ message: 'You do not have permission to access this panel' })
  req.currentUser = session
  if (session.role === 'admin') {
    res.once('finish', () => {
      if (req.method === 'GET' && req.path !== '/api/admin/backup') return
      const entries = readJson(auditFile, [])
      entries.unshift({
        id: crypto.randomUUID(),
        actorId: session.id,
        actorName: session.name,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        createdAt: new Date().toISOString(),
      })
      writeJson(auditFile, entries.slice(0, 1000))
    })
  }
  return next()
}

const getChatbotReply = (message, language = 'en') => {
  const text = message.toLocaleLowerCase()
  if (/(order|track|অর্ডার|ট্র্যাক|কোথায়|kothay|tracking)/u.test(text)) {
    return language === 'bn'
      ? 'অর্ডার ট্র্যাক করতে Orders পেজে অর্ডার ID ও checkout-এ দেওয়া ফোন নম্বর লিখুন। লগইন করলে My Order History-ও দেখতে পারবেন।'
      : 'To track an order, enter its ID and checkout phone number on the Orders page. Sign in to view your My Order History.'
  }
  if (/(delivery|deliver|shipping|ডেলিভারি|ডেলিভারী|কobe|কবে|সময়|সময় লাগ)/u.test(text)) {
    return language === 'bn'
      ? 'Checkout-এ ডেলিভারির তারিখ ও সময় বেছে নিন। Pickup point বেছে নিলে delivery fee লাগবে না।'
      : 'Choose a delivery date and available time slot at checkout. Pickup orders have no delivery fee.'
  }
  if (/(return|refund|রিটার্ন|ফেরত|refund|টাকা ফেরত)/u.test(text)) {
    return language === 'bn'
      ? 'পণ্য পাওয়ার ৩০ দিনের মধ্যে Returns section থেকে অনুরোধ করুন। পেমেন্ট করা অর্ডারের refund payment provider-এর মাধ্যমে হাতে process করতে হয়।'
      : 'Request a return from the Returns section within 30 days of delivery. Paid orders require a manual refund through the payment provider.'
  }
  if (/(payment|pay|পেমেন্ট|টাকা দিব|cash|ssl)/u.test(text)) {
    return language === 'bn'
      ? 'Checkout-এ Cash on Delivery পাওয়া যায়। Online payment-এর জন্য SSLCOMMERZ setup প্রয়োজন; সেটি প্রস্তুত না থাকলে COD বেছে নিন।'
      : 'Cash on Delivery is available at checkout. Online payments require SSLCOMMERZ setup; choose COD if online payment is not configured.'
  }
  if (/(product|stock|পণ্য|পন্য|স্টক|দাম|price|available|আছে কি)/u.test(text)) {
    return language === 'bn'
      ? 'Product page-এ দাম, stock, seller ও customer review দেখতে পারবেন। Stock বা price alert পেতে product details থেকে alert চালু করুন।'
      : 'Product pages show the price, stock, seller, and customer reviews. Set a stock or price alert from the product details.'
  }
  if (/(seller| বিক্রেতা|সেলার|sell|বিক্রি)/u.test(text)) {
    return language === 'bn'
      ? 'Seller account থাকলে Seller Center থেকে পণ্য পরিচালনা, CSV import/export ও sales analytics দেখতে পারবেন।'
      : 'Seller accounts can manage products, import/export CSV, and view sales analytics in the Seller Center.'
  }
  return language === 'bn'
    ? 'আমি BMS-এর স্বয়ংক্রিয় সহায়তা বট। Order, delivery, payment, return বা product নিয়ে জিজ্ঞাসা করুন। মানুষের সাহায্য চাইলে “human support” চাপুন।'
    : 'I am the BMS automated help bot. Ask about orders, delivery, payments, returns, or products. Select “Talk to human support” to contact a person.'
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'BMS API' })
})

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body.email || '').trim().toLocaleLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' })
  }
  const subscribers = readJson(newsletterSubscribersFile, [])
  if (subscribers.some((subscriber) => subscriber.email === email)) {
    return res.json({ subscribed: true, alreadySubscribed: true })
  }
  subscribers.push({ email, subscribedAt: new Date().toISOString() })
  writeJson(newsletterSubscribersFile, subscribers)
  return res.status(201).json({ subscribed: true, alreadySubscribed: false })
})

app.get('/api/push/public-key', (_req, res) => {
  if (!webPushConfigured) return res.status(503).json({ message: 'Web Push is not configured. Set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in the server .env file.' })
  return res.json({ publicKey: vapidPublicKey })
})

app.post('/api/push/subscribe', requireRole('customer', 'seller'), (req, res) => {
  if (!webPushConfigured) return res.status(503).json({ message: 'Web Push is not configured on the server' })
  const subscription = req.body
  let endpoint
  try {
    endpoint = new URL(String(subscription?.endpoint || ''))
  } catch {
    return res.status(400).json({ message: 'A valid browser push subscription is required' })
  }
  const allowedPushHost = ['.googleapis.com', '.mozilla.com', '.push.apple.com', '.notify.windows.com']
    .some((suffix) => endpoint.hostname.endsWith(suffix))
  if (endpoint.protocol !== 'https:' || !allowedPushHost ||
      typeof subscription?.keys?.p256dh !== 'string' || typeof subscription?.keys?.auth !== 'string' ||
      subscription.keys.p256dh.length > 200 || subscription.keys.auth.length > 100) {
    return res.status(400).json({ message: 'The browser push subscription is invalid or from an unsupported push service' })
  }
  const subscriptions = readJson(pushSubscriptionsFile, [])
  const existing = subscriptions.find((item) => item.userId === req.currentUser.id && item.subscription.endpoint === endpoint.href)
  if (existing) {
    existing.subscription = subscription
  } else {
    subscriptions.push({ id: crypto.randomUUID(), userId: req.currentUser.id, subscription, createdAt: new Date().toISOString() })
  }
  writeJson(pushSubscriptionsFile, subscriptions.slice(-10000))
  return res.status(201).json({ subscribed: true })
})

app.delete('/api/push/subscribe', requireRole('customer', 'seller'), (req, res) => {
  const endpoint = String(req.body.endpoint || '')
  if (!endpoint) return res.status(400).json({ message: 'Push subscription endpoint is required' })
  const subscriptions = readJson(pushSubscriptionsFile, [])
  const updated = subscriptions.filter((item) =>
    item.userId !== req.currentUser.id || item.subscription.endpoint !== endpoint,
  )
  writeJson(pushSubscriptionsFile, updated)
  return res.json({ subscribed: false })
})

app.post('/api/auth/login', (req, res) => {
  const identifier = String(req.body.identifier ?? req.body.email ?? req.body.phone ?? '').trim()
  const emailIdentifier = identifier.toLowerCase()
  const phoneIdentifier = normalizePhone(identifier)
  const users = readJson(usersFile, [])
  const user = users.find((item) =>
    String(item.email || '').toLowerCase() === emailIdentifier ||
    (phoneIdentifier && [item.phone, item.contactPhone].some((phone) => normalizePhone(phone) === phoneIdentifier)),
  )
  if (!user || user.password !== hashPassword(String(req.body.password || ''))) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }
  if (user.role === 'seller' && user.approvalStatus === 'pending') {
    return res.status(403).json({ message: 'Your seller application is waiting for admin approval.' })
  }
  if (user.role === 'seller' && user.approvalStatus === 'rejected') {
    return res.status(403).json({ message: 'Your seller application was not approved. Contact BMS support for help.' })
  }
  if (user.status !== 'Active') {
    return res.status(403).json({ message: 'This account is blocked' })
  }
  if (!user.referralCode) {
    user.referralCode = createReferralCode()
    writeJson(usersFile, users)
  }
  return res.json(createSession(user))
})

app.post('/api/auth/signup', (req, res) => {
  const name = String(req.body.name || '').trim()
  const identifier = String(req.body.identifier ?? req.body.email ?? req.body.phone ?? '').trim()
  const password = String(req.body.password || '')
  const accountType = req.body.accountType === undefined ? 'customer' : String(req.body.accountType)
  const email = identifier.includes('@') ? identifier.toLowerCase() : ''
  const accountPhone = email ? '' : normalizePhone(identifier)
  const shopName = String(req.body.shopName || '').trim()
  const shopAddress = String(req.body.shopAddress || '').trim()
  const submittedContactPhone = String(req.body.contactPhone || req.body.phone || '').trim()
  const contactPhone = submittedContactPhone ? normalizePhone(submittedContactPhone) : accountPhone
  const referralCode = String(req.body.referralCode || '').trim().toUpperCase()
  if (!name || !identifier || !password) return res.status(400).json({ message: 'Name, email or phone, and password are required' })
  if (name.length > 100) return res.status(400).json({ message: 'Name must be 100 characters or fewer' })
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })
  if (!['customer', 'seller'].includes(accountType)) return res.status(400).json({ message: 'Choose a valid account type' })
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address or phone number' })
  if (!email && !accountPhone) return res.status(400).json({ message: 'Enter a valid email address or phone number' })
  if (accountType === 'seller') {
    if (shopName.length < 2 || shopName.length > 80) return res.status(400).json({ message: 'Shop name must be between 2 and 80 characters' })
    if (shopAddress.length < 5 || shopAddress.length > 300) return res.status(400).json({ message: 'Shop address must be between 5 and 300 characters' })
    if (!contactPhone) return res.status(400).json({ message: 'Enter a valid shop contact phone number' })
    if (!req.body.sellerKyc) return res.status(400).json({ message: 'Upload an NID or trade-license document with your seller application' })
  }
  const users = readJson(usersFile, [])
  if (email && users.some((item) => String(item.email || '').toLowerCase() === email)) {
    return res.status(409).json({ message: 'This email is already registered' })
  }
  const submittedPhones = [...new Set([accountPhone, contactPhone].filter(Boolean))]
  if (submittedPhones.some((phone) => users.some((item) =>
    [item.phone, item.contactPhone].some((existingPhone) => normalizePhone(existingPhone) === phone),
  ))) {
    return res.status(409).json({ message: 'This phone number is already registered' })
  }
  if (accountType === 'seller' && users.some((item) =>
    item.role === 'seller' && String(item.shopName || '').trim().toLocaleLowerCase() === shopName.toLocaleLowerCase(),
  )) {
    return res.status(409).json({ message: 'This shop name is already in use' })
  }
  const referrer = referralCode ? users.find((item) => item.referralCode === referralCode && item.status === 'Active') : null
  if (referralCode && !referrer) return res.status(400).json({ message: 'Referral code is invalid' })
  const isSellerApplication = accountType === 'seller'
  const id = users.length ? Math.max(...users.map((item) => item.id)) + 1 : 1
  const kyc = isSellerApplication ? savePrivateKycDocument(req.body.sellerKyc, id) : null
  if (kyc?.error) return res.status(400).json({ message: kyc.error })
  const user = {
    id,
    name,
    email,
    phone: accountPhone || contactPhone,
    ...(isSellerApplication ? { contactPhone, shopName, shopAddress } : {}),
    password: hashPassword(password),
    role: accountType,
    status: isSellerApplication ? 'Pending' : 'Active',
    ...(isSellerApplication ? { approvalStatus: 'pending' } : {}),
    ...(isSellerApplication ? { kyc: kyc.document } : {}),
    createdAt: new Date().toISOString(),
    referralCode: createReferralCode(),
    referredBy: referrer?.id || null,
    ...(isSellerApplication ? { commissionPercent: defaultCommissionPercent, storefrontTheme: 'classic', storefrontTagline: '', mallVerified: false } : {}),
  }
  users.push(user)
  writeJson(usersFile, users)
  if (isSellerApplication) {
    return res.status(201).json({
      applicationSubmitted: true,
      message: 'Your seller application has been submitted. You can log in and open your seller dashboard after admin approval.',
    })
  }
  return res.status(201).json(createSession(user))
})

app.post('/api/auth/logout', (req, res) => {
  const authorization = req.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  sessions.delete(token)
  res.json({ status: 'ok' })
})

app.get('/api/auth/me', (req, res) => {
  const authorization = req.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  const user = sessions.get(token)
  if (!user) return res.status(401).json({ message: 'Session expired. Please sign in again.' })
  return res.json({ user })
})

app.get('/api/products', (req, res) => {
  const activeSellerIds = new Set(readJson(usersFile, [])
    .filter((user) => user.role === 'seller' && user.status === 'Active')
    .map((user) => user.id))
  const activeSponsoredProductIds = new Set(readJson(sponsoredListingsFile, [])
    .filter((item) => item.status === 'Active' && Date.parse(item.endsAt) > Date.now())
    .map((item) => item.productId))
  let products = readJson(productsFile, fallbackProducts)
    .filter((product) => !product.sellerId || activeSellerIds.has(product.sellerId))
    .map((product) => {
      const withAvailability = {
        ...withReviewSummary(product),
        preOrderAvailable: product.preOrderEnabled
          ? Math.max(0, Number(product.preOrderLimit || 0) - Number(product.preOrderReserved || 0))
          : 0,
        ...(activeSponsoredProductIds.has(product.id) ? { sponsored: true } : {}),
      }
      return withAvailability
    })
  const { category, search, minPrice, maxPrice, minRating, inStock, sort } = req.query
  for (const [field, value] of Object.entries({ minPrice, maxPrice, minRating })) {
    if (value !== undefined && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
      return res.status(400).json({ message: `Invalid ${field} filter` })
    }
  }
  let result = products
  if (category && category !== 'All') {
    result = result.filter((product) => product.category === category)
  }
  if (search) {
    const query = String(search).toLowerCase()
    result = result.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query))
  }
  if (minPrice !== undefined) result = result.filter((product) => product.price >= Number(minPrice))
  if (maxPrice !== undefined) result = result.filter((product) => product.price <= Number(maxPrice))
  if (minRating !== undefined) result = result.filter((product) => product.rating >= Number(minRating))
  if (inStock === 'true') result = result.filter((product) =>
    Number(product.stock) > 0 || Number(product.preOrderAvailable) > 0,
  )
  if (sort === 'price-low') result = [...result].sort((a, b) => a.price - b.price)
  if (sort === 'price-high') result = [...result].sort((a, b) => b.price - a.price)
  if (sort === 'rating') result = [...result].sort((a, b) => b.rating - a.rating)
  if (!sort) result = [...result].sort((a, b) => Number(Boolean(b.sponsored)) - Number(Boolean(a.sponsored)))
  res.json(result)
})

app.get('/api/social-proof/recent', (req, res) => {
  const productId = req.query.productId === undefined ? null : Number(req.query.productId)
  if (productId !== null && !Number.isInteger(productId)) {
    return res.status(400).json({ message: 'A valid product ID is required' })
  }
  const recentPurchases = readJson(ordersFile, [])
    .filter((order) => order.status === 'Delivered' && order.paymentStatus === 'Paid')
    .flatMap((order) => order.items
      .filter((item) => productId === null || item.id === productId)
      .map((item) => ({
        id: `${order.id}-${item.id}`,
        productId: item.id,
        productName: item.name,
        area: String(order.deliveryArea || '').trim().slice(0, 60),
        purchasedAt: order.deliveredAt || order.createdAt,
      })))
    .sort((left, right) => Date.parse(right.purchasedAt) - Date.parse(left.purchasedAt))
    .slice(0, 12)
  return res.json(recentPurchases)
})

app.get('/api/products/:id', (req, res) => {
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === Number(req.params.id))
  if (!product) return res.status(404).json({ message: 'Product not found' })
  return res.json({
    ...withReviewSummary(product),
    preOrderAvailable: product.preOrderEnabled
      ? Math.max(0, Number(product.preOrderLimit || 0) - Number(product.preOrderReserved || 0))
      : 0,
  })
})

app.get('/api/products/:id/price-history', (req, res) => {
  const productId = Number(req.params.id)
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  return res.json(readJson(priceHistoryFile, []).filter((entry) => entry.productId === productId))
})

app.get('/api/products/:id/questions', (req, res) => {
  const productId = Number(req.params.id)
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  return res.json(readJson(questionsFile, []).filter((item) => item.productId === productId))
})

app.post('/api/products/:id/offers', requireRole('customer'), (req, res) => {
  const productId = Number(req.params.id)
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  if (!product.makeOfferEnabled || !product.sellerId) {
    return res.status(409).json({ message: 'This product is not accepting offers' })
  }
  const amount = Number(req.body.amount)
  if (!Number.isInteger(amount) || amount < 1 || amount >= product.price) {
    return res.status(400).json({ message: 'Offer must be a whole BDT amount below the listed price' })
  }
  const offers = readJson(offersFile, [])
  const duplicate = offers.find((offer) =>
    offer.productId === productId && offer.buyerId === req.currentUser.id &&
    ['Pending', 'Accepted', 'Countered'].includes(offer.status) &&
    Date.parse(offer.expiresAt) > Date.now(),
  )
  if (duplicate) return res.status(409).json({ message: 'You already have an active offer for this product' })
  const now = new Date()
  const offer = {
    id: crypto.randomUUID(),
    productId,
    sellerId: product.sellerId,
    buyerId: req.currentUser.id,
    buyerName: req.currentUser.name,
    amount,
    status: 'Pending',
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
  }
  offers.unshift(offer)
  writeJson(offersFile, offers)
  return res.status(201).json(offer)
})

app.get('/api/my/product-offers', requireRole('customer'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  return res.json(readJson(offersFile, [])
    .filter((offer) => offer.buyerId === req.currentUser.id)
    .map((offer) => ({ ...offer, productName: products.find((item) => item.id === offer.productId)?.name || 'Product' })))
})

app.patch('/api/my/product-offers/:id', requireRole('customer'), (req, res) => {
  const offers = readJson(offersFile, [])
  const offer = offers.find((item) => item.id === req.params.id && item.buyerId === req.currentUser.id)
  if (!offer) return res.status(404).json({ message: 'Offer not found' })
  if (offer.status !== 'Countered' || Date.parse(offer.expiresAt) <= Date.now()) {
    return res.status(409).json({ message: 'This counter-offer has expired or already been reviewed' })
  }
  const action = String(req.body.action || '')
  if (!['accept', 'reject'].includes(action)) {
    return res.status(400).json({ message: 'Choose accept or reject' })
  }
  offer.status = action === 'accept' ? 'Accepted' : 'Rejected'
  if (action === 'accept') {
    offer.acceptedAt = new Date().toISOString()
    offer.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  }
  writeJson(offersFile, offers)
  return res.json(offer)
})

app.get('/api/seller/offers', requireRole('seller'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  const sellerProductIds = new Set(products.filter((item) => item.sellerId === req.currentUser.id).map((item) => item.id))
  return res.json(readJson(offersFile, [])
    .filter((offer) => sellerProductIds.has(offer.productId))
    .map((offer) => ({ ...offer, productName: products.find((item) => item.id === offer.productId)?.name || 'Product' })))
})

app.patch('/api/seller/offers/:id', requireRole('seller'), (req, res) => {
  const offers = readJson(offersFile, [])
  const offer = offers.find((item) => item.id === req.params.id)
  const product = offer && readJson(productsFile, fallbackProducts).find((item) =>
    item.id === offer.productId && item.sellerId === req.currentUser.id,
  )
  if (!offer || !product) return res.status(404).json({ message: 'Offer not found in your store' })
  if (offer.status !== 'Pending' || Date.parse(offer.expiresAt) <= Date.now()) {
    return res.status(409).json({ message: 'This offer has expired or already been reviewed' })
  }
  const action = String(req.body.action || '')
  if (!['accept', 'reject', 'counter'].includes(action)) {
    return res.status(400).json({ message: 'Choose accept, reject, or counter' })
  }
  if (action === 'counter') {
    const counterPrice = Number(req.body.counterPrice)
    if (!Number.isInteger(counterPrice) || counterPrice <= offer.amount || counterPrice >= product.price) {
      return res.status(400).json({ message: 'Counter-offer must be above the buyer offer and below the listed price' })
    }
    offer.status = 'Countered'
    offer.acceptedPrice = counterPrice
    offer.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  } else {
    offer.status = action === 'accept' ? 'Accepted' : 'Rejected'
    if (action === 'accept') offer.acceptedPrice = offer.amount
  }
  offer.reviewedAt = new Date().toISOString()
  writeJson(offersFile, offers)
  return res.json(offer)
})

app.get('/api/group-buys', (req, res) => {
  const productId = Number(req.query.productId)
  const groups = readJson(groupBuysFile, [])
    .filter((group) => (!productId || group.productId === productId) &&
      ['Active', 'Ready'].includes(group.status) && Date.parse(group.expiresAt) > Date.now())
    .map((group) => ({
      id: group.id,
      productId: group.productId,
      status: group.status,
      participantCount: group.participants.length,
      expiresAt: group.expiresAt,
      joined: Boolean(getRequestSession(req)?.id && group.participants.some((participant) => participant.userId === getRequestSession(req).id)),
    }))
  return res.json(groups)
})

app.get('/api/my/group-buys', requireRole('customer'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  return res.json(readJson(groupBuysFile, [])
    .filter((group) => group.participants.some((participant) => participant.userId === req.currentUser.id))
    .map((group) => ({
      ...group,
      productName: products.find((product) => product.id === group.productId)?.name || 'Product',
      joined: true,
    })))
})

app.post('/api/products/:id/group-buys', requireRole('customer'), (req, res) => {
  const productId = Number(req.params.id)
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  if (!product.groupBuyEnabled || !product.sellerId) {
    return res.status(409).json({ message: 'This product is not available for group buying' })
  }
  const groups = readJson(groupBuysFile, [])
  const existing = groups.find((group) =>
    group.productId === productId && group.status === 'Active' && Date.parse(group.expiresAt) > Date.now() &&
    group.participants.some((participant) => participant.userId === req.currentUser.id),
  )
  if (existing) return res.json(existing)
  const now = new Date()
  const group = {
    id: crypto.randomUUID(),
    productId,
    sellerId: product.sellerId,
    status: 'Active',
    discountPercent: 15,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    participants: [{ userId: req.currentUser.id, joinedAt: now.toISOString(), orderId: null }],
  }
  groups.unshift(group)
  writeJson(groupBuysFile, groups)
  return res.status(201).json(group)
})

app.post('/api/group-buys/:id/join', requireRole('customer'), (req, res) => {
  const groups = readJson(groupBuysFile, [])
  const group = groups.find((item) => item.id === req.params.id)
  if (!group) return res.status(404).json({ message: 'Group buy not found' })
  if (Date.parse(group.expiresAt) <= Date.now() || !['Active', 'Ready'].includes(group.status)) {
    return res.status(409).json({ message: 'This group buy has expired or is no longer available' })
  }
  if (group.participants.some((participant) => participant.userId === req.currentUser.id)) {
    return res.json(group)
  }
  if (group.participants.length >= 3 || group.status === 'Ready') {
    return res.status(409).json({ message: 'This group already has three participants' })
  }
  group.participants.push({ userId: req.currentUser.id, joinedAt: new Date().toISOString(), orderId: null })
  if (group.participants.length === 3) group.status = 'Ready'
  writeJson(groupBuysFile, groups)
  return res.json(group)
})

app.post('/api/products/:id/questions', requireRole('customer'), (req, res) => {
  const productId = Number(req.params.id)
  const products = readJson(productsFile, fallbackProducts)
  if (!products.some((item) => item.id === productId)) return res.status(404).json({ message: 'Product not found' })
  const question = String(req.body.question || '').trim().slice(0, 1000)
  if (!question) return res.status(400).json({ message: 'Question cannot be empty' })
  const questions = readJson(questionsFile, [])
  const entry = {
    id: crypto.randomUUID(),
    productId,
    customerId: req.currentUser.id,
    customerName: req.currentUser.name,
    question,
    answer: '',
    answeredAt: null,
    createdAt: new Date().toISOString(),
  }
  questions.unshift(entry)
  writeJson(questionsFile, questions)
  return res.status(201).json(entry)
})

app.get('/api/campaigns', (_req, res) => {
  const now = Date.now()
  const activeSellerIds = new Set(readJson(usersFile, [])
    .filter((user) => user.role === 'seller' && user.status === 'Active')
    .map((user) => user.id))
  const products = readJson(productsFile, fallbackProducts)
    .filter((product) => !product.sellerId || activeSellerIds.has(product.sellerId))
  const campaigns = readJson(campaignsFile, [])
    .filter((campaign) => campaign.status === 'Active' &&
      Date.parse(campaign.startsAt) <= now && Date.parse(campaign.endsAt) > now)
    .map((campaign) => {
      const campaignProducts = campaign.productIds
        .map((id) => products.find((product) => product.id === id))
        .filter(Boolean)
      return { ...campaign, productIds: campaignProducts.map((product) => product.id), products: campaignProducts.map(withReviewSummary) }
    })
  return res.json(campaigns)
})

app.get('/api/bundles', (_req, res) => {
  const activeSellerIds = new Set(readJson(usersFile, [])
    .filter((user) => user.role === 'seller' && user.status === 'Active')
    .map((user) => user.id))
  const products = readJson(productsFile, fallbackProducts)
    .filter((product) => !product.sellerId || activeSellerIds.has(product.sellerId))
  const bundles = readJson(bundlesFile, defaultBundles)
    .filter((bundle) => bundle.status === 'Active')
    .map((bundle) => ({
      ...bundle,
      products: bundle.productIds.map((id) => products.find((item) => item.id === id)).filter(Boolean),
    }))
    .filter((bundle) => bundle.products.length === bundle.productIds.length)
  return res.json(bundles)
})

app.get('/api/pickup-points', (_req, res) => {
  const settings = readJson(settingsFile, {})
  return res.json(Array.isArray(settings.pickupPoints) ? settings.pickupPoints : defaultPickupPoints)
})

app.get('/api/store', (_req, res) => {
  const settings = readJson(settingsFile, {})
  res.json({
    storeName: settings.storeName,
    deliveryFee: settings.deliveryFee,
    freeDeliveryMinimum: settings.freeDeliveryMinimum,
    deliveryZones: getDeliveryZones(settings),
    categories: Array.isArray(settings.categories) ? settings.categories : defaultCategories,
    heroSlides: Array.isArray(settings.heroSlides) ? settings.heroSlides : defaultHeroSlides,
    openBoxDeliveryEnabled: settings.openBoxDeliveryEnabled !== false,
    maintenanceMode: settings.maintenanceMode === true,
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
  })
})

app.get('/api/vouchers', (_req, res) => {
  const now = Date.now()
  const vouchers = readJson(couponsFile, [])
    .filter((coupon) => coupon.status === 'Active' && coupon.claimRequired &&
      (!coupon.expiresAt || Date.parse(coupon.expiresAt) > now))
    .map(({ code, discountPercent, minimumSubtotal, expiresAt }) => ({ code, discountPercent, minimumSubtotal, expiresAt: expiresAt || null }))
  return res.json(vouchers)
})

app.get('/api/my/vouchers', requireRole('customer'), (req, res) => {
  const coupons = new Map(readJson(couponsFile, []).map((coupon) => [coupon.code, coupon]))
  const claims = readJson(vouchersFile, [])
    .filter((claim) => claim.userId === req.currentUser.id)
    .map((claim) => {
      const coupon = coupons.get(claim.code)
      const active = coupon?.status === 'Active' && (!coupon.expiresAt || Date.parse(coupon.expiresAt) > Date.now())
      return {
        ...claim,
        discountPercent: coupon?.discountPercent ?? null,
        minimumSubtotal: coupon?.minimumSubtotal ?? null,
        status: claim.redeemedAt ? 'Used' : active ? 'Available' : 'Unavailable',
      }
    })
    .reverse()
  return res.json(claims)
})

app.post('/api/my/vouchers/:code/claim', requireRole('customer'), (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase()
  const coupon = readJson(couponsFile, []).find((item) =>
    item.code === code && item.status === 'Active' && item.claimRequired &&
    (!item.expiresAt || Date.parse(item.expiresAt) > Date.now()),
  )
  if (!coupon) return res.status(404).json({ message: 'Voucher is no longer available' })
  const claims = readJson(vouchersFile, [])
  const existing = claims.find((claim) => claim.userId === req.currentUser.id && claim.code === code)
  if (existing) return res.status(409).json({ message: 'You already collected this voucher' })
  const claim = {
    id: crypto.randomUUID(),
    userId: req.currentUser.id,
    code,
    claimedAt: new Date().toISOString(),
    redeemedAt: null,
    orderId: null,
  }
  claims.push(claim)
  writeJson(vouchersFile, claims)
  return res.status(201).json({
    ...claim,
    discountPercent: coupon.discountPercent,
    minimumSubtotal: coupon.minimumSubtotal,
    status: 'Available',
  })
})

app.post('/api/coupons/validate', (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase()
  const subtotal = Number(req.body.subtotal)
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    return res.status(400).json({ message: 'A valid subtotal is required' })
  }
  const coupon = readJson(couponsFile, []).find((item) =>
    item.code === code && item.status === 'Active' &&
    (!item.expiresAt || Date.parse(item.expiresAt) > Date.now()),
  )
  if (!coupon) return res.status(404).json({ message: 'Coupon code is invalid or expired' })
  const session = getRequestSession(req)
  if (coupon.userId && coupon.userId !== session?.id) {
    return res.status(403).json({ message: 'This personal voucher belongs to another customer' })
  }
  if (coupon.claimRequired) {
    const claim = session?.role === 'customer' && readJson(vouchersFile, []).find((item) =>
      item.userId === session.id && item.code === coupon.code && !item.redeemedAt,
    )
    if (!claim) return res.status(403).json({ message: 'Collect this voucher before using it' })
  }
  if (subtotal < coupon.minimumSubtotal) {
    return res.status(400).json({ message: `Minimum order for this coupon is ৳${coupon.minimumSubtotal}` })
  }
  return res.json({
    code: coupon.code,
    discountPercent: coupon.discountPercent,
    discountAmount: Math.round(subtotal * coupon.discountPercent / 100),
  })
})

app.get('/api/coupons', (_req, res) => {
  const coupons = readJson(couponsFile, [])
    .filter((coupon) => coupon.status === 'Active' && !coupon.claimRequired &&
      (!coupon.expiresAt || Date.parse(coupon.expiresAt) > Date.now()))
    .map(({ code, discountPercent, minimumSubtotal }) => ({ code, discountPercent, minimumSubtotal }))
  res.json(coupons)
})

const allocateOrderAmount = (amount, groups) => {
  const totalWeight = groups.reduce((sum, group) => sum + group.subtotal, 0)
  const allocations = new Map()
  if (!totalWeight || amount <= 0) {
    groups.forEach((group) => allocations.set(group.key, 0))
    return allocations
  }
  const safeAmount = Math.round(amount)
  const shares = groups.map((group) => {
    const exactShare = safeAmount * group.subtotal / totalWeight
    const roundedDown = Math.floor(exactShare)
    allocations.set(group.key, roundedDown)
    return { key: group.key, remainder: exactShare - roundedDown }
  })
  let remainder = safeAmount - [...allocations.values()].reduce((sum, share) => sum + share, 0)
  shares.sort((left, right) => right.remainder - left.remainder)
  for (let index = 0; index < remainder; index += 1) {
    allocations.set(shares[index].key, allocations.get(shares[index].key) + 1)
  }
  return allocations
}

const buildSellerSubOrders = (order) => {
  const groupedItems = new Map()
  for (const item of order.items || []) {
    const sellerId = item.sellerId ? Number(item.sellerId) : null
    const key = sellerId === null ? 'platform' : String(sellerId)
    const group = groupedItems.get(key) || { key, sellerId, items: [], subtotal: 0 }
    group.items.push(item)
    group.subtotal += Number(item.price) * Number(item.quantity)
    groupedItems.set(key, group)
  }
  const groups = [...groupedItems.values()]
  const orderDiscount = Number(order.couponDiscount || 0) +
    Number(order.bundleDiscount || 0) +
    Number(order.pointsRedeemed || 0) +
    Number(order.giftCardAmount || 0)
  const discountAllocations = allocateOrderAmount(
    Math.min(orderDiscount, groups.reduce((sum, group) => sum + group.subtotal, 0)),
    groups,
  )
  const deliveryAllocations = allocateOrderAmount(Number(order.deliveryFee || 0), groups)
  return groups
    .filter((group) => group.sellerId !== null)
    .map((group) => {
      const discountAmount = discountAllocations.get(group.key) || 0
      const sellerSubtotal = Math.max(0, group.subtotal - discountAmount)
      const commissionPercent = group.subtotal
        ? group.items.reduce((sum, item) =>
          sum + Number(item.price) * Number(item.quantity) *
            Number(item.commissionPercent ?? defaultCommissionPercent), 0,
        ) / group.subtotal
        : 0
      const commissionAmount = Math.round(sellerSubtotal * commissionPercent / 100)
      return {
        id: `${order.id}-S${group.sellerId}`,
        sellerId: group.sellerId,
        items: group.items,
        status: order.status,
        paymentStatus: order.paymentStatus,
        statusHistory: [...(order.statusHistory || [])],
        grossSubtotal: group.subtotal,
        discountAmount,
        subtotal: sellerSubtotal,
        deliveryFee: deliveryAllocations.get(group.key) || 0,
        total: sellerSubtotal + (deliveryAllocations.get(group.key) || 0),
        commissionPercent: Number(commissionPercent.toFixed(2)),
        commissionAmount,
        sellerEarning: Math.max(0, sellerSubtotal - commissionAmount),
        createdAt: order.createdAt,
      }
    })
}

const ensureSellerSubOrders = (order) => {
  if (!Array.isArray(order.subOrders)) order.subOrders = buildSellerSubOrders(order)
  return order.subOrders
}

const orderHasConfirmedPayment = (order) =>
  order.paymentStatus === 'Paid' || order.subOrders?.some((subOrder) => subOrder.paymentStatus === 'Paid')

const getSellerWallet = (sellerId) => {
  const returns = readJson(returnsFile, [])
  const returnsByOrder = new Map(returns.map((returnRequest) => [returnRequest.orderId, returnRequest.status]))
  const earnedOrders = readJson(ordersFile, []).flatMap((order) => {
    if (order.status === 'Cancelled') return []
    const returnStatus = returnsByOrder.get(order.id)
    if (returnStatus === 'Completed') return []
    const isHeldForReturn = ['Requested', 'Approved', 'Disputed'].includes(returnStatus)
    return (Array.isArray(order.subOrders) ? order.subOrders : buildSellerSubOrders(order))
      .filter((subOrder) => subOrder.sellerId === sellerId && subOrder.status !== 'Cancelled')
      .map((subOrder) => ({
        id: `earning-${subOrder.id}`,
        type: subOrder.status === 'Delivered' && (subOrder.paymentStatus || order.paymentStatus) === 'Paid'
          ? 'earning'
          : 'order',
        title: `Order ${order.id}`,
        orderId: order.id,
        amount: Number(subOrder.sellerEarning || 0),
        status: isHeldForReturn
          ? 'On hold'
          : subOrder.status === 'Delivered' && (subOrder.paymentStatus || order.paymentStatus) === 'Paid'
            ? 'Available'
            : 'Pending',
        createdAt: subOrder.deliveredAt || order.deliveredAt || order.updatedAt || order.createdAt,
      }))
  })
  const payouts = readJson(payoutsFile, []).filter((payout) => payout.sellerId === sellerId)
  const pendingPayoutAmount = payouts
    .filter((payout) => payout.status === 'Pending')
    .reduce((sum, payout) => sum + payout.amount, 0)
  const paidOutAmount = payouts
    .filter((payout) => payout.status === 'Paid')
    .reduce((sum, payout) => sum + payout.amount, 0)
  const lifetimeEarnings = earnedOrders
    .filter((transaction) => transaction.status !== 'Pending')
    .reduce((sum, transaction) => sum + transaction.amount, 0)
  const heldAmount = earnedOrders
    .filter((transaction) => transaction.status === 'On hold')
    .reduce((sum, transaction) => sum + transaction.amount, 0)
  const pendingEarnings = earnedOrders
    .filter((transaction) => transaction.status === 'Pending')
    .reduce((sum, transaction) => sum + transaction.amount, 0)
  const payoutTransactions = payouts.map((payout) => ({
    id: payout.id,
    type: 'payout',
    title: `${payout.method} withdrawal`,
    amount: payout.amount,
    status: payout.status,
    reference: payout.reference || '',
    note: payout.adminNote || '',
    createdAt: payout.createdAt,
  }))
  return {
    lifetimeEarnings,
    pendingEarnings,
    heldAmount,
    availableBalance: Math.max(0, lifetimeEarnings - heldAmount - pendingPayoutAmount - paidOutAmount),
    pendingPayoutAmount,
    paidOutAmount,
    transactions: [...earnedOrders, ...payoutTransactions]
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)),
    payouts,
  }
}

const createOrderForRequest = (req, { paymentMethod = 'Cash on Delivery', status = 'Processing', paymentStatus = 'Unpaid' } = {}) => {
  const { customer, phone, items, address, couponCode } = req.body
  const products = readJson(productsFile, fallbackProducts)
  const allDigital = Array.isArray(items) && items.length > 0 && items.every((item) =>
    products.find((product) => product.id === Number(item?.id))?.digital === true,
  )
  const fulfillmentMethod = allDigital ? 'digital' : req.body.fulfillmentMethod || 'delivery'
  if (!['delivery', 'pickup', 'digital'].includes(fulfillmentMethod) ||
      (fulfillmentMethod === 'digital' && !allDigital)) {
    return { error: { status: 400, message: 'Choose a valid fulfillment method' } }
  }
  const settings = readJson(settingsFile, {})
  const deliveryAddress = String(address || '').trim()
  const availablePickupPoints = Array.isArray(settings.pickupPoints) ? settings.pickupPoints : defaultPickupPoints
  const pickupPoint = availablePickupPoints.find((point) => point.id === req.body.pickupPointId)
  const deliveryDate = String(req.body.deliveryDate || '')
  const deliveryWindow = String(req.body.deliveryWindow || '')
  const parsedDeliveryDate = new Date(`${deliveryDate}T00:00:00Z`)
  const hasValidDeliveryDate = Number.isFinite(parsedDeliveryDate.getTime()) &&
    parsedDeliveryDate.toISOString().slice(0, 10) === deliveryDate
  if (!customer || !phone || (fulfillmentMethod === 'delivery' && !deliveryAddress) ||
      (fulfillmentMethod === 'pickup' && !pickupPoint) || !Array.isArray(items) || items.length === 0) {
    return { error: { status: 400, message: 'Name, phone, valid delivery details and at least one item are required' } }
  }
  if (fulfillmentMethod === 'delivery' &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate) || !hasValidDeliveryDate ||
       deliveryDate <= addDaysToDhakaDate(0) ||
       deliveryDate > addDaysToDhakaDate(14) ||
       !deliveryWindows.includes(deliveryWindow))) {
    return { error: { status: 400, message: 'Choose a delivery date within 14 days and an available time slot' } }
  }
  const digitalCodes = readJson(digitalCodesFile, [])
  const offers = readJson(offersFile, [])
  const groupBuys = readJson(groupBuysFile, [])
  const sellers = readJson(usersFile, []).filter((user) => user.role === 'seller')
  const session = getRequestSession(req)
  const quantities = new Map()
  for (const item of items) {
    if (!item || typeof item !== 'object') {
      return { error: { status: 400, message: 'Invalid product in cart' } }
    }
    const id = Number(item.id)
    const quantity = Number(item.quantity || 1)
    if (!Number.isInteger(id) || !Number.isInteger(quantity) || quantity < 1) {
      return { error: { status: 400, message: 'Invalid product or quantity' } }
    }
    quantities.set(id, (quantities.get(id) || 0) + quantity)
  }
  const orderItems = []
  for (const [id, quantity] of quantities) {
    const product = products.find((item) => item.id === id)
    if (!product) return { error: { status: 400, message: 'A product in your cart is no longer available' } }
    const offerId = req.body.offerIds?.[String(id)]
    const acceptedOffer = offerId && offers.find((offer) =>
      offer.id === offerId && offer.productId === id && offer.buyerId === session?.id &&
      offer.status === 'Accepted' && !offer.orderId && Date.parse(offer.expiresAt) > Date.now(),
    )
    const groupBuyId = req.body.groupBuyIds?.[String(id)]
    const groupBuy = groupBuyId && groupBuys.find((group) =>
      group.id === groupBuyId && group.productId === id && group.status === 'Ready' &&
      Date.parse(group.expiresAt) > Date.now() &&
      group.participants.some((participant) => participant.userId === session?.id && !participant.orderId),
    )
    if (offerId && groupBuyId) {
      return { error: { status: 400, message: 'A product cannot use an offer and group-buy price together' } }
    }
    if (offerId && (!acceptedOffer || quantity !== 1)) {
      return { error: { status: 409, message: 'This accepted offer is invalid, expired, or for a different cart quantity' } }
    }
    if (groupBuyId && (!groupBuy || quantity !== 1 || !product.groupBuyEnabled)) {
      return { error: { status: 409, message: 'This group-buy discount is unavailable, expired, or already used' } }
    }
    const seller = product.sellerId ? sellers.find((item) => item.id === product.sellerId) : null
    if (product.sellerId && (!seller || seller.status !== 'Active')) {
      return { error: { status: 409, message: `${product.name} is no longer available from this seller` } }
    }
    if (seller?.vacationMode) {
      return { error: { status: 409, message: `${product.name} cannot be ordered while its seller is on vacation` } }
    }
    if (product.preOrderEnabled && paymentMethod !== 'SSLCOMMERZ') {
      return { error: { status: 400, message: 'Pre-orders require full online payment at booking' } }
    }
    if (product.digital && paymentMethod !== 'SSLCOMMERZ') {
      return { error: { status: 400, message: 'Digital products require full online payment for instant delivery' } }
    }
    if (product.digital && session?.role !== 'customer') {
      return { error: { status: 403, message: 'Sign in to purchase and access digital products' } }
    }
    if (product.preOrderEnabled && Number(product.preOrderReserved || 0) + quantity > Number(product.preOrderLimit || 0)) {
      return { error: { status: 409, message: `${product.name} has reached its pre-order limit` } }
    }
    if (!product.preOrderEnabled && !product.digital && Number.isFinite(product.stock) && product.stock < quantity) {
      return { error: { status: 409, message: `${product.name} does not have enough stock` } }
    }
    if (product.digital && digitalCodes.filter((code) =>
      code.productId === id && !code.reservedOrderId && !code.deliveredAt,
    ).length < quantity) {
      return { error: { status: 409, message: `${product.name} does not have enough digital codes available` } }
    }
    orderItems.push({
      id,
      name: product.name,
      price: acceptedOffer
        ? Number(acceptedOffer.acceptedPrice)
        : groupBuy ? Math.round(product.price * (100 - groupBuy.discountPercent) / 100) : product.price,
      quantity,
      image: product.image,
      sellerId: product.sellerId || null,
      commissionPercent: seller ? Number(seller.commissionPercent ?? defaultCommissionPercent) : 0,
      preOrder: Boolean(product.preOrderEnabled),
      digital: Boolean(product.digital),
      offerId: acceptedOffer?.id || null,
      groupBuyId: groupBuy?.id || null,
    })
  }
  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const voucherClaims = readJson(vouchersFile, [])
  const requestedBundleIds = [...new Set(Array.isArray(req.body.bundleIds) ? req.body.bundleIds.map(String) : [])]
  const bundles = readJson(bundlesFile, defaultBundles)
  let bundleDiscount = 0
  for (const bundleId of requestedBundleIds) {
    const bundle = bundles.find((item) => item.id === bundleId && item.status === 'Active')
    if (!bundle || !bundle.productIds.every((id) => orderItems.some((item) => item.id === id))) {
      return { error: { status: 400, message: 'A selected bundle is invalid or missing required products' } }
    }
    const bundleSubtotal = orderItems
      .filter((item) => bundle.productIds.includes(item.id))
      .reduce((sum, item) => sum + item.price * Math.min(item.quantity, 1), 0)
    bundleDiscount += Math.round(bundleSubtotal * bundle.discountPercent / 100)
  }
  bundleDiscount = Math.min(bundleDiscount, subtotal)
  let couponDiscount = 0
  if (couponCode) {
    const coupon = readJson(couponsFile, []).find((item) =>
      item.code === String(couponCode).toUpperCase() && item.status === 'Active' &&
      (!item.expiresAt || Date.parse(item.expiresAt) > Date.now()),
    )
    if (coupon?.userId && coupon.userId !== session?.id) {
      return { error: { status: 403, message: 'This personal voucher belongs to another customer' } }
    }
    if (!coupon || subtotal < coupon.minimumSubtotal) {
      return { error: { status: 400, message: 'Coupon code is invalid or expired' } }
    }
    if (coupon.claimRequired && (!session || session.role !== 'customer' || !voucherClaims.some((claim) =>
      claim.userId === session.id && claim.code === coupon.code && !claim.redeemedAt,
    ))) {
      return { error: { status: 403, message: 'Collect this voucher before using it' } }
    }
    couponDiscount = Math.round(subtotal * coupon.discountPercent / 100)
  }
  bundleDiscount = Math.min(bundleDiscount, Math.max(0, subtotal - couponDiscount))
  const freeDeliveryMinimum = Number(settings.freeDeliveryMinimum)
  const deliveryArea = String(req.body.deliveryArea || 'Other').trim()
  const deliveryZones = getDeliveryZones(settings)
  const deliveryZone = deliveryZones.find((zone) => zone.area.toLocaleLowerCase() === deliveryArea.toLocaleLowerCase())
  const openBoxDelivery = req.body.openBoxDelivery === true
  if (fulfillmentMethod === 'delivery' && !deliveryZone) {
    return { error: { status: 400, message: 'Choose a delivery area from the available list' } }
  }
  if (openBoxDelivery && (fulfillmentMethod !== 'delivery' || settings.openBoxDeliveryEnabled === false)) {
    return { error: { status: 400, message: 'Open-box delivery is not available for this order' } }
  }
  const deliveryFee = fulfillmentMethod === 'pickup' || fulfillmentMethod === 'digital' ||
      (Number.isFinite(freeDeliveryMinimum) && subtotal >= freeDeliveryMinimum)
    ? 0
    : Number(deliveryZone?.fee ?? settings.deliveryFee ?? 0)
  const pointsToRedeem = Number(req.body.pointsToRedeem || 0)
  if (!Number.isInteger(pointsToRedeem) || pointsToRedeem < 0) {
    return { error: { status: 400, message: 'Points redemption must be a non-negative whole number' } }
  }
  const loyalty = readJson(loyaltyFile, { balances: {}, transactions: [] })
  loyalty.giftBalances ||= {}
  const availablePoints = session?.role === 'customer' ? Number(loyalty.balances[session.id] || 0) : 0
  if (pointsToRedeem > availablePoints || (pointsToRedeem && session?.role !== 'customer')) {
    return { error: { status: 400, message: 'Not enough loyalty points to redeem' } }
  }
  if (pointsToRedeem > Math.max(0, subtotal - couponDiscount - bundleDiscount)) {
    return { error: { status: 400, message: 'Points cannot exceed the eligible order subtotal' } }
  }
  const giftCardAmount = Number(req.body.giftCardAmount || 0)
  const availableGiftBalance = session?.role === 'customer' ? Number(loyalty.giftBalances[session.id] || 0) : 0
  if (!Number.isInteger(giftCardAmount) || giftCardAmount < 0 ||
      giftCardAmount > availableGiftBalance ||
      giftCardAmount > Math.max(0, subtotal - couponDiscount - bundleDiscount - pointsToRedeem)) {
    return { error: { status: 400, message: 'Gift card amount exceeds your available balance or order subtotal' } }
  }
  const orders = readJson(ordersFile, [])
  const now = new Date().toISOString()
  const orderId = `BMS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
  const creatorStore = String(req.body.creatorSlug || '').trim()
    ? readJson(creatorStoresFile, []).find((store) =>
      store.slug === String(req.body.creatorSlug).trim() && store.status === 'Active' && store.userId !== session?.id,
    )
    : null
  const creatorProductSubtotal = creatorStore
    ? orderItems.filter((item) => creatorStore.productIds.includes(item.id))
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
    : 0
  const creatorCommissionBase = subtotal > 0
    ? Math.floor(creatorProductSubtotal * Math.max(0, subtotal - couponDiscount - bundleDiscount) / subtotal)
    : 0
  const order = {
    id: orderId,
    customer,
    phone: String(phone),
    customerEmail: session?.email || '',
    customerId: session?.id || null,
    items: orderItems,
    paymentMethod,
    paymentStatus,
    address: fulfillmentMethod === 'pickup' ? `${pickupPoint.name}, ${pickupPoint.address}` : deliveryAddress,
    fulfillmentMethod,
    deliveryArea: fulfillmentMethod === 'delivery' ? deliveryZone.area : '',
    openBoxDelivery,
    deliverySlot: fulfillmentMethod === 'delivery' ? { date: deliveryDate, window: deliveryWindow } : null,
    pickupPointId: pickupPoint?.id || null,
    pickupPointName: pickupPoint?.name || '',
    status,
    statusHistory: [{ status, createdAt: now }],
    subtotal,
    couponCode: couponCode || '',
    couponDiscount,
    bundleIds: requestedBundleIds,
    bundleDiscount,
    pointsRedeemed: pointsToRedeem,
    giftCardAmount,
    ...(creatorProductSubtotal > 0 ? {
      creator: {
        creatorId: creatorStore.userId,
        slug: creatorStore.slug,
        commissionPercent: 5,
        commissionAmount: Math.floor(creatorCommissionBase * 0.05),
      },
    } : {}),
    deliveryFee,
    total: subtotal - couponDiscount - bundleDiscount - pointsToRedeem - giftCardAmount + deliveryFee,
    giftDetails: req.body.giftDetails && typeof req.body.giftDetails === 'object' && !Array.isArray(req.body.giftDetails)
      ? {
          wrap: req.body.giftDetails.wrap === true,
          recipientName: String(req.body.giftDetails.recipientName || '').trim().slice(0, 100),
          message: String(req.body.giftDetails.message || '').trim().slice(0, 500),
        }
      : null,
    createdAt: now,
  }
  order.subOrders = buildSellerSubOrders(order)
  for (const item of orderItems) {
    if (!item.offerId) continue
    const offer = offers.find((entry) => entry.id === item.offerId)
    if (offer) {
      offer.status = 'Ordered'
      offer.orderId = order.id
      offer.orderedAt = now
    }
  }
  for (const item of orderItems) {
    if (!item.groupBuyId) continue
    const group = groupBuys.find((entry) => entry.id === item.groupBuyId)
    const participant = group?.participants.find((entry) => entry.userId === session?.id)
    if (participant) participant.orderId = order.id
    if (group?.participants.every((entry) => entry.orderId)) group.status = 'Completed'
  }
  for (const item of orderItems) {
    const product = products.find((productItem) => productItem.id === item.id)
    if (item.preOrder) {
      product.preOrderReserved = Number(product.preOrderReserved || 0) + item.quantity
    } else if (Number.isFinite(product.stock)) {
      product.stock -= item.quantity
    }
    if (item.digital) {
      let remaining = item.quantity
      for (const code of digitalCodes) {
        if (code.productId !== item.id || code.reservedOrderId || code.deliveredAt) continue
        code.reservedOrderId = order.id
        remaining -= 1
        if (!remaining) break
      }
    }
  }
  writeJson(productsFile, products)
  if (orderItems.some((item) => item.digital)) writeJson(digitalCodesFile, digitalCodes)
  if (orderItems.some((item) => item.offerId)) writeJson(offersFile, offers)
  if (orderItems.some((item) => item.groupBuyId)) writeJson(groupBuysFile, groupBuys)
  orders.unshift(order)
  writeJson(ordersFile, orders)
  if (couponCode) {
    const coupon = readJson(couponsFile, []).find((item) => item.code === String(couponCode).toUpperCase())
    if (coupon?.claimRequired) {
      const voucherClaim = voucherClaims.find((claim) =>
        claim.userId === session.id && claim.code === coupon.code && !claim.redeemedAt,
      )
      if (voucherClaim) {
        voucherClaim.redeemedAt = now
        voucherClaim.orderId = order.id
        writeJson(vouchersFile, voucherClaims)
      }
    }
  }
  if (pointsToRedeem || giftCardAmount) {
    if (pointsToRedeem) {
      loyalty.balances[session.id] = availablePoints - pointsToRedeem
      loyalty.transactions.push({ id: crypto.randomUUID(), userId: session.id, orderId: order.id, points: -pointsToRedeem, createdAt: now })
    }
    if (giftCardAmount) loyalty.giftBalances[session.id] = availableGiftBalance - giftCardAmount
    writeJson(loyaltyFile, loyalty)
  }
  return { order }
}

app.post('/api/orders', async (req, res) => {
  if (readJson(settingsFile, {}).maintenanceMode === true) {
    return res.status(503).json({ message: 'The store is temporarily unavailable for maintenance' })
  }
  if (req.body.paymentMethod && req.body.paymentMethod !== 'Cash on Delivery') {
    return res.status(400).json({ message: 'Online payments must be completed through the payment gateway' })
  }
  const result = createOrderForRequest(req, { paymentMethod: 'Cash on Delivery' })
  if (result.error) return res.status(result.error.status).json({ message: result.error.message })
  await sendPushToUser(result.order.customerId, {
    title: 'Order confirmed',
    body: `Order ${result.order.id} has been placed`,
    url: '/',
  })
  return res.status(201).json(result.order)
})

const releaseVoucherForOrder = (order) => {
  if (!order.customerId || !order.couponCode || orderHasConfirmedPayment(order)) return
  const claims = readJson(vouchersFile, [])
  const claim = claims.find((item) =>
    item.userId === order.customerId && item.code === order.couponCode && item.orderId === order.id,
  )
  if (!claim) return
  claim.redeemedAt = null
  claim.orderId = null
  writeJson(vouchersFile, claims)
}

const restoreFailedPaymentOrder = (orderId, paymentStatus) => {
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === orderId)
  if (!order || order.paymentStatus === 'Paid') return order
  const subOrders = ensureSellerSubOrders(order)
  if (!order.inventoryRestored) {
    const products = readJson(productsFile, fallbackProducts)
    for (const item of order.items) {
      const product = products.find((entry) => entry.id === item.id)
      if (!product) continue
      if (item.preOrder) {
        product.preOrderReserved = Math.max(0, Number(product.preOrderReserved || 0) - item.quantity)
      } else if (Number.isFinite(product.stock)) {
        product.stock += item.quantity
      }
    }
    writeJson(productsFile, products)
    if (order.items.some((item) => item.digital)) {
      const digitalCodes = readJson(digitalCodesFile, [])
      for (const code of digitalCodes) {
        if (code.reservedOrderId === order.id) delete code.reservedOrderId
      }
      writeJson(digitalCodesFile, digitalCodes)
    }
    order.inventoryRestored = true
  }
  if (!order.rewardsRestored && order.customerId) {
    const loyalty = readJson(loyaltyFile, { balances: {}, giftBalances: {}, transactions: [] })
    loyalty.giftBalances ||= {}
    if (order.pointsRedeemed) {
      loyalty.balances[order.customerId] = Number(loyalty.balances[order.customerId] || 0) + order.pointsRedeemed
      loyalty.transactions.push({ id: crypto.randomUUID(), userId: order.customerId, orderId: order.id, points: order.pointsRedeemed, createdAt: new Date().toISOString(), note: 'Payment failed; points restored' })
    }
    if (order.giftCardAmount) loyalty.giftBalances[order.customerId] = Number(loyalty.giftBalances[order.customerId] || 0) + order.giftCardAmount
    order.rewardsRestored = true
    writeJson(loyaltyFile, loyalty)
  }
  releaseVoucherForOrder(order)
  const offers = readJson(offersFile, [])
  let offersChanged = false
  for (const item of order.items) {
    const offer = offers.find((entry) => entry.id === item.offerId && entry.orderId === order.id)
    if (!offer) continue
    offer.status = 'Accepted'
    delete offer.orderId
    delete offer.orderedAt
    offersChanged = true
  }
  if (offersChanged) writeJson(offersFile, offers)
  const groupBuys = readJson(groupBuysFile, [])
  let groupBuysChanged = false
  for (const item of order.items) {
    const group = groupBuys.find((entry) => entry.id === item.groupBuyId)
    const participant = group?.participants.find((entry) => entry.orderId === order.id)
    if (!participant) continue
    participant.orderId = null
    if (group.status === 'Completed') group.status = 'Ready'
    groupBuysChanged = true
  }
  if (groupBuysChanged) writeJson(groupBuysFile, groupBuys)
  order.paymentStatus = paymentStatus
  order.status = 'Cancelled'
  order.statusHistory = [...(order.statusHistory || []), { status: order.status, createdAt: new Date().toISOString() }]
  for (const subOrder of subOrders) {
    subOrder.status = 'Cancelled'
    subOrder.paymentStatus = paymentStatus
    subOrder.updatedAt = new Date().toISOString()
    subOrder.statusHistory = [...(subOrder.statusHistory || []), { status: subOrder.status, createdAt: subOrder.updatedAt }]
  }
  writeJson(ordersFile, orders)
  return order
}

const validateSslCommerzTransaction = async (valId) => {
  const query = new URLSearchParams({
    val_id: valId,
    store_id: sslCommerzStoreId,
    store_passwd: sslCommerzStorePassword,
    format: 'json',
  })
  const response = await fetch(`${sslCommerzBaseUrl}/validator/api/validationserverAPI.php?${query}`)
  if (!response.ok) throw new Error(`SSLCOMMERZ validation returned ${response.status}`)
  return response.json()
}

const markPaymentSuccessful = async (valId, orderId, callbackToken) => {
  if (!valId || !orderId || !callbackToken) return { error: 'Payment validation details are missing' }
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === orderId)
  if (!order) return { error: 'Order not found' }
  const callbackTokenHash = crypto.createHash('sha256').update(callbackToken).digest('hex')
  const savedTokenHash = Buffer.from(order.callbackTokenHash || '', 'hex')
  const receivedTokenHash = Buffer.from(callbackTokenHash, 'hex')
  if (savedTokenHash.length !== receivedTokenHash.length || !crypto.timingSafeEqual(savedTokenHash, receivedTokenHash)) {
    return { error: 'Payment callback could not be authenticated' }
  }
  if (order.paymentStatus === 'Paid') return { order }
  const validation = await validateSslCommerzTransaction(valId)
  const amount = Number(validation.amount)
  if (!['VALID', 'VALIDATED'].includes(validation.status) ||
      validation.tran_id !== order.id ||
      validation.currency_type !== 'BDT' ||
      !Number.isFinite(amount) ||
      Math.abs(amount - order.total) > 0.01) {
    return { error: 'Payment could not be validated' }
  }
  const subOrders = ensureSellerSubOrders(order)
  const isDigitalOrder = order.items.length > 0 && order.items.every((item) => item.digital)
  order.paymentStatus = 'Paid'
  order.status = isDigitalOrder ? 'Delivered' : 'Processing'
  if (isDigitalOrder) order.deliveredAt = new Date().toISOString()
  order.statusHistory = [...(order.statusHistory || []), { status: order.status, createdAt: new Date().toISOString() }]
  if (order.items.some((item) => item.digital)) {
    const digitalCodes = readJson(digitalCodesFile, [])
    for (const code of digitalCodes) {
      if (code.reservedOrderId === order.id) code.deliveredAt = new Date().toISOString()
    }
    writeJson(digitalCodesFile, digitalCodes)
  }
  for (const subOrder of subOrders) {
    subOrder.status = isDigitalOrder ? 'Delivered' : 'Processing'
    subOrder.paymentStatus = 'Paid'
    subOrder.updatedAt = new Date().toISOString()
    subOrder.statusHistory = [...(subOrder.statusHistory || []), { status: subOrder.status, createdAt: subOrder.updatedAt }]
    if (isDigitalOrder) subOrder.deliveredAt = subOrder.updatedAt
  }
  if (isDigitalOrder) {
    awardLoyaltyForDeliveredOrder(order)
    awardCreatorCommissionForOrder(order)
  }
  writeJson(ordersFile, orders)
  return { order }
}

app.post('/api/payments/sslcommerz/init', async (req, res) => {
  if (readJson(settingsFile, {}).maintenanceMode === true) {
    return res.status(503).json({ message: 'The store is temporarily unavailable for maintenance' })
  }
  if (!sslCommerzStoreId || !sslCommerzStorePassword) {
    return res.status(503).json({ message: 'SSLCOMMERZ sandbox credentials are not configured on the server' })
  }
  const result = createOrderForRequest(req, {
    paymentMethod: 'SSLCOMMERZ',
    paymentStatus: 'Pending',
    status: 'Pending Payment',
  })
  if (result.error) return res.status(result.error.status).json({ message: result.error.message })
  const order = result.order
  if (order.total < 10 || order.total > 500000) {
    restoreFailedPaymentOrder(order.id, 'Failed')
    return res.status(400).json({ message: 'SSLCOMMERZ payments must be between BDT 10 and BDT 500,000' })
  }
  const callbackToken = crypto.randomBytes(32).toString('hex')
  order.callbackTokenHash = crypto.createHash('sha256').update(callbackToken).digest('hex')
  writeJson(ordersFile, readJson(ordersFile, []).map((item) => item.id === order.id ? order : item))
  const customerEmail = order.customerEmail || String(req.body.email || '')
  if (!customerEmail) {
    restoreFailedPaymentOrder(order.id, 'Failed')
    return res.status(400).json({ message: 'Email is required for online payment' })
  }
  const gatewayFields = new URLSearchParams({
    store_id: sslCommerzStoreId,
    store_passwd: sslCommerzStorePassword,
    total_amount: String(order.total),
    currency: 'BDT',
    tran_id: order.id,
    success_url: `${appUrl}/api/payments/sslcommerz/success`,
    fail_url: `${appUrl}/api/payments/sslcommerz/fail`,
    cancel_url: `${appUrl}/api/payments/sslcommerz/cancel`,
    ipn_url: `${appUrl}/api/payments/sslcommerz/ipn`,
    cus_name: String(order.customer).slice(0, 50),
    cus_email: customerEmail.slice(0, 50),
    cus_phone: String(order.phone).slice(0, 20),
    cus_add1: String(order.address || 'Digital delivery').slice(0, 50),
    cus_city: String(req.body.city || 'Dhaka').slice(0, 50),
    cus_country: 'Bangladesh',
    shipping_method: 'NO',
    product_name: order.items.map((item) => item.name).join(', ').slice(0, 200),
    product_category: 'Marketplace',
    product_profile: 'general',
    value_a: callbackToken,
  })
  try {
    const response = await fetch(`${sslCommerzBaseUrl}/gwprocess/v4/api.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: gatewayFields,
    })
    const gateway = await response.json()
    if (!response.ok || gateway.status !== 'SUCCESS' || !gateway.GatewayPageURL) {
      restoreFailedPaymentOrder(order.id, 'Failed')
      return res.status(502).json({ message: gateway.failedreason || 'SSLCOMMERZ could not start the payment session' })
    }
    return res.json({ orderId: order.id, gatewayUrl: gateway.GatewayPageURL })
  } catch (error) {
    restoreFailedPaymentOrder(order.id, 'Failed')
    console.error('Could not initialize SSLCOMMERZ payment:', error.message)
    return res.status(502).json({ message: 'Could not connect to SSLCOMMERZ sandbox' })
  }
})

const handleGatewayReturn = async (req, res, isSuccess) => {
  const payload = { ...req.query, ...req.body }
  const orderId = String(payload.tran_id || '')
  if (isSuccess) {
    try {
      const result = await markPaymentSuccessful(String(payload.val_id || ''), orderId, String(payload.value_a || ''))
      if (result.error) return res.redirect(303, `${appUrl}/?payment=failed&orderId=${encodeURIComponent(orderId)}`)
      return res.redirect(303, `${appUrl}/?payment=success&orderId=${encodeURIComponent(orderId)}`)
    } catch (error) {
      console.error('Could not validate SSLCOMMERZ payment:', error.message)
      return res.redirect(303, `${appUrl}/?payment=failed&orderId=${encodeURIComponent(orderId)}`)
    }
  }
  const order = readJson(ordersFile, []).find((item) => item.id === orderId)
  const tokenHash = crypto.createHash('sha256').update(String(payload.value_a || '')).digest('hex')
  const storedHash = Buffer.from(order?.callbackTokenHash || '', 'hex')
  const receivedHash = Buffer.from(tokenHash, 'hex')
  if (order && storedHash.length === receivedHash.length && crypto.timingSafeEqual(storedHash, receivedHash)) {
    restoreFailedPaymentOrder(orderId, payload.status === 'CANCELLED' ? 'Cancelled' : 'Failed')
  }
  return res.redirect(303, `${appUrl}/?payment=failed&orderId=${encodeURIComponent(orderId)}`)
}

app.all('/api/payments/sslcommerz/success', async (req, res) => handleGatewayReturn(req, res, true))
app.all('/api/payments/sslcommerz/fail', async (req, res) => handleGatewayReturn(req, res, false))
app.all('/api/payments/sslcommerz/cancel', async (req, res) => handleGatewayReturn(req, res, false))
app.post('/api/payments/sslcommerz/ipn', async (req, res) => {
  try {
    const result = await markPaymentSuccessful(
      String(req.body.val_id || ''),
      String(req.body.tran_id || ''),
      String(req.body.value_a || ''),
    )
    if (result.error) return res.status(400).json({ message: result.error })
    return res.json({ status: 'validated' })
  } catch (error) {
    console.error('Could not process SSLCOMMERZ IPN:', error.message)
    return res.status(502).json({ message: 'Payment notification validation failed' })
  }
})

app.get('/api/my/orders', requireRole('admin', 'customer'), (req, res) => {
  const orders = readJson(ordersFile, [])
  if (req.currentUser.role === 'admin') return res.json(orders)
  return res.json(orders.filter((order) => order.customerId === req.currentUser.id || order.customerEmail === req.currentUser.email))
})

app.get('/api/my/orders/:id/digital-delivery', requireRole('customer'), (req, res) => {
  const order = readJson(ordersFile, []).find((item) =>
    item.id === req.params.id &&
    (item.customerId === req.currentUser.id || item.customerEmail === req.currentUser.email),
  )
  if (!order) return res.status(404).json({ message: 'Order not found' })
  if (order.paymentStatus !== 'Paid') {
    return res.status(409).json({ message: 'Digital products are released after full payment is confirmed' })
  }
  const codes = readJson(digitalCodesFile, [])
    .filter((item) => item.reservedOrderId === order.id)
    .map(({ productId, code }) => ({
      product: order.items.find((item) => item.id === productId)?.name || 'Digital product',
      code,
    }))
  if (!codes.length) return res.status(404).json({ message: 'No digital delivery is available for this order' })
  return res.json({ orderId: order.id, codes })
})

app.get('/api/my/notifications', requireRole('customer'), (req, res) => {
  const orders = readJson(ordersFile, [])
    .filter((order) => order.customerId === req.currentUser.id)
    .flatMap((order) => (order.statusHistory || []).slice(-1).map((entry) => ({
      id: `${order.id}-${entry.createdAt}`,
      type: 'order',
      orderId: order.id,
      title: `Order ${order.id}: ${entry.status}`,
      createdAt: entry.createdAt,
    })))
  const alerts = readJson(alertsFile, [])
    .filter((alert) => alert.userId === req.currentUser.id && alert.triggeredAt)
    .map((alert) => ({
      id: alert.id,
      type: alert.type,
      productId: alert.productId,
      title: alert.message,
      createdAt: alert.triggeredAt,
    }))
  return res.json([...orders, ...alerts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
})

app.get('/api/my/addresses', requireRole('customer'), (req, res) => {
  res.json(readJson(addressesFile, []).filter((address) => address.userId === req.currentUser.id))
})

app.post('/api/my/addresses', requireRole('customer'), (req, res) => {
  const { name, phone, street, city, postalCode, isDefault } = req.body
  if (![name, phone, street, city].every((value) => String(value || '').trim())) {
    return res.status(400).json({ message: 'Name, phone, street and city are required' })
  }
  const addresses = readJson(addressesFile, [])
  const userAddresses = addresses.filter((address) => address.userId === req.currentUser.id)
  if (userAddresses.length >= 10) return res.status(400).json({ message: 'You can save up to 10 addresses' })
  const makeDefault = Boolean(isDefault) || userAddresses.length === 0
  const address = {
    id: crypto.randomUUID(),
    userId: req.currentUser.id,
    name: String(name).trim().slice(0, 100),
    phone: String(phone).trim().slice(0, 30),
    street: String(street).trim().slice(0, 250),
    city: String(city).trim().slice(0, 100),
    postalCode: String(postalCode || '').trim().slice(0, 20),
    isDefault: makeDefault,
    createdAt: new Date().toISOString(),
  }
  if (makeDefault) addresses.forEach((entry) => {
    if (entry.userId === req.currentUser.id) entry.isDefault = false
  })
  addresses.push(address)
  writeJson(addressesFile, addresses)
  return res.status(201).json(address)
})

app.delete('/api/my/addresses/:id', requireRole('customer'), (req, res) => {
  const addresses = readJson(addressesFile, [])
  const address = addresses.find((item) => item.id === req.params.id && item.userId === req.currentUser.id)
  if (!address) return res.status(404).json({ message: 'Address not found' })
  const updated = addresses.filter((item) => item.id !== address.id)
  if (address.isDefault) {
    const replacement = updated.find((item) => item.userId === req.currentUser.id)
    if (replacement) replacement.isDefault = true
  }
  writeJson(addressesFile, updated)
  return res.status(204).end()
})

app.get('/api/products/:id/reviews', (req, res) => {
  const productId = Number(req.params.id)
  const reviews = readJson(reviewsFile, []).filter((review) => review.productId === productId)
  const rating = reviews.length
    ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
    : 0
  return res.json({ reviews, rating, count: reviews.length })
})

app.post('/api/products/:id/reviews', requireRole('customer'), (req, res) => {
  const productId = Number(req.params.id)
  const rating = Number(req.body.rating)
  const comment = String(req.body.comment || '').trim()
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length > 1000) {
    return res.status(400).json({ message: 'Choose a 1-5 star rating and a comment under 1000 characters' })
  }
  const orders = readJson(ordersFile, [])
  const eligibleOrder = orders.find((order) =>
    order.customerId === req.currentUser.id &&
    order.status === 'Delivered' &&
    order.items.some((item) => item.id === productId),
  )
  if (!eligibleOrder) return res.status(403).json({ message: 'Only customers with a delivered purchase can review this product' })
  const reviews = readJson(reviewsFile, [])
  if (reviews.some((review) => review.productId === productId && review.userId === req.currentUser.id)) {
    return res.status(409).json({ message: 'You have already reviewed this product' })
  }
  const uploadedImage = saveImageDataUrl(req.body.imageData)
  if (uploadedImage.error) return res.status(400).json({ message: uploadedImage.error })
  const review = {
    id: crypto.randomUUID(),
    productId,
    sellerId: product.sellerId || null,
    userId: req.currentUser.id,
    customerName: req.currentUser.name,
    orderId: eligibleOrder.id,
    rating,
    comment,
    image: uploadedImage.image,
    verifiedPurchase: true,
    createdAt: new Date().toISOString(),
  }
  reviews.unshift(review)
  writeJson(reviewsFile, reviews)
  return res.status(201).json(review)
})

app.post('/api/my/wishlists', requireRole('customer'), (req, res) => {
  const productIds = [...new Set((Array.isArray(req.body.productIds) ? req.body.productIds : []).map(Number))]
  if (!productIds.length || productIds.length > 100) {
    return res.status(400).json({ message: 'Choose between 1 and 100 products to share' })
  }
  const products = readJson(productsFile, fallbackProducts)
  if (productIds.some((id) => !products.some((product) => product.id === id))) {
    return res.status(400).json({ message: 'A selected product is no longer available' })
  }
  const wishlists = readJson(wishlistsFile, [])
  const wishlist = {
    id: crypto.randomUUID(),
    customerId: req.currentUser.id,
    productIds,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  }
  wishlists.unshift(wishlist)
  writeJson(wishlistsFile, wishlists.slice(0, 1000))
  return res.status(201).json({ id: wishlist.id, expiresAt: wishlist.expiresAt })
})

app.get('/api/wishlists/:id', (req, res) => {
  const wishlist = readJson(wishlistsFile, []).find((item) => item.id === req.params.id)
  const expiresAt = new Date(wishlist?.expiresAt || '').getTime()
  if (!wishlist || !Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    return res.status(404).json({ message: 'This shared wishlist is unavailable or has expired' })
  }
  const products = readJson(productsFile, fallbackProducts)
  return res.json({
    id: wishlist.id,
    expiresAt: wishlist.expiresAt,
    products: wishlist.productIds
      .map((id) => products.find((product) => product.id === id))
      .filter(Boolean)
      .map(withReviewSummary),
  })
})

app.get('/api/sellers', (_req, res) => {
  const users = readJson(usersFile, []).filter((user) => user.role === 'seller' && user.status === 'Active')
  const products = readJson(productsFile, fallbackProducts)
  const reviews = readJson(reviewsFile, [])
  return res.json(users.map((seller) => {
    const sellerReviews = reviews.filter((review) => review.sellerId === seller.id)
    return {
      id: seller.id,
      name: seller.name,
      rating: sellerReviews.length ? Number((sellerReviews.reduce((sum, item) => sum + item.rating, 0) / sellerReviews.length).toFixed(1)) : 0,
      reviewCount: sellerReviews.length,
      productCount: products.filter((product) => product.sellerId === seller.id).length,
      vacationMode: Boolean(seller.vacationMode),
      mallVerified: Boolean(seller.mallVerified),
    }
  }))
})

app.get('/api/sellers/:id', (req, res) => {
  const seller = readJson(usersFile, []).find((user) => user.id === Number(req.params.id) && user.role === 'seller' && user.status === 'Active')
  if (!seller) return res.status(404).json({ message: 'Seller not found' })
  const products = readJson(productsFile, fallbackProducts).filter((product) => product.sellerId === seller.id)
  const reviews = readJson(reviewsFile, []).filter((review) => review.sellerId === seller.id)
  return res.json({
    id: seller.id,
    name: seller.name,
    rating: reviews.length ? Number((reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1)) : 0,
    reviewCount: reviews.length,
    vacationMode: Boolean(seller.vacationMode),
    mallVerified: Boolean(seller.mallVerified),
    storefrontTheme: storefrontThemes.includes(seller.storefrontTheme) ? seller.storefrontTheme : 'classic',
    storefrontTagline: String(seller.storefrontTagline || ''),
    products: products.map(withReviewSummary),
    reviews: reviews.slice(0, 20),
  })
})

app.get('/api/my/followed-shops', requireRole('customer'), (req, res) => {
  const follows = readJson(shopFollowsFile, []).filter((item) => item.customerId === req.currentUser.id)
  const users = readJson(usersFile, [])
  const products = readJson(productsFile, fallbackProducts)
  const campaigns = readJson(campaignsFile, [])
  return res.json(follows.flatMap((follow) => {
    const seller = users.find((item) => item.id === follow.sellerId && item.role === 'seller' && item.status === 'Active')
    if (!seller) return []
    const sellerProducts = products.filter((item) => item.sellerId === seller.id)
    const updates = sellerProducts
      .filter((item) => item.createdAt && Date.parse(item.createdAt) > Date.parse(follow.followedAt))
      .map((item) => ({ type: 'product', createdAt: item.createdAt, product: withReviewSummary(item) }))
    const offers = campaigns
      .filter((item) => item.status === 'Active' && Date.parse(item.endsAt) > Date.now())
      .flatMap((campaign) => campaign.productIds
        .filter((productId) => sellerProducts.some((product) => product.id === productId))
        .map((productId) => ({
          type: 'offer',
          createdAt: campaign.startsAt,
          title: campaign.title,
          product: withReviewSummary(sellerProducts.find((product) => product.id === productId)),
        })))
    return [{
      seller: { id: seller.id, name: seller.shopName || seller.name },
      followedAt: follow.followedAt,
      updates: [...updates, ...offers]
        .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)),
    }]
  }))
})

app.post('/api/sellers/:id/follow', requireRole('customer'), (req, res) => {
  const sellerId = Number(req.params.id)
  const seller = readJson(usersFile, []).find((item) =>
    item.id === sellerId && item.role === 'seller' && item.status === 'Active',
  )
  if (!seller) return res.status(404).json({ message: 'Seller not found' })
  const follows = readJson(shopFollowsFile, [])
  const existing = follows.find((item) => item.customerId === req.currentUser.id && item.sellerId === sellerId)
  if (existing) {
    writeJson(shopFollowsFile, follows.filter((item) => item !== existing))
    return res.json({ following: false, sellerId })
  }
  follows.unshift({ id: crypto.randomUUID(), customerId: req.currentUser.id, sellerId, followedAt: new Date().toISOString() })
  writeJson(shopFollowsFile, follows.slice(0, 10000))
  return res.json({ following: true, sellerId })
})

app.get('/api/my/seller-messages', requireRole('customer', 'seller'), (req, res) => {
  const conversations = readJson(sellerMessagesFile, [])
    .filter((item) => req.currentUser.role === 'customer'
      ? item.customerId === req.currentUser.id
      : item.sellerId === req.currentUser.id)
  return res.json(conversations)
})

app.post('/api/my/seller-messages', requireRole('customer'), async (req, res) => {
  const sellerId = Number(req.body.sellerId)
  const productId = Number(req.body.productId)
  const text = String(req.body.message || '').trim()
  const seller = readJson(usersFile, []).find((item) => item.id === sellerId && item.role === 'seller' && item.status === 'Active')
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId && item.sellerId === sellerId)
  if (!seller || !product) return res.status(404).json({ message: 'Choose a valid seller product' })
  if (!text || text.length > 1000) return res.status(400).json({ message: 'Message must contain 1 to 1000 characters' })
  const conversations = readJson(sellerMessagesFile, [])
  let conversation = conversations.find((item) =>
    item.customerId === req.currentUser.id && item.sellerId === sellerId && item.productId === productId,
  )
  const now = new Date().toISOString()
  if (!conversation) {
    conversation = {
      id: crypto.randomUUID(),
      customerId: req.currentUser.id,
      customerName: req.currentUser.name,
      sellerId,
      sellerName: seller.shopName || seller.name,
      productId,
      productName: product.name,
      messages: [],
      createdAt: now,
    }
    conversations.unshift(conversation)
  }
  conversation.messages.push({ id: crypto.randomUUID(), senderId: req.currentUser.id, senderRole: 'customer', text, createdAt: now })
  conversation.updatedAt = now
  writeJson(sellerMessagesFile, conversations.slice(0, 10000))
  await sendPushToUser(sellerId, {
    title: 'New buyer message',
    body: `${req.currentUser.name} asked about ${product.name}`,
    url: '/',
  })
  return res.status(201).json(conversation)
})

app.post('/api/my/seller-messages/:id/reply', requireRole('customer', 'seller'), async (req, res) => {
  const text = String(req.body.message || '').trim()
  if (!text || text.length > 1000) return res.status(400).json({ message: 'Message must contain 1 to 1000 characters' })
  const conversations = readJson(sellerMessagesFile, [])
  const conversation = conversations.find((item) => item.id === req.params.id)
  const isParticipant = conversation && (req.currentUser.role === 'customer'
    ? conversation.customerId === req.currentUser.id
    : conversation.sellerId === req.currentUser.id)
  if (!isParticipant) return res.status(404).json({ message: 'Conversation not found' })
  const now = new Date().toISOString()
  conversation.messages.push({
    id: crypto.randomUUID(),
    senderId: req.currentUser.id,
    senderRole: req.currentUser.role,
    text,
    createdAt: now,
  })
  conversation.updatedAt = now
  writeJson(sellerMessagesFile, conversations)
  await sendPushToUser(req.currentUser.role === 'seller' ? conversation.customerId : conversation.sellerId, {
    title: req.currentUser.role === 'seller' ? 'Seller replied' : 'New buyer message',
    body: `${conversation.productName}: ${text.slice(0, 120)}`,
    url: '/',
  })
  return res.json(conversation)
})

app.get('/api/seller/products', requireRole('seller', 'admin'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  return res.json(req.currentUser.role === 'admin'
    ? products.filter((product) => product.sellerId)
    : products.filter((product) => product.sellerId === req.currentUser.id))
})

app.get('/api/seller/products/:id/digital-codes', requireRole('seller', 'admin'), (req, res) => {
  const product = readJson(productsFile, fallbackProducts).find((item) =>
    item.id === Number(req.params.id) &&
    (req.currentUser.role === 'admin' || item.sellerId === req.currentUser.id),
  )
  if (!product) return res.status(404).json({ message: 'Product not found in your store' })
  if (!product.digital) return res.status(409).json({ message: 'Enable digital delivery for this product first' })
  const codes = readJson(digitalCodesFile, []).filter((item) => item.productId === product.id)
  return res.json({
    available: codes.filter((item) => !item.reservedOrderId && !item.deliveredAt).length,
    reserved: codes.filter((item) => item.reservedOrderId).length,
  })
})

app.post('/api/seller/products/:id/digital-codes', requireRole('seller', 'admin'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  const product = products.find((item) =>
    item.id === Number(req.params.id) &&
    (req.currentUser.role === 'admin' || item.sellerId === req.currentUser.id),
  )
  if (!product) return res.status(404).json({ message: 'Product not found in your store' })
  if (!product.digital) return res.status(409).json({ message: 'Enable digital delivery for this product first' })
  const submittedCodes = Array.isArray(req.body.codes)
    ? req.body.codes
    : String(req.body.codes || '').split(/\r?\n/u)
  const codesToAdd = submittedCodes.map((code) => String(code).trim()).filter(Boolean)
  if (!codesToAdd.length || codesToAdd.length > 200 ||
      codesToAdd.some((code) => code.length > 500) ||
      new Set(codesToAdd).size !== codesToAdd.length) {
    return res.status(400).json({ message: 'Add 1–200 unique codes, each no longer than 500 characters' })
  }
  const inventory = readJson(digitalCodesFile, [])
  if (codesToAdd.some((code) => inventory.some((item) => item.productId === product.id && item.code === code))) {
    return res.status(409).json({ message: 'A submitted code is already in this product inventory' })
  }
  const previousProduct = { ...product }
  inventory.push(...codesToAdd.map((code) => ({
    id: crypto.randomUUID(),
    productId: product.id,
    code,
    addedAt: new Date().toISOString(),
  })))
  product.stock = inventory.filter((item) =>
    item.productId === product.id && !item.reservedOrderId && !item.deliveredAt,
  ).length
  writeJson(digitalCodesFile, inventory)
  writeJson(productsFile, products)
  triggerProductAlerts(product, previousProduct)
  return res.status(201).json({ available: product.stock })
})

app.get('/api/seller/sponsored-listings', requireRole('seller'), (req, res) => {
  return res.json(readJson(sponsoredListingsFile, [])
    .filter((item) => item.sellerId === req.currentUser.id))
})

app.post('/api/seller/sponsored-listings', requireRole('seller'), (req, res) => {
  const productId = Number(req.body.productId)
  const days = Number(req.body.days)
  if (!Number.isInteger(productId) || !Number.isInteger(days) || days < 1 || days > 30) {
    return res.status(400).json({ message: 'Choose a product and a duration between 1 and 30 days' })
  }
  const product = readJson(productsFile, fallbackProducts).find((item) =>
    item.id === productId && item.sellerId === req.currentUser.id,
  )
  if (!product) return res.status(404).json({ message: 'You can only promote your own product' })
  const listings = readJson(sponsoredListingsFile, [])
  if (listings.some((item) =>
    item.productId === productId &&
    (['Pending Payment', 'Pending Review'].includes(item.status) ||
      (item.status === 'Active' && Date.parse(item.endsAt) > Date.now())),
  )) {
    return res.status(409).json({ message: 'This product already has a pending or active sponsored listing' })
  }
  const rate = Number(readJson(settingsFile, {}).sponsoredListingRatePerDay ?? 100)
  const listing = {
    id: crypto.randomUUID(),
    sellerId: req.currentUser.id,
    productId,
    productName: product.name,
    days,
    ratePerDay: rate,
    totalFee: rate * days,
    status: 'Pending Payment',
    paymentNote: 'Payment must be recorded by an admin after it is received outside BMS.',
    createdAt: new Date().toISOString(),
  }
  listings.unshift(listing)
  writeJson(sponsoredListingsFile, listings.slice(0, 10000))
  return res.status(201).json(listing)
})

app.get('/api/seller/products.csv', requireRole('seller', 'admin'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
    .filter((product) => product.sellerId && (req.currentUser.role === 'admin' || product.sellerId === req.currentUser.id))
  const columns = ['name', 'category', 'price', 'oldPrice', 'stock', 'image', 'description']
  const csv = [
    columns.join(','),
    ...products.map((product) => columns.map((column) => escapeCsvField(product[column])).join(',')),
  ].join('\r\n')
  res.type('text/csv; charset=utf-8')
  res.set('Content-Disposition', 'attachment; filename="bms-products.csv"')
  return res.send(`\uFEFF${csv}`)
})

app.post('/api/seller/products/import', requireRole('seller'), async (req, res) => {
  if (typeof req.body !== 'string' || !req.body.trim()) {
    return res.status(400).json({ message: 'Upload a non-empty CSV file' })
  }
  const parsed = parseCsv(req.body)
  if (parsed.error) return res.status(400).json({ message: parsed.error })
  const [headerRow, ...dataRows] = parsed.rows
  const headers = headerRow?.map((header) => header.trim())
  const requiredHeaders = ['name', 'category', 'price', 'oldPrice', 'stock', 'image']
  if (!headers || requiredHeaders.some((header) => !headers.includes(header)) || new Set(headers).size !== headers.length) {
    return res.status(400).json({ message: `CSV must contain these columns: ${requiredHeaders.join(', ')}` })
  }
  if (!dataRows.length || dataRows.length > 200) {
    return res.status(400).json({ message: 'CSV must contain between 1 and 200 product rows' })
  }
  const invalidRows = []
  const records = dataRows.map((row, index) => {
    if (row.length !== headers.length) {
      invalidRows.push(index + 2)
      return null
    }
    const values = Object.fromEntries(headers.map((header, column) => [header, row[column].trim()]))
    const price = Number(values.price)
    const oldPrice = Number(values.oldPrice)
    const stock = Number(values.stock)
    const validImage = values.image.startsWith('/api/uploads/') || (() => {
      try {
        return ['http:', 'https:'].includes(new URL(values.image).protocol)
      } catch {
        return false
      }
    })()
    if (!values.name || values.name.length > 150 || !values.category || values.category.length > 50 ||
        !Number.isFinite(price) || price <= 0 ||
        !Number.isFinite(oldPrice) || oldPrice < price ||
        !Number.isInteger(stock) || stock < 0 || !validImage) {
      invalidRows.push(index + 2)
      return null
    }
    return {
      name: values.name,
      category: values.category,
      price,
      oldPrice,
      stock,
      image: values.image,
      description: String(values.description || '').slice(0, 3000),
    }
  })
  if (invalidRows.length) {
    return res.status(400).json({ message: `Invalid product data on CSV row${invalidRows.length === 1 ? '' : 's'}: ${invalidRows.slice(0, 10).join(', ')}` })
  }
  const products = readJson(productsFile, fallbackProducts)
  let nextId = products.length ? Math.max(...products.map((product) => Number(product.id) || 0)) + 1 : 1
  const createdProducts = records.map((record) => ({
    id: nextId++,
    ...record,
    discount: Math.round(((record.oldPrice - record.price) / record.oldPrice) * 100),
    rating: 0,
    sellerId: req.currentUser.id,
    createdAt: new Date().toISOString(),
  }))
  products.push(...createdProducts)
  writeJson(productsFile, products)
  createdProducts.forEach((product) => recordPriceHistory(product.id, product.price))
  await notifyShopFollowers(req.currentUser.id, `${createdProducts.length} new products were added to the shop`)
  return res.status(201).json({ created: createdProducts.length, products: createdProducts })
})

app.get('/api/seller/settings', requireRole('seller'), (req, res) => {
  const seller = readJson(usersFile, []).find((item) => item.id === req.currentUser.id)
  return res.json({
    vacationMode: Boolean(seller?.vacationMode),
    storefrontTheme: storefrontThemes.includes(seller?.storefrontTheme) ? seller.storefrontTheme : 'classic',
    storefrontTagline: String(seller?.storefrontTagline || ''),
  })
})

app.patch('/api/seller/settings', requireRole('seller'), (req, res) => {
  const users = readJson(usersFile, [])
  const seller = users.find((item) => item.id === req.currentUser.id && item.role === 'seller')
  if (!seller) return res.status(404).json({ message: 'Seller not found' })
  if (req.body.vacationMode !== undefined) {
    if (typeof req.body.vacationMode !== 'boolean') {
      return res.status(400).json({ message: 'Vacation mode must be true or false' })
    }
    seller.vacationMode = req.body.vacationMode
  }
  if (req.body.storefrontTheme !== undefined) {
    if (!storefrontThemes.includes(req.body.storefrontTheme)) {
      return res.status(400).json({ message: 'Choose a valid storefront theme' })
    }
    seller.storefrontTheme = req.body.storefrontTheme
  }
  if (req.body.storefrontTagline !== undefined) {
    if (typeof req.body.storefrontTagline !== 'string' || req.body.storefrontTagline.length > 200) {
      return res.status(400).json({ message: 'Store tagline must be 200 characters or fewer' })
    }
    seller.storefrontTagline = req.body.storefrontTagline.trim()
  }
  if (req.body.vacationMode === undefined && req.body.storefrontTheme === undefined && req.body.storefrontTagline === undefined) {
    return res.status(400).json({ message: 'Provide a seller setting to update' })
  }
  writeJson(usersFile, users)
  const sessionEntry = [...sessions.entries()].find(([, user]) => user.id === seller.id)
  if (sessionEntry) sessions.set(sessionEntry[0], safeUser(seller))
  return res.json({
    vacationMode: Boolean(seller.vacationMode),
    storefrontTheme: storefrontThemes.includes(seller.storefrontTheme) ? seller.storefrontTheme : 'classic',
    storefrontTagline: String(seller.storefrontTagline || ''),
  })
})

app.get('/api/seller/questions', requireRole('seller'), (req, res) => {
  const sellerProducts = readJson(productsFile, fallbackProducts)
    .filter((item) => item.sellerId === req.currentUser.id)
  const productNames = new Map(sellerProducts.map((item) => [item.id, item.name]))
  return res.json(readJson(questionsFile, [])
    .filter((item) => productNames.has(item.productId))
    .map((item) => ({ ...item, productName: productNames.get(item.productId) })))
})

app.post('/api/seller/questions/:id/answer', requireRole('seller'), (req, res) => {
  const questions = readJson(questionsFile, [])
  const question = questions.find((item) => item.id === req.params.id)
  if (!question) return res.status(404).json({ message: 'Question not found' })
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === question.productId)
  if (!product || product.sellerId !== req.currentUser.id) {
    return res.status(403).json({ message: 'You can only answer questions about your products' })
  }
  const answer = String(req.body.answer || '').trim().slice(0, 1000)
  if (!answer) return res.status(400).json({ message: 'Answer cannot be empty' })
  question.answer = answer
  question.answeredAt = new Date().toISOString()
  writeJson(questionsFile, questions)
  return res.json(question)
})

app.get('/api/seller/orders', requireRole('seller', 'admin'), (req, res) => {
  const orders = readJson(ordersFile, [])
  const sellerOrders = orders.flatMap((order) => {
    const subOrders = Array.isArray(order.subOrders) ? order.subOrders : buildSellerSubOrders(order)
    return subOrders
      .filter((subOrder) => req.currentUser.role === 'admin' || subOrder.sellerId === req.currentUser.id)
      .map((subOrder) => ({
        ...subOrder,
        orderId: order.id,
        customer: order.customer,
        phone: order.phone,
        address: order.address,
        paymentMethod: order.paymentMethod,
        paymentStatus: subOrder.paymentStatus || order.paymentStatus,
        fulfillmentMethod: order.fulfillmentMethod,
        deliverySlot: order.deliverySlot,
      }))
  })
  return res.json(sellerOrders)
})

app.patch('/api/seller/orders/:orderId/status', requireRole('seller'), async (req, res) => {
  const allowedStatuses = ['Confirmed', 'Shipped', 'Delivered']
  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Choose Confirmed, Shipped, or Delivered' })
  }
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === req.params.orderId)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  const subOrder = ensureSellerSubOrders(order)
    .find((item) => item.sellerId === req.currentUser.id)
  if (!subOrder) return res.status(404).json({ message: 'Seller order not found' })
  if (order.paymentMethod !== 'Cash on Delivery' && (subOrder.paymentStatus || order.paymentStatus) !== 'Paid') {
    return res.status(409).json({ message: 'This online order cannot be processed before payment is confirmed' })
  }
  const transitions = {
    Processing: ['Confirmed', 'Shipped'],
    Confirmed: ['Shipped'],
    Shipped: ['Delivered'],
    Delivered: [],
  }
  if (req.body.status === subOrder.status) return res.json(subOrder)
  if (!transitions[subOrder.status]?.includes(req.body.status)) {
    return res.status(409).json({ message: `Order cannot move from ${subOrder.status} to ${req.body.status}` })
  }
  const now = new Date().toISOString()
  subOrder.status = req.body.status
  subOrder.updatedAt = now
  subOrder.statusHistory = [...(subOrder.statusHistory || []), { status: req.body.status, createdAt: now }]
  if (req.body.status === 'Delivered') subOrder.deliveredAt = now

  const activeSubOrders = order.subOrders.filter((item) => item.status !== 'Cancelled')
  const overallStatus = activeSubOrders.length
    ? activeSubOrders.every((item) => item.status === 'Delivered')
      ? 'Delivered'
      : activeSubOrders.some((item) => ['Shipped', 'Delivered'].includes(item.status))
        ? 'Shipped'
        : activeSubOrders.some((item) => item.status === 'Confirmed')
          ? 'Confirmed'
          : 'Processing'
    : 'Cancelled'
  const previousStatus = order.status
  if (overallStatus !== previousStatus) {
    order.status = overallStatus
    order.updatedAt = now
    order.statusHistory = [...(order.statusHistory || []), { status: overallStatus, createdAt: now }]
    if (overallStatus === 'Delivered') {
      order.deliveredAt = now
      if (previousStatus !== 'Delivered') awardLoyaltyForDeliveredOrder(order)
      awardCreatorCommissionForOrder(order)
    }
  }
  writeJson(ordersFile, orders)
  await sendPushToUser(order.customerId, {
    title: 'Order update',
    body: `Order ${order.id} is now ${order.status}`,
    url: '/',
  })
  return res.json({
    ...subOrder,
    orderId: order.id,
    customer: order.customer,
    phone: order.phone,
    address: order.address,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    fulfillmentMethod: order.fulfillmentMethod,
    deliverySlot: order.deliverySlot,
  })
})

app.get('/api/seller/wallet', requireRole('seller'), (req, res) => {
  return res.json(getSellerWallet(req.currentUser.id))
})

app.post('/api/seller/payouts', requireRole('seller'), (req, res) => {
  const amount = Number(req.body.amount)
  const method = String(req.body.method || '')
  const accountName = String(req.body.accountName || '').trim()
  const accountNumber = String(req.body.accountNumber || '').trim()
  if (!Number.isInteger(amount) || amount < 1) {
    return res.status(400).json({ message: 'Enter a whole amount greater than zero' })
  }
  if (!['bKash', 'Nagad', 'Bank'].includes(method)) {
    return res.status(400).json({ message: 'Choose bKash, Nagad, or Bank' })
  }
  if (!accountName || accountName.length > 100 || accountNumber.length < 5 || accountNumber.length > 100) {
    return res.status(400).json({ message: 'Enter a valid account holder name and payout account details' })
  }
  const wallet = getSellerWallet(req.currentUser.id)
  if (amount > wallet.availableBalance) {
    return res.status(400).json({ message: 'Withdrawal amount exceeds your available balance' })
  }
  const payouts = readJson(payoutsFile, [])
  const payout = {
    id: crypto.randomUUID(),
    sellerId: req.currentUser.id,
    sellerName: req.currentUser.name,
    amount,
    method,
    accountName,
    accountNumber,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  }
  payouts.unshift(payout)
  writeJson(payoutsFile, payouts)
  return res.status(201).json({ payout, wallet: getSellerWallet(req.currentUser.id) })
})

app.get('/api/seller/analytics', requireRole('seller'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
    .filter((product) => product.sellerId === req.currentUser.id)
  const orders = readJson(ordersFile, []).filter((order) => order.status !== 'Cancelled')
  const sellerItems = orders.flatMap((order) =>
    order.items
      .filter((item) => item.sellerId === req.currentUser.id)
      .map((item) => ({ ...item, paymentStatus: order.paymentStatus })),
  )
  const lowStockProducts = products
    .filter((product) => Number(product.stock) <= lowStockThreshold)
    .map(({ id, name, stock }) => ({ id, name, stock }))
  return res.json({
    productCount: products.length,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    orderCount: new Set(orders.filter((order) => order.items.some((item) => item.sellerId === req.currentUser.id)).map((order) => order.id)).size,
    unitsSold: sellerItems.reduce((sum, item) => sum + item.quantity, 0),
    grossSales: sellerItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    paidSales: sellerItems
      .filter((item) => item.paymentStatus === 'Paid')
      .reduce((sum, item) => sum + item.price * item.quantity, 0),
    estimatedCommission: sellerItems
      .filter((item) => item.paymentStatus === 'Paid')
      .reduce((sum, item) => sum + item.price * item.quantity * Number(item.commissionPercent ?? defaultCommissionPercent) / 100, 0),
  })
})

app.post('/api/seller/products', requireRole('seller'), async (req, res) => {
  const { name, category, price, oldPrice, stock, image } = req.body
  const parsedPrice = Number(price)
  const parsedOldPrice = Number(oldPrice)
  const parsedStock = Number(stock)
  const features = productFeatureFields(req.body)
  if (!name || !category || !Number.isFinite(parsedPrice) || parsedPrice <= 0 ||
      !Number.isFinite(parsedOldPrice) || parsedOldPrice < parsedPrice ||
      !Number.isInteger(parsedStock) || parsedStock < 0 || features.error) {
    if (features.error) return res.status(400).json({ message: features.error })
    return res.status(400).json({ message: 'Enter valid product details and stock values' })
  }
  const uploadedImage = saveImageDataUrl(req.body.imageData)
  if (uploadedImage.error) return res.status(400).json({ message: uploadedImage.error })
  const productImage = uploadedImage.image || String(image || '').trim()
  if (!productImage) return res.status(400).json({ message: 'Image URL or uploaded image is required' })
  const products = readJson(productsFile, fallbackProducts)
  const product = {
    id: products.length ? Math.max(...products.map((item) => item.id)) + 1 : 1,
    name: String(name).trim().slice(0, 150),
    category: String(category).trim().slice(0, 50),
    price: parsedPrice,
    oldPrice: parsedOldPrice,
    discount: Math.round(((parsedOldPrice - parsedPrice) / parsedOldPrice) * 100),
    rating: 0,
    stock: parsedStock,
    image: productImage,
    description: String(req.body.description || '').trim().slice(0, 3000),
    seoTitle: String(req.body.seoTitle || '').trim().slice(0, 150),
    seoDescription: String(req.body.seoDescription || '').trim().slice(0, 300),
    sellerId: req.currentUser.id,
    createdAt: new Date().toISOString(),
    ...features.fields,
  }
  products.push(product)
  writeJson(productsFile, products)
  recordPriceHistory(product.id, product.price)
  await notifyShopFollowers(req.currentUser.id, product.name)
  return res.status(201).json(product)
})

app.patch('/api/seller/products/:id', requireRole('seller'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  const product = products.find((item) => item.id === Number(req.params.id) && item.sellerId === req.currentUser.id)
  if (!product) return res.status(404).json({ message: 'Product not found in your store' })
  const previousProduct = { ...product }
  const price = req.body.price === undefined ? product.price : Number(req.body.price)
  const oldPrice = req.body.oldPrice === undefined ? product.oldPrice : Number(req.body.oldPrice)
  const stock = req.body.stock === undefined ? product.stock : Number(req.body.stock)
  const features = productFeatureFields(req.body, product)
  if (!Number.isFinite(price) || price <= 0 ||
      !Number.isFinite(oldPrice) || oldPrice < price ||
      !Number.isInteger(stock) || stock < 0 || features.error) {
    if (features.error) return res.status(400).json({ message: features.error })
    return res.status(400).json({ message: 'Enter valid price and stock values' })
  }
  product.price = price
  product.oldPrice = oldPrice
  product.discount = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0
  product.stock = stock
  Object.assign(product, features.fields)
  for (const [field, maxLength] of [['name', 150], ['description', 3000], ['seoTitle', 150], ['seoDescription', 300]]) {
    if (req.body[field] !== undefined) {
      if (typeof req.body[field] !== 'string' || (field === 'name' && !req.body[field].trim())) {
        return res.status(400).json({ message: `Enter a valid ${field}` })
      }
      product[field] = req.body[field].trim().slice(0, maxLength)
    }
  }
  writeJson(productsFile, products)
  if (price !== previousProduct.price) recordPriceHistory(product.id, price)
  triggerProductAlerts(product, previousProduct)
  return res.json(product)
})

app.get('/api/my/returns', requireRole('customer'), (req, res) => {
  res.json(readJson(returnsFile, []).filter((item) => item.customerId === req.currentUser.id))
})

app.get('/api/my/subscriptions', requireRole('customer'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  const subscriptions = readJson(subscriptionsFile, [])
    .filter((item) => item.customerId === req.currentUser.id)
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId)
      return { ...item, product: product ? withReviewSummary(product) : null }
    })
  return res.json(subscriptions)
})

app.post('/api/my/subscriptions', requireRole('customer'), (req, res) => {
  const productId = Number(req.body.productId)
  const frequency = String(req.body.frequency || '')
  const quantity = Number(req.body.quantity || 1)
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  if (!['weekly', 'monthly'].includes(frequency) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return res.status(400).json({ message: 'Choose a valid renewal frequency and quantity' })
  }
  const nextDueAt = new Date()
  if (frequency === 'weekly') nextDueAt.setDate(nextDueAt.getDate() + 7)
  else nextDueAt.setMonth(nextDueAt.getMonth() + 1)
  const subscriptions = readJson(subscriptionsFile, [])
  const subscription = {
    id: crypto.randomUUID(),
    customerId: req.currentUser.id,
    productId,
    quantity,
    frequency,
    status: 'Active',
    nextDueAt: nextDueAt.toISOString(),
    createdAt: new Date().toISOString(),
  }
  subscriptions.unshift(subscription)
  writeJson(subscriptionsFile, subscriptions)
  return res.status(201).json({ ...subscription, product })
})

app.delete('/api/my/subscriptions/:id', requireRole('customer'), (req, res) => {
  const subscriptions = readJson(subscriptionsFile, [])
  const subscription = subscriptions.find((item) => item.id === req.params.id && item.customerId === req.currentUser.id)
  if (!subscription) return res.status(404).json({ message: 'Subscription not found' })
  subscription.status = 'Cancelled'
  subscription.cancelledAt = new Date().toISOString()
  writeJson(subscriptionsFile, subscriptions)
  return res.json(subscription)
})

app.get('/api/my/warranty-claims', requireRole('customer'), (req, res) => {
  return res.json(readJson(warrantyClaimsFile, []).filter((item) => item.customerId === req.currentUser.id))
})

app.post('/api/my/warranty-claims', requireRole('customer'), (req, res) => {
  const orderId = String(req.body.orderId || '')
  const productId = Number(req.body.productId)
  const details = String(req.body.details || '').trim().slice(0, 1000)
  const order = readJson(ordersFile, []).find((item) => item.id === orderId && item.customerId === req.currentUser.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  if (order.status !== 'Delivered' || !order.items.some((item) => item.id === productId)) {
    return res.status(400).json({ message: 'A service request requires a delivered order containing that product' })
  }
  if (!details) return res.status(400).json({ message: 'Please describe the issue' })
  const claims = readJson(warrantyClaimsFile, [])
  if (claims.some((item) => item.orderId === orderId && item.productId === productId)) {
    return res.status(409).json({ message: 'A service request already exists for this item' })
  }
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  const claim = {
    id: crypto.randomUUID(),
    orderId,
    productId,
    productName: product?.name || `Product ${productId}`,
    customerId: req.currentUser.id,
    customerName: req.currentUser.name,
    details,
    status: 'Requested',
    createdAt: new Date().toISOString(),
  }
  claims.unshift(claim)
  writeJson(warrantyClaimsFile, claims)
  return res.status(201).json(claim)
})

app.post('/api/my/returns', requireRole('customer'), (req, res) => {
  const orderId = String(req.body.orderId || '')
  const reason = String(req.body.reason || '').trim().slice(0, 500)
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === orderId && item.customerId === req.currentUser.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  if (order.status !== 'Delivered') return res.status(400).json({ message: 'Only delivered orders can be returned' })
  const deliveredAt = order.deliveredAt || order.statusHistory?.findLast((entry) => entry.status === 'Delivered')?.createdAt || order.createdAt
  if (Date.now() - new Date(deliveredAt).getTime() > 30 * 24 * 60 * 60 * 1000) {
    return res.status(400).json({ message: 'The 30-day return window has ended' })
  }
  if (!reason) return res.status(400).json({ message: 'Please provide a return reason' })
  const returns = readJson(returnsFile, [])
  if (returns.some((item) => item.orderId === orderId)) return res.status(409).json({ message: 'A return request already exists for this order' })
  const returnRequest = {
    id: crypto.randomUUID(),
    orderId,
    customerId: req.currentUser.id,
    customerName: req.currentUser.name,
    reason,
    status: 'Requested',
    refundStatus: orderHasConfirmedPayment(order) ? 'Manual refund required' : 'Not applicable',
    createdAt: new Date().toISOString(),
    statusHistory: [{
      status: 'Requested',
      actorId: req.currentUser.id,
      actorName: req.currentUser.name,
      note: 'Return request submitted',
      createdAt: new Date().toISOString(),
    }],
    disputeMessages: [],
  }
  returns.unshift(returnRequest)
  writeJson(returnsFile, returns)
  return res.status(201).json(returnRequest)
})

app.post('/api/my/returns/:id/dispute', requireRole('customer'), (req, res) => {
  const returns = readJson(returnsFile, [])
  const returnRequest = returns.find((item) => item.id === req.params.id && item.customerId === req.currentUser.id)
  if (!returnRequest) return res.status(404).json({ message: 'Return request not found' })
  if (returnRequest.status !== 'Rejected') {
    return res.status(400).json({ message: 'You can dispute a rejected return request' })
  }
  if (returnRequest.disputeMessages?.length) {
    return res.status(409).json({ message: 'A dispute has already been submitted for this return' })
  }
  const message = String(req.body.message || '').trim()
  if (!message || message.length > 1000) {
    return res.status(400).json({ message: 'Enter a dispute message up to 1000 characters' })
  }
  const createdAt = new Date().toISOString()
  returnRequest.status = 'Disputed'
  returnRequest.disputeMessages = [{
    actorId: req.currentUser.id,
    actorName: req.currentUser.name,
    message,
    createdAt,
  }]
  returnRequest.statusHistory ||= []
  returnRequest.statusHistory.push({
    status: 'Disputed',
    actorId: req.currentUser.id,
    actorName: req.currentUser.name,
    note: message,
    createdAt,
  })
  writeJson(returnsFile, returns)
  return res.json(returnRequest)
})

const issueBirthdayVouchers = () => {
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const datePart = (type) => dateParts.find((part) => part.type === type)?.value
  const year = Number(datePart('year'))
  const month = Number(datePart('month'))
  const day = Number(datePart('day'))
  const users = readJson(usersFile, [])
  const coupons = readJson(couponsFile, [])
  const claims = readJson(vouchersFile, [])
  let changed = false
  for (const user of users) {
    if (!user.birthdayConsent || user.birthdayMonth !== month || user.birthdayDay !== day ||
        user.birthdayVoucherYear === year) continue
    const code = `BDAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    coupons.push({
      code,
      discountPercent: 10,
      minimumSubtotal: 0,
      status: 'Active',
      claimRequired: true,
      userId: user.id,
      birthdayYear: year,
      expiresAt,
    })
    claims.push({
      id: crypto.randomUUID(),
      userId: user.id,
      code,
      claimedAt: new Date().toISOString(),
      redeemedAt: null,
      orderId: null,
    })
    user.birthdayVoucherYear = year
    changed = true
    void sendPushToUser(user.id, {
      title: 'Your birthday voucher is ready',
      body: 'Use your 10% birthday voucher before it expires.',
      url: '/',
    })
  }
  if (changed) {
    writeJson(usersFile, users)
    writeJson(couponsFile, coupons)
    writeJson(vouchersFile, claims)
  }
}

const birthdayVoucherTimer = setInterval(() => {
  try {
    issueBirthdayVouchers()
  } catch (error) {
    console.error('Could not issue birthday vouchers:', error.message)
  }
}, 60 * 60 * 1000)
birthdayVoucherTimer.unref()

app.get('/api/my/birthday', requireRole('customer'), (req, res) => {
  const user = readJson(usersFile, []).find((item) => item.id === req.currentUser.id)
  return res.json({
    consent: Boolean(user?.birthdayConsent),
    month: user?.birthdayConsent ? user.birthdayMonth : null,
    day: user?.birthdayConsent ? user.birthdayDay : null,
  })
})

app.put('/api/my/birthday', requireRole('customer'), (req, res) => {
  const users = readJson(usersFile, [])
  const user = users.find((item) => item.id === req.currentUser.id)
  if (!user) return res.status(404).json({ message: 'Customer account not found' })
  if (req.body.consent !== true) {
    delete user.birthdayConsent
    delete user.birthdayMonth
    delete user.birthdayDay
    delete user.birthdayConsentAt
    writeJson(usersFile, users)
    return res.json({ consent: false, month: null, day: null })
  }
  const month = Number(req.body.month)
  const day = Number(req.body.day)
  const validDate = Number.isInteger(month) && Number.isInteger(day) &&
    month >= 1 && month <= 12 && day >= 1 &&
    day <= new Date(Date.UTC(2000, month, 0)).getUTCDate()
  if (!validDate) return res.status(400).json({ message: 'Choose a valid birthday month and day' })
  user.birthdayConsent = true
  user.birthdayMonth = month
  user.birthdayDay = day
  user.birthdayConsentAt = new Date().toISOString()
  writeJson(usersFile, users)
  issueBirthdayVouchers()
  return res.json({ consent: true, month, day })
})

app.get('/api/my/creator-store', requireRole('customer'), (req, res) => {
  const store = readJson(creatorStoresFile, []).find((item) => item.userId === req.currentUser.id)
  const attributedOrders = readJson(ordersFile, []).filter((order) => order.creator?.creatorId === req.currentUser.id)
  return res.json({
    store: store || null,
    commissionPercent: 5,
    earnedCommission: attributedOrders.filter((order) => order.creatorCommissionAwarded)
      .reduce((sum, order) => sum + Number(order.creator.commissionAmount || 0), 0),
    pendingCommission: attributedOrders.filter((order) =>
      !order.creatorCommissionAwarded && order.status !== 'Cancelled' && !['Failed', 'Cancelled'].includes(order.paymentStatus),
    )
      .reduce((sum, order) => sum + Number(order.creator.commissionAmount || 0), 0),
    attributedOrderCount: attributedOrders.length,
  })
})

app.put('/api/my/creator-store', requireRole('customer'), (req, res) => {
  const slug = String(req.body.slug || '').trim().toLowerCase()
  const displayName = String(req.body.displayName || '').trim().slice(0, 80)
  const productIds = [...new Set(Array.isArray(req.body.productIds)
    ? req.body.productIds.map(Number).filter(Number.isInteger)
    : [])]
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/u.test(slug) || !displayName || !productIds.length || productIds.length > 30) {
    return res.status(400).json({ message: 'Enter a valid storefront name, 3-30 character link, and select 1-30 products' })
  }
  const products = readJson(productsFile, fallbackProducts)
  const activeSellerIds = new Set(readJson(usersFile, []).filter((user) =>
    user.role === 'seller' && user.status === 'Active',
  ).map((user) => user.id))
  const validProductIds = new Set(products
    .filter((product) => !product.sellerId || activeSellerIds.has(product.sellerId))
    .map((product) => product.id))
  if (productIds.some((id) => !validProductIds.has(id))) {
    return res.status(400).json({ message: 'One or more selected products are unavailable' })
  }
  const stores = readJson(creatorStoresFile, [])
  if (stores.some((store) => store.slug === slug && store.userId !== req.currentUser.id)) {
    return res.status(409).json({ message: 'That creator storefront link is already in use' })
  }
  const existing = stores.find((store) => store.userId === req.currentUser.id)
  const store = {
    ...(existing || {}),
    userId: req.currentUser.id,
    slug,
    displayName,
    productIds,
    status: 'Active',
    updatedAt: new Date().toISOString(),
    createdAt: existing?.createdAt || new Date().toISOString(),
  }
  const updatedStores = existing
    ? stores.map((item) => item.userId === req.currentUser.id ? store : item)
    : [store, ...stores]
  writeJson(creatorStoresFile, updatedStores)
  return res.json(store)
})

app.get('/api/creators/:slug', (req, res) => {
  const store = readJson(creatorStoresFile, []).find((item) => item.slug === req.params.slug && item.status === 'Active')
  if (!store) return res.status(404).json({ message: 'Creator storefront not found' })
  const activeSellerIds = new Set(readJson(usersFile, []).filter((user) =>
    user.role === 'seller' && user.status === 'Active',
  ).map((user) => user.id))
  const products = readJson(productsFile, fallbackProducts)
    .filter((product) => store.productIds.includes(product.id) && (!product.sellerId || activeSellerIds.has(product.sellerId)))
    .map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      image: product.image,
      price: product.price,
      oldPrice: product.oldPrice,
      discount: product.discount,
      rating: product.rating,
      stock: product.stock,
      digital: Boolean(product.digital),
      preOrderEnabled: Boolean(product.preOrderEnabled),
      preOrderAvailable: product.preOrderEnabled ? Math.max(0, Number(product.preOrderLimit || 0) - Number(product.preOrderReserved || 0)) : 0,
    }))
  return res.json({ displayName: store.displayName, slug: store.slug, products })
})

app.get('/api/my/loyalty', requireRole('customer'), (req, res) => {
  issueBirthdayVouchers()
  const users = readJson(usersFile, [])
  const user = users.find((item) => item.id === req.currentUser.id)
  if (user && !user.referralCode) {
    user.referralCode = createReferralCode()
    writeJson(usersFile, users)
  }
  const loyalty = readJson(loyaltyFile, { balances: {}, giftBalances: {}, transactions: [] })
  return res.json({
    points: Number(loyalty.balances[req.currentUser.id] || 0),
    giftBalance: Number(loyalty.giftBalances?.[req.currentUser.id] || 0),
    referralCode: user?.referralCode || '',
    referrals: users.filter((item) => item.referredBy === req.currentUser.id).length,
    birthdayConsent: Boolean(user?.birthdayConsent),
    transactions: loyalty.transactions.filter((item) => item.userId === req.currentUser.id).slice(-20).reverse(),
  })
})

app.post('/api/gift-cards/redeem', requireRole('customer'), (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase()
  const giftCards = readJson(giftCardsFile, [])
  const card = giftCards.find((item) => item.code === code && !item.redeemedBy && item.status === 'Active')
  if (!card || (card.expiresAt && Date.now() >= new Date(card.expiresAt).getTime())) {
    return res.status(404).json({ message: 'Gift card is invalid, expired or already used' })
  }
  card.redeemedBy = req.currentUser.id
  card.redeemedAt = new Date().toISOString()
  const loyalty = readJson(loyaltyFile, { balances: {}, giftBalances: {}, transactions: [] })
  loyalty.giftBalances ||= {}
  loyalty.giftBalances[req.currentUser.id] = Number(loyalty.giftBalances[req.currentUser.id] || 0) + card.amount
  loyalty.transactions.push({ id: crypto.randomUUID(), userId: req.currentUser.id, points: 0, giftCredit: card.amount, createdAt: card.redeemedAt })
  writeJson(giftCardsFile, giftCards)
  writeJson(loyaltyFile, loyalty)
  return res.json({ giftBalance: loyalty.giftBalances[req.currentUser.id] })
})

app.get('/api/my/alerts', requireRole('customer'), (req, res) => {
  res.json(readJson(alertsFile, []).filter((alert) => alert.userId === req.currentUser.id))
})

app.post('/api/my/alerts', requireRole('customer'), (req, res) => {
  const productId = Number(req.body.productId)
  const type = String(req.body.type || '')
  const targetPrice = type === 'price' ? Number(req.body.targetPrice) : null
  const product = readJson(productsFile, fallbackProducts).find((item) => item.id === productId)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  if (!['price', 'stock'].includes(type) || (type === 'price' && (!Number.isFinite(targetPrice) || targetPrice <= 0 || targetPrice >= product.price))) {
    return res.status(400).json({ message: 'Provide a valid alert type and target price below the current price' })
  }
  const alerts = readJson(alertsFile, [])
  const existing = alerts.find((alert) => alert.userId === req.currentUser.id && alert.productId === productId && alert.type === type)
  if (existing) {
    existing.targetPrice = targetPrice
    existing.triggeredAt = null
    existing.createdAt = new Date().toISOString()
    writeJson(alertsFile, alerts)
    return res.json(existing)
  }
  const alert = { id: crypto.randomUUID(), userId: req.currentUser.id, productId, type, targetPrice, triggeredAt: null, createdAt: new Date().toISOString() }
  alerts.push(alert)
  writeJson(alertsFile, alerts)
  return res.status(201).json(alert)
})

app.delete('/api/my/alerts/:id', requireRole('customer'), (req, res) => {
  const alerts = readJson(alertsFile, [])
  const alert = alerts.find((item) => item.id === req.params.id && item.userId === req.currentUser.id)
  if (!alert) return res.status(404).json({ message: 'Alert not found' })
  writeJson(alertsFile, alerts.filter((item) => item.id !== alert.id))
  return res.status(204).end()
})

const awardLoyaltyForDeliveredOrder = (order) => {
  if (order.pointsAwarded || !order.customerId) return
  const earnedPoints = Math.floor(Number(order.total || 0) / 100)
  const users = readJson(usersFile, [])
  const customer = users.find((user) => user.id === order.customerId)
  const loyalty = readJson(loyaltyFile, { balances: {}, giftBalances: {}, transactions: [] })
  if (earnedPoints > 0) {
    loyalty.balances[order.customerId] = Number(loyalty.balances[order.customerId] || 0) + earnedPoints
    loyalty.transactions.push({ id: crypto.randomUUID(), userId: order.customerId, orderId: order.id, points: earnedPoints, createdAt: new Date().toISOString() })
  }
  order.pointsAwarded = true
  if (customer?.referredBy && !customer.referralRewarded) {
    loyalty.balances[customer.referredBy] = Number(loyalty.balances[customer.referredBy] || 0) + 100
    loyalty.transactions.push({ id: crypto.randomUUID(), userId: customer.referredBy, referredUserId: customer.id, orderId: order.id, points: 100, createdAt: new Date().toISOString() })
    customer.referralRewarded = true
    writeJson(usersFile, users)
  }
  writeJson(loyaltyFile, loyalty)
}

const awardCreatorCommissionForOrder = (order) => {
  if (!order.creator || order.creatorCommissionAwarded ||
      order.paymentStatus !== 'Paid' || order.status !== 'Delivered') return
  const loyalty = readJson(loyaltyFile, { balances: {}, giftBalances: {}, transactions: [] })
  loyalty.giftBalances ||= {}
  const creatorId = order.creator.creatorId
  const amount = Number(order.creator.commissionAmount)
  if (!Number.isInteger(amount) || amount <= 0) return
  loyalty.giftBalances[creatorId] = Number(loyalty.giftBalances[creatorId] || 0) + amount
  loyalty.transactions.push({
    id: crypto.randomUUID(),
    userId: creatorId,
    orderId: order.id,
    giftCredit: amount,
    creatorCommission: true,
    createdAt: new Date().toISOString(),
    note: `Creator commission (${order.creator.commissionPercent}%)`,
  })
  order.creatorCommissionAwarded = true
  order.creatorCommissionPaidAt = new Date().toISOString()
  writeJson(loyaltyFile, loyalty)
}

const triggerProductAlerts = (product, previousProduct) => {
  const alerts = readJson(alertsFile, [])
  let changed = false
  for (const alert of alerts) {
    if (alert.productId !== product.id || alert.triggeredAt) continue
    const triggered = alert.type === 'price'
      ? product.price <= alert.targetPrice && product.price < previousProduct.price
      : Number(previousProduct.stock) <= 0 && Number(product.stock) > 0
    if (triggered) {
      alert.triggeredAt = new Date().toISOString()
      alert.message = alert.type === 'price' ? 'Your price target was reached' : 'This product is back in stock'
      changed = true
    }
  }
  if (changed) writeJson(alertsFile, alerts)
}

app.get('/api/orders/track', (req, res) => {
  const { id, phone } = req.query
  const normalizedPhone = String(phone || '').replace(/\D/g, '')
  if (!id || !normalizedPhone) return res.status(400).json({ message: 'Order ID and phone are required' })
  const order = readJson(ordersFile, []).find((item) =>
    item.id.toLowerCase() === String(id).toLowerCase() &&
    String(item.phone || '').replace(/\D/g, '') === normalizedPhone,
  )
  if (!order) return res.status(404).json({ message: 'Order not found. Check your order ID and phone number.' })
  return res.json({
    id: order.id,
    status: order.status,
    total: order.total,
    createdAt: order.createdAt,
    statusHistory: order.statusHistory || [{ status: order.status, createdAt: order.createdAt }],
    deliverySlot: order.deliverySlot || null,
    courier: order.courier ? {
      provider: order.courier.provider,
      trackingCode: order.courier.trackingCode,
      status: order.courier.status,
    } : null,
    items: order.items.map(({ name, quantity }) => ({ name, quantity })),
  })
})

app.get('/api/chat/:conversationId', (req, res) => {
  const conversations = readJson(chatsFile, [])
  const conversation = conversations.find((item) => item.id === req.params.conversationId)
  res.json(conversation || { id: req.params.conversationId, customer: 'Guest', messages: [] })
})

app.post('/api/chat/:conversationId', (req, res) => {
  const message = String(req.body.message || '').trim()
  if (!message) return res.status(400).json({ message: 'Message cannot be empty' })
  if (message.length > 1000) return res.status(400).json({ message: 'Message must be under 1000 characters' })
  const conversations = readJson(chatsFile, [])
  let conversation = conversations.find((item) => item.id === req.params.conversationId)
  if (!conversation) {
    conversation = { id: req.params.conversationId, customer: String(req.body.customer || 'Guest').slice(0, 100), status: 'Open', escalated: false, messages: [] }
    conversations.unshift(conversation)
  }
  if (!Array.isArray(conversation.messages)) conversation.messages = []
  conversation.messages.push({
    id: crypto.randomUUID(),
    sender: 'customer',
    text: message,
    createdAt: new Date().toISOString(),
  })
  if (!conversation.escalated) {
    conversation.messages.push({
      id: crypto.randomUUID(),
      sender: 'bot',
      text: getChatbotReply(message, req.body.language === 'bn' ? 'bn' : 'en'),
      createdAt: new Date().toISOString(),
    })
  }
  conversation.updatedAt = new Date().toISOString()
  writeJson(chatsFile, conversations)
  return res.status(201).json(conversation)
})

app.post('/api/chat/:conversationId/escalate', (req, res) => {
  const conversations = readJson(chatsFile, [])
  const conversation = conversations.find((item) => item.id === req.params.conversationId)
  if (!conversation) return res.status(404).json({ message: 'Send a message before requesting human support' })
  if (conversation.escalated) return res.status(409).json({ message: 'This conversation is already waiting for human support' })
  conversation.escalated = true
  conversation.status = 'Waiting for support'
  conversation.updatedAt = new Date().toISOString()
  conversation.messages.push({
    id: crypto.randomUUID(),
    sender: 'bot',
    text: 'Your conversation has been sent to the BMS support team. A support agent can reply in this chat.',
    createdAt: conversation.updatedAt,
  })
  writeJson(chatsFile, conversations)
  return res.json(conversation)
})

app.get('/api/admin/users', requireRole('admin'), (_req, res) => {
  const users = readJson(usersFile, [])
  res.json(users.map(safeUser))
})

const summarizeVendor = (seller) => {
  const products = readJson(productsFile, fallbackProducts)
    .filter((product) => product.sellerId === seller.id)
  const orders = readJson(ordersFile, []).filter((order) => order.status !== 'Cancelled')
  const sellerItems = orders.flatMap((order) =>
    order.items
      .filter((item) => item.sellerId === seller.id)
      .map((item) => ({ ...item, paymentStatus: order.paymentStatus })),
  )
  const commissionPercent = Number(seller.commissionPercent ?? defaultCommissionPercent)
  return {
    id: seller.id,
    name: seller.name,
    email: seller.email,
    status: seller.status,
    commissionPercent,
    mallVerified: Boolean(seller.mallVerified),
    productCount: products.length,
    orderCount: new Set(orders.filter((order) => order.items.some((item) => item.sellerId === seller.id)).map((order) => order.id)).size,
    grossSales: sellerItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    paidSales: sellerItems
      .filter((item) => item.paymentStatus === 'Paid')
      .reduce((sum, item) => sum + item.price * item.quantity, 0),
    estimatedCommission: sellerItems
      .filter((item) => item.paymentStatus === 'Paid')
      .reduce((sum, item) => sum + item.price * item.quantity * Number(item.commissionPercent ?? commissionPercent) / 100, 0),
  }
}

app.get('/api/admin/vendors', requireRole('admin'), (_req, res) => {
  const vendors = readJson(usersFile, [])
    .filter((user) => user.role === 'seller' && (!user.approvalStatus || user.approvalStatus === 'approved'))
    .map(summarizeVendor)
  return res.json(vendors)
})

app.get('/api/admin/vendor-applications', requireRole('admin'), (_req, res) => {
  const applications = readJson(usersFile, [])
    .filter((user) => user.role === 'seller' && user.approvalStatus === 'pending')
    .map(safeUser)
  return res.json(applications)
})

app.get('/api/admin/vendor-applications/:id/kyc', requireRole('admin'), (req, res) => {
  const seller = readJson(usersFile, []).find((user) =>
    user.id === Number(req.params.id) && user.role === 'seller',
  )
  if (!seller?.kyc?.filename) return res.status(404).json({ message: 'Seller KYC document not found' })
  const filename = path.basename(seller.kyc.filename)
  const documentPath = path.join(privateKycDir, filename)
  if (!fs.existsSync(documentPath)) return res.status(404).json({ message: 'The private KYC file is no longer available' })
  const entries = readJson(auditFile, [])
  entries.unshift({
    id: crypto.randomUUID(),
    actorId: req.currentUser.id,
    actorName: req.currentUser.name,
    method: 'GET',
    path: '/api/admin/vendor-applications/:id/kyc',
    subjectId: seller.id,
    action: 'Private seller KYC document accessed',
    createdAt: new Date().toISOString(),
  })
  writeJson(auditFile, entries.slice(0, 1000))
  res.set({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Type': seller.kyc.contentType,
    'Content-Disposition': `attachment; filename="seller-${seller.id}-${seller.kyc.kind}.${path.extname(filename).slice(1)}"`,
  })
  return res.sendFile(documentPath)
})

app.patch('/api/admin/vendor-applications/:id', requireRole('admin'), (req, res) => {
  const decision = String(req.body.decision || '')
  if (!['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ message: 'Choose approve or reject for this seller application' })
  }
  const users = readJson(usersFile, [])
  const seller = users.find((item) =>
    item.id === Number(req.params.id) && item.role === 'seller' && item.approvalStatus === 'pending',
  )
  if (!seller) return res.status(404).json({ message: 'Pending seller application not found' })
  seller.approvalStatus = decision
  seller.status = decision === 'approved' ? 'Active' : 'Blocked'
  seller.reviewedAt = new Date().toISOString()
  seller.reviewedBy = req.currentUser.id
  if (seller.kyc) {
    if (seller.kyc.filename) {
      const documentPath = path.join(privateKycDir, path.basename(seller.kyc.filename))
      if (fs.existsSync(documentPath)) fs.unlinkSync(documentPath)
      seller.kyc.filename = ''
    }
    seller.kyc.status = decision === 'approved' ? 'Verified' : 'Rejected'
    seller.kyc.reviewedAt = seller.reviewedAt
    seller.kyc.reviewedBy = req.currentUser.id
  }
  writeJson(usersFile, users)
  return res.json(safeUser(seller))
})

app.patch('/api/admin/vendors/:id', requireRole('admin'), (req, res) => {
  const users = readJson(usersFile, [])
  const seller = users.find((item) => item.id === Number(req.params.id) && item.role === 'seller')
  if (!seller) return res.status(404).json({ message: 'Seller not found' })
  if (req.body.status !== undefined) {
    if (!['Active', 'Blocked'].includes(req.body.status)) {
      return res.status(400).json({ message: 'Choose a valid seller status' })
    }
    seller.status = req.body.status
  }
  if (req.body.commissionPercent !== undefined) {
    const commissionPercent = Number(req.body.commissionPercent)
    if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 30) {
      return res.status(400).json({ message: 'Commission must be between 0 and 30 percent' })
    }
    seller.commissionPercent = commissionPercent
  }
  if (req.body.mallVerified !== undefined) {
    if (typeof req.body.mallVerified !== 'boolean') {
      return res.status(400).json({ message: 'Mall verification must be true or false' })
    }
    seller.mallVerified = req.body.mallVerified
  }
  if (req.body.status === undefined && req.body.commissionPercent === undefined && req.body.mallVerified === undefined) {
    return res.status(400).json({ message: 'Provide a seller status, commission rate, or mall verification update' })
  }
  writeJson(usersFile, users)
  for (const [token, user] of sessions.entries()) {
    if (user.id !== seller.id) continue
    if (seller.status !== 'Active') sessions.delete(token)
    else sessions.set(token, safeUser(seller))
  }
  return res.json(summarizeVendor(seller))
})

app.post('/api/admin/users', requireRole('admin'), (req, res) => {
  const { name, email, password, role = 'admin' } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' })
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }
  if (!['admin', 'seller', 'customer'].includes(role)) {
    return res.status(400).json({ message: 'Invalid account role' })
  }
  const users = readJson(usersFile, [])
  if (users.some((item) => String(item.email || '').toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ message: 'This email is already registered' })
  }
  const user = {
    id: users.length ? Math.max(...users.map((item) => item.id)) + 1 : 1,
    name,
    email: String(email).toLowerCase(),
    password: hashPassword(String(password)),
    role,
    status: 'Active',
    createdAt: new Date().toISOString(),
    referralCode: createReferralCode(),
    ...(role === 'seller'
      ? { approvalStatus: 'approved', commissionPercent: defaultCommissionPercent, storefrontTheme: 'classic', storefrontTagline: '', mallVerified: false }
      : {}),
  }
  users.push(user)
  writeJson(usersFile, users)
  return res.status(201).json(safeUser(user))
})

app.patch('/api/admin/users/:id/status', requireRole('admin'), (req, res) => {
  const users = readJson(usersFile, [])
  const user = users.find((item) => item.id === Number(req.params.id))
  if (!user) return res.status(404).json({ message: 'User not found' })
  if (user.role === 'admin') return res.status(403).json({ message: 'Admin accounts cannot be blocked' })
  if (!['Blocked', 'Active'].includes(req.body.status)) return res.status(400).json({ message: 'Choose a valid account status' })
  if (user.role === 'seller' && user.approvalStatus === 'pending' && req.body.status === 'Active') {
    return res.status(403).json({ message: 'Approve this seller from the Seller Requests tab first' })
  }
  user.status = req.body.status
  writeJson(usersFile, users)
  for (const [token, session] of sessions.entries()) {
    if (session.id !== user.id) continue
    if (user.status === 'Blocked') sessions.delete(token)
    else sessions.set(token, safeUser(user))
  }
  return res.json(safeUser(user))
})

app.get('/api/admin/orders', requireRole('admin'), (_req, res) => {
  const orders = readJson(ordersFile, [])
  const returns = readJson(returnsFile, [])
  const recentCutoff = Date.now() - 90 * 24 * 60 * 60 * 1000
  const cancelledByPhone = new Map()
  for (const order of orders) {
    if (order.paymentMethod !== 'Cash on Delivery' || order.status !== 'Cancelled' ||
        Date.parse(order.createdAt) < recentCutoff) continue
    const phone = normalizePhone(order.phone)
    if (phone) cancelledByPhone.set(phone, (cancelledByPhone.get(phone) || 0) + 1)
  }
  return res.json(orders.map((order) => {
    const phone = normalizePhone(order.phone)
    const cancelledOrders = phone ? cancelledByPhone.get(phone) || 0 : 0
    const openReturns = returns.filter((item) =>
      item.orderId === order.id && !['Rejected', 'Completed'].includes(item.status),
    ).length
    const score = Math.min(100, Math.max(0, (cancelledOrders - (order.status === 'Cancelled' ? 1 : 0)) * 30 + openReturns * 15))
    return {
      ...order,
      fraudRisk: {
        score,
        level: score >= 60 ? 'High' : score >= 30 ? 'Needs review' : 'Low',
        reasons: [
          ...(cancelledOrders > 0 ? [`${cancelledOrders} recent cancelled COD order(s) on this phone`] : []),
          ...(openReturns > 0 ? [`${openReturns} open return request(s) for this order`] : []),
        ],
        source: 'BMS order and return history only',
      },
    }
  }))
})

app.get('/api/admin/sponsored-listings', requireRole('admin'), (_req, res) => {
  const sellers = new Map(readJson(usersFile, []).map((user) => [user.id, user]))
  return res.json(readJson(sponsoredListingsFile, []).map((item) => ({
    ...item,
    sellerName: sellers.get(item.sellerId)?.shopName || sellers.get(item.sellerId)?.name || 'Unknown seller',
  })))
})

app.patch('/api/admin/sponsored-listings/:id', requireRole('admin'), (req, res) => {
  const status = String(req.body.status || '')
  if (!['Active', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Choose Active or Rejected' })
  }
  const listings = readJson(sponsoredListingsFile, [])
  const listing = listings.find((item) => item.id === req.params.id)
  if (!listing) return res.status(404).json({ message: 'Sponsored listing not found' })
  if (listing.status !== 'Pending Payment') {
    return res.status(409).json({ message: 'This sponsored listing has already been reviewed' })
  }
  if (status === 'Active' && req.body.paymentConfirmed !== true) {
    return res.status(400).json({ message: 'Confirm that the seller payment was received before activating the listing' })
  }
  listing.status = status
  listing.reviewedAt = new Date().toISOString()
  listing.reviewedBy = req.currentUser.id
  if (status === 'Active') {
    listing.paymentStatus = 'Paid manually'
    listing.startsAt = listing.reviewedAt
    listing.endsAt = new Date(Date.now() + listing.days * 24 * 60 * 60 * 1000).toISOString()
  }
  writeJson(sponsoredListingsFile, listings)
  return res.json(listing)
})

app.get('/api/admin/payouts', requireRole('admin'), (_req, res) => {
  const sellers = new Map(readJson(usersFile, [])
    .filter((user) => user.role === 'seller')
    .map((seller) => [seller.id, seller]))
  const payouts = readJson(payoutsFile, []).map((payout) => ({
    ...payout,
    sellerName: sellers.get(payout.sellerId)?.name || payout.sellerName,
  }))
  return res.json(payouts)
})

app.patch('/api/admin/payouts/:id/status', requireRole('admin'), (req, res) => {
  const status = String(req.body.status || '')
  if (!['Paid', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Choose Paid or Rejected' })
  }
  const payouts = readJson(payoutsFile, [])
  const payout = payouts.find((item) => item.id === req.params.id)
  if (!payout) return res.status(404).json({ message: 'Payout request not found' })
  if (payout.status !== 'Pending') {
    return res.status(409).json({ message: 'This payout request has already been reviewed' })
  }
  const reference = String(req.body.reference || '').trim()
  const adminNote = String(req.body.adminNote || '').trim()
  if (reference.length > 100 || adminNote.length > 300) {
    return res.status(400).json({ message: 'Reference or note is too long' })
  }
  if (status === 'Paid') {
    const wallet = getSellerWallet(payout.sellerId)
    if (payout.amount > wallet.lifetimeEarnings - wallet.heldAmount - wallet.paidOutAmount) {
      return res.status(409).json({ message: 'Available seller earnings are on hold or no longer cover this payout' })
    }
  }
  payout.status = status
  payout.reference = reference
  payout.adminNote = adminNote
  payout.reviewedAt = new Date().toISOString()
  payout.reviewedBy = req.currentUser.id
  writeJson(payoutsFile, payouts)
  return res.json(payout)
})

app.get('/api/admin/reports', requireRole('admin'), (_req, res) => {
  const orders = readJson(ordersFile, [])
  const products = readJson(productsFile, fallbackProducts)
  const users = readJson(usersFile, [])
  const paidOrders = orders.filter((order) => order.paymentStatus === 'Paid')
  const productTotals = new Map()
  for (const order of paidOrders) {
    for (const item of order.items) {
      productTotals.set(item.id, (productTotals.get(item.id) || 0) + item.quantity)
    }
  }
  return res.json({
    orderCount: orders.length,
    paidRevenue: paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0),
    pendingPayments: orders.filter((order) => order.paymentStatus === 'Pending').length,
    customerCount: users.filter((user) => user.role === 'customer').length,
    sellerCount: users.filter((user) => user.role === 'seller').length,
    returnCount: readJson(returnsFile, []).length,
    topProducts: [...productTotals.entries()]
      .map(([id, quantity]) => ({ product: products.find((item) => item.id === id)?.name || `Product ${id}`, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5),
  })
})

app.get('/api/admin/audit-log', requireRole('admin'), (_req, res) => {
  return res.json(readJson(auditFile, []).slice(0, 500))
})

app.get('/api/admin/backup', requireRole('admin'), (_req, res) => {
  const files = {
    products: productsFile,
    orders: ordersFile,
    sellerPayouts: payoutsFile,
    users: usersFile,
    settings: settingsFile,
    chats: chatsFile,
    coupons: couponsFile,
    vouchers: vouchersFile,
    campaigns: campaignsFile,
    reviews: reviewsFile,
    addresses: addressesFile,
    returns: returnsFile,
    alerts: alertsFile,
    loyalty: loyaltyFile,
    giftCards: giftCardsFile,
    questions: questionsFile,
    bundles: bundlesFile,
    subscriptions: subscriptionsFile,
    warrantyClaims: warrantyClaimsFile,
    priceHistory: priceHistoryFile,
    wishlists: wishlistsFile,
    auditLog: auditFile,
    sellerMessages: sellerMessagesFile,
    shopFollows: shopFollowsFile,
    sponsoredListings: sponsoredListingsFile,
  }
  const data = Object.fromEntries(Object.entries(files).map(([name, file]) => [name, readJson(file, null)]))
  if (Array.isArray(data.users)) {
    data.users = data.users.map((user) => {
      if (!user.kyc) return user
      const kycMetadata = Object.fromEntries(Object.entries(user.kyc)
        .filter(([key]) => !['filename', 'contentType'].includes(key)))
      return { ...user, kyc: kycMetadata }
    })
  }
  const backup = {
    format: 'bms-json-backup-v1',
    createdAt: new Date().toISOString(),
    data,
  }
  res.type('application/json')
  res.set('Content-Disposition', `attachment; filename="bms-backup-${new Date().toISOString().slice(0, 10)}.json"`)
  return res.send(JSON.stringify(backup, null, 2))
})

app.get('/api/admin/returns', requireRole('admin'), (_req, res) => {
  res.json(readJson(returnsFile, []))
})

app.get('/api/admin/warranty-claims', requireRole('admin'), (_req, res) => {
  res.json(readJson(warrantyClaimsFile, []))
})

app.patch('/api/admin/warranty-claims/:id/status', requireRole('admin'), (req, res) => {
  const allowedStatuses = ['Under Review', 'Approved', 'Rejected', 'Completed']
  if (!allowedStatuses.includes(req.body.status)) return res.status(400).json({ message: 'Invalid service request status' })
  const claims = readJson(warrantyClaimsFile, [])
  const claim = claims.find((item) => item.id === req.params.id)
  if (!claim) return res.status(404).json({ message: 'Service request not found' })
  claim.status = req.body.status
  claim.updatedAt = new Date().toISOString()
  writeJson(warrantyClaimsFile, claims)
  return res.json(claim)
})

app.patch('/api/admin/returns/:id/status', requireRole('admin'), (req, res) => {
  const allowedStatuses = ['Approved', 'Rejected', 'Completed']
  if (!allowedStatuses.includes(req.body.status)) return res.status(400).json({ message: 'Invalid return status' })
  const returns = readJson(returnsFile, [])
  const returnRequest = returns.find((item) => item.id === req.params.id)
  if (!returnRequest) return res.status(404).json({ message: 'Return request not found' })
  if (returnRequest.status === 'Rejected' || returnRequest.status === 'Completed') {
    return res.status(409).json({ message: 'This return request is already closed' })
  }
  returnRequest.status = req.body.status
  const updatedAt = new Date().toISOString()
  returnRequest.updatedAt = updatedAt
  returnRequest.statusHistory ||= []
  returnRequest.statusHistory.push({
    status: req.body.status,
    actorId: req.currentUser.id,
    actorName: req.currentUser.name,
    note: String(req.body.note || `Return ${req.body.status.toLowerCase()}`).trim().slice(0, 500),
    createdAt: updatedAt,
  })
  if (req.body.status === 'Completed' && returnRequest.refundStatus === 'Manual refund required') {
    returnRequest.refundStatus = 'Manual refund must be issued outside BMS'
  }
  writeJson(returnsFile, returns)
  return res.json(returnRequest)
})

app.get('/api/admin/gift-cards', requireRole('admin'), (_req, res) => {
  res.json(readJson(giftCardsFile, []).map((card) => ({
    id: card.id,
    maskedCode: `••••${card.code.slice(-4)}`,
    amount: card.amount,
    status: card.redeemedBy ? 'Redeemed' : card.status,
    expiresAt: card.expiresAt,
  })))
})

app.post('/api/admin/gift-cards', requireRole('admin'), (req, res) => {
  const amount = Number(req.body.amount)
  const expiresInDays = Number(req.body.expiresInDays || 365)
  if (!Number.isInteger(amount) || amount < 100 || amount > 100000 ||
      !Number.isInteger(expiresInDays) || expiresInDays < 1 || expiresInDays > 1825) {
    return res.status(400).json({ message: 'Gift card amount or expiry is invalid' })
  }
  const giftCards = readJson(giftCardsFile, [])
  const card = {
    id: crypto.randomUUID(),
    code: crypto.randomBytes(6).toString('hex').toUpperCase(),
    amount,
    status: 'Active',
    expiresAt: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  }
  giftCards.push(card)
  writeJson(giftCardsFile, giftCards)
  return res.status(201).json({ code: card.code, amount: card.amount, expiresAt: card.expiresAt })
})

app.get('/api/admin/settings', requireRole('admin'), (_req, res) => {
  const settings = readJson(settingsFile, {})
  return res.json({
    ...settings,
    deliveryZones: getDeliveryZones(settings),
    categories: Array.isArray(settings.categories) ? settings.categories : defaultCategories,
    heroSlides: Array.isArray(settings.heroSlides) ? settings.heroSlides : defaultHeroSlides,
    pickupPoints: Array.isArray(settings.pickupPoints) ? settings.pickupPoints : defaultPickupPoints,
    openBoxDeliveryEnabled: settings.openBoxDeliveryEnabled !== false,
    sponsoredListingRatePerDay: Number(settings.sponsoredListingRatePerDay ?? 100),
  })
})

app.put('/api/admin/settings', requireRole('admin'), (req, res) => {
  const current = readJson(settingsFile, {})
  const deliveryFee = Number(req.body.deliveryFee)
  const freeDeliveryMinimum = Number(req.body.freeDeliveryMinimum)
  const sponsoredListingRatePerDay = Number(req.body.sponsoredListingRatePerDay ?? current.sponsoredListingRatePerDay ?? 100)
  if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || !Number.isFinite(freeDeliveryMinimum) || freeDeliveryMinimum < 0) {
    return res.status(400).json({ message: 'Delivery amounts must be valid non-negative numbers' })
  }
  if (!Number.isFinite(sponsoredListingRatePerDay) || sponsoredListingRatePerDay < 1 || sponsoredListingRatePerDay > 100000) {
    return res.status(400).json({ message: 'Sponsored listing rate must be between 1 and 100000 per day' })
  }
  const deliveryZones = req.body.deliveryZones ?? getDeliveryZones(current)
  if (!Array.isArray(deliveryZones) || !deliveryZones.length || deliveryZones.length > 200 ||
      deliveryZones.some((zone) => !zone || typeof zone.area !== 'string' || !zone.area.trim() ||
        zone.area.trim().length > 80 || !Number.isFinite(Number(zone.fee)) || Number(zone.fee) < 0) ||
      new Set(deliveryZones.map((zone) => zone.area.trim().toLocaleLowerCase())).size !== deliveryZones.length) {
    return res.status(400).json({ message: 'Delivery areas must have unique names and valid non-negative fees' })
  }
  const categories = req.body.categories ?? current.categories ?? defaultCategories
  if (!Array.isArray(categories) || !categories.length || categories.length > 50 ||
      categories.some((category) => !category || typeof category.name !== 'string' || !category.name.trim() ||
        category.name.trim().length > 50 || typeof category.icon !== 'string' || !category.icon.trim() ||
        category.icon.length > 24 ||
        (category.labelEn !== undefined && (typeof category.labelEn !== 'string' || category.labelEn.trim().length > 60)) ||
        (category.labelBn !== undefined && (typeof category.labelBn !== 'string' || category.labelBn.trim().length > 60))) ||
      new Set(categories.map((category) => category.name.trim().toLocaleLowerCase())).size !== categories.length) {
    return res.status(400).json({ message: 'Categories need unique names, icons, and valid bilingual labels' })
  }
  const normalizedCategories = categories.map((category) => ({
    name: category.name.trim(),
    icon: category.icon.trim(),
    labelEn: String(category.labelEn || category.name).trim(),
    labelBn: String(category.labelBn || category.labelEn || category.name).trim(),
  }))
  const heroSlides = req.body.heroSlides ?? current.heroSlides ?? defaultHeroSlides
  const validSlideImage = (image) => {
    if (typeof image !== 'string' || !image.trim()) return false
    try {
      return ['http:', 'https:'].includes(new URL(image).protocol)
    } catch {
      return image.startsWith('/api/uploads/')
    }
  }
  if (!Array.isArray(heroSlides) || heroSlides.length > 12 ||
      heroSlides.some((slide) => !slide || typeof slide.id !== 'string' || !/^[a-z0-9-]{1,50}$/u.test(slide.id) ||
        typeof slide.title !== 'string' || !slide.title.trim() || slide.title.trim().length > 120 ||
        typeof slide.offer !== 'string' || slide.offer.trim().length > 120 ||
        typeof slide.eyebrow !== 'string' || slide.eyebrow.trim().length > 60 ||
        typeof slide.discount !== 'string' || slide.discount.trim().length > 20 ||
        typeof slide.category !== 'string' || !normalizedCategories.some((category) => category.name === slide.category) ||
        !validSlideImage(slide.image) ||
        (slide.titleBn !== undefined && (typeof slide.titleBn !== 'string' || slide.titleBn.length > 120)) ||
        (slide.offerBn !== undefined && (typeof slide.offerBn !== 'string' || slide.offerBn.length > 120)) ||
        (slide.eyebrowBn !== undefined && (typeof slide.eyebrowBn !== 'string' || slide.eyebrowBn.length > 60)) ||
        (slide.imageAlt !== undefined && (typeof slide.imageAlt !== 'string' || slide.imageAlt.length > 200)) ||
        (slide.imageAltBn !== undefined && (typeof slide.imageAltBn !== 'string' || slide.imageAltBn.length > 200))) ||
      new Set(heroSlides.map((slide) => slide.id)).size !== heroSlides.length) {
    return res.status(400).json({ message: 'Homepage promotions need unique IDs, valid text, categories, and HTTP(S) images' })
  }
  const pickupPoints = req.body.pickupPoints ?? current.pickupPoints ?? defaultPickupPoints
  if (!Array.isArray(pickupPoints) || !pickupPoints.length || pickupPoints.length > 100 ||
      pickupPoints.some((point) => !point || typeof point.id !== 'string' || !/^[a-z0-9-]{1,60}$/u.test(point.id) ||
        typeof point.name !== 'string' || !point.name.trim() || point.name.trim().length > 100 ||
        typeof point.address !== 'string' || !point.address.trim() || point.address.trim().length > 200 ||
        typeof point.city !== 'string' || !point.city.trim() || point.city.trim().length > 80) ||
      new Set(pickupPoints.map((point) => point.id)).size !== pickupPoints.length) {
    return res.status(400).json({ message: 'Pickup points need unique IDs, names, addresses, and cities' })
  }
  if (req.body.openBoxDeliveryEnabled !== undefined && typeof req.body.openBoxDeliveryEnabled !== 'boolean') {
    return res.status(400).json({ message: 'Open-box delivery setting must be true or false' })
  }
  const settings = {
    ...current,
    storeName: String(req.body.storeName || '').trim().slice(0, 100),
    supportEmail: String(req.body.supportEmail || '').trim().slice(0, 150),
    supportPhone: String(req.body.supportPhone || '').trim().slice(0, 40),
    deliveryFee,
    freeDeliveryMinimum,
    deliveryZones: deliveryZones.map((zone) => ({ area: zone.area.trim(), fee: Number(zone.fee) })),
    categories: normalizedCategories,
    heroSlides: heroSlides.map((slide) => ({
      id: slide.id,
      eyebrow: slide.eyebrow.trim(),
      eyebrowBn: String(slide.eyebrowBn || slide.eyebrow).trim(),
      title: slide.title.trim(),
      titleBn: String(slide.titleBn || slide.title).trim(),
      offer: slide.offer.trim(),
      offerBn: String(slide.offerBn || slide.offer).trim(),
      discount: slide.discount.trim(),
      category: slide.category,
      image: slide.image.trim(),
      imageAlt: String(slide.imageAlt || slide.title).trim(),
      imageAltBn: String(slide.imageAltBn || slide.imageAlt || slide.title).trim(),
    })),
    pickupPoints: pickupPoints.map((point) => ({
      id: point.id,
      name: point.name.trim(),
      address: point.address.trim(),
      city: point.city.trim(),
    })),
    openBoxDeliveryEnabled: req.body.openBoxDeliveryEnabled ?? current.openBoxDeliveryEnabled ?? true,
    sponsoredListingRatePerDay,
    maintenanceMode: Boolean(req.body.maintenanceMode),
  }
  if (!settings.storeName || !settings.supportEmail) {
    return res.status(400).json({ message: 'Store name and support email are required' })
  }
  writeJson(settingsFile, settings)
  return res.json(settings)
})

app.get('/api/admin/chats', requireRole('admin'), (_req, res) => {
  res.json(readJson(chatsFile, []))
})

app.post('/api/admin/chats/:conversationId/reply', requireRole('admin'), (req, res) => {
  const message = String(req.body.message || '').trim()
  if (!message) return res.status(400).json({ message: 'Reply cannot be empty' })
  if (message.length > 1000) return res.status(400).json({ message: 'Reply must be under 1000 characters' })
  const conversations = readJson(chatsFile, [])
  const conversation = conversations.find((item) => item.id === req.params.conversationId)
  if (!conversation) return res.status(404).json({ message: 'Conversation not found' })
  conversation.messages.push({
    id: crypto.randomUUID(),
    sender: 'support',
    text: message,
    createdAt: new Date().toISOString(),
  })
  conversation.status = 'In progress'
  conversation.updatedAt = new Date().toISOString()
  writeJson(chatsFile, conversations)
  return res.json(conversation)
})

app.post('/api/admin/products', requireRole('admin'), (req, res) => {
  const { name, category, price, oldPrice, stock, image } = req.body
  const parsedPrice = Number(price)
  const parsedOldPrice = Number(oldPrice)
  const parsedStock = Number(stock)
  const features = productFeatureFields(req.body)
  if (!name || !category || !Number.isFinite(parsedPrice) || parsedPrice <= 0 ||
      !Number.isFinite(parsedOldPrice) || parsedOldPrice < parsedPrice ||
      !Number.isInteger(parsedStock) || parsedStock < 0 || features.error) {
    if (features.error) return res.status(400).json({ message: features.error })
    return res.status(400).json({ message: 'Enter valid product details and stock values' })
  }
  const uploadedImage = saveImageDataUrl(req.body.imageData)
  if (uploadedImage.error) return res.status(400).json({ message: uploadedImage.error })
  const productImage = uploadedImage.image || String(image || '').trim()
  if (!productImage) return res.status(400).json({ message: 'Image URL or uploaded image is required' })
  const products = readJson(productsFile, fallbackProducts)
  const product = {
    id: products.length ? Math.max(...products.map((item) => item.id)) + 1 : 1,
    name: String(name).trim().slice(0, 150),
    category: String(category).trim().slice(0, 50),
    price: parsedPrice,
    oldPrice: parsedOldPrice,
    discount: Math.round(((parsedOldPrice - parsedPrice) / parsedOldPrice) * 100),
    rating: 0,
    stock: parsedStock,
    image: productImage,
    ...features.fields,
  }
  products.push(product)
  writeJson(productsFile, products)
  recordPriceHistory(product.id, product.price)
  return res.status(201).json(product)
})

app.patch('/api/admin/products/:id', requireRole('admin'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  const product = products.find((item) => item.id === Number(req.params.id))
  if (!product) return res.status(404).json({ message: 'Product not found' })
  const previousProduct = { ...product }
  const price = req.body.price === undefined ? product.price : Number(req.body.price)
  const oldPrice = req.body.oldPrice === undefined ? product.oldPrice : Number(req.body.oldPrice)
  const stock = req.body.stock === undefined ? product.stock : Number(req.body.stock)
  const features = productFeatureFields(req.body, product)
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(oldPrice) || oldPrice < price ||
      !Number.isInteger(stock) || stock < 0 || features.error) {
    if (features.error) return res.status(400).json({ message: features.error })
    return res.status(400).json({ message: 'Enter valid price and stock values' })
  }
  product.price = price
  product.oldPrice = oldPrice
  product.discount = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0
  product.stock = stock
  Object.assign(product, features.fields)
  writeJson(productsFile, products)
  if (price !== previousProduct.price) recordPriceHistory(product.id, price)
  triggerProductAlerts(product, previousProduct)
  return res.json(product)
})

app.get('/api/admin/campaigns', requireRole('admin'), (_req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  return res.json(readJson(campaignsFile, []).map((campaign) => ({
    ...campaign,
    products: campaign.productIds.map((id) => products.find((product) => product.id === id)).filter(Boolean),
  })))
})

app.post('/api/admin/campaigns', requireRole('admin'), (req, res) => {
  const title = String(req.body.title || '').trim().slice(0, 100)
  const subtitle = String(req.body.subtitle || '').trim().slice(0, 160)
  const type = String(req.body.type || '')
  const productIds = [...new Set(Array.isArray(req.body.productIds) ? req.body.productIds.map(Number) : [])]
  const startsAt = new Date(req.body.startsAt)
  const endsAt = new Date(req.body.endsAt)
  const products = readJson(productsFile, fallbackProducts)
  if (!title || !campaignTypes.includes(type) ||
      productIds.length < 1 || productIds.length > 12 ||
      productIds.some((id) => !Number.isInteger(id) || !products.some((product) => product.id === id)) ||
      !Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) ||
      endsAt <= startsAt || endsAt.getTime() - startsAt.getTime() > 31 * 24 * 60 * 60 * 1000) {
    return res.status(400).json({ message: 'Provide a title, 1–12 products, a valid campaign type, and a date range up to 31 days' })
  }
  const campaigns = readJson(campaignsFile, [])
  const campaign = {
    id: crypto.randomUUID(),
    title,
    subtitle,
    type,
    productIds,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    status: 'Active',
  }
  campaigns.unshift(campaign)
  writeJson(campaignsFile, campaigns)
  return res.status(201).json({
    ...campaign,
    products: productIds.map((id) => products.find((product) => product.id === id)),
  })
})

app.patch('/api/admin/campaigns/:id/status', requireRole('admin'), (req, res) => {
  if (!['Active', 'Inactive'].includes(req.body.status)) {
    return res.status(400).json({ message: 'Choose a valid campaign status' })
  }
  const campaigns = readJson(campaignsFile, [])
  const campaign = campaigns.find((item) => item.id === req.params.id)
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' })
  campaign.status = req.body.status
  writeJson(campaignsFile, campaigns)
  return res.json(campaign)
})

app.get('/api/admin/coupons', requireRole('admin'), (_req, res) => {
  return res.json(readJson(couponsFile, []))
})

app.post('/api/admin/coupons', requireRole('admin'), (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase()
  const discountPercent = Number(req.body.discountPercent)
  const minimumSubtotal = Number(req.body.minimumSubtotal)
  const expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null
  if (!/^[A-Z0-9_-]{3,24}$/.test(code) ||
      !Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 50 ||
      !Number.isInteger(minimumSubtotal) || minimumSubtotal < 0 ||
      (expiresAt && (!Number.isFinite(expiresAt.getTime()) || expiresAt <= new Date()))) {
    return res.status(400).json({ message: 'Enter a valid unique code, 1–50% discount, minimum order, and future expiry date' })
  }
  const coupons = readJson(couponsFile, [])
  if (coupons.some((coupon) => coupon.code.toUpperCase() === code)) {
    return res.status(409).json({ message: 'This coupon code already exists' })
  }
  const coupon = {
    code,
    discountPercent,
    minimumSubtotal,
    status: 'Active',
    claimRequired: true,
    expiresAt: expiresAt?.toISOString() || null,
  }
  coupons.push(coupon)
  writeJson(couponsFile, coupons)
  return res.status(201).json(coupon)
})

app.patch('/api/admin/coupons/:code/status', requireRole('admin'), (req, res) => {
  if (!['Active', 'Inactive'].includes(req.body.status)) {
    return res.status(400).json({ message: 'Choose a valid coupon status' })
  }
  const coupons = readJson(couponsFile, [])
  const coupon = coupons.find((item) => item.code === String(req.params.code).toUpperCase())
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' })
  coupon.status = req.body.status
  writeJson(couponsFile, coupons)
  return res.json(coupon)
})

app.get('/api/admin/bundles', requireRole('admin'), (_req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  res.json(readJson(bundlesFile, defaultBundles).map((bundle) => ({
    ...bundle,
    products: bundle.productIds.map((id) => products.find((item) => item.id === id)).filter(Boolean),
  })))
})

app.post('/api/admin/bundles', requireRole('admin'), (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 100)
  const productIds = [...new Set(Array.isArray(req.body.productIds) ? req.body.productIds.map(Number) : [])]
  const discountPercent = Number(req.body.discountPercent)
  const products = readJson(productsFile, fallbackProducts)
  if (!name || productIds.length < 2 || productIds.length > 4 ||
      productIds.some((id) => !Number.isInteger(id) || !products.some((product) => product.id === id)) ||
      !Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 40) {
    return res.status(400).json({ message: 'Provide a name, 2–4 valid products, and a discount from 1% to 40%' })
  }
  const bundles = readJson(bundlesFile, defaultBundles)
  const bundle = {
    id: crypto.randomUUID(),
    name,
    productIds,
    discountPercent,
    status: 'Active',
  }
  bundles.push(bundle)
  writeJson(bundlesFile, bundles)
  return res.status(201).json({ ...bundle, products: productIds.map((id) => products.find((product) => product.id === id)) })
})

app.patch('/api/admin/bundles/:id/status', requireRole('admin'), (req, res) => {
  if (!['Active', 'Inactive'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid bundle status' })
  const bundles = readJson(bundlesFile, defaultBundles)
  const bundle = bundles.find((item) => item.id === req.params.id)
  if (!bundle) return res.status(404).json({ message: 'Bundle not found' })
  bundle.status = req.body.status
  writeJson(bundlesFile, bundles)
  return res.json(bundle)
})

app.delete('/api/admin/products/:id', requireRole('admin'), (req, res) => {
  const products = readJson(productsFile, fallbackProducts)
  const updatedProducts = products.filter((item) => item.id !== Number(req.params.id))
  if (updatedProducts.length === products.length) return res.status(404).json({ message: 'Product not found' })
  writeJson(productsFile, updatedProducts)
  return res.status(204).end()
})

app.post('/api/admin/orders/:id/courier-booking', requireRole('admin'), async (req, res) => {
  if (!steadfastApiKey || !steadfastSecretKey) {
    return res.status(503).json({ message: 'Steadfast is not configured. Set STEADFAST_API_KEY and STEADFAST_SECRET_KEY on the server.' })
  }
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  if (order.fulfillmentMethod !== 'delivery') {
    return res.status(409).json({ message: 'Courier booking is available for delivery orders only' })
  }
  if (!['Processing', 'Confirmed'].includes(order.status)) {
    return res.status(409).json({ message: 'Confirm the order before booking a courier' })
  }
  if ((order.subOrders || []).length > 1) {
    return res.status(409).json({ message: 'This order contains multiple sellers. Book each seller package separately.' })
  }
  if (order.courier?.consignmentId || steadfastBookingLocks.has(order.id)) {
    return res.status(409).json({ message: 'A courier booking already exists or is in progress for this order' })
  }
  if (!order.customer || !order.phone || !order.address) {
    return res.status(400).json({ message: 'The order is missing courier recipient details' })
  }

  steadfastBookingLocks.add(order.id)
  try {
    const response = await requestSteadfast('create_order', {
      method: 'POST',
      body: {
        invoice: order.id,
        recipient_name: order.customer,
        recipient_phone: order.phone,
        recipient_address: order.address,
        cod_amount: order.paymentMethod === 'Cash on Delivery' ? Number(order.total) : 0,
        note: order.openBoxDelivery ? 'Open-box delivery requested' : '',
      },
    })
    const consignment = getSteadfastPayload(response)
    const consignmentId = consignment.consignment_id
    const trackingCode = consignment.tracking_code
    if (!consignmentId || !trackingCode) {
      return res.status(502).json({ message: 'Steadfast did not return a consignment ID and tracking code; check the merchant dashboard before retrying.' })
    }
    const now = new Date().toISOString()
    order.courier = {
      provider: 'Steadfast',
      consignmentId: String(consignmentId),
      trackingCode: String(trackingCode),
      status: typeof consignment.delivery_status === 'string' ? consignment.delivery_status : 'Booked',
      bookedAt: now,
    }
    writeJson(ordersFile, orders)
    return res.json(order)
  } catch (error) {
    return res.status(502).json({
      message: error instanceof Error ? `Steadfast booking failed: ${error.message}` : 'Steadfast booking failed unexpectedly',
    })
  } finally {
    steadfastBookingLocks.delete(order.id)
  }
})

app.post('/api/admin/orders/:id/courier-status', requireRole('admin'), async (req, res) => {
  if (!steadfastApiKey || !steadfastSecretKey) {
    return res.status(503).json({ message: 'Steadfast is not configured. Set STEADFAST_API_KEY and STEADFAST_SECRET_KEY on the server.' })
  }
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  if (order.courier?.provider !== 'Steadfast' || !order.courier.consignmentId) {
    return res.status(409).json({ message: 'This order has no Steadfast consignment to track' })
  }
  try {
    const response = await requestSteadfast(`status_by_cid/${encodeURIComponent(order.courier.consignmentId)}`)
    const tracking = getSteadfastPayload(response)
    const status = [tracking.delivery_status, tracking.consignment_status, tracking.status]
      .find((value) => typeof value === 'string' && !/^\d+$/u.test(value))
    if (!status) return res.status(502).json({ message: 'Steadfast did not return a parcel delivery status' })
    order.courier.status = status
    order.courier.lastCheckedAt = new Date().toISOString()
    writeJson(ordersFile, orders)
    return res.json(order.courier)
  } catch (error) {
    return res.status(502).json({
      message: error instanceof Error ? `Steadfast tracking failed: ${error.message}` : 'Steadfast tracking failed unexpectedly',
    })
  }
})

app.patch('/api/admin/orders/:id/status', requireRole('admin'), async (req, res) => {
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  const allowedStatuses = ['Pending Payment', 'Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']
  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Invalid order status' })
  }
  const previousStatus = order.status
  if (previousStatus !== req.body.status) {
    const subOrders = ensureSellerSubOrders(order)
    const now = new Date().toISOString()
    order.status = req.body.status
    order.updatedAt = now
    if (order.status === 'Delivered') order.deliveredAt = now
    order.statusHistory = [...(order.statusHistory || []), { status: order.status, createdAt: now }]
    for (const subOrder of subOrders) {
      if (subOrder.status === order.status) continue
      subOrder.status = order.status
      subOrder.updatedAt = now
      subOrder.statusHistory = [...(subOrder.statusHistory || []), { status: order.status, createdAt: now }]
      if (order.status === 'Delivered') subOrder.deliveredAt = now
    }
    if (previousStatus !== 'Delivered' && order.status === 'Delivered') awardLoyaltyForDeliveredOrder(order)
    if (order.status === 'Delivered') awardCreatorCommissionForOrder(order)
    if (order.status === 'Cancelled') releaseVoucherForOrder(order)
  }
  writeJson(ordersFile, orders)
  if (previousStatus !== order.status) {
    await sendPushToUser(order.customerId, {
      title: 'Order update',
      body: `Order ${order.id} is now ${order.status}`,
      url: '/',
    })
  }
  return res.json(order)
})

app.patch('/api/admin/orders/:id/payment', requireRole('admin'), (req, res) => {
  const orders = readJson(ordersFile, [])
  const order = orders.find((item) => item.id === req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })
  if (order.paymentMethod !== 'Cash on Delivery') {
    return res.status(400).json({ message: 'Only cash-on-delivery payments can be confirmed manually' })
  }
  const subOrders = ensureSellerSubOrders(order)
  const sellerId = req.body?.sellerId === undefined ? null : Number(req.body.sellerId)
  if (sellerId !== null) {
    const subOrder = subOrders.find((item) => item.sellerId === sellerId)
    if (!subOrder) return res.status(404).json({ message: 'Seller order not found' })
    if (subOrder.status !== 'Delivered') {
      return res.status(409).json({ message: 'Confirm cash payment after this seller package is delivered' })
    }
    if (subOrder.paymentStatus === 'Paid') return res.json(order)
    const now = new Date().toISOString()
    subOrder.paymentStatus = 'Paid'
    subOrder.paymentConfirmedAt = now
    order.paymentStatus = subOrders.every((item) => item.paymentStatus === 'Paid') ? 'Paid' : 'Unpaid'
    if (order.paymentStatus === 'Paid') order.paymentConfirmedAt = now
  } else {
    if (order.status !== 'Delivered') {
      return res.status(409).json({ message: 'Confirm cash payment after the order is delivered' })
    }
    if (order.paymentStatus === 'Paid') return res.json(order)
    const now = new Date().toISOString()
    for (const subOrder of subOrders) {
      subOrder.paymentStatus = 'Paid'
      subOrder.paymentConfirmedAt = now
    }
    order.paymentStatus = 'Paid'
    order.paymentConfirmedAt = now
  }
  awardCreatorCommissionForOrder(order)
  writeJson(ordersFile, orders)
  return res.json(order)
})

if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(rootDir, '..', 'dist')
  const indexFile = path.join(distDir, 'index.html')
  if (fs.existsSync(indexFile)) {
    app.use(express.static(distDir))
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path === '/api' || req.path.startsWith('/api/')) return next()
      return res.sendFile(indexFile, (error) => {
        if (error) next(error)
      })
    })
  } else {
    console.error(`Production frontend build not found at ${indexFile}`)
  }
}

app.listen(port, () => {
  console.log(`BMS API running at http://localhost:${port}`)
})
