# BMS Online Shopping

BMS is a React/Vite storefront and Express API for marketplace products, checkout, orders, seller storefronts, customer accounts, loyalty, and support.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and add local-only credentials for the services you want to test.
3. Start the API with `npm run server`.
4. In a second terminal, start the storefront with `npm run dev`.

Demo accounts: `user@bms.com` / `user123`, `seller@bms.com` / `seller123`, and `admin@bms.com` / `admin123`. Admin, customer, and seller login currently use the account email/phone and password; admin OTP verification is temporarily disabled. Public registration accepts an email address or phone number. Seller applications require shop details and an NID or trade-license file (JPG, PNG, or PDF, up to 5 MB). KYC files are stored outside public uploads, admin access is audited, and the file is deleted when the application is reviewed. Applicants must be approved from **Admin Panel → Seller Requests** before accessing Seller Center.

## Tests

Run the isolated API integration checks with `npm test`. The test server uses a temporary data directory and removes it when finished.

## Free Railway demo deployment

The app can run as one Express service: Railway builds the Vite frontend with `npm run build`, and `npm start` serves both the frontend and API. In Railway, create a service from this GitHub repository, set the build command to `npm run build`, the start command to `npm start`, and the healthcheck path to `/api/health`.

Before the first deployment, attach a Railway volume mounted at `/data` and set `BMS_DATA_DIR=/data`. Set `NODE_ENV=production`, `BMS_INITIAL_ADMIN_EMAIL`, and `BMS_INITIAL_ADMIN_PASSWORD` in Railway's private service variables. Use an email and a unique password of at least 12 characters; do not put real credentials in this repository or send them in chat. These admin variables are used only when the data volume has no `users.json`; save the password securely.

Railway Free currently includes $1/month of usage credit and up to 0.5 GB of volume storage. Free services can sleep when idle and stop when the included credit is exhausted. The volume preserves JSON data and uploads across restarts, but the limit and possible downtime make this suitable for a demo, not a dependable live marketplace. A new volume starts with sample catalog data and no existing local users, orders, or uploads. Back up the volume data separately; uploaded images and private seller KYC files are not included in the admin JSON backup.

## SSLCOMMERZ sandbox

Checkout supports Cash on Delivery and SSLCOMMERZ hosted checkout. For sandbox testing, obtain sandbox credentials from SSLCOMMERZ and set `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD` in `.env`. Keep `SSLCOMMERZ_LIVE=false`; live mode must not be enabled until the merchant account and production callback URLs are ready. `APP_URL` must be an origin reachable by the gateway for success/failure/IPN callbacks. For an external sandbox callback to a local computer, use an HTTPS development tunnel and set its origin as `APP_URL`.

The server validates successful gateway transactions against the SSLCOMMERZ validator before marking an order paid. Keep credentials private and never commit `.env`. Paid return requests are marked for manual refund through the provider; BMS does not claim that it can issue a gateway refund automatically.

USD is an approximate display-only conversion; all orders and payment gateway charges remain in BDT.

## Marketplace tools

