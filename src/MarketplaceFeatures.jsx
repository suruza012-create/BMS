import { useCallback, useEffect, useRef, useState } from 'react'
import ImageUploadField from './ImageUploadField.jsx'

const decodeVapidKey = (value) => {
  const padded = value + '='.repeat((4 - value.length % 4) % 4)
  const decoded = atob(padded.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0))
}

export default function MarketplaceFeatures({ authToken, currentUser, products, categories, compareIds, setCompareIds, t, formatMoney, initialTab, initialSellerId, onProductCreated, onAddBundle, onAddSubscription, onUseVoucher, onCampaignsChanged }) {
  const userId = currentUser?.id
  const userRole = currentUser?.role
  const [tab, setTab] = useState(initialTab || 'compare')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [sellers, setSellers] = useState([])
  const [seller, setSeller] = useState(null)
  const [sellerId, setSellerId] = useState(initialSellerId ? String(initialSellerId) : '')
  const [addresses, setAddresses] = useState([])
  const [orders, setOrders] = useState([])
  const [returns, setReturns] = useState([])
  const [loyalty, setLoyalty] = useState(null)
  const [birthday, setBirthday] = useState({ consent: false, month: '', day: '' })
  const [creatorDashboard, setCreatorDashboard] = useState(null)
  const [creatorSlugDraft, setCreatorSlugDraft] = useState('')
  const [creatorNameDraft, setCreatorNameDraft] = useState('')
  const [creatorProductIds, setCreatorProductIds] = useState([])
  const [productOffers, setProductOffers] = useState([])
  const [myGroupBuys, setMyGroupBuys] = useState([])
  const [counterOfferDrafts, setCounterOfferDrafts] = useState({})
  const [scannerOrders, setScannerOrders] = useState([])
  const [scannerEnabled, setScannerEnabled] = useState(false)
  const [scannerTargetStatus, setScannerTargetStatus] = useState('Shipped')
  const scannerVideoRef = useRef(null)
  const onOrderScannedRef = useRef(null)
  const [alerts, setAlerts] = useState([])
  const [reports, setReports] = useState(null)
  const [sellerProducts, setSellerProducts] = useState([])
  const [newProductImageDataUrl, setNewProductImageDataUrl] = useState('')
  const [giftCards, setGiftCards] = useState([])
  const [giftCode, setGiftCode] = useState('')
  const [bundles, setBundles] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [warrantyClaims, setWarrantyClaims] = useState([])
  const [sellerQuestions, setSellerQuestions] = useState([])
  const [questionDrafts, setQuestionDrafts] = useState({})
  const [sellerSettings, setSellerSettings] = useState(null)
  const [sellerAnalytics, setSellerAnalytics] = useState(null)
  const [adminBundles, setAdminBundles] = useState([])
  const [voucherOffers, setVoucherOffers] = useState([])
  const [myVouchers, setMyVouchers] = useState([])
  const [adminCoupons, setAdminCoupons] = useState([])
  const [adminCampaigns, setAdminCampaigns] = useState([])
  const [selectedBundleProductIds, setSelectedBundleProductIds] = useState([])
  const [selectedCampaignProductIds, setSelectedCampaignProductIds] = useState([])
  const [auditEntries, setAuditEntries] = useState([])
  const [productCsvFile, setProductCsvFile] = useState(null)
  const [disputeDrafts, setDisputeDrafts] = useState({})
  const [sponsoredListings, setSponsoredListings] = useState([])
  const [adminSponsoredListings, setAdminSponsoredListings] = useState([])
  const [pushSubscribed, setPushSubscribed] = useState(false)
  const [followedSellerIds, setFollowedSellerIds] = useState([])
  const [shopFeed, setShopFeed] = useState([])
  const [sellerMessages, setSellerMessages] = useState([])
  const [newSellerProductId, setNewSellerProductId] = useState('')

  const api = useCallback(async (path, options = {}) => {
    const response = await fetch(path, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...options.headers,
      },
    })
    if (response.status === 204) return null
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
    return data
  }, [authToken])

  useEffect(() => {
    if (tab === 'bundles') {
      api('/api/bundles').then(setBundles).catch((requestError) => setError(requestError.message))
    }
    if (tab === 'sellers') {
      Promise.all([
        api('/api/sellers'),
        userRole === 'customer' ? api('/api/my/followed-shops') : Promise.resolve([]),
      ]).then(([sellerList, followed]) => {
        setSellers(sellerList)
        setFollowedSellerIds(followed.map((item) => item.seller.id))
      }).catch((requestError) => setError(requestError.message))
    }
    if (tab === 'seller-chat' && userRole === 'customer') {
      api('/api/sellers').then(setSellers).catch((requestError) => setError(requestError.message))
    }
    if (!authToken || !userId || !userRole) return
    const load = (path, setter) => api(path).then(setter).catch((requestError) => setError(requestError.message))
    if (tab === 'addresses') load('/api/my/addresses', setAddresses)
    if (tab === 'returns') {
      load(userRole === 'admin' ? '/api/admin/returns' : '/api/my/returns', setReturns)
      if (userRole === 'customer') load('/api/my/orders', setOrders)
    }
    if (tab === 'subscriptions') load('/api/my/subscriptions', setSubscriptions)
    if (tab === 'warranty') {
      load('/api/my/warranty-claims', setWarrantyClaims)
      load('/api/my/orders', setOrders)
    }
    if (tab === 'warranty-admin' && userRole === 'admin') load('/api/admin/warranty-claims', setWarrantyClaims)
    if (tab === 'seller-questions' && userRole === 'seller') load('/api/seller/questions', setSellerQuestions)
    if (tab === 'seller-settings' && userRole === 'seller') load('/api/seller/settings', setSellerSettings)
    if (tab === 'seller-products' && userRole === 'seller') load('/api/seller/analytics', setSellerAnalytics)
    if (tab === 'bundles-admin' && userRole === 'admin') load('/api/admin/bundles', setAdminBundles)
    if (tab === 'vouchers' && userRole === 'customer') {
      load('/api/vouchers', setVoucherOffers)
      load('/api/my/vouchers', setMyVouchers)
    }
    if (tab === 'vouchers-admin' && userRole === 'admin') load('/api/admin/coupons', setAdminCoupons)
    if (tab === 'campaigns-admin' && userRole === 'admin') load('/api/admin/campaigns', setAdminCampaigns)
    if (tab === 'audit' && userRole === 'admin') load('/api/admin/audit-log', setAuditEntries)
    if (tab === 'rewards') {
      load('/api/my/loyalty', setLoyalty)
      load('/api/my/birthday', (data) => setBirthday({
        consent: data.consent,
        month: data.month || '',
        day: data.day || '',
      }))
    }
    if (tab === 'product-offers' && userRole === 'customer') {
      load('/api/my/product-offers', setProductOffers)
      load('/api/my/group-buys', setMyGroupBuys)
    }
    if (tab === 'creator-store' && userRole === 'customer') {
      load('/api/my/creator-store', (data) => {
        setCreatorDashboard(data)
        setCreatorSlugDraft(data.store?.slug || '')
        setCreatorNameDraft(data.store?.displayName || '')
        setCreatorProductIds(data.store?.productIds || [])
      })
    }
    if (tab === 'product-offers-seller' && userRole === 'seller') load('/api/seller/offers', setProductOffers)
    if (tab === 'scanner' && ['seller', 'admin'].includes(userRole)) load('/api/seller/orders', setScannerOrders)
    if (tab === 'alerts') load('/api/my/alerts', setAlerts)
    if (tab === 'reports' && userRole === 'admin') load('/api/admin/reports', setReports)
    if (['seller-products', 'sponsored'].includes(tab) && ['seller', 'admin'].includes(userRole)) load('/api/seller/products', setSellerProducts)
    if (tab === 'sponsored' && userRole === 'seller') load('/api/seller/sponsored-listings', setSponsoredListings)
    if (tab === 'sponsored-admin' && userRole === 'admin') load('/api/admin/sponsored-listings', setAdminSponsoredListings)
    if (tab === 'giftcards' && userRole === 'admin') load('/api/admin/gift-cards', setGiftCards)
    if (tab === 'shop-feed' && userRole === 'customer') load('/api/my/followed-shops', setShopFeed)
    if (tab === 'seller-chat' && ['customer', 'seller'].includes(userRole)) load('/api/my/seller-messages', setSellerMessages)
    if (tab === 'push-notifications' && ['customer', 'seller'].includes(userRole)) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((registration) => registration.pushManager.getSubscription())
          .then((subscription) => setPushSubscribed(Boolean(subscription)))
          .catch((requestError) => setError(requestError.message))
      }
    }
  }, [tab, authToken, userId, userRole, api])

  useEffect(() => {
    if (!sellerId) return
    api(`/api/sellers/${sellerId}`).then((data) => {
      setSeller(data)
      setNewSellerProductId((current) => data.products.some((product) => String(product.id) === current)
        ? current
        : String(data.products[0]?.id || ''))
    }).catch((requestError) => setError(requestError.message))
  }, [sellerId, api])

  useEffect(() => {
    if (!scannerEnabled) return undefined
    let active = true
    let stream
    let frame = 0
    const videoElement = scannerVideoRef.current
    if (!globalThis.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) return undefined
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
        if (!active) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        const video = videoElement
        if (!video) throw new Error('Camera preview is unavailable')
        video.srcObject = stream
        await video.play()
        const detector = new globalThis.BarcodeDetector({ formats: ['qr_code'] })
        const scanFrame = async () => {
          if (!active || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
            if (active) frame = requestAnimationFrame(scanFrame)
            return
          }
          try {
            const results = await detector.detect(video)
            if (results.length) {
              active = false
              setScannerEnabled(false)
              stream?.getTracks().forEach((track) => track.stop())
              onOrderScannedRef.current?.(results[0].rawValue)
              return
            }
          } catch (scanError) {
            setError(scanError.message || 'Could not read the QR code')
            setScannerEnabled(false)
            return
          }
          if (active) frame = requestAnimationFrame(scanFrame)
        }
        scanFrame()
      } catch (cameraError) {
        if (active) {
          setError(cameraError.message || 'Could not open the camera')
          setScannerEnabled(false)
        }
      }
    }
    start()
    return () => {
      active = false
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((track) => track.stop())
      if (videoElement) videoElement.srcObject = null
    }
  }, [scannerEnabled])

  const runAction = useCallback(async (action, successMessage) => {
    setError('')
    setMessage('')
    try {
      await action()
      if (successMessage) setMessage(successMessage)
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [])

  const onOrderScanned = useCallback(async (rawValue) => {
    const match = String(rawValue || '').match(/BMS\s+Order\s+(BMS-[A-Z0-9]+)/iu) ||
      String(rawValue || '').match(/(BMS-[A-Z0-9]+)/iu)
    if (!match) {
      setError('This QR code does not contain a valid BMS order ID')
      return
    }
    const order = scannerOrders.find((item) => item.orderId === match[1].toUpperCase())
    if (!order) {
      setError('This order is not available in your account')
      return
    }
    setScannerEnabled(false)
    await runAction(async () => {
      const path = userRole === 'admin'
        ? `/api/admin/orders/${encodeURIComponent(order.orderId)}/status`
        : `/api/seller/orders/${encodeURIComponent(order.orderId)}/status`
      const updated = await api(path, { method: 'PATCH', body: JSON.stringify({ status: scannerTargetStatus }) })
      setScannerOrders((items) => items.map((item) => item.orderId === order.orderId
        ? { ...item, status: updated.status || scannerTargetStatus }
        : item))
    }, `Order ${order.orderId} marked ${scannerTargetStatus}`)
  }, [scannerOrders, userRole, scannerTargetStatus, api, runAction])
  useEffect(() => {
    onOrderScannedRef.current = onOrderScanned
  }, [onOrderScanned])

  const toggleOrderScanner = () => {
    if (scannerEnabled) {
      setScannerEnabled(false)
      return
    }
    setError('')
    if (!globalThis.BarcodeDetector) {
      setError('QR scanning is not supported by this browser. Use a recent Chromium browser or update the order manually.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is unavailable in this browser or connection.')
      return
    }
    setScannerEnabled(true)
  }

  const downloadProtectedFile = async (path, filename) => {
    const response = await fetch(path, { headers: authToken ? { Authorization: `Bearer ${authToken}` } : {} })
    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.message || `Request failed (${response.status})`)
    }
    const url = URL.createObjectURL(await response.blob())
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  const generateProductDraft = (form) => {
    const formData = new FormData(form)
    const name = String(formData.get('name') || '').trim()
    const category = String(formData.get('category') || '').trim()
    if (!name) {
      setError('Enter a product name before drafting content')
      return
    }
    form.elements.description.value = `${name} is a practical ${category.toLowerCase()} choice for everyday use. Enjoy dependable quality, useful features, and convenient delivery from BMS. Check the product details and choose the quantity that suits you.`
    form.elements.seoTitle.value = `${name} | BMS ${category}`
    form.elements.seoDescription.value = `Shop ${name} in ${category} at BMS. Explore product details, current pricing, and convenient delivery.`
    setError('')
    setMessage('Template-based product draft created. Review and edit it before listing.')
  }

  const availableTabs = [
    { id: 'compare', label: 'Compare products' },
    { id: 'sellers', label: 'Seller stores' },
    { id: 'bundles', label: 'Bundles & subscriptions' },
    ...(currentUser?.role === 'customer' ? [
      { id: 'seller-chat', label: 'Chat with sellers' },
      { id: 'shop-feed', label: 'Followed shop updates' },
      { id: 'push-notifications', label: 'Push notifications' },
      { id: 'addresses', label: 'Saved addresses' },
      { id: 'vouchers', label: 'Voucher wallet' },
      { id: 'rewards', label: 'Points & gift cards' },
      { id: 'product-offers', label: 'Offers & group buys' },
      { id: 'creator-store', label: 'Creator storefront' },
      { id: 'returns', label: 'Returns' },
      { id: 'alerts', label: 'Price & stock alerts' },
      { id: 'subscriptions', label: 'My subscriptions' },
      { id: 'warranty', label: 'Warranty service requests' },
    ] : []),
    ...(currentUser?.role === 'seller' ? [
      { id: 'seller-chat', label: 'Buyer messages' },
      { id: 'push-notifications', label: 'Push notifications' },
      { id: 'seller-products', label: 'My products' },
      { id: 'product-offers-seller', label: 'Buyer offers' },
      { id: 'scanner', label: 'QR order scanner' },
      { id: 'seller-questions', label: 'Product Q&A' },
      { id: 'seller-settings', label: 'Seller settings' },
      { id: 'sponsored', label: 'Promote products' },
    ] : []),
    ...(currentUser?.role === 'admin' ? [
      { id: 'audit', label: 'Audit & backup' },
      { id: 'reports', label: 'Sales reports' },
      { id: 'returns', label: 'Manage returns' },
      { id: 'seller-products', label: 'Seller products' },
      { id: 'giftcards', label: 'Issue gift cards' },
      { id: 'warranty-admin', label: 'Warranty requests' },
      { id: 'bundles-admin', label: 'Manage bundles' },
      { id: 'campaigns-admin', label: 'Manage campaigns' },
      { id: 'sponsored-admin', label: 'Sponsored listings' },
      { id: 'vouchers-admin', label: 'Manage vouchers' },
      { id: 'scanner', label: 'QR order scanner' },
    ] : []),
  ]

  const comparedProducts = products.filter((product) => compareIds.includes(product.id))

  const toggleShopFollow = async (targetSellerId) => {
    const result = await api(`/api/sellers/${targetSellerId}/follow`, { method: 'POST' })
    setFollowedSellerIds((ids) => result.following
      ? [...new Set([...ids, targetSellerId])]
      : ids.filter((id) => id !== targetSellerId))
  }

  const sendSellerMessage = async (event, conversationId = '') => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const text = String(form.get('message') || '').trim()
    if (!text) return
    const path = conversationId
      ? `/api/my/seller-messages/${conversationId}/reply`
      : '/api/my/seller-messages'
    const body = conversationId
      ? { message: text }
      : { sellerId: Number(sellerId), productId: Number(newSellerProductId), message: text }
    const updated = await api(path, { method: 'POST', body: JSON.stringify(body) })
    setSellerMessages((items) => [updated, ...items.filter((item) => item.id !== updated.id)])
    formElement.reset()
  }

  const togglePushNotifications = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      throw new Error(t('This browser does not support web push notifications'))
    }
    const registration = await navigator.serviceWorker.ready
    const existing = await registration.pushManager.getSubscription()
    if (existing) {
      await api('/api/push/subscribe', {
        method: 'DELETE',
        body: JSON.stringify({ endpoint: existing.endpoint }),
      })
      await existing.unsubscribe()
      setPushSubscribed(false)
      return
    }
    const response = await api('/api/push/public-key')
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') throw new Error(t('Notification permission was not granted'))
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeVapidKey(response.publicKey),
    })
    await api('/api/push/subscribe', { method: 'POST', body: JSON.stringify(subscription) })
    setPushSubscribed(true)
  }

  return (
    <div className="marketplace-features">
      <nav className="feature-tabs" aria-label={t('Marketplace features')}>
        {availableTabs.map((item) => (
          <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => { setTab(item.id); setError(''); setMessage('') }}>
            {t(item.label)}
          </button>
        ))}
      </nav>
      {error && <p className="feature-error" role="alert">{t(error)}</p>}
      {message && <p className="feature-success" role="status">{t(message)}</p>}

      {tab === 'compare' && (
        <section className="feature-panel">
          <h2>{t('Compare products')}</h2>
          <p>{t('Choose up to four products from the catalog to compare.')}</p>
          <div className="feature-product-choices">
            {products.map((product) => (
              <label key={product.id}>
                <input
                  type="checkbox"
                  checked={compareIds.includes(product.id)}
                  disabled={!compareIds.includes(product.id) && compareIds.length >= 4}
                  onChange={() => setCompareIds((ids) => ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [...ids, product.id])}
                />
                {product.name}
              </label>
            ))}
          </div>
          {comparedProducts.length > 0 ? (
            <div className="compare-grid">
              {comparedProducts.map((product) => (
                <article className="compare-card" key={product.id}>
                  <button className="text-button" onClick={() => setCompareIds((ids) => ids.filter((id) => id !== product.id))}>{t('Remove')}</button>
                  <img src={product.image} alt={product.name} />
                  <h3>{product.name}</h3>
                  <p>{t(product.category)}</p>
                  <strong>{formatMoney(product.price)}</strong>
                  <span>★ {product.rating || 0}</span>
                  <span>{product.stock > 0 ? t('In stock') : t('Out of stock')}</span>
                </article>
              ))}
            </div>
          ) : <p>{t('No products selected for comparison.')}</p>}
        </section>
      )}

      {tab === 'bundles' && (
        <section className="feature-panel">
          <h2>{t('Bundle deals')}</h2>
          <p>{t('Add every item in a bundle to your cart to apply its discount at checkout.')}</p>
          <div className="feature-record-list">
            {bundles.map((bundle) => (
              <article key={bundle.id}>
                <strong>{bundle.name} · {bundle.discountPercent}% {t('off')}</strong>
                <span>{bundle.products.map((product) => product.name).join(' + ')}</span>
                <span>{t('Bundle price')}: {formatMoney(bundle.products.reduce((sum, product) => sum + product.price, 0) * (1 - bundle.discountPercent / 100))}</span>
                <button className="primary-btn" onClick={() => onAddBundle(bundle)}>{t('Add bundle to cart')}</button>
              </article>
            ))}
            {!bundles.length && <p>{t('No bundle deals are available right now.')}</p>}
          </div>
          <p>{t('Subscriptions are reminders only. Renewals require you to place and pay for a new order.')}</p>
        </section>
      )}

      {tab === 'sellers' && (
        <section className="feature-panel">
          <h2>{t('Seller stores')}</h2>
          {!seller ? (
            <div className="seller-list">
              {sellers.map((item) => (
                <div className="seller-card-wrap" key={item.id}>
                  <button className="seller-card" onClick={() => setSellerId(String(item.id))}>
                    <strong>{item.name}</strong>
                    {item.mallVerified && <span className="mall-badge">{t('BMS Mall')}</span>}
                    <span>★ {item.rating || t('New seller')} · {item.reviewCount} {t('reviews')}</span>
                    <span>{item.productCount} {t('products')}</span>
                  </button>
                  {currentUser?.role === 'customer' && <button type="button" className="text-button" onClick={() => runAction(
                    () => toggleShopFollow(item.id),
                    followedSellerIds.includes(item.id) ? t('Shop unfollowed') : t('Shop followed'),
                  )}>{t(followedSellerIds.includes(item.id) ? 'Unfollow shop' : 'Follow shop')}</button>}
                </div>
              ))}
              {!sellers.length && <p>{t('No seller stores are available yet.')}</p>}
            </div>
          ) : (
            <>
              <button className="text-button" onClick={() => { setSellerId(''); setSeller(null) }}>← {t('All sellers')}</button>
              <div className={`seller-storefront theme-${['classic', 'night', 'forest', 'rose'].includes(seller.storefrontTheme) ? seller.storefrontTheme : 'classic'}`}>
                <h3>{seller.name} · ★ {seller.rating || t('New seller')} {seller.mallVerified && <span className="mall-badge">{t('BMS Mall')}</span>}</h3>
                {seller.storefrontTagline && <p>{seller.storefrontTagline}</p>}
                <p>{seller.reviewCount} {t('reviews')}</p>
                {currentUser?.role === 'customer' && <div className="feature-actions">
                  <button type="button" onClick={() => runAction(
                    () => toggleShopFollow(seller.id),
                    followedSellerIds.includes(seller.id) ? t('Shop unfollowed') : t('Shop followed'),
                  )}>{t(followedSellerIds.includes(seller.id) ? 'Unfollow shop' : 'Follow shop')}</button>
                  <button type="button" onClick={() => { setTab('seller-chat'); setError(''); setMessage('') }}>{t('Chat with seller')}</button>
                </div>}
                <div className="feature-product-choices">
                  {seller.products.map((product) => <span key={product.id}>{product.name} · {formatMoney(product.price)}</span>)}
                  {!seller.products.length && <p>{t('This seller has no listed products yet.')}</p>}
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {tab === 'seller-chat' && ['customer', 'seller'].includes(currentUser?.role) && (
        <section className="feature-panel">
          <h2>{t(currentUser.role === 'seller' ? 'Buyer messages' : 'Chat with sellers')}</h2>
          {currentUser.role === 'customer' && (
            <form className="feature-form" onSubmit={(event) => runAction(() => sendSellerMessage(event))}>
              <label>{t('Choose a seller')}<select value={sellerId} onChange={(event) => setSellerId(event.target.value)} required>
                <option value="">{t('Choose a seller')}</option>
                {sellers.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
              </select></label>
              <label>{t('Product')}<select value={newSellerProductId} onChange={(event) => setNewSellerProductId(event.target.value)} required>
                {(seller?.products || []).map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}
              </select></label>
              <label>{t('Message')}<input name="message" maxLength="1000" required placeholder={t('Ask about size, stock, or product details')} /></label>
              <button className="primary-btn" type="submit" disabled={!sellerId || !newSellerProductId}>{t('Send to seller')}</button>
            </form>
          )}
          <div className="feature-record-list">
            {sellerMessages.map((conversation) => (
              <article key={conversation.id}>
                <strong>{conversation.productName} · {currentUser.role === 'seller' ? conversation.customerName : conversation.sellerName}</strong>
                {(conversation.messages || []).map((item) => (
                  <p key={item.id}><b>{t(item.senderRole === 'seller' ? 'Seller' : 'Buyer')}:</b> {item.text}</p>
                ))}
                <form className="feature-form" onSubmit={(event) => runAction(() => sendSellerMessage(event, conversation.id))}>
                  <label>{t('Reply')}<input name="message" maxLength="1000" required /></label>
                  <button type="submit">{t('Send')}</button>
                </form>
              </article>
            ))}
            {!sellerMessages.length && <p>{t('No seller conversations yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'shop-feed' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Followed shop updates')}</h2>
          {shopFeed.map((follow) => (
            <article className="feature-record-list" key={follow.seller.id}>
              <h3>{follow.seller.name}</h3>
              {follow.updates.map((update, index) => (
                <article key={`${update.type}-${update.product.id}-${index}`}>
                  <strong>{t(update.type === 'offer' ? 'Shop offer' : 'New product')}: {update.product.name}</strong>
                  <span>{formatMoney(update.product.price)} · {new Date(update.createdAt).toLocaleString()}</span>
                </article>
              ))}
              {!follow.updates.length && <p>{t('No new shop updates yet.')}</p>}
            </article>
          ))}
          {!shopFeed.length && <p>{t('Follow a shop to see new products and offers here.')}</p>}
        </section>
      )}

      {tab === 'push-notifications' && ['customer', 'seller'].includes(currentUser?.role) && (
        <section className="feature-panel">
          <h2>{t('Push notifications')}</h2>
          <p>{t('Receive browser notifications for seller messages and order status updates.')}</p>
          <button className="primary-btn" type="button" onClick={() => runAction(
            togglePushNotifications,
            t(pushSubscribed ? 'Push notifications disabled' : 'Push notifications enabled'),
          )}>{t(pushSubscribed ? 'Disable push notifications' : 'Enable push notifications')}</button>
        </section>
      )}

      {tab === 'sponsored' && currentUser?.role === 'seller' && (
        <section className="feature-panel">
          <h2>{t('Promote a product')}</h2>
          <p>{t('Sponsored requests require external payment. An admin activates placement only after recording payment.')}</p>
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            runAction(async () => {
              const listing = await api('/api/seller/sponsored-listings', {
                method: 'POST',
                body: JSON.stringify({ productId: form.get('productId'), days: Number(form.get('days')) }),
              })
              setSponsoredListings((items) => [listing, ...items])
            }, t('Sponsored request submitted'))
          }}>
            <label>{t('My product')}<select name="productId" required>
              <option value="">{t('Choose a product')}</option>
              {sellerProducts.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}
            </select></label>
            <label>{t('Days')}<input name="days" type="number" min="1" max="30" defaultValue="7" required /></label>
            <button className="primary-btn" type="submit">{t('Request sponsored placement')}</button>
          </form>
          <div className="feature-record-list">
            {sponsoredListings.map((item) => (
              <article key={item.id}>
                <strong>{item.productName} · {formatMoney(item.totalFee)}</strong>
                <span>{item.days} {t('days')} · {t(item.status)}</span>
                <small>{t(item.paymentNote)}</small>
              </article>
            ))}
            {!sponsoredListings.length && <p>{t('No sponsored requests yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'sponsored-admin' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <h2>{t('Sponsored listing requests')}</h2>
          <p>{t('Confirm that off-platform payment was received before activating a paid placement.')}</p>
          <div className="feature-record-list">
            {adminSponsoredListings.map((item) => (
              <article key={item.id}>
                <strong>{item.productName} · {item.sellerName}</strong>
                <span>{item.days} {t('days')} · {formatMoney(item.totalFee)} · {t(item.status)}</span>
                {item.status === 'Pending Payment' && <div className="feature-actions">
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/admin/sponsored-listings/${item.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: 'Active', paymentConfirmed: true }),
                    })
                    setAdminSponsoredListings((items) => items.map((record) => record.id === updated.id ? updated : record))
                  }, t('Sponsored listing activated after payment'))}>{t('Payment received · Activate')}</button>
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/admin/sponsored-listings/${item.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: 'Rejected' }),
                    })
                    setAdminSponsoredListings((items) => items.map((record) => record.id === updated.id ? updated : record))
                  }, t('Sponsored request rejected'))}>{t('Reject')}</button>
                </div>}
              </article>
            ))}
            {!adminSponsoredListings.length && <p>{t('No sponsored requests yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'subscriptions' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('My subscriptions')}</h2>
          <p>{t('Subscriptions do not charge or create orders automatically. You choose when to reorder.')}</p>
          <div className="feature-record-list">
            {subscriptions.map((subscription) => (
              <article key={subscription.id}>
                <strong>{subscription.product?.name || `Product ${subscription.productId}`} · {subscription.quantity} × {t(subscription.frequency)}</strong>
                <span>{t(subscription.status)} · {t('Next reminder')}: {new Date(subscription.nextDueAt).toLocaleDateString()}</span>
                {subscription.status === 'Active' && subscription.product && (
                  <div className="feature-inline-actions">
                    <button onClick={() => onAddSubscription(subscription.product, subscription.quantity)}>{t('Add to cart to reorder')}</button>
                    <button onClick={() => runAction(async () => {
                      const result = await api(`/api/my/subscriptions/${subscription.id}`, { method: 'DELETE' })
                      setSubscriptions((items) => items.map((item) => item.id === result.id ? { ...item, ...result } : item))
                    }, 'Subscription cancelled')}>{t('Cancel subscription')}</button>
                  </div>
                )}
              </article>
            ))}
            {!subscriptions.length && <p>{t('No subscriptions yet.')}</p>}
          </div>
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            body.productId = Number(body.productId)
            body.quantity = Number(body.quantity)
            runAction(async () => {
              const subscription = await api('/api/my/subscriptions', { method: 'POST', body: JSON.stringify(body) })
              setSubscriptions((items) => [subscription, ...items])
              form.reset()
            }, 'Subscription reminder created')
          }}>
            <label>{t('Product')}<select name="productId" required defaultValue="">
              <option value="" disabled>{t('Choose a product')}</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select></label>
            <label>{t('Renewal frequency')}<select name="frequency" defaultValue="monthly"><option value="weekly">{t('weekly')}</option><option value="monthly">{t('monthly')}</option></select></label>
            <label>{t('Quantity')}<input name="quantity" type="number" min="1" max="20" defaultValue="1" required /></label>
            <button className="primary-btn" type="submit">{t('Create reminder')}</button>
          </form>
        </section>
      )}

      {tab === 'warranty' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Warranty service requests')}</h2>
          <p>{t('Requests are reviewed manually. Submitting a request does not guarantee warranty coverage.')}</p>
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            const [orderId, productId] = String(body.orderProduct || '').split('|')
            delete body.orderProduct
            body.orderId = orderId
            body.productId = Number(productId)
            runAction(async () => {
              const claim = await api('/api/my/warranty-claims', { method: 'POST', body: JSON.stringify(body) })
              setWarrantyClaims((items) => [claim, ...items])
              form.reset()
            }, 'Service request submitted for review')
          }}>
            <label>{t('Delivered product')}<select name="orderProduct" required defaultValue="">
              <option value="" disabled>{t('Choose a delivered item')}</option>
              {orders.filter((order) => order.status === 'Delivered').flatMap((order) =>
                order.items.map((item) => <option key={`${order.id}-${item.id}`} value={`${order.id}|${item.id}`}>{item.name} · {order.id}</option>),
              )}
            </select></label>
            <label>{t('Describe the issue')}<textarea name="details" maxLength="1000" required /></label>
            <button className="primary-btn" type="submit">{t('Submit service request')}</button>
          </form>
          <div className="feature-record-list">
            {warrantyClaims.map((claim) => <article key={claim.id}><strong>{claim.productName} · {t(claim.status)}</strong><span>{claim.orderId} · {claim.details}</span></article>)}
            {!warrantyClaims.length && <p>{t('No service requests yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'warranty-admin' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <h2>{t('Warranty requests')}</h2>
          <div className="feature-record-list">
            {warrantyClaims.map((claim) => (
              <article key={claim.id}>
                <strong>{claim.productName} · {claim.customerName} · {t(claim.status)}</strong>
                <span>{claim.orderId} · {claim.details}</span>
                <div className="feature-inline-actions">
                  {['Under Review', 'Approved', 'Rejected', 'Completed'].map((status) => (
                    <button key={status} onClick={() => runAction(async () => {
                      const updated = await api(`/api/admin/warranty-claims/${claim.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
                      setWarrantyClaims((items) => items.map((item) => item.id === updated.id ? updated : item))
                    }, `Service request ${status.toLowerCase()}`)}>{t(status)}</button>
                  ))}
                </div>
              </article>
            ))}
            {!warrantyClaims.length && <p>{t('No service requests yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'seller-questions' && currentUser?.role === 'seller' && (
        <section className="feature-panel">
          <h2>{t('Product Q&A')}</h2>
          <div className="feature-record-list">
            {sellerQuestions.map((question) => (
              <article key={question.id}>
                <strong>{question.productName || products.find((item) => item.id === question.productId)?.name} · {question.customerName}</strong>
                <span>{question.question}</span>
                {question.answer ? <p>{t('Your answer')}: {question.answer}</p> : (
                  <form className="feature-form compact-form" onSubmit={(event) => {
                    event.preventDefault()
                    const answer = questionDrafts[question.id] || ''
                    runAction(async () => {
                      const updated = await api(`/api/seller/questions/${question.id}/answer`, {
                        method: 'POST', body: JSON.stringify({ answer }),
                      })
                      setSellerQuestions((items) => items.map((item) => item.id === updated.id ? updated : item))
                    }, 'Answer sent')
                  }}>
                    <label>{t('Your answer')}<input value={questionDrafts[question.id] || ''} onChange={(event) => setQuestionDrafts((drafts) => ({ ...drafts, [question.id]: event.target.value }))} maxLength="1000" required /></label>
                    <button className="primary-btn" type="submit">{t('Send answer')}</button>
                  </form>
                )}
              </article>
            ))}
            {!sellerQuestions.length && <p>{t('No product questions yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'seller-settings' && currentUser?.role === 'seller' && (
        <section className="feature-panel">
          <h2>{t('Seller storefront settings')}</h2>
          {sellerSettings ? (
            <form className="feature-form seller-settings-form" onSubmit={(event) => {
              event.preventDefault()
              const form = event.currentTarget
              const body = Object.fromEntries(new FormData(form).entries())
              body.vacationMode = body.vacationMode === 'on'
              runAction(async () => {
                const updated = await api('/api/seller/settings', {
                  method: 'PATCH', body: JSON.stringify(body),
                })
                setSellerSettings(updated)
              }, 'Storefront settings saved')
            }}>
              <label>{t('Store tagline')}<input name="storefrontTagline" maxLength="200" defaultValue={sellerSettings.storefrontTagline} /></label>
              <label>{t('Storefront theme')}<select name="storefrontTheme" defaultValue={sellerSettings.storefrontTheme}>
                <option value="classic">{t('Classic')}</option>
                <option value="night">{t('Night')}</option>
                <option value="forest">{t('Forest')}</option>
                <option value="rose">{t('Rose')}</option>
              </select></label>
              <label className="feature-inline">
                <input type="checkbox" name="vacationMode" defaultChecked={sellerSettings.vacationMode} />
                {t('Vacation mode (pause new orders)')}
              </label>
              <button className="primary-btn" type="submit">{t('Save storefront settings')}</button>
            </form>
          ) : <p>{t('Loading seller settings...')}</p>}
          <p>{t('Your listings stay visible while vacation mode is on, but customers cannot place new orders.')}</p>
        </section>
      )}

      {tab === 'vouchers' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Voucher wallet')}</h2>
          <p>{t('Collect a voucher before using it at checkout. Each collected voucher can be used once.')}</p>
          <h3>{t('Collectible vouchers')}</h3>
          <div className="feature-record-list">
            {voucherOffers.map((voucher) => {
              const claim = myVouchers.find((item) => item.code === voucher.code)
              return (
                <article key={voucher.code}>
                  <strong>{voucher.code} · {voucher.discountPercent}% {t('discount')}</strong>
                  <span>{t('Minimum order')}: {formatMoney(voucher.minimumSubtotal)}{voucher.expiresAt && ` · ${t('Expires')}: ${new Date(voucher.expiresAt).toLocaleDateString()}`}</span>
                  {claim ? (
                    <div className="feature-inline-actions">
                      <span>{t(claim.status)}</span>
                      {claim.status === 'Available' && <button className="primary-btn" onClick={() => onUseVoucher(voucher.code)}>{t('Use at checkout')}</button>}
                    </div>
                  ) : (
                    <button className="primary-btn" onClick={() => runAction(async () => {
                      const result = await api(`/api/my/vouchers/${encodeURIComponent(voucher.code)}/claim`, { method: 'POST' })
                      setMyVouchers((items) => [result, ...items])
                    }, 'Voucher collected')}>{t('Collect voucher')}</button>
                  )}
                </article>
              )
            })}
            {!voucherOffers.length && <p>{t('No collectible vouchers are available right now.')}</p>}
          </div>
          <h3>{t('My collected vouchers')}</h3>
          <div className="feature-record-list">
            {myVouchers.map((voucher) => (
              <article key={voucher.id}>
                <strong>{voucher.code} · {voucher.discountPercent ?? 0}% {t('discount')}</strong>
                <span>{t(voucher.status)} · {t('Collected')}: {new Date(voucher.claimedAt).toLocaleDateString()}</span>
                {voucher.status === 'Available' && <button className="primary-btn" onClick={() => onUseVoucher(voucher.code)}>{t('Use at checkout')}</button>}
              </article>
            ))}
            {!myVouchers.length && <p>{t('You have not collected any vouchers yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'campaigns-admin' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <h2>{t('Campaign management')}</h2>
          <p>{t('Campaigns group products for a scheduled storefront promotion. Product prices remain the prices configured on each listing.')}</p>
          <div className="feature-record-list">
            {adminCampaigns.map((campaign) => (
              <article key={campaign.id}>
                <strong>{campaign.title} · {t(campaign.type === 'flash-sale' ? 'Flash Sale' : 'Special campaign')}</strong>
                <span>{t(campaign.status)} · {new Date(campaign.startsAt).toLocaleString()} – {new Date(campaign.endsAt).toLocaleString()} · {campaign.products.length} {t('products')}</span>
                <button onClick={() => runAction(async () => {
                  const status = campaign.status === 'Active' ? 'Inactive' : 'Active'
                  const updated = await api(`/api/admin/campaigns/${campaign.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
                  setAdminCampaigns((items) => items.map((item) => item.id === updated.id ? { ...item, ...updated } : item))
                  onCampaignsChanged(await api('/api/campaigns'))
                }, 'Campaign status updated')}>{t(campaign.status === 'Active' ? 'Deactivate' : 'Activate')}</button>
              </article>
            ))}
            {!adminCampaigns.length && <p>{t('No campaigns have been created yet.')}</p>}
          </div>
          <form className="feature-form campaign-admin-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            body.productIds = selectedCampaignProductIds
            runAction(async () => {
              const campaign = await api('/api/admin/campaigns', { method: 'POST', body: JSON.stringify(body) })
              setAdminCampaigns((items) => [campaign, ...items])
              setSelectedCampaignProductIds([])
              form.reset()
              onCampaignsChanged(await api('/api/campaigns'))
            }, 'Campaign created')
          }}>
            <label>{t('Campaign title')}<input name="title" maxLength="100" required /></label>
            <label>{t('Short description')}<input name="subtitle" maxLength="160" /></label>
            <label>{t('Campaign type')}<select name="type" defaultValue="flash-sale"><option value="flash-sale">{t('Flash Sale')}</option><option value="campaign">{t('Special campaign')}</option></select></label>
            <label>{t('Starts at')}<input name="startsAt" type="datetime-local" required /></label>
            <label>{t('Ends at')}<input name="endsAt" type="datetime-local" required /></label>
            <fieldset className="feature-product-choices campaign-product-picker">
              <legend>{t('Select 1–12 products')}</legend>
              {products.map((product) => <label key={product.id}>
                <input type="checkbox" checked={selectedCampaignProductIds.includes(product.id)} disabled={!selectedCampaignProductIds.includes(product.id) && selectedCampaignProductIds.length >= 12} onChange={() => setSelectedCampaignProductIds((ids) => ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [...ids, product.id])} />
                {product.name}
              </label>)}
            </fieldset>
            <button className="primary-btn" type="submit" disabled={!selectedCampaignProductIds.length}>{t('Create campaign')}</button>
          </form>
        </section>
      )}

      {tab === 'vouchers-admin' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <h2>{t('Voucher management')}</h2>
          <div className="feature-record-list">
            {adminCoupons.map((coupon) => (
              <article key={coupon.code}>
                <strong>{coupon.code} · {coupon.discountPercent}% {t('discount')}</strong>
                <span>{t(coupon.status)} · {t('Minimum order')}: {formatMoney(coupon.minimumSubtotal)} · {coupon.claimRequired ? t('Collectible voucher') : t('Public coupon')}</span>
                <button onClick={() => runAction(async () => {
                  const status = coupon.status === 'Active' ? 'Inactive' : 'Active'
                  const updated = await api(`/api/admin/coupons/${encodeURIComponent(coupon.code)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
                  setAdminCoupons((items) => items.map((item) => item.code === updated.code ? updated : item))
                }, 'Voucher status updated')}>{t(coupon.status === 'Active' ? 'Deactivate' : 'Activate')}</button>
              </article>
            ))}
            {!adminCoupons.length && <p>{t('No vouchers or coupons have been created yet.')}</p>}
          </div>
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            body.discountPercent = Number(body.discountPercent)
            body.minimumSubtotal = Number(body.minimumSubtotal)
            runAction(async () => {
              const coupon = await api('/api/admin/coupons', { method: 'POST', body: JSON.stringify(body) })
              setAdminCoupons((items) => [coupon, ...items])
              form.reset()
            }, 'Collectible voucher created')
          }}>
            <label>{t('Voucher code')}<input name="code" minLength="3" maxLength="24" required /></label>
            <label>{t('Discount percent')}<input name="discountPercent" type="number" min="1" max="50" required /></label>
            <label>{t('Minimum order (BDT)')}<input name="minimumSubtotal" type="number" min="0" step="1" defaultValue="0" required /></label>
            <label>{t('Expiry (optional)')}<input name="expiresAt" type="datetime-local" /></label>
            <button className="primary-btn" type="submit">{t('Create voucher')}</button>
          </form>
        </section>
      )}

      {tab === 'bundles-admin' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <h2>{t('Manage bundles')}</h2>
          <div className="feature-record-list">
            {adminBundles.map((bundle) => (
              <article key={bundle.id}>
                <strong>{bundle.name} · {bundle.discountPercent}% · {t(bundle.status)}</strong>
                <span>{bundle.products.map((product) => product.name).join(' + ')}</span>
                <button className="text-button" onClick={() => runAction(async () => {
                  const status = bundle.status === 'Active' ? 'Inactive' : 'Active'
                  const updated = await api(`/api/admin/bundles/${bundle.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
                  setAdminBundles((items) => items.map((item) => item.id === updated.id ? { ...item, ...updated, products: item.products } : item))
                }, 'Bundle status updated')}>{bundle.status === 'Active' ? t('Deactivate') : t('Activate')}</button>
              </article>
            ))}
          </div>
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            body.discountPercent = Number(body.discountPercent)
            body.productIds = selectedBundleProductIds
            runAction(async () => {
              const bundle = await api('/api/admin/bundles', { method: 'POST', body: JSON.stringify(body) })
              setAdminBundles((items) => [...items, bundle])
              setBundles((items) => [...items, bundle])
              setSelectedBundleProductIds([])
              form.reset()
            }, 'Bundle created')
          }}>
            <label>{t('Bundle name')}<input name="name" required maxLength="100" /></label>
            <label>{t('Discount percent')}<input name="discountPercent" type="number" min="1" max="40" required /></label>
            <fieldset className="feature-product-choices"><legend>{t('Select 2–4 products')}</legend>
              {products.map((product) => <label key={product.id}>
                <input type="checkbox" checked={selectedBundleProductIds.includes(product.id)} disabled={!selectedBundleProductIds.includes(product.id) && selectedBundleProductIds.length >= 4} onChange={() => setSelectedBundleProductIds((ids) => ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [...ids, product.id])} />
                {product.name}
              </label>)}
            </fieldset>
            <button className="primary-btn" type="submit" disabled={selectedBundleProductIds.length < 2}>{t('Create bundle')}</button>
          </form>
        </section>
      )}

      {tab === 'addresses' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Saved addresses')}</h2>
          <div className="feature-record-list">
            {addresses.map((address) => (
              <article key={address.id}>
                <strong>{address.name} {address.isDefault && `· ${t('Default')}`}</strong>
                <span>{address.phone} · {address.street}, {address.city} {address.postalCode}</span>
                <button className="text-button" onClick={() => runAction(async () => {
                  await api(`/api/my/addresses/${address.id}`, { method: 'DELETE' })
                  setAddresses((items) => items.filter((item) => item.id !== address.id))
                }, 'Address removed')}>{t('Remove')}</button>
              </article>
            ))}
            {!addresses.length && <p>{t('No saved addresses yet.')}</p>}
          </div>
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            body.isDefault = body.isDefault === 'on'
            runAction(async () => {
              const address = await api('/api/my/addresses', { method: 'POST', body: JSON.stringify(body) })
              setAddresses((items) => [...items.map((item) => ({ ...item, isDefault: address.isDefault ? false : item.isDefault })), address])
              form.reset()
            }, 'Address saved')
          }}>
            <label>{t('Full name')}<input name="name" required /></label>
            <label>{t('Phone number')}<input name="phone" required /></label>
            <label>{t('Street address')}<input name="street" required /></label>
            <label>{t('City')}<input name="city" required /></label>
            <label>{t('Postal code')}<input name="postalCode" /></label>
            <label className="feature-inline"><input name="isDefault" type="checkbox" /> {t('Make default')}</label>
            <button type="submit" className="primary-btn">{t('Save address')}</button>
          </form>
        </section>
      )}

      {tab === 'rewards' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Points & gift cards')}</h2>
          {loyalty && (
            <>
              <div className="feature-summary">
                <article><strong>{loyalty.points}</strong><span>{t('Points')}</span></article>
                <article><strong>{loyalty.giftBalance} BDT</strong><span>{t('Gift card balance')}</span></article>
                <article><strong>{loyalty.referrals}</strong><span>{t('Successful referrals')}</span></article>
              </div>
              <p>{t('Referral code')}: <strong>{loyalty.referralCode}</strong></p>
              <p>{t('Earn 1 point per 100 BDT spent; a referred friend earns you 100 points after their first delivered order.')}</p>
              <div className="feature-record-list">
                {loyalty.transactions.map((transaction) => (
                  <article key={transaction.id}>
                    <strong>{transaction.giftCredit
                      ? `+${transaction.giftCredit} BDT ${t('gift credit')}`
                      : `${transaction.points > 0 ? '+' : ''}${transaction.points} ${t('points')}`}</strong>
                    <span>{transaction.orderId || transaction.note || t('Gift card credit')} · {new Date(transaction.createdAt).toLocaleDateString()}</span>
                  </article>
                ))}
              </div>
            </>
          )}
          <form className="feature-form birthday-voucher-form" onSubmit={(event) => {
            event.preventDefault()
            runAction(async () => {
              const saved = await api('/api/my/birthday', {
                method: 'PUT',
                body: JSON.stringify({
                  consent: birthday.consent,
                  month: Number(birthday.month),
                  day: Number(birthday.day),
                }),
              })
              setBirthday({ consent: saved.consent, month: saved.month || '', day: saved.day || '' })
              if (loyalty) setLoyalty({ ...loyalty, birthdayConsent: saved.consent })
            }, birthday.consent ? 'Birthday details saved' : 'Birthday data removed')
          }}>
            <label className="feature-inline">
              <input type="checkbox" checked={birthday.consent} onChange={(event) => setBirthday((value) => ({ ...value, consent: event.target.checked }))} />
              {t('I consent to save my birthday month/day and receive one birthday voucher each year.')}
            </label>
            {birthday.consent && <>
              <label>{t('Birthday month')}<input type="number" min="1" max="12" value={birthday.month} onChange={(event) => setBirthday((value) => ({ ...value, month: event.target.value }))} required /></label>
              <label>{t('Birthday day')}<input type="number" min="1" max="31" value={birthday.day} onChange={(event) => setBirthday((value) => ({ ...value, day: event.target.value }))} required /></label>
            </>}
            <button type="submit">{t(birthday.consent ? 'Save birthday preference' : 'Remove birthday data')}</button>
          </form>
          <form className="feature-form compact-form" onSubmit={(event) => {
            event.preventDefault()
            runAction(async () => {
              const result = await api('/api/gift-cards/redeem', {
                method: 'POST',
                body: JSON.stringify({ code: giftCode }),
              })
              setLoyalty((current) => ({ ...current, giftBalance: result.giftBalance }))
              setGiftCode('')
            }, 'Gift card redeemed')
          }}>
            <label>{t('Redeem gift card')}<input value={giftCode} onChange={(event) => setGiftCode(event.target.value)} required /></label>
            <button className="primary-btn" type="submit">{t('Redeem')}</button>
          </form>
        </section>
      )}

      {tab === 'product-offers' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Offers & group buys')}</h2>
          <div className="feature-record-list">
            {productOffers.map((offer) => (
              <article key={offer.id}>
                <strong>{offer.productName} · {offer.amount} BDT · {t(offer.status)}</strong>
                <span>{offer.acceptedPrice ? `${t('Current price')}: ${offer.acceptedPrice} BDT · ` : ''}{t('Expires')}: {new Date(offer.expiresAt).toLocaleString()}</span>
                {offer.status === 'Countered' && <div className="feature-inline-actions">
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/my/product-offers/${offer.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'accept' }) })
                    setProductOffers((items) => items.map((item) => item.id === updated.id ? updated : item))
                  }, 'Counter-offer accepted. Open the product to add it to your cart.')}>{t('Accept counter-offer')}</button>
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/my/product-offers/${offer.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'reject' }) })
                    setProductOffers((items) => items.map((item) => item.id === updated.id ? updated : item))
                  }, 'Counter-offer rejected')}>{t('Reject')}</button>
                </div>}
              </article>
            ))}
            {!productOffers.length && <p>{t('No product offers yet.')}</p>}
          </div>
          <h3>{t('Group buys')}</h3>
          <div className="feature-record-list">
            {myGroupBuys.map((group) => (
              <article key={group.id}>
                <strong>{group.productName} · {group.participants.length}/3 · {t(group.status)}</strong>
                <span>{t('Ends')}: {new Date(group.expiresAt).toLocaleString()}</span>
              </article>
            ))}
            {!myGroupBuys.length && <p>{t('You have not joined a group buy yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'product-offers-seller' && currentUser?.role === 'seller' && (
        <section className="feature-panel">
          <h2>{t('Buyer offers')}</h2>
          <p>{t('Accept, reject or counter buyer offers. Offers and counter-offers expire after 24 hours.')}</p>
          <div className="feature-record-list">
            {productOffers.map((offer) => (
              <article key={offer.id}>
                <strong>{offer.productName} · {offer.buyerName} · {offer.amount} BDT · {t(offer.status)}</strong>
                <span>{t('Expires')}: {new Date(offer.expiresAt).toLocaleString()}</span>
                {offer.status === 'Pending' && <div className="feature-inline-actions">
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/seller/offers/${offer.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'accept' }) })
                    setProductOffers((items) => items.map((item) => item.id === updated.id ? updated : item))
                  }, 'Offer accepted')}>{t('Accept')}</button>
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/seller/offers/${offer.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'reject' }) })
                    setProductOffers((items) => items.map((item) => item.id === updated.id ? updated : item))
                  }, 'Offer rejected')}>{t('Reject')}</button>
                  <label>{t('Counter price')}<input type="number" min={offer.amount + 1} value={counterOfferDrafts[offer.id] || ''} onChange={(event) => setCounterOfferDrafts((drafts) => ({ ...drafts, [offer.id]: event.target.value }))} /></label>
                  <button type="button" onClick={() => runAction(async () => {
                    const updated = await api(`/api/seller/offers/${offer.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ action: 'counter', counterPrice: Number(counterOfferDrafts[offer.id]) }),
                    })
                    setProductOffers((items) => items.map((item) => item.id === updated.id ? updated : item))
                  }, 'Counter-offer sent')}>{t('Send counter')}</button>
                </div>}
              </article>
            ))}
            {!productOffers.length && <p>{t('No buyer offers yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'creator-store' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Creator storefront')}</h2>
          {creatorDashboard && <div className="feature-summary">
            <article><strong>{creatorDashboard.commissionPercent}%</strong><span>{t('Commission rate')}</span></article>
            <article><strong>{creatorDashboard.earnedCommission} BDT</strong><span>{t('Earned wallet credit')}</span></article>
            <article><strong>{creatorDashboard.pendingCommission} BDT</strong><span>{t('Pending commission')}</span></article>
            <article><strong>{creatorDashboard.attributedOrderCount}</strong><span>{t('Attributed orders')}</span></article>
          </div>}
          <p>{t('Creator commissions are credited to your gift balance after an attributed order is paid and delivered.')}</p>
          {creatorDashboard?.store && <p><a href={`${window.location.origin}/?creator=${encodeURIComponent(creatorDashboard.store.slug)}`} target="_blank" rel="noreferrer">{t('Open your creator storefront')}</a></p>}
          <form className="feature-form" onSubmit={(event) => {
            event.preventDefault()
            runAction(async () => {
              const store = await api('/api/my/creator-store', {
                method: 'PUT',
                body: JSON.stringify({
                  slug: creatorSlugDraft,
                  displayName: creatorNameDraft,
                  productIds: creatorProductIds,
                }),
              })
              setCreatorDashboard((current) => ({ ...current, store }))
            }, 'Creator storefront saved')
          }}>
            <label>{t('Storefront name')}<input value={creatorNameDraft} onChange={(event) => setCreatorNameDraft(event.target.value)} maxLength="80" required /></label>
            <label>{t('Storefront link')}<input value={creatorSlugDraft} onChange={(event) => setCreatorSlugDraft(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} minLength="3" maxLength="30" pattern="[a-z0-9][a-z0-9-]*[a-z0-9]" required /></label>
            <fieldset>
              <legend>{t('Choose products to feature (up to 30)')}</legend>
              {products.map((product) => (
                <label key={product.id} className="feature-inline">
                  <input type="checkbox" checked={creatorProductIds.includes(product.id)} onChange={(event) => setCreatorProductIds((ids) => event.target.checked
                    ? ids.length < 30 ? [...ids, product.id] : ids
                    : ids.filter((id) => id !== product.id))} />
                  {product.name} · {formatMoney(product.price)}
                </label>
              ))}
            </fieldset>
            <button type="submit" className="primary-btn">{t('Save creator storefront')}</button>
          </form>
        </section>
      )}

      {tab === 'scanner' && ['seller', 'admin'].includes(currentUser?.role) && (
        <section className="feature-panel">
          <h2>{t('QR order scanner')}</h2>
          <p>{t('Scan the QR code on a BMS invoice to update an order. Camera access requires browser permission and HTTPS or localhost.')}</p>
          <label>{t('Set order status')}<select value={scannerTargetStatus} onChange={(event) => setScannerTargetStatus(event.target.value)}>
            <option value="Shipped">{t('Shipped')}</option>
            <option value="Delivered">{t('Delivered')}</option>
          </select></label>
          <video ref={scannerVideoRef} className="order-qr-camera" muted playsInline />
          <button type="button" className="primary-btn" onClick={toggleOrderScanner}>{t(scannerEnabled ? 'Stop camera' : 'Start camera')}</button>
          <div className="feature-record-list">
            {scannerOrders.map((order) => (
              <article key={order.orderId}>
                <strong>{order.orderId} · {order.customer} · {t(order.status)}</strong>
                <span>{order.items?.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</span>
              </article>
            ))}
            {!scannerOrders.length && <p>{t('No seller orders available to scan.')}</p>}
          </div>
        </section>
      )}

      {tab === 'returns' && (
        <section className="feature-panel">
          <h2>{t(currentUser?.role === 'admin' ? 'Manage returns' : 'Returns & refunds')}</h2>
          {currentUser?.role === 'customer' && (
            <>
              <form className="feature-form compact-form" onSubmit={(event) => {
                event.preventDefault()
                const form = event.currentTarget
                const body = Object.fromEntries(new FormData(form).entries())
                runAction(async () => {
                  const returnRequest = await api('/api/my/returns', { method: 'POST', body: JSON.stringify(body) })
                  setReturns((items) => [returnRequest, ...items])
                  form.reset()
                }, 'Return request submitted')
              }}>
                <label>{t('Delivered order')}<select name="orderId" required defaultValue="">
                  <option value="" disabled>{t('Choose an order')}</option>
                  {orders.filter((order) => order.status === 'Delivered').map((order) => <option key={order.id} value={order.id}>{order.id}</option>)}
                </select></label>
                <label>{t('Reason for return')}<input name="reason" maxLength="500" required /></label>
                <button className="primary-btn" type="submit">{t('Request return')}</button>
              </form>
            </>
          )}
          <div className="feature-record-list">
            {returns.map((item) => (
              <article key={item.id}>
                <strong>{item.orderId} · {t(item.status)}</strong>
                <span>{item.reason} · {t(item.refundStatus)}</span>
                {(item.statusHistory || []).map((entry, index) => (
                  <small key={`${entry.createdAt}-${index}`}>{t(entry.status)} · {entry.actorName} · {new Date(entry.createdAt).toLocaleString()} {entry.note && `· ${entry.note}`}</small>
                ))}
                {(item.disputeMessages || []).map((entry) => (
                  <p key={entry.createdAt}>{t('Dispute')}: {entry.message}</p>
                ))}
                {currentUser?.role === 'customer' && item.status === 'Rejected' && !(item.disputeMessages || []).length && (
                  <form className="feature-form compact-form" onSubmit={(event) => {
                    event.preventDefault()
                    runAction(async () => {
                      const updated = await api(`/api/my/returns/${item.id}/dispute`, {
                        method: 'POST',
                        body: JSON.stringify({ message: disputeDrafts[item.id] || '' }),
                      })
                      setReturns((items) => items.map((entry) => entry.id === updated.id ? updated : entry))
                    }, 'Dispute submitted')
                  }}>
                    <label>{t('Dispute this decision')}<textarea value={disputeDrafts[item.id] || ''} onChange={(event) => setDisputeDrafts((drafts) => ({ ...drafts, [item.id]: event.target.value }))} maxLength="1000" required /></label>
                    <button className="primary-btn" type="submit">{t('Submit dispute')}</button>
                  </form>
                )}
                {currentUser?.role === 'admin' && !['Rejected', 'Completed'].includes(item.status) && (
                  <div className="feature-inline-actions">
                    <button onClick={() => runAction(async () => {
                      const result = await api(`/api/admin/returns/${item.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Approved' }) })
                      setReturns((items) => items.map((entry) => entry.id === result.id ? result : entry))
                    }, 'Return approved')}>{t('Approve')}</button>
                    <button onClick={() => runAction(async () => {
                      const result = await api(`/api/admin/returns/${item.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Rejected' }) })
                      setReturns((items) => items.map((entry) => entry.id === result.id ? result : entry))
                    }, 'Return rejected')}>{t('Reject')}</button>
                    {item.status === 'Approved' && <button onClick={() => runAction(async () => {
                      const result = await api(`/api/admin/returns/${item.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Completed' }) })
                      setReturns((items) => items.map((entry) => entry.id === result.id ? result : entry))
                    }, 'Return completed; issue any required refund manually')}>{t('Complete return')}</button>}
                  </div>
                )}
              </article>
            ))}
            {!returns.length && <p>{t('No return requests yet.')}</p>}
          </div>
          {currentUser?.role === 'admin' && <p>{t('Paid orders require a manual refund through the payment provider; BMS does not claim to refund automatically.')}</p>}
        </section>
      )}

      {tab === 'alerts' && currentUser?.role === 'customer' && (
        <section className="feature-panel">
          <h2>{t('Price & stock alerts')}</h2>
          <div className="feature-record-list">
            {alerts.map((alert) => (
              <article key={alert.id}>
                <strong>{products.find((item) => item.id === alert.productId)?.name || `Product ${alert.productId}`} · {t(alert.type === 'price' ? 'Price target' : 'Back in stock alert')}</strong>
                <span>{alert.triggeredAt ? t(alert.message) : alert.type === 'price' ? `${t('Target')}: ${alert.targetPrice} BDT` : t('Waiting for stock')}</span>
                <button className="text-button" onClick={() => runAction(async () => {
                  await api(`/api/my/alerts/${alert.id}`, { method: 'DELETE' })
                  setAlerts((items) => items.filter((item) => item.id !== alert.id))
                }, 'Alert removed')}>{t('Remove')}</button>
              </article>
            ))}
            {!alerts.length && <p>{t('No alerts set yet. Open a product and choose an alert.')}</p>}
          </div>
        </section>
      )}

      {tab === 'reports' && currentUser?.role === 'admin' && reports && (
        <section className="feature-panel">
          <h2>{t('Sales reports')}</h2>
          <div className="feature-summary">
            <article><strong>{reports.orderCount}</strong><span>{t('Orders')}</span></article>
            <article><strong>{reports.paidRevenue} BDT</strong><span>{t('Paid revenue')}</span></article>
            <article><strong>{reports.pendingPayments}</strong><span>{t('Pending payments')}</span></article>
            <article><strong>{reports.customerCount}</strong><span>{t('Customers')}</span></article>
            <article><strong>{reports.sellerCount}</strong><span>{t('Sellers')}</span></article>
            <article><strong>{reports.returnCount}</strong><span>{t('Returns')}</span></article>
          </div>
          <h3>{t('Best-selling products')}</h3>
          <ol>{reports.topProducts.map((item) => <li key={item.product}>{item.product} · {item.quantity} {t('sold')}</li>)}</ol>
        </section>
      )}

      {tab === 'seller-products' && (
        <section className="feature-panel">
          <h2>{t(currentUser?.role === 'admin' ? 'Seller products' : 'My products')}</h2>
          {currentUser?.role === 'seller' && sellerAnalytics && (
            <div className="feature-summary">
              <article><strong>{sellerAnalytics.productCount}</strong><span>{t('Products')}</span></article>
              <article><strong>{sellerAnalytics.lowStockCount}</strong><span>{t('Low stock (5 or fewer)')}</span></article>
              <article><strong>{formatMoney(sellerAnalytics.grossSales)}</strong><span>{t('Gross sales')}</span></article>
              <article><strong>{formatMoney(sellerAnalytics.estimatedCommission)}</strong><span>{t('Estimated commission on paid orders')}</span></article>
            </div>
          )}
          <div className="feature-record-list">
            {sellerProducts.map((product) => (
              <article className="seller-product-record" key={product.id}>
                <strong>{product.name}</strong>
                <span>{formatMoney(product.price)} · {product.stock} {t('in stock')}{Number(product.stock) <= 5 && ` · ${t('Low stock')}`}</span>
                {currentUser?.role === 'seller' && (
                  <form className="feature-form seller-inventory-form" onSubmit={(event) => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const body = Object.fromEntries(new FormData(form).entries())
                    body.price = Number(body.price)
                    body.oldPrice = Number(body.oldPrice)
                    body.stock = Number(body.stock)
                    for (const field of ['preOrderEnabled', 'digital', 'makeOfferEnabled', 'groupBuyEnabled']) {
                      body[field] = Boolean(form.elements[field]?.checked)
                    }
                    runAction(async () => {
                      const updated = await api(`/api/seller/products/${product.id}`, { method: 'PATCH', body: JSON.stringify(body) })
                      setSellerProducts((items) => items.map((item) => item.id === updated.id ? updated : item))
                      onProductCreated(updated)
                      setSellerAnalytics(await api('/api/seller/analytics'))
                    }, 'Product inventory and listing updated')
                  }}>
                    <label>{t('Product name')}<input name="name" defaultValue={product.name} required maxLength="150" /></label>
                    <label>{t('Price')}<input name="price" type="number" min="1" defaultValue={product.price} required /></label>
                    <label>{t('Old price')}<input name="oldPrice" type="number" min="1" defaultValue={product.oldPrice} required /></label>
                    <label>{t('Stock')}<input name="stock" type="number" min="0" defaultValue={product.stock} required /></label>
                    <label className="seller-product-description">{t('Product description')}<textarea name="description" rows="3" maxLength="3000" defaultValue={product.description || ''} /></label>
                    <label>{t('SEO title')}<input name="seoTitle" maxLength="150" defaultValue={product.seoTitle || ''} /></label>
                    <label>{t('SEO description')}<input name="seoDescription" maxLength="300" defaultValue={product.seoDescription || ''} /></label>
                    <details className="product-feature-settings">
                      <summary>{t('Advanced product features')}</summary>
                      <label className="feature-inline"><input name="preOrderEnabled" type="checkbox" defaultChecked={product.preOrderEnabled} /> {t('Enable full-payment pre-orders')}</label>
                      <label>{t('Pre-order limit')}<input name="preOrderLimit" type="number" min="1" max="10000" defaultValue={product.preOrderLimit || ''} /></label>
                      <label>{t('Expected release date')}<input name="preOrderReleaseDate" type="date" defaultValue={product.preOrderReleaseDate || ''} /></label>
                      <label className="feature-inline"><input name="digital" type="checkbox" defaultChecked={product.digital} /> {t('Digital product (single-use codes)')}</label>
                      <label>{t('Product video URL')}<input name="videoUrl" type="url" defaultValue={product.videoUrl || ''} /></label>
                      <label>{t('360° gallery image URLs (one per line)')}<textarea name="galleryImages" rows="4" defaultValue={(product.galleryImages || []).join('\n')} /></label>
                      <label>{t('Size chart JSON')}<textarea name="sizeChart" rows="5" defaultValue={JSON.stringify(product.sizeChart || [], null, 2)} /></label>
                      <label className="feature-inline"><input name="makeOfferEnabled" type="checkbox" defaultChecked={product.makeOfferEnabled} /> {t('Allow customer offers')}</label>
                      <label className="feature-inline"><input name="groupBuyEnabled" type="checkbox" defaultChecked={product.groupBuyEnabled} /> {t('Allow group buys')}</label>
                    </details>
                    <button className="primary-btn" type="submit">{t('Save product')}</button>
                  </form>
                )}
                {currentUser?.role === 'seller' && product.digital && (
                  <form className="feature-form digital-codes-form" onSubmit={(event) => {
                    event.preventDefault()
                    const form = event.currentTarget
                    const codes = new FormData(form).get('codes')
                    runAction(async () => {
                      const result = await api(`/api/seller/products/${product.id}/digital-codes`, {
                        method: 'POST',
                        body: JSON.stringify({ codes }),
                      })
                      setSellerProducts((items) => items.map((item) => item.id === product.id ? { ...item, stock: result.available } : item))
                      form.reset()
                    }, 'Digital codes added')
                  }}>
                    <label>{t('Single-use digital codes (one per line)')}<textarea name="codes" rows="3" maxLength="100000" required /></label>
                    <button type="submit">{t('Add codes')}</button>
                  </form>
                )}
              </article>
            ))}
            {!sellerProducts.length && <p>{t('No seller products yet.')}</p>}
          </div>
          {currentUser?.role === 'seller' && (
            <form className="feature-form" onSubmit={(event) => {
              event.preventDefault()
              const form = event.currentTarget
              const body = Object.fromEntries(new FormData(form).entries())
              for (const field of ['preOrderEnabled', 'digital', 'makeOfferEnabled', 'groupBuyEnabled']) {
                body[field] = Boolean(form.elements[field]?.checked)
              }
              runAction(async () => {
                body.price = Number(body.price)
                body.oldPrice = Number(body.oldPrice)
                body.stock = Number(body.stock)
                body.imageData = newProductImageDataUrl
                const product = await api('/api/seller/products', { method: 'POST', body: JSON.stringify(body) })
                setSellerProducts((items) => [...items, product])
                onProductCreated(product)
                setSellerAnalytics(await api('/api/seller/analytics'))
                setNewProductImageDataUrl('')
                form.reset()
              }, 'Product listed')
            }}>
              <label>{t('Product name')}<input name="name" required /></label>
              <label>{t('Category')}<input name="category" list="seller-product-categories" required defaultValue={categories[0]?.name || ''} /></label>
              <datalist id="seller-product-categories">{categories.map((category) => <option key={category.name} value={category.name} />)}</datalist>
              <label>{t('Price')}<input name="price" type="number" min="1" required /></label>
              <label>{t('Old price')}<input name="oldPrice" type="number" min="1" required /></label>
              <label>{t('Stock')}<input name="stock" type="number" min="0" required /></label>
              <label>{t('Image URL')}<input name="image" type="url" /></label>
              <ImageUploadField t={t} value={newProductImageDataUrl} onChange={setNewProductImageDataUrl} />
              <label className="seller-product-description">{t('Product description')}<textarea name="description" rows="3" maxLength="3000" /></label>
              <label>{t('SEO title')}<input name="seoTitle" maxLength="150" /></label>
              <label>{t('SEO description')}<input name="seoDescription" maxLength="300" /></label>
              <details className="product-feature-settings">
                <summary>{t('Advanced product features')}</summary>
                <label className="feature-inline"><input name="preOrderEnabled" type="checkbox" /> {t('Enable full-payment pre-orders')}</label>
                <label>{t('Pre-order limit')}<input name="preOrderLimit" type="number" min="1" max="10000" /></label>
                <label>{t('Expected release date')}<input name="preOrderReleaseDate" type="date" /></label>
                <label className="feature-inline"><input name="digital" type="checkbox" /> {t('Digital product (single-use codes)')}</label>
                <label>{t('Product video URL')}<input name="videoUrl" type="url" /></label>
                <label>{t('360° gallery image URLs (one per line)')}<textarea name="galleryImages" rows="4" /></label>
                <label>{t('Size chart JSON')}<textarea name="sizeChart" rows="5" defaultValue="[]" /></label>
                <label className="feature-inline"><input name="makeOfferEnabled" type="checkbox" /> {t('Allow customer offers')}</label>
                <label className="feature-inline"><input name="groupBuyEnabled" type="checkbox" /> {t('Allow group buys')}</label>
              </details>
              <button type="button" onClick={(event) => generateProductDraft(event.currentTarget.form)}>{t('Draft product content')}</button>
              <button className="primary-btn" type="submit">{t('List product')}</button>
            </form>
          )}
          {currentUser?.role === 'seller' && (
            <section className="feature-panel">
              <h3>{t('CSV product tools')}</h3>
              <p>{t('Import CSV with name, category, price, oldPrice, stock and image columns. Maximum 200 rows per import.')}</p>
              <div className="feature-inline-actions">
                <button type="button" onClick={() => runAction(
                  () => downloadProtectedFile('/api/seller/products.csv', 'bms-products.csv'),
                  'Product CSV downloaded',
                )}>{t('Export products CSV')}</button>
              </div>
              <form className="feature-form compact-form" onSubmit={(event) => {
                event.preventDefault()
                if (!productCsvFile) {
                  setError('Choose a CSV file to import')
                  return
                }
                const form = event.currentTarget
                runAction(async () => {
                  const result = await api('/api/seller/products/import', {
                    method: 'POST',
                    body: await productCsvFile.text(),
                    headers: { 'Content-Type': 'text/csv' },
                  })
                  setSellerProducts((items) => [...items, ...result.products])
                  result.products.forEach(onProductCreated)
                  setSellerAnalytics(await api('/api/seller/analytics'))
                  setProductCsvFile(null)
                  form.reset()
                }, 'Products imported')
              }}>
                <label>{t('Choose CSV file')}<input type="file" accept=".csv,text/csv" onChange={(event) => setProductCsvFile(event.target.files?.[0] || null)} required /></label>
                <button className="primary-btn" type="submit">{t('Import products CSV')}</button>
              </form>
            </section>
          )}
        </section>
      )}

      {tab === 'audit' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <div className="panel-heading">
            <h2>{t('Admin audit log')}</h2>
            <button type="button" onClick={() => runAction(
              () => downloadProtectedFile('/api/admin/backup', 'bms-backup.json'),
              'JSON backup downloaded',
            )}>{t('Download JSON backup')}</button>
          </div>
          <p>{t('The backup contains application JSON data. Uploaded image files are stored separately and are not included.')}</p>
          <div className="feature-record-list">
            {auditEntries.map((entry) => (
              <article key={entry.id}>
                <strong>{entry.actorName} · {entry.method} {entry.path}</strong>
                <span>{entry.statusCode} · {new Date(entry.createdAt).toLocaleString()}</span>
              </article>
            ))}
            {!auditEntries.length && <p>{t('No admin activity has been recorded yet.')}</p>}
          </div>
        </section>
      )}

      {tab === 'giftcards' && currentUser?.role === 'admin' && (
        <section className="feature-panel">
          <h2>{t('Issue gift cards')}</h2>
          <form className="feature-form compact-form" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form).entries())
            runAction(async () => {
              body.amount = Number(body.amount)
              body.expiresInDays = Number(body.expiresInDays)
              const result = await api('/api/admin/gift-cards', { method: 'POST', body: JSON.stringify(body) })
              setMessage(`${t('Give this code to the recipient')}: ${result.code}`)
              setGiftCards((items) => [{ maskedCode: `••••${result.code.slice(-4)}`, amount: result.amount, status: 'Active' }, ...items])
              form.reset()
            })
          }}>
            <label>{t('Amount (BDT)')}<input name="amount" type="number" min="100" max="100000" required /></label>
            <label>{t('Expires in days')}<input name="expiresInDays" type="number" min="1" max="1825" defaultValue="365" required /></label>
            <button className="primary-btn" type="submit">{t('Create gift card')}</button>
          </form>
          <div className="feature-record-list">
            {giftCards.map((card, index) => <article key={`${card.maskedCode}-${index}`}><strong>{card.maskedCode} · {card.amount} BDT</strong><span>{t(card.status)}</span></article>)}
          </div>
        </section>
      )}
    </div>
  )
}
