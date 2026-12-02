import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import test from 'node:test'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const getAvailablePort = async () => {
  const server = net.createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  return port
}

const request = async (baseUrl, route, { method = 'GET', body, rawBody, contentType, token } = {}) => {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      ...(body || rawBody ? { 'Content-Type': contentType || 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : rawBody !== undefined ? { body: rawBody } : {}),
  })
  const responseText = await response.text()
  let data
  try {
    data = JSON.parse(responseText)
  } catch {
    data = responseText
  }
  return { status: response.status, data }
}

const waitForApi = async (child, baseUrl, getLogs) => {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`API server exited early: ${getLogs()}`)
    try {
      const response = await fetch(`${baseUrl}/api/health`)
      if (response.ok) return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }
  throw new Error(`API server did not start: ${getLogs()}`)
}

test('marketplace APIs enforce commerce, media, and seller feature rules', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'bms-retail-api-'))
  const port = await getAvailablePort()
  const baseUrl = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, [path.join(projectRoot, 'server', 'index.js')], {
    cwd: projectRoot,
    env: {
      ...process.env,
      BMS_DATA_DIR: dataDir,
      PORT: String(port),
      NODE_ENV: 'development',
      VAPID_PUBLIC_KEY: '',
      VAPID_PRIVATE_KEY: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = ''
  child.stdout.on('data', (chunk) => { logs += chunk })
  child.stderr.on('data', (chunk) => { logs += chunk })

  t.after(async () => {
    if (child.exitCode === null) {
      child.kill()
      await once(child, 'exit')
    }
    await rm(dataDir, { recursive: true, force: true })
  })

  await waitForApi(child, baseUrl, () => logs)
  const unavailablePush = await request(baseUrl, '/api/push/public-key')
  assert.equal(unavailablePush.status, 503)
  const invalidNewsletterEmail = await request(baseUrl, '/api/newsletter', {
    method: 'POST',
    body: { email: 'not-an-email' },
  })
  assert.equal(invalidNewsletterEmail.status, 400)
  const newsletterSubscription = await request(baseUrl, '/api/newsletter', {
    method: 'POST',
    body: { email: 'Deals@Example.com' },
  })
  assert.equal(newsletterSubscription.status, 201)
  const duplicateNewsletterSubscription = await request(baseUrl, '/api/newsletter', {
    method: 'POST',
    body: { email: 'deals@example.com' },
  })
  assert.equal(duplicateNewsletterSubscription.status, 200)
  assert.equal(duplicateNewsletterSubscription.data.alreadySubscribed, true)
  const savedNewsletterSubscribers = JSON.parse(await readFile(path.join(dataDir, 'newsletter-subscribers.json'), 'utf8'))
  assert.equal(savedNewsletterSubscribers.length, 1)
  assert.equal(savedNewsletterSubscribers[0].email, 'deals@example.com')

  const phoneCustomer = await request(baseUrl, '/api/auth/signup', {
    method: 'POST',
    body: { name: 'Phone Customer', identifier: '01700000111', password: 'customer123' },
  })
  assert.equal(phoneCustomer.status, 201)
  assert.equal(phoneCustomer.data.user.role, 'customer')
  const phoneCustomerLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { identifier: '01700000111', password: 'customer123' },
  })
  assert.equal(phoneCustomerLogin.status, 200)
  const duplicatePhoneCustomer = await request(baseUrl, '/api/auth/signup', {
    method: 'POST',
    body: { name: 'Duplicate Phone', identifier: '01700000111', password: 'customer123' },
  })
  assert.equal(duplicatePhoneCustomer.status, 409)

  const sellerApplication = await request(baseUrl, '/api/auth/signup', {
    method: 'POST',
    body: {
      name: 'New Seller',
      identifier: 'new.seller@example.com',
      password: 'seller123',
      accountType: 'seller',
      shopName: 'New Seller Shop',
      shopAddress: 'Dhaka, Bangladesh',
      contactPhone: '01800000111',
      sellerKyc: { kind: 'trade-license', data: 'data:application/pdf;base64,JVBERi0xLjQK' },
    },
  })
  assert.equal(sellerApplication.status, 201)
  assert.equal(sellerApplication.data.applicationSubmitted, true)
  assert.equal((await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { identifier: 'new.seller@example.com', password: 'seller123' },
  })).status, 403)
  const duplicateShopApplication = await request(baseUrl, '/api/auth/signup', {
    method: 'POST',
    body: {
      name: 'Duplicate Shop',
      identifier: 'duplicate.shop@example.com',
      password: 'seller123',
      accountType: 'seller',
      shopName: 'New Seller Shop',
      shopAddress: 'Dhaka, Bangladesh',
      contactPhone: '01800000112',
      sellerKyc: { kind: 'nid', data: 'data:application/pdf;base64,JVBERi0xLjQK' },
    },
  })
  assert.equal(duplicateShopApplication.status, 409)

  const onboardingAdmin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@bms.com', password: 'admin123' },
  })
  assert.equal(onboardingAdmin.status, 200)
  const savedStoreSettings = await request(baseUrl, '/api/admin/settings', { token: onboardingAdmin.data.token })
  assert.equal(savedStoreSettings.status, 200)
  assert.ok(savedStoreSettings.data.categories.length > 0)
  assert.ok(savedStoreSettings.data.heroSlides.length > 0)
  const addedCategory = { name: 'Pets', icon: '🐾', labelEn: 'Pets', labelBn: 'পোষা প্রাণী' }
  const updatedStoreSettings = await request(baseUrl, '/api/admin/settings', {
    method: 'PUT',
    token: onboardingAdmin.data.token,
    body: {
      ...savedStoreSettings.data,
      categories: [...savedStoreSettings.data.categories, addedCategory],
      heroSlides: savedStoreSettings.data.heroSlides.map((slide, index) => index === 0
        ? { ...slide, title: 'Admin managed promotion', category: addedCategory.name }
        : slide),
      pickupPoints: [{ id: 'test-hub', name: 'Test Hub', address: '1 Test Road', city: 'Dhaka' }],
      maintenanceMode: true,
    },
  })
  assert.equal(updatedStoreSettings.status, 200)
  const publicStoreSettings = await request(baseUrl, '/api/store')
  assert.ok(publicStoreSettings.data.categories.some((category) => category.name === 'Pets'))
  assert.equal(publicStoreSettings.data.heroSlides[0].title, 'Admin managed promotion')
  assert.equal(publicStoreSettings.data.maintenanceMode, true)
  assert.equal((await request(baseUrl, '/api/orders', { method: 'POST', body: {} })).status, 503)
  assert.equal((await request(baseUrl, '/api/payments/sslcommerz/init', { method: 'POST', body: {} })).status, 503)
  const resumedStoreSettings = await request(baseUrl, '/api/admin/settings', {
    method: 'PUT',
    token: onboardingAdmin.data.token,
    body: { ...updatedStoreSettings.data, maintenanceMode: false },
  })
  assert.equal(resumedStoreSettings.status, 200)
  assert.equal((await request(baseUrl, '/api/store')).data.maintenanceMode, false)
  assert.deepEqual((await request(baseUrl, '/api/pickup-points')).data, [
    { id: 'test-hub', name: 'Test Hub', address: '1 Test Road', city: 'Dhaka' },
  ])
  const invalidStoreSettings = await request(baseUrl, '/api/admin/settings', {
    method: 'PUT',
    token: onboardingAdmin.data.token,
    body: {
      ...updatedStoreSettings.data,
      categories: [...updatedStoreSettings.data.categories, addedCategory],
    },
  })
  assert.equal(invalidStoreSettings.status, 400)
  assert.ok((await request(baseUrl, '/api/store')).data.categories.some((category) => category.name === 'Pets'))

  const onboardingApplications = await request(baseUrl, '/api/admin/vendor-applications', {
    token: onboardingAdmin.data.token,
  })
  const pendingSeller = onboardingApplications.data.find((item) => item.email === 'new.seller@example.com')
  assert.ok(pendingSeller)
  assert.equal(pendingSeller.kycType, 'trade-license')
  assert.equal(pendingSeller.kycStatus, 'Pending')
  const privateKycAsCustomer = await request(
    baseUrl,
    `/api/admin/vendor-applications/${pendingSeller.id}/kyc`,
    { token: phoneCustomerLogin.data.token },
  )
  assert.equal(privateKycAsCustomer.status, 403)
  const privateKycAsAdmin = await fetch(`${baseUrl}/api/admin/vendor-applications/${pendingSeller.id}/kyc`, {
    headers: { Authorization: `Bearer ${onboardingAdmin.data.token}` },
  })
  assert.equal(privateKycAsAdmin.status, 200)
  assert.match(privateKycAsAdmin.headers.get('content-disposition'), /attachment/)
  assert.match(privateKycAsAdmin.headers.get('cache-control'), /no-store/)
  const approvedSeller = await request(baseUrl, `/api/admin/vendor-applications/${pendingSeller.id}`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { decision: 'approved' },
  })
  assert.equal(approvedSeller.status, 200)
  assert.equal(approvedSeller.data.approvalStatus, 'approved')
  assert.equal((await request(baseUrl, `/api/admin/vendor-applications/${pendingSeller.id}/kyc`, {
    token: onboardingAdmin.data.token,
  })).status, 404)
  const approvedSellerLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { identifier: 'new.seller@example.com', password: 'seller123' },
  })
  assert.equal(approvedSellerLogin.status, 200)
  assert.equal(approvedSellerLogin.data.user.role, 'seller')
  const sellerLedgerProduct = await request(baseUrl, '/api/seller/products', {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: {
      name: 'Seller Wallet Test Product',
      category: 'Home',
      price: 1000,
      oldPrice: 1200,
      stock: 5,
      image: 'https://example.com/seller-wallet-test.jpg',
    },
  })
  assert.equal(sellerLedgerProduct.status, 201)
  const sellerLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'seller@bms.com', password: 'seller123' },
  })
  assert.equal(sellerLogin.status, 200)
  const secondSellerLedgerProduct = await request(baseUrl, '/api/seller/products', {
    method: 'POST',
    token: sellerLogin.data.token,
    body: {
      name: 'Second Seller Wallet Test Product',
      category: 'Home',
      price: 600,
      oldPrice: 800,
      stock: 5,
      image: 'https://example.com/second-seller-wallet-test.jpg',
    },
  })
  assert.equal(secondSellerLedgerProduct.status, 201)

  const followedShop = await request(baseUrl, `/api/sellers/${approvedSellerLogin.data.user.id}/follow`, {
    method: 'POST',
    token: phoneCustomerLogin.data.token,
  })
  assert.equal(followedShop.status, 200)
  assert.equal(followedShop.data.following, true)
  const buyerMessage = await request(baseUrl, '/api/my/seller-messages', {
    method: 'POST',
    token: phoneCustomerLogin.data.token,
    body: {
      sellerId: approvedSellerLogin.data.user.id,
      productId: sellerLedgerProduct.data.id,
      message: 'Is this available in another size?',
    },
  })
  assert.equal(buyerMessage.status, 201)
  const sellerInbox = await request(baseUrl, '/api/my/seller-messages', {
    token: approvedSellerLogin.data.token,
  })
  assert.equal(sellerInbox.status, 200)
  assert.equal(sellerInbox.data[0].id, buyerMessage.data.id)
  const sellerReply = await request(baseUrl, `/api/my/seller-messages/${buyerMessage.data.id}/reply`, {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: { message: 'Yes, please see the available options.' },
  })
  assert.equal(sellerReply.status, 200)
  assert.equal(sellerReply.data.messages.length, 2)
  const followedShops = await request(baseUrl, '/api/my/followed-shops', { token: phoneCustomerLogin.data.token })
  assert.equal(followedShops.status, 200)
  assert.equal(followedShops.data[0].seller.id, approvedSellerLogin.data.user.id)
  const sponsoredRequest = await request(baseUrl, '/api/seller/sponsored-listings', {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: { productId: sellerLedgerProduct.data.id, days: 2 },
  })
  assert.equal(sponsoredRequest.status, 201)
  assert.equal(sponsoredRequest.data.totalFee, 200)
  const unconfirmedSponsored = await request(baseUrl, `/api/admin/sponsored-listings/${sponsoredRequest.data.id}`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Active' },
  })
  assert.equal(unconfirmedSponsored.status, 400)
  const activatedSponsored = await request(baseUrl, `/api/admin/sponsored-listings/${sponsoredRequest.data.id}`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Active', paymentConfirmed: true },
  })
  assert.equal(activatedSponsored.status, 200)
  const promotedProducts = await request(baseUrl, '/api/products')
  assert.equal(promotedProducts.data.find((item) => item.id === sellerLedgerProduct.data.id).sponsored, true)

  const rejectedApplication = await request(baseUrl, '/api/auth/signup', {
    method: 'POST',
    body: {
      name: 'Rejected Seller',
      identifier: 'rejected.seller@example.com',
      password: 'seller123',
      accountType: 'seller',
      shopName: 'Rejected Shop',
      shopAddress: 'Chattogram, Bangladesh',
      contactPhone: '01800000113',
      sellerKyc: { kind: 'nid', data: 'data:application/pdf;base64,JVBERi0xLjQK' },
    },
  })
  assert.equal(rejectedApplication.status, 201)
  const rejectedSeller = (await request(baseUrl, '/api/admin/vendor-applications', {
    token: onboardingAdmin.data.token,
  })).data.find((item) => item.email === 'rejected.seller@example.com')
  assert.ok(rejectedSeller)
  assert.equal((await request(baseUrl, `/api/admin/vendor-applications/${rejectedSeller.id}`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { decision: 'rejected' },
  })).status, 200)
  assert.equal((await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { identifier: 'rejected.seller@example.com', password: 'seller123' },
  })).status, 403)

  const now = Date.now()
  const campaigns = [
    { id: 'active-now', title: 'Current', subtitle: '', type: 'campaign', productIds: [1], startsAt: new Date(now - 60_000).toISOString(), endsAt: new Date(now + 60_000).toISOString(), status: 'Active' },
    { id: 'future', title: 'Future', subtitle: '', type: 'campaign', productIds: [1], startsAt: new Date(now + 60_000).toISOString(), endsAt: new Date(now + 120_000).toISOString(), status: 'Active' },
    { id: 'expired', title: 'Expired', subtitle: '', type: 'campaign', productIds: [1], startsAt: new Date(now - 120_000).toISOString(), endsAt: new Date(now - 60_000).toISOString(), status: 'Active' },
    { id: 'inactive', title: 'Inactive', subtitle: '', type: 'campaign', productIds: [1], startsAt: new Date(now - 60_000).toISOString(), endsAt: new Date(now + 60_000).toISOString(), status: 'Inactive' },
  ]
  await writeFile(path.join(dataDir, 'campaigns.json'), JSON.stringify(campaigns))
  const visibleCampaigns = await request(baseUrl, '/api/campaigns')
  assert.equal(visibleCampaigns.status, 200)
  assert.deepEqual(visibleCampaigns.data.map((campaign) => campaign.id), ['active-now'])

  const coupons = [
    { code: 'VERIFY15', discountPercent: 15, minimumSubtotal: 0, status: 'Active', claimRequired: true, expiresAt: new Date(now + 86_400_000).toISOString() },
    { code: 'EXPIRED10', discountPercent: 10, minimumSubtotal: 0, status: 'Active', claimRequired: true, expiresAt: new Date(now - 60_000).toISOString() },
  ]
  await writeFile(path.join(dataDir, 'coupons.json'), JSON.stringify(coupons))
  const availableVouchers = await request(baseUrl, '/api/vouchers')
  assert.equal(availableVouchers.status, 200)
  assert.deepEqual(availableVouchers.data.map((voucher) => voucher.code), ['VERIFY15'])

  const expiredClaim = await request(baseUrl, '/api/my/vouchers/EXPIRED10/claim', { method: 'POST' })
  assert.equal(expiredClaim.status, 401)

  const login = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'user@bms.com', password: 'user123' },
  })
  assert.equal(login.status, 200)
  const token = login.data.token

  const unclaimedValidation = await request(baseUrl, '/api/coupons/validate', {
    method: 'POST',
    body: { code: 'VERIFY15', subtotal: 1000 },
  })
  assert.equal(unclaimedValidation.status, 403)

  const expiredVoucherClaim = await request(baseUrl, '/api/my/vouchers/EXPIRED10/claim', {
    method: 'POST',
    token,
  })
  assert.equal(expiredVoucherClaim.status, 404)

  const claim = await request(baseUrl, '/api/my/vouchers/VERIFY15/claim', {
    method: 'POST',
    token,
  })
  assert.equal(claim.status, 201)
  const duplicateClaim = await request(baseUrl, '/api/my/vouchers/VERIFY15/claim', {
    method: 'POST',
    token,
  })
  assert.equal(duplicateClaim.status, 409)

  const validation = await request(baseUrl, '/api/coupons/validate', {
    method: 'POST',
    token,
    body: { code: 'VERIFY15', subtotal: 1000 },
  })
  assert.equal(validation.status, 200)
  assert.equal(validation.data.discountAmount, 150)

  const products = await request(baseUrl, '/api/products')
  assert.equal(products.status, 200)
  const product = products.data.find((item) =>
    Number(item.stock) >= 2 &&
    ![sellerLedgerProduct.data.id, secondSellerLedgerProduct.data.id].includes(item.id),
  )
  assert.ok(product, 'expected a product with enough stock for checkout')
  const orderBody = {
    customer: 'API Test',
    phone: '01700000000',
    address: 'Test address',
    deliveryArea: 'Test area',
    openBoxDelivery: true,
    deliveryDate: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
    deliveryWindow: '09:00-12:00',
    items: [
      { id: product.id, quantity: 1 },
      { id: sellerLedgerProduct.data.id, quantity: 1 },
      { id: secondSellerLedgerProduct.data.id, quantity: 1 },
    ],
    couponCode: 'VERIFY15',
  }
  const settingsPath = path.join(dataDir, 'settings.json')
  const checkoutSettings = JSON.parse(await readFile(settingsPath, 'utf8'))
  checkoutSettings.deliveryFee = 90
  checkoutSettings.freeDeliveryMinimum = 100000
  checkoutSettings.deliveryZones = [{ area: 'Test area', fee: 90 }, { area: 'Other', fee: 120 }]
  await writeFile(settingsPath, JSON.stringify(checkoutSettings))
  const missingDeliverySlot = await request(baseUrl, '/api/orders', {
    method: 'POST',
    token,
    body: { ...orderBody, deliveryDate: '', deliveryWindow: '' },
  })
  assert.equal(missingDeliverySlot.status, 400)
  const order = await request(baseUrl, '/api/orders', { method: 'POST', token, body: orderBody })
  assert.equal(order.status, 201)
  assert.equal(order.data.deliveryFee, 90)
  assert.equal(order.data.deliveryArea, 'Test area')
  assert.equal(order.data.openBoxDelivery, true)
  assert.equal(order.data.couponDiscount, Math.round((product.price + sellerLedgerProduct.data.price + secondSellerLedgerProduct.data.price) * 0.15))
  assert.equal(order.data.subOrders.length, 2)
  const firstSellerSubOrder = order.data.subOrders.find((item) => item.sellerId === approvedSellerLogin.data.user.id)
  const secondSellerSubOrder = order.data.subOrders.find((item) => item.sellerId === sellerLogin.data.user.id)
  assert.ok(firstSellerSubOrder)
  assert.ok(secondSellerSubOrder)
  assert.equal(firstSellerSubOrder.grossSubtotal, sellerLedgerProduct.data.price)
  assert.ok(firstSellerSubOrder.deliveryFee > 0)
  assert.ok(secondSellerSubOrder.deliveryFee > 0)
  assert.equal(firstSellerSubOrder.total, firstSellerSubOrder.subtotal + firstSellerSubOrder.deliveryFee)
  assert.ok(firstSellerSubOrder.commissionAmount > 0)
  assert.ok(firstSellerSubOrder.sellerEarning > 0)
  assert.equal(order.data.deliverySlot.window, '09:00-12:00')
  const trackedOrder = await request(
    baseUrl,
    `/api/orders/track?id=${encodeURIComponent(order.data.id)}&phone=01700000000`,
  )
  assert.equal(trackedOrder.status, 200)
  assert.ok(trackedOrder.data.statusHistory.some((entry) => entry.status === 'Processing'))
  assert.equal(trackedOrder.data.deliverySlot.date, orderBody.deliveryDate)

  const sellerOrderList = await request(baseUrl, '/api/seller/orders', { token: approvedSellerLogin.data.token })
  const sellerOrder = sellerOrderList.data.find((item) => item.orderId === order.data.id)
  assert.ok(sellerOrder)
  assert.deepEqual(sellerOrder.items.map((item) => item.id), [sellerLedgerProduct.data.id])
  assert.equal(sellerOrder.paymentStatus, 'Unpaid')
  const otherSellerOrders = await request(baseUrl, '/api/seller/orders', { token: sellerLogin.data.token })
  const otherSellerOrder = otherSellerOrders.data.find((item) => item.orderId === order.data.id)
  assert.ok(otherSellerOrder)
  assert.deepEqual(otherSellerOrder.items.map((item) => item.id), [secondSellerLedgerProduct.data.id])
  assert.equal((await request(baseUrl, '/api/seller/wallet')).status, 401)
  assert.equal((await request(baseUrl, `/api/admin/orders/${order.data.id}/payment`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: {},
  })).status, 409)
  assert.equal((await request(baseUrl, `/api/admin/orders/${order.data.id}/payment`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { sellerId: approvedSellerLogin.data.user.id },
  })).status, 409)
  assert.equal((await request(baseUrl, `/api/seller/orders/${order.data.id}/status`, {
    method: 'PATCH',
    token: sellerLogin.data.token,
    body: { status: 'Confirmed' },
  })).status, 200)
  assert.equal((await request(baseUrl, `/api/seller/orders/${order.data.id}/status`, {
    method: 'PATCH',
    token: approvedSellerLogin.data.token,
    body: { status: 'Shipped' },
  })).status, 200)
  assert.equal((await request(baseUrl, `/api/seller/orders/${order.data.id}/status`, {
    method: 'PATCH',
    token: approvedSellerLogin.data.token,
    body: { status: 'Delivered' },
  })).status, 200)
  const firstSellerPayment = await request(baseUrl, `/api/admin/orders/${order.data.id}/payment`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { sellerId: approvedSellerLogin.data.user.id },
  })
  assert.equal(firstSellerPayment.status, 200)
  assert.equal(firstSellerPayment.data.paymentStatus, 'Unpaid')
  const initialSellerWallet = await request(baseUrl, '/api/seller/wallet', { token: approvedSellerLogin.data.token })
  assert.equal(initialSellerWallet.status, 200)
  assert.equal(initialSellerWallet.data.availableBalance, firstSellerSubOrder.sellerEarning)
  const secondSellerWalletBeforeDelivery = await request(baseUrl, '/api/seller/wallet', { token: sellerLogin.data.token })
  assert.equal(secondSellerWalletBeforeDelivery.data.availableBalance, 0)
  assert.equal(secondSellerWalletBeforeDelivery.data.pendingEarnings, secondSellerSubOrder.sellerEarning)
  assert.equal((await request(baseUrl, `/api/seller/orders/${order.data.id}/status`, {
    method: 'PATCH',
    token: sellerLogin.data.token,
    body: { status: 'Shipped' },
  })).status, 200)
  assert.equal((await request(baseUrl, `/api/seller/orders/${order.data.id}/status`, {
    method: 'PATCH',
    token: sellerLogin.data.token,
    body: { status: 'Delivered' },
  })).status, 200)
  const secondSellerPayment = await request(baseUrl, `/api/admin/orders/${order.data.id}/payment`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { sellerId: sellerLogin.data.user.id },
  })
  assert.equal(secondSellerPayment.status, 200)
  assert.equal(secondSellerPayment.data.paymentStatus, 'Paid')
  assert.ok(secondSellerPayment.data.subOrders.every((item) => item.paymentStatus === 'Paid'))
  assert.equal((await request(baseUrl, '/api/seller/wallet', { token: sellerLogin.data.token })).data.availableBalance, secondSellerSubOrder.sellerEarning)
  const overdrawnPayout = await request(baseUrl, '/api/seller/payouts', {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: { amount: initialSellerWallet.data.availableBalance + 1, method: 'bKash', accountName: 'Test Seller', accountNumber: '01700000000' },
  })
  assert.equal(overdrawnPayout.status, 400)
  const payoutRequest = await request(baseUrl, '/api/seller/payouts', {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: { amount: 100, method: 'bKash', accountName: 'Test Seller', accountNumber: '01700000000' },
  })
  assert.equal(payoutRequest.status, 201)
  assert.equal(payoutRequest.data.wallet.availableBalance, initialSellerWallet.data.availableBalance - 100)
  const adminPayouts = await request(baseUrl, '/api/admin/payouts', { token: onboardingAdmin.data.token })
  assert.ok(adminPayouts.data.some((item) => item.id === payoutRequest.data.payout.id))
  const payoutSettled = await request(baseUrl, `/api/admin/payouts/${payoutRequest.data.payout.id}/status`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Paid', reference: 'MANUAL-TRANSFER-1' },
  })
  assert.equal(payoutSettled.status, 200)
  assert.equal(payoutSettled.data.status, 'Paid')
  assert.equal((await request(baseUrl, `/api/admin/payouts/${payoutRequest.data.payout.id}/status`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Rejected' },
  })).status, 409)
  const walletAfterPayout = await request(baseUrl, '/api/seller/wallet', { token: approvedSellerLogin.data.token })
  assert.equal(walletAfterPayout.data.paidOutAmount, 100)
  const rejectedPayoutRequest = await request(baseUrl, '/api/seller/payouts', {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: { amount: 50, method: 'Nagad', accountName: 'Test Seller', accountNumber: '01800000000' },
  })
  assert.equal(rejectedPayoutRequest.status, 201)
  assert.equal((await request(baseUrl, `/api/admin/payouts/${rejectedPayoutRequest.data.payout.id}/status`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Rejected', adminNote: 'Account details need correction' },
  })).status, 200)
  const walletAfterRejection = await request(baseUrl, '/api/seller/wallet', { token: approvedSellerLogin.data.token })
  assert.equal(walletAfterRejection.data.availableBalance, walletAfterPayout.data.availableBalance)
  const payoutAwaitingReview = await request(baseUrl, '/api/seller/payouts', {
    method: 'POST',
    token: approvedSellerLogin.data.token,
    body: { amount: 50, method: 'Bank', accountName: 'Test Seller', accountNumber: 'TEST-BANK-ACCOUNT-1' },
  })
  assert.equal(payoutAwaitingReview.status, 201)

  const wallet = await request(baseUrl, '/api/my/vouchers', { token })
  const usedVoucher = wallet.data.find((voucher) => voucher.code === 'VERIFY15')
  assert.equal(usedVoucher.status, 'Used')
  assert.equal(usedVoucher.orderId, order.data.id)

  const reusedVoucherOrder = await request(baseUrl, '/api/orders', {
    method: 'POST',
    token,
    body: orderBody,
  })
  assert.equal(reusedVoucherOrder.status, 403)

  const imageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l2cAAAAASUVORK5CYII='
  const sellerProduct = await request(baseUrl, '/api/seller/products', {
    method: 'POST',
    token: sellerLogin.data.token,
    body: { name: 'Image upload test', category: 'Home', price: 20, oldPrice: 25, stock: 5, imageData },
  })
  assert.equal(sellerProduct.status, 201)
  assert.match(sellerProduct.data.image, /^\/api\/uploads\/[a-f0-9-]+\.png$/)
  const uploadedImage = await fetch(`${baseUrl}${sellerProduct.data.image}`)
  assert.equal(uploadedImage.status, 200)
  assert.match(uploadedImage.headers.get('content-type'), /image\/png/)

  const csvImport = await request(baseUrl, '/api/seller/products/import', {
    method: 'POST',
    token: sellerLogin.data.token,
    contentType: 'text/csv',
    rawBody: 'name,category,price,oldPrice,stock,image,description\r\n"CSV product, test",Home,12,15,3,https://example.com/product.jpg,"A description, with comma"',
  })
  assert.equal(csvImport.status, 201)
  assert.equal(csvImport.data.created, 1)
  assert.equal(csvImport.data.products[0].name, 'CSV product, test')
  assert.equal(csvImport.data.products[0].description, 'A description, with comma')
  const csvExport = await fetch(`${baseUrl}/api/seller/products.csv`, {
    headers: { Authorization: `Bearer ${sellerLogin.data.token}` },
  })
  assert.equal(csvExport.status, 200)
  const exportedCsv = await csvExport.text()
  assert.match(exportedCsv, /CSV product, test/)
  const csvRoundTrip = await request(baseUrl, '/api/seller/products/import', {
    method: 'POST',
    token: sellerLogin.data.token,
    contentType: 'text/csv',
    rawBody: exportedCsv,
  })
  assert.equal(csvRoundTrip.status, 201)
  const sellerProductCountBeforeRejectedCsv = (await request(baseUrl, '/api/seller/products', { token: sellerLogin.data.token })).data.length
  const invalidCsvImport = await request(baseUrl, '/api/seller/products/import', {
    method: 'POST',
    token: sellerLogin.data.token,
    contentType: 'text/csv',
    rawBody: 'name,category,price,oldPrice,stock,image\r\nWould be valid,Home,10,12,3,https://example.com/good.jpg\r\nBad,Home,-2,15,3,https://example.com/product.jpg',
  })
  assert.equal(invalidCsvImport.status, 400)
  const sellerProductsAfterRejectedCsv = await request(baseUrl, '/api/seller/products', { token: sellerLogin.data.token })
  assert.equal(sellerProductsAfterRejectedCsv.data.length, sellerProductCountBeforeRejectedCsv)

  const sharedWishlist = await request(baseUrl, '/api/my/wishlists', {
    method: 'POST',
    token,
    body: { productIds: [product.id, sellerProduct.data.id] },
  })
  assert.equal(sharedWishlist.status, 201)
  const publicWishlist = await request(baseUrl, `/api/wishlists/${sharedWishlist.data.id}`)
  assert.equal(publicWishlist.status, 200)
  assert.deepEqual(publicWishlist.data.products.map((item) => item.id), [product.id, sellerProduct.data.id])

  const invalidImage = await request(baseUrl, '/api/seller/products', {
    method: 'POST',
    token: sellerLogin.data.token,
    body: { name: 'Invalid image test', category: 'Home', price: 20, oldPrice: 25, stock: 5, imageData: 'data:image/png;base64,YmFk' },
  })
  assert.equal(invalidImage.status, 400)

  const ordersPath = path.join(dataDir, 'orders.json')
  const savedOrders = JSON.parse(await readFile(ordersPath, 'utf8'))
  savedOrders[0].status = 'Delivered'
  await writeFile(ordersPath, JSON.stringify(savedOrders))
  const returnRequest = await request(baseUrl, '/api/my/returns', {
    method: 'POST',
    token,
    body: { orderId: order.data.id, reason: 'Item arrived damaged' },
  })
  assert.equal(returnRequest.status, 201)
  assert.equal(returnRequest.data.statusHistory[0].status, 'Requested')
  const heldSellerWallet = await request(baseUrl, '/api/seller/wallet', { token: approvedSellerLogin.data.token })
  assert.equal(heldSellerWallet.data.availableBalance, 0)
  assert.ok(heldSellerWallet.data.heldAmount > 0)
  assert.equal((await request(baseUrl, `/api/admin/payouts/${payoutAwaitingReview.data.payout.id}/status`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Paid' },
  })).status, 409)
  assert.equal((await request(baseUrl, `/api/admin/payouts/${payoutAwaitingReview.data.payout.id}/status`, {
    method: 'PATCH',
    token: onboardingAdmin.data.token,
    body: { status: 'Rejected' },
  })).status, 200)
  const returnsPath = path.join(dataDir, 'returns.json')
  const savedReturns = JSON.parse(await readFile(returnsPath, 'utf8'))
  savedReturns[0].status = 'Rejected'
  await writeFile(returnsPath, JSON.stringify(savedReturns))
  const dispute = await request(baseUrl, `/api/my/returns/${returnRequest.data.id}/dispute`, {
    method: 'POST',
    token,
    body: { message: 'Please review the damage evidence again.' },
  })
  assert.equal(dispute.status, 200)
  assert.equal(dispute.data.status, 'Disputed')
  assert.equal(dispute.data.statusHistory.at(-1).status, 'Disputed')

  const review = await request(baseUrl, `/api/products/${product.id}/reviews`, {
    method: 'POST',
    token,
    body: { rating: 5, comment: 'Verified review with a photo', imageData },
  })
  assert.equal(review.status, 201)
  assert.equal(review.data.verifiedPurchase, true)
  assert.ok(review.data.image.startsWith('/api/uploads/'))
  const duplicateReview = await request(baseUrl, `/api/products/${product.id}/reviews`, {
    method: 'POST',
    token,
    body: { rating: 4, comment: 'Duplicate review' },
  })
  assert.equal(duplicateReview.status, 409)

  const adminCampaignAccess = await request(baseUrl, '/api/admin/campaigns', {
    token: sellerLogin.data.token,
  })
  assert.equal(adminCampaignAccess.status, 403)
  assert.equal((await request(baseUrl, '/api/admin/audit-log', { token })).status, 403)
  assert.equal((await request(baseUrl, '/api/admin/backup', { token })).status, 403)

  const adminLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@bms.com', password: 'admin123' },
  })
  assert.equal(adminLogin.status, 200)
  const botChatId = 'support-bot-test'
  const botChat = await request(baseUrl, `/api/chat/${botChatId}`, {
    method: 'POST',
    body: { message: 'How can I track my order?', customer: 'API Test' },
  })
  assert.equal(botChat.status, 201)
  assert.deepEqual(botChat.data.messages.map((item) => item.sender), ['customer', 'bot'])
  assert.match(botChat.data.messages.at(-1).text, /track an order/i)
  const banglaBotChat = await request(baseUrl, '/api/chat/support-bot-bangla-test', {
    method: 'POST',
    body: { message: 'আমার অর্ডার কোথায়?', customer: 'API Test', language: 'bn' },
  })
  assert.match(banglaBotChat.data.messages.at(-1).text, /অর্ডার ট্র্যাক করতে/)
  const ticket = await request(baseUrl, `/api/chat/${botChatId}/escalate`, { method: 'POST' })
  assert.equal(ticket.status, 200)
  assert.equal(ticket.data.status, 'Waiting for support')
  assert.equal(ticket.data.escalated, true)
  const escalatedChatMessage = await request(baseUrl, `/api/chat/${botChatId}`, {
    method: 'POST',
    body: { message: 'Please help me.', customer: 'API Test' },
  })
  assert.deepEqual(escalatedChatMessage.data.messages.slice(-1).map((item) => item.sender), ['customer'])
  const adminChats = await request(baseUrl, '/api/admin/chats', { token: adminLogin.data.token })
  assert.equal(adminChats.data.find((item) => item.id === botChatId).escalated, true)
  const adminChatReply = await request(baseUrl, `/api/admin/chats/${botChatId}/reply`, {
    method: 'POST',
    token: adminLogin.data.token,
    body: { message: 'A support agent will help you.' },
  })
  assert.equal(adminChatReply.status, 200)
  assert.equal(adminChatReply.data.status, 'In progress')
  const adminAction = await request(baseUrl, '/api/admin/coupons', {
    method: 'POST',
    token: adminLogin.data.token,
    body: { code: 'LOCALDEV', discountPercent: 10, minimumSubtotal: 0 },
  })
  assert.equal(adminAction.status, 201)
  const cancelledRiskOrder = await request(baseUrl, '/api/orders', {
    method: 'POST',
    token: phoneCustomerLogin.data.token,
    body: {
      customer: 'Phone Customer',
      phone: '01700000000',
      address: 'Risk test address',
      deliveryArea: 'Test area',
      deliveryDate: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
      deliveryWindow: '09:00-12:00',
      items: [{ id: product.id, quantity: 1 }],
    },
  })
  assert.equal(cancelledRiskOrder.status, 201)
  assert.equal((await request(baseUrl, `/api/admin/orders/${cancelledRiskOrder.data.id}/status`, {
    method: 'PATCH',
    token: adminLogin.data.token,
    body: { status: 'Cancelled' },
  })).status, 200)
  const fraudReviewOrders = await request(baseUrl, '/api/admin/orders', { token: adminLogin.data.token })
  const reviewedOrder = fraudReviewOrders.data.find((item) => item.id === order.data.id)
  assert.equal(reviewedOrder.fraudRisk.score, 45)
  assert.equal(reviewedOrder.fraudRisk.reasons.length, 2)
  assert.match(reviewedOrder.fraudRisk.source, /BMS order and return history only/)
  const auditLog = await request(baseUrl, '/api/admin/audit-log', { token: adminLogin.data.token })
  assert.ok(auditLog.data.some((entry) => entry.path === '/api/admin/coupons' && entry.method === 'POST'))
  const backupResponse = await fetch(`${baseUrl}/api/admin/backup`, {
    headers: { Authorization: `Bearer ${adminLogin.data.token}` },
  })
  assert.equal(backupResponse.status, 200)
  const backup = await backupResponse.json()
  assert.equal(backup.format, 'bms-json-backup-v1')
  assert.ok(backup.data.sellerPayouts.some((item) => item.id === payoutRequest.data.payout.id))
  assert.equal(backup.data.users.find((item) => item.id === pendingSeller.id).kyc.filename, undefined)
  assert.ok(Array.isArray(backup.data.sellerMessages))

  const enabledSellerProduct = await request(baseUrl, `/api/seller/products/${sellerLedgerProduct.data.id}`, {
    method: 'PATCH',
    token: approvedSellerLogin.data.token,
    body: { makeOfferEnabled: true, groupBuyEnabled: true },
  })
  assert.equal(enabledSellerProduct.status, 200)
  const buyerOffer = await request(baseUrl, `/api/products/${sellerLedgerProduct.data.id}/offers`, {
    method: 'POST',
    token,
    body: { amount: 800 },
  })
  assert.equal(buyerOffer.status, 201)
  const acceptedOffer = await request(baseUrl, `/api/seller/offers/${buyerOffer.data.id}`, {
    method: 'PATCH',
    token: approvedSellerLogin.data.token,
    body: { action: 'accept' },
  })
  assert.equal(acceptedOffer.data.status, 'Accepted')
  const offerOrder = await request(baseUrl, '/api/orders', {
    method: 'POST',
    token,
    body: {
      customer: 'API Test',
      phone: '01700000000',
      address: 'Offer test address',
      deliveryArea: 'Other',
      deliveryDate: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
      deliveryWindow: '09:00-12:00',
      items: [{ id: sellerLedgerProduct.data.id, quantity: 1 }],
      offerIds: { [sellerLedgerProduct.data.id]: buyerOffer.data.id },
    },
  })
  assert.equal(offerOrder.status, 201)
  assert.equal(offerOrder.data.items[0].price, 800)
  assert.equal((await request(baseUrl, `/api/seller/offers/${buyerOffer.data.id}`, {
    method: 'PATCH',
    token: approvedSellerLogin.data.token,
    body: { action: 'accept' },
  })).status, 409)
  const secondBuyerOffer = await request(baseUrl, `/api/products/${sellerLedgerProduct.data.id}/offers`, {
    method: 'POST',
    token,
    body: { amount: 700 },
  })
  const counteredOffer = await request(baseUrl, `/api/seller/offers/${secondBuyerOffer.data.id}`, {
    method: 'PATCH',
    token: approvedSellerLogin.data.token,
    body: { action: 'counter', counterPrice: 850 },
  })
  assert.equal(counteredOffer.data.status, 'Countered')
  const acceptedCounter = await request(baseUrl, `/api/my/product-offers/${secondBuyerOffer.data.id}`, {
    method: 'PATCH',
    token,
    body: { action: 'accept' },
  })
  assert.equal(acceptedCounter.data.status, 'Accepted')
  assert.equal(acceptedCounter.data.acceptedPrice, 850)

  const groupFriend = await request(baseUrl, '/api/auth/signup', {
    method: 'POST',
    body: { name: 'Group Friend', identifier: 'group.friend@example.com', password: 'customer123' },
  })
  assert.equal(groupFriend.status, 201)
  const groupFriendLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { identifier: 'group.friend@example.com', password: 'customer123' },
  })
  const groupBuy = await request(baseUrl, `/api/products/${sellerLedgerProduct.data.id}/group-buys`, {
    method: 'POST',
    token: phoneCustomerLogin.data.token,
  })
  assert.equal(groupBuy.status, 201)
  assert.equal((await request(baseUrl, `/api/group-buys/${groupBuy.data.id}/join`, {
    method: 'POST',
    token,
  })).data.status, 'Active')
  const readyGroup = await request(baseUrl, `/api/group-buys/${groupBuy.data.id}/join`, {
    method: 'POST',
    token: groupFriendLogin.data.token,
  })
  assert.equal(readyGroup.data.status, 'Ready')
  const groupOrder = await request(baseUrl, '/api/orders', {
    method: 'POST',
    token,
    body: {
      customer: 'API Test',
      phone: '01700000000',
      address: 'Group test address',
      deliveryArea: 'Other',
      deliveryDate: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
      deliveryWindow: '09:00-12:00',
      items: [{ id: sellerLedgerProduct.data.id, quantity: 1 }],
      groupBuyIds: { [sellerLedgerProduct.data.id]: groupBuy.data.id },
    },
  })
  assert.equal(groupOrder.status, 201)
  assert.equal(groupOrder.data.items[0].price, 850)

  const savedCreatorStore = await request(baseUrl, '/api/my/creator-store', {
    method: 'PUT',
    token,
    body: { slug: 'api-creator-shop', displayName: 'API Creator', productIds: [sellerLedgerProduct.data.id] },
  })
  assert.equal(savedCreatorStore.status, 200)
  assert.equal((await request(baseUrl, '/api/creators/api-creator-shop')).data.products[0].id, sellerLedgerProduct.data.id)
  const attributedOrder = await request(baseUrl, '/api/orders', {
    method: 'POST',
    token: phoneCustomerLogin.data.token,
    body: {
      customer: 'Phone Customer',
      phone: '01700000111',
      address: 'Creator test address',
      deliveryArea: 'Other',
      deliveryDate: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
      deliveryWindow: '09:00-12:00',
      items: [{ id: sellerLedgerProduct.data.id, quantity: 1 }],
      creatorSlug: 'api-creator-shop',
    },
  })
  assert.equal(attributedOrder.status, 201)
  assert.equal(attributedOrder.data.creator.commissionPercent, 5)
  assert.equal((await request(baseUrl, `/api/admin/orders/${attributedOrder.data.id}/status`, {
    method: 'PATCH',
    token: adminLogin.data.token,
    body: { status: 'Delivered' },
  })).status, 200)
  assert.equal((await request(baseUrl, `/api/admin/orders/${attributedOrder.data.id}/payment`, {
    method: 'PATCH',
    token: adminLogin.data.token,
  })).status, 200)
  const creatorStats = await request(baseUrl, '/api/my/creator-store', { token })
  assert.equal(creatorStats.data.earnedCommission, 50)
  const birthdaySaved = await request(baseUrl, '/api/my/birthday', {
    method: 'PUT',
    token: phoneCustomerLogin.data.token,
    body: { consent: true, month: 1, day: 2 },
  })
  assert.equal(birthdaySaved.data.consent, true)
  assert.equal((await request(baseUrl, '/api/my/birthday', { token: phoneCustomerLogin.data.token })).data.month, 1)
  const birthdayRemoved = await request(baseUrl, '/api/my/birthday', {
    method: 'PUT',
    token: phoneCustomerLogin.data.token,
    body: { consent: false },
  })
  assert.equal(birthdayRemoved.data.consent, false)
  const socialProof = await request(baseUrl, `/api/social-proof/recent?productId=${sellerLedgerProduct.data.id}`)
  assert.equal(socialProof.status, 200)
  assert.ok(socialProof.data.some((purchase) => purchase.id.startsWith(attributedOrder.data.id)))
  assert.equal('customerName' in socialProof.data[0], false)
})