- Footer links open dedicated `/pages/seller-policy`, `/pages/about-us`, `/pages/careers`, and `/pages/terms-privacy` views. Their content follows the current Bengali/English language selection and each route can be opened or refreshed directly.
- Product questions are public; only the product's seller can post an answer.
- Customers can message the seller of a product before buying, and sellers can reply from **Marketplace features → Buyer messages**. Customers can follow shops and see new product/active campaign updates in the followed-shop feed.
- Bundle discounts are validated by the API at checkout. Admins can add or deactivate bundles from Marketplace features.
- Admins can schedule storefront campaigns and Flash Sale collections with selected products. Campaigns group listings and drive the homepage countdown; they do not change product prices automatically.
- Admins can add, edit, and remove delivery areas, bilingual homepage categories, carousel promotions, and pickup locations in **Admin Panel → Store Settings** without editing JSON. These values are validated and saved by the API; sellers can choose an existing category or enter a new one when listing products.
- Admins can enable Maintenance mode in **Admin Panel → Store Settings**. Shoppers see a maintenance page while admin sign-in and dashboard access remain available; order and payment initiation requests are rejected until the mode is turned off.
- Homepage collections now come from active bundles, and category tiles/side cards use the live product catalog. Product loading errors are surfaced instead of silently showing a second hard-coded client catalog.
- Newsletter signups are validated, normalized, and stored locally. No promotional email is sent until an email provider is configured.
- Customers can collect claim-required vouchers and apply them once at checkout. Admins can create, expire, and deactivate those vouchers; existing public coupons remain available without collection.
- Admins can approve a seller for the BMS Mall verified-store badge. Product recommendations use local browsing and wishlist signals, not an external recommendation service.
- Subscriptions are reminders only. BMS does not schedule orders or charge customers; use **Add to cart to reorder** and complete checkout manually.
- Gift wrap and a recipient note are optional order details and currently have no extra fee.
- The initial pickup hubs are examples and can be changed in Store Settings. They do not connect to a courier or provide live pickup tracking; pickup orders have no delivery fee.
- Warranty/service requests require a delivered order item and are reviewed manually by an admin. A request does not guarantee warranty coverage or repair.
- Seller vacation mode keeps listings visible but blocks new purchases while enabled.
- Sellers can update listing descriptions, prices, and stock, use a template-based product-copy draft (not an external AI service), and customize their store tagline and theme.
- Sellers can import up to 200 products from a CSV file and export their own listings. Imports require `name,category,price,oldPrice,stock,image` columns; invalid rows reject the whole import. CSV images must be HTTP(S) URLs or existing BMS upload paths.
- Mixed-vendor orders include seller-scoped sub-orders with checkout-time commission snapshots; sellers can update only their own package status. Seller earnings become available after delivery and confirmed payment. Return requests hold those funds while under review.
- Sellers can request manual bKash, Nagad, or bank withdrawals from their wallet. Admins review payout requests and mark transfers paid after sending them externally; BMS does not transfer money automatically. COD orders can be marked paid by admins after delivery.
- Seller analytics show sales, paid sales, units sold, low-stock products, and commission estimates. Admins can manage seller status and commission rates; the actual commission for each order uses the rate saved at checkout.
- Checkout delivery orders require a date from tomorrow through the next 14 days and one of three fixed time windows. These are customer-selected preferences, not live courier reservations. Admins can edit the delivery-area fee table in Store Settings; the starter areas/rates are examples. Open-box delivery is an optional order preference and can be disabled in Store Settings.
- Customer order history can print an invoice and parcel label with an order QR code. The browser print dialog can save the documents as PDF.
- Sellers/admins can scan invoice QR codes from **Marketplace features → QR order scanner** on browsers that support `BarcodeDetector`; camera access needs permission and HTTPS or localhost. Status changes still pass through the normal seller/admin authorization and order-transition checks.
- Sellers can list full-payment pre-orders, digital products with one-time delivery codes, product videos/gallery images, and optional size charts. Digital purchases require SSLCOMMERZ; sellers manage their code inventory from product management.
- Customers can make offers on enabled products; sellers can accept, reject, or counter, and each offer/counter expires after 24 hours. Enabled group buys need three distinct customers within 24 hours and give each participant 15% off when ordering.
- Customers can create a shareable creator storefront. Orders attributed through a creator link earn a 5% commission on featured products, credited to the creator's gift balance only after payment and delivery. Birthday vouchers are issued only after the customer opts in to saving month/day; birthday data can be removed from **Points & gift cards**.
- The recent-purchase pop-up uses only real delivered, paid orders and does not expose customer names. Split checkout can already apply loyalty points/gift balance before COD or SSLCOMMERZ.
- Admin order management shows a COD risk indicator based only on BMS order/return history. It is an advisory signal, not a courier-record check or automatic order block.
- Sellers can request paid sponsored listings. Admins must record off-platform payment before placement is activated; BMS does not process ad payments.
- Order tracking shows the status timeline with update dates and the selected delivery window. Seller low-stock analytics/stock alerts, product Q&A, and admin sales reports are also available.
- Customers can attach an optional photo to a verified-purchase review. Product and review photos can be selected from a device (JPG, PNG, or WebP; up to 5 MB) and are stored locally under the server data directory.
- Return requests keep a status timeline. Customers can dispute a rejected return once; admins review disputes manually. Paid refunds still require a separate manual action through the payment provider.
- Customers can create a shareable wishlist link from their account. Links are public, expire after 30 days, and show currently available products.
- Admins can review a log of authenticated admin changes and download a JSON data backup. Backups exclude uploaded images, private KYC files, and browser push subscriptions; store backup files securely because they contain marketplace and account data.
- The support chat includes an offline FAQ bot for order tracking, delivery, returns, payments, and products. Customers can escalate a conversation to a human-support ticket; admins reply from the existing Support Chat panel. The bot uses local rules and does not send chat messages to an external AI service.
- Price history starts when a product is first recorded and adds a point when an admin or the product's seller changes its price.
- Voice search requires a browser with Web Speech recognition support and microphone permission. If the browser reports `not-allowed`, open the site permissions from the address bar, allow **Microphone**, and reload the page; also check Windows microphone privacy settings. Accessibility controls provide larger text, high contrast, and reduced motion.
- PWA install/offline support is available; install prompts appear only in browsers that support them. There are no native Google Play/App Store apps. Browser push can be enabled after configuring VAPID keys; order updates and seller messages are the current push events.
- Admins can book eligible single-seller delivery orders with Steadfast and refresh the courier status. Customers can see the tracking code when looking up an order. Multi-seller orders need separate seller-package bookings and are intentionally rejected by this initial integration. Booking is disabled until `STEADFAST_API_KEY` and `STEADFAST_SECRET_KEY` are set in the server's local `.env`; do not paste API secrets into chat or commit them to source control. Open-box is sent as an order note and is not guaranteed unless Steadfast confirms support for it.
- Pathao/RedX live rate comparison is not enabled. It requires verified merchant API access and credentials; the storefront does not estimate or fabricate courier rates.
- Courier-history fraud checks and SMS/WhatsApp delivery notifications still require separate provider integrations.
- Live streaming, bill payment, travel bookings, bank installment programs, and native mobile-app services require third-party providers and are not represented as working BMS features.

## Browser push setup

Generate a VAPID key pair with `npx web-push generate-vapid-keys`, then set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` in the server's local `.env`. Keep the private key secret. Push requires HTTPS (except localhost) and a production build/service worker; customers and sellers can opt in from **Marketplace features → Push notifications**. Without VAPID configuration, the API reports push as unavailable.

## Steadfast courier setup

Create a Steadfast merchant account and obtain the API key and secret from its merchant dashboard/support. Set `STEADFAST_API_KEY` and `STEADFAST_SECRET_KEY` in the server's local `.env`, then restart the server. Admins can book confirmed single-seller delivery orders from **Admin → Order Management**. The integration uses Steadfast's create-order and status-by-consignment-ID API endpoints; check the merchant dashboard if a booking request times out before retrying.