test('production seeds only the configured admin account', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'bms-admin-login-api-'))
  const port = await getAvailablePort()
  const baseUrl = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, [path.join(projectRoot, 'server', 'index.js')], {
    cwd: projectRoot,
    env: {
      ...process.env,
      BMS_DATA_DIR: dataDir,
      PORT: String(port),
      NODE_ENV: 'production',
      BMS_INITIAL_ADMIN_EMAIL: 'owner@example.test',
      BMS_INITIAL_ADMIN_PASSWORD: 'production-test-password',
      VAPID_PUBLIC_KEY: '',
      VAPID_PRIVATE_KEY: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = ''
  child.stdout.on('data', (chunk) => { logs += chunk })
  child.stderr.on('data', (chunk) => { logs += chunk })

  t.after(async () => {
    if (child.exitCode === null) {
      child.kill()
      await once(child, 'exit')
    }
    await rm(dataDir, { recursive: true, force: true })
  })

  await waitForApi(child, baseUrl, () => logs)
  const demoAdminLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@bms.com', password: 'admin123' },
  })
  assert.equal(demoAdminLogin.status, 401)
  const adminLogin = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email: 'owner@example.test', password: 'production-test-password' },
  })
  assert.equal(adminLogin.status, 200)
  assert.equal(adminLogin.data.user.role, 'admin')
  assert.ok(adminLogin.data.token)
})

test('production refuses to seed users without secure admin credentials', async (t) => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'bms-production-bootstrap-'))
  const child = spawn(process.execPath, [path.join(projectRoot, 'server', 'index.js')], {
    cwd: projectRoot,
    env: {
      ...process.env,
      BMS_DATA_DIR: dataDir,
      NODE_ENV: 'production',
      BMS_INITIAL_ADMIN_EMAIL: '',
      BMS_INITIAL_ADMIN_PASSWORD: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = ''
  child.stdout.on('data', (chunk) => { logs += chunk })
  child.stderr.on('data', (chunk) => { logs += chunk })

  t.after(async () => {
    if (child.exitCode === null) {
      child.kill()
      await once(child, 'exit')
    }
    await rm(dataDir, { recursive: true, force: true })
  })

  const [exitCode] = await once(child, 'exit')
  assert.notEqual(exitCode, 0)
  assert.match(logs, /Production startup requires a valid BMS_INITIAL_ADMIN_EMAIL/u)
})
