import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import ImageUploadField from './ImageUploadField.jsx'
import MarketplaceFeatures from './MarketplaceFeatures.jsx'
import QRCode from 'qrcode'
import { createInvoiceHtml } from './invoice.js'

const trustBenefits = [
  {
    title: 'Original products',
    detail: 'Check seller and verification details on each product listing. BMS Mall identifies approved stores.',
    icon: '✓',
  },
  {
    title: 'Secure payment',
    detail: 'Checkout offers Cash on Delivery and SSLCOMMERZ hosted checkout when gateway credentials are configured.',
    icon: '◆',
  },
  {
    title: 'Fast delivery',
    detail: 'Choose a delivery date and time window at checkout. These are preferences, not live courier reservations.',
    icon: '⚡',
  },
  {
    title: 'Easy returns',
    detail: 'Request a return after delivery; requests are reviewed manually. Paid orders may need a separate refund through the payment provider.',
    icon: '↩',
  },
]
const getDeliveryDate = (offset) => {
  const date = new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date())}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}
const getCreatorAttributionSlug = () => {
  try {
    const attribution = JSON.parse(localStorage.getItem('bms-creator-attribution') || 'null')
    return attribution?.expiresAt > Date.now() ? String(attribution.slug || '') : ''
  } catch {
    return ''
  }
}
const deliveryWindows = ['09:00-12:00', '12:00-15:00', '15:00-18:00']
const currentYear = new Date().getFullYear()
const informationPages = {
  'seller-policy': {
    title: { en: 'Seller Policy', bn: 'বিক্রেতা নীতিমালা' },
    intro: {
      en: 'Our marketplace works best when sellers provide accurate listings, reliable service, and clear communication.',
      bn: 'সঠিক পণ্যের তথ্য, নির্ভরযোগ্য সেবা এবং পরিষ্কার যোগাযোগ থাকলে আমাদের মার্কেটপ্লেস সবার জন্য ভালোভাবে কাজ করে।',
    },
    sections: [
      {
        title: { en: 'Seller eligibility', bn: 'সেলার হওয়ার যোগ্যতা' },
        body: {
          en: 'Seller accounts must complete the application and verification steps shown in Seller Center. Applications are reviewed before selling access is approved.',
          bn: 'সেলার অ্যাকাউন্টের আবেদন ও Seller Center-এ দেখানো যাচাইয়ের ধাপ সম্পন্ন করতে হবে। বিক্রির অনুমতি দেওয়ার আগে আবেদন পর্যালোচনা করা হয়।',
        },
      },
      {
        title: { en: 'Listings and product information', bn: 'পণ্য তালিকা ও তথ্য' },
        body: {
          en: 'Keep product titles, photos, descriptions, prices, and stock accurate and current. Sellers are responsible for having the right to sell their products and for meeting applicable laws.',
          bn: 'পণ্যের নাম, ছবি, বিবরণ, মূল্য ও স্টকের তথ্য সঠিক এবং হালনাগাদ রাখুন। পণ্য বিক্রির অধিকার থাকা এবং প্রযোজ্য আইন মেনে চলার দায়িত্ব সেলারের।',
        },
      },
      {
        title: { en: 'Orders and customer service', bn: 'অর্ডার ও ক্রেতাসেবা' },
        body: {
          en: 'Process orders promptly, keep customers informed, and update shipment status truthfully. Handle product questions and return requests through the available BMS tools.',
          bn: 'সময়মতো অর্ডার প্রক্রিয়া করুন, ক্রেতাকে প্রয়োজনীয় তথ্য দিন এবং শিপমেন্টের অবস্থা সঠিকভাবে আপডেট করুন। BMS-এর নির্ধারিত ব্যবস্থায় পণ্যের প্রশ্ন ও রিটার্ন অনুরোধের উত্তর দিন।',
        },
      },
      {
        title: { en: 'Fees and payouts', bn: 'ফি ও পেআউট' },
        body: {
          en: 'Applicable commission rates and order earnings are shown in Seller Center. Payout requests are reviewed by BMS; external transfers are not automatic.',
          bn: 'প্রযোজ্য কমিশন এবং অর্ডারের আয় Seller Center-এ দেখানো হয়। পেআউট অনুরোধ BMS পর্যালোচনা করে; বাইরের মাধ্যমে অর্থ পাঠানো স্বয়ংক্রিয় নয়।',
        },
      },
    ],
  },
  'about-us': {
    title: { en: 'About Us', bn: 'আমাদের সম্পর্কে' },
    intro: {
      en: 'BMS is an online marketplace designed to help customers discover products from independent sellers in Bangladesh.',
      bn: 'BMS বাংলাদেশের স্বতন্ত্র সেলারদের পণ্য খুঁজে পেতে ক্রেতাদের সহায়তা করার জন্য তৈরি একটি অনলাইন মার্কেটপ্লেস।',
    },
    sections: [
      {
        title: { en: 'How BMS works', bn: 'BMS যেভাবে কাজ করে' },
        body: {
          en: 'Customers can browse products, compare options, contact sellers, and place orders using the checkout methods available on the site.',
          bn: 'ক্রেতারা পণ্য দেখতে, তুলনা করতে, সেলারের সঙ্গে যোগাযোগ করতে এবং সাইটে থাকা পেমেন্ট পদ্ধতিতে অর্ডার করতে পারেন।',
        },
      },
      {
        title: { en: 'Independent sellers', bn: 'স্বতন্ত্র সেলার' },
        body: {
          en: 'Many products are listed and fulfilled by third-party sellers. Product details, availability, and seller service can vary by listing.',
          bn: 'অনেক পণ্য তৃতীয় পক্ষের সেলার তালিকাভুক্ত ও সরবরাহ করেন। পণ্যের তথ্য, প্রাপ্যতা এবং সেবার মান তালিকাভেদে ভিন্ন হতে পারে।',
        },
      },
      {
        title: { en: 'Our commitment', bn: 'আমাদের অঙ্গীকার' },
        body: {
          en: 'We aim to make shopping clearer and more convenient with accessible product information, order updates, and support tools.',
          bn: 'সহজলভ্য পণ্যের তথ্য, অর্ডার আপডেট এবং সহায়তা ব্যবস্থার মাধ্যমে কেনাকাটাকে আরও পরিষ্কার ও সুবিধাজনক করাই আমাদের লক্ষ্য।',
        },
      },
    ],
  },
  careers: {
    title: { en: 'Careers', bn: 'ক্যারিয়ার' },
    intro: {
      en: 'Interested in helping improve online shopping and seller services in Bangladesh?',
      bn: 'বাংলাদেশে অনলাইন কেনাকাটা ও সেলার সেবা উন্নত করতে আগ্রহী?',
    },
    sections: [
      {
        title: { en: 'Opportunities', bn: 'সুযোগ' },
        body: {
          en: 'There are no open positions published on this page right now. Please check back later for updates.',
          bn: 'এই মুহূর্তে এই পেজে কোনো নিয়োগ বিজ্ঞপ্তি প্রকাশ করা হয়নি। নতুন খবরের জন্য পরে আবার দেখুন।',
        },
      },
      {
        title: { en: 'Get in touch', bn: 'যোগাযোগ করুন' },
        body: {
          en: 'For future opportunities, contact our support team and include “Careers” in your subject line.',
          bn: 'ভবিষ্যৎ সুযোগ সম্পর্কে জানতে সাপোর্ট টিমকে ইমেইল করুন এবং subject-এ “Careers” লিখুন।',
        },
      },
    ],
  },
  'terms-privacy': {
    title: { en: 'Terms & Privacy', bn: 'শর্তাবলি ও গোপনীয়তা' },
    intro: {
      en: 'This page summarizes how to use BMS and how information is handled to provide marketplace services.',
      bn: 'মার্কেটপ্লেস সেবা দিতে BMS কীভাবে ব্যবহার করবেন এবং তথ্য কীভাবে ব্যবহৃত হয়, তার সংক্ষিপ্ত বিবরণ এখানে দেওয়া হয়েছে।',
    },
    sections: [
      {
        title: { en: 'Using the marketplace', bn: 'মার্কেটপ্লেস ব্যবহার' },
        body: {
          en: 'Keep account details accurate and use the site lawfully. Product listings are provided by sellers; review listing details and seller information before ordering.',
          bn: 'অ্যাকাউন্টের তথ্য সঠিক রাখুন এবং আইনসম্মতভাবে সাইট ব্যবহার করুন। পণ্যের তালিকা সেলাররা দেন; অর্ডারের আগে পণ্যের বিবরণ ও সেলারের তথ্য দেখে নিন।',
        },
      },
      {
        title: { en: 'Orders, payments, and returns', bn: 'অর্ডার, পেমেন্ট ও রিটার্ন' },
        body: {
          en: 'Available payment methods and delivery charges are shown at checkout. Return requests are reviewed under the marketplace process. A paid-order refund may require separate processing by the payment provider.',
          bn: 'চেকআউটে পেমেন্ট পদ্ধতি ও ডেলিভারি চার্জ দেখানো হয়। মার্কেটপ্লেসের নিয়ম অনুযায়ী রিটার্ন অনুরোধ পর্যালোচনা করা হয়। পেইড অর্ডারের রিফান্ড পেমেন্ট প্রদানকারীর মাধ্যমে আলাদাভাবে প্রক্রিয়া করতে হতে পারে।',
        },
      },
      {
        title: { en: 'Information and privacy', bn: 'তথ্য ও গোপনীয়তা' },
        body: {
          en: 'BMS uses account, contact, and order information to support sign-in, checkout, delivery coordination, and customer service. Relevant delivery details may be shared with the seller or delivery provider to fulfil an order.',
          bn: 'লগইন, চেকআউট, ডেলিভারি সমন্বয় এবং কাস্টমার সেবার জন্য BMS অ্যাকাউন্ট, যোগাযোগ ও অর্ডারের তথ্য ব্যবহার করে। অর্ডার সরবরাহের প্রয়োজনে প্রাসঙ্গিক ডেলিভারি তথ্য সেলার বা ডেলিভারি প্রদানকারীর সঙ্গে শেয়ার হতে পারে।',
        },
      },
      {
        title: { en: 'Questions or requests', bn: 'প্রশ্ন বা অনুরোধ' },
        body: {
          en: 'Contact BMS support for questions about these terms or requests concerning your account information. This summary does not replace any additional terms shown during checkout or required by law.',
          bn: 'এই শর্ত বা অ্যাকাউন্টের তথ্য বিষয়ে অনুরোধ থাকলে BMS সাপোর্টে যোগাযোগ করুন। এই সারাংশ চেকআউটে দেখানো অতিরিক্ত শর্ত বা আইনগত বাধ্যবাধকতার বিকল্প নয়।',
        },
      },
    ],
  },
}
const getInformationSlugFromPath = () => window.location.pathname.match(/^\/pages\/([a-z0-9-]+)\/?$/u)?.[1] || ''
const searchSynonyms = {
  bag: ['backpack'],
  beg: ['backpack'],
  'ব্যাগ': ['backpack'],
}

const banglaText = {
  'Seller Center': 'বিক্রেতা কেন্দ্র',
  'Track My Order': 'অর্ডার ট্র্যাক করুন',
  Login: 'লগইন',
  'Admin Panel': 'অ্যাডমিন প্যানেল',
  'Admin navigation': 'অ্যাডমিন মেনু',
  'Email or phone': 'ইমেইল অথবা ফোন নম্বর',
  'Customer Account': 'ক্রেতা অ্যাকাউন্ট',
  'Seller Account': 'সেলার অ্যাকাউন্ট',
  'Shop Name': 'দোকানের নাম',
  'Shop Address': 'দোকানের ঠিকানা',
  'Contact phone': 'যোগাযোগের ফোন নম্বর',
  'Become a Seller': 'বিক্রেতা হোন',
  'Seller Requests': 'সেলার আবেদন',
  'Review application': 'আবেদন যাচাই',
  'No pending seller applications.': 'কোনো অপেক্ষমাণ সেলার আবেদন নেই।',
  'Application submitted': 'আবেদন জমা হয়েছে',
  'Your seller application has been submitted. An admin will review your shop details. You can log in to your seller dashboard after approval.': 'আপনার সেলারের আবেদন জমা হয়েছে। অ্যাডমিন আপনার দোকানের তথ্য যাচাই করবেন। অনুমোদনের পর সেলার ড্যাশবোর্ডে লগইন করতে পারবেন।',
  'Seller application approved': 'সেলারের আবেদন অনুমোদিত হয়েছে',
  'Seller application rejected': 'সেলারের আবেদন বাতিল করা হয়েছে',
  'Seller application status updated': 'সেলারের আবেদনের অবস্থা আপডেট হয়েছে',
  'Pending approval': 'অনুমোদনের অপেক্ষায়',
  'My Profile': 'আমার প্রোফাইল',
  Account: 'অ্যাকাউন্ট',
  Language: 'ভাষা',
  Wishlist: 'পছন্দের তালিকা',
  Notifications: 'বিজ্ঞপ্তি',
  Alerts: 'নোটিশ',
  Cart: 'কার্ট',
  'What are you looking for?': 'আপনি কী খুঁজছেন?',
  Mobile: 'মোবাইল',
  Fashion: 'ফ্যাশন',
  Beauty: 'সৌন্দর্য',
  Electronics: 'ইলেকট্রনিক্স',
  Grocery: 'মুদিপণ্য',
  Sports: 'খেলাধুলা',
  Kids: 'শিশু',
  'MEGA SALE': 'মেগা সেল',
  OFF: 'ছাড়',
  'New Arrival': 'নতুন পণ্য',
  Collection: 'কালেকশন',
  'Best Deals': 'সেরা অফার',
  Daily: 'প্রতিদিনের',
  Essentials: 'প্রয়োজনীয় পণ্য',
  'LIMITED OFFER': 'সীমিত সময়ের অফার',
  'Unmissable offers for you': 'অভূতপূর্ব অফার আপনার জন্য',
  'Up to 50% off': '৫০% পর্যন্ত ছাড়',
  'Start shopping': 'শপিং শুরু করুন',
  'Mobile Accessories': 'মোবাইল এক্সেসরিজ',
  'From ৳499': '৳৪৯৯ থেকে',
  'FASHION WEEK': 'ফ্যাশন উইক',
  'Style Your Everyday': 'প্রতিদিনের স্টাইল',
  'Up to 60% off': '৬০% পর্যন্ত ছাড়',
  'SUPER SAVERS': 'সুপার সেভার',
  'Home & Living': 'হোম ও লিভিং',
  'Free delivery': 'ফ্রি ডেলিভারি',
  'Just for you': 'আপনার জন্য',
  'Flash Sale': 'ফ্ল্যাশ সেল',
  'Special campaign': 'বিশেষ ক্যাম্পেইন',
  'Recommended for you': 'আপনার জন্য সুপারিশ',
  'BMS Mall': 'যাচাইকৃত স্টোর',
  Vouchers: 'ভাউচার',
  'Voucher wallet': 'ভাউচার ওয়ালেট',
  'Collectible vouchers': 'সংগ্রহযোগ্য ভাউচার',
  'Collect voucher': 'ভাউচার সংগ্রহ করুন',
  'Use at checkout': 'চেকআউটে ব্যবহার করুন',
  'Collect a voucher before using it at checkout. Each collected voucher can be used once.': 'চেকআউটে ব্যবহারের আগে ভাউচার সংগ্রহ করুন। প্রতিটি ভাউচার একবার ব্যবহার করা যাবে।',
  'No collectible vouchers are available right now.': 'এখন কোনো সংগ্রহযোগ্য ভাউচার নেই।',
  'You have not collected any vouchers yet.': 'আপনি এখনও কোনো ভাউচার সংগ্রহ করেননি।',
  Available: 'ব্যবহারযোগ্য',
  Used: 'ব্যবহৃত',
  Collected: 'সংগ্রহের তারিখ',
  Expires: 'মেয়াদ শেষ',
  'Minimum order': 'ন্যূনতম অর্ডার',
  'Campaign management': 'ক্যাম্পেইন পরিচালনা',
  'Campaigns & vouchers': 'ক্যাম্পেইন ও ভাউচার',
  'Sponsored listing price per day': 'প্রতি দিনের স্পনসরড লিস্টিং মূল্য',
  'Sponsored': 'স্পনসরড',
  'Promote products': 'পণ্য প্রমোট করুন',
  'Sponsored listings': 'স্পনসরড লিস্টিং',
  'Promote a product': 'পণ্য প্রমোট করুন',
  'Sponsored requests require external payment. An admin activates placement only after recording payment.': 'স্পনসরড অনুরোধের পেমেন্ট BMS-এর বাইরে নিতে হবে। পেমেন্ট নথিভুক্ত হওয়ার পর অ্যাডমিন প্রচার চালু করবেন।',
  'My product': 'আমার পণ্য',
  Days: 'দিন',
  days: 'দিন',
  'Request sponsored placement': 'স্পনসরড প্রচারের অনুরোধ',
  'Sponsored request submitted': 'স্পনসরড অনুরোধ জমা হয়েছে',
  'No sponsored requests yet.': 'এখনও স্পনসরড অনুরোধ নেই।',
  'Sponsored listing requests': 'স্পনসরড লিস্টিং অনুরোধ',
  'Confirm that off-platform payment was received before activating a paid placement.': 'পেইড প্রচার চালুর আগে প্ল্যাটফর্মের বাইরে পেমেন্ট পেয়েছেন নিশ্চিত করুন।',
  'Payment received · Activate': 'পেমেন্ট পেয়েছি · চালু করুন',
  'Sponsored listing activated after payment': 'পেমেন্টের পর স্পনসরড লিস্টিং চালু হয়েছে',
  'Sponsored request rejected': 'স্পনসরড অনুরোধ বাতিল হয়েছে',
  'Pending Payment': 'পেমেন্ট অপেক্ষমাণ',
  'Manage campaigns': 'ক্যাম্পেইন পরিচালনা',
  'Manage vouchers': 'ভাউচার পরিচালনা',
  'Campaigns group products for a scheduled storefront promotion. Product prices remain the prices configured on each listing.': 'ক্যাম্পেইন নির্দিষ্ট সময়ের জন্য পণ্য সাজায়। পণ্যের দাম তালিকায় নির্ধারিত দামই থাকবে।',
  'No campaigns have been created yet.': 'এখনও কোনো ক্যাম্পেইন তৈরি হয়নি।',
  'Campaign title': 'ক্যাম্পেইনের শিরোনাম',
  'Short description': 'সংক্ষিপ্ত বিবরণ',
  'Campaign type': 'ক্যাম্পেইনের ধরন',
  'Starts at': 'শুরুর সময়',
  'Ends at': 'শেষের সময়',
  'Select 1–12 products': '১–১২টি পণ্য বাছুন',
  'Create campaign': 'ক্যাম্পেইন তৈরি',
  'Campaign created': 'ক্যাম্পেইন তৈরি হয়েছে',
  'Campaign status updated': 'ক্যাম্পেইনের অবস্থা আপডেট হয়েছে',
  'Voucher management': 'ভাউচার পরিচালনা',
  'Voucher code': 'ভাউচার কোড',
  'Minimum order (BDT)': 'ন্যূনতম অর্ডার (টাকা)',
  'Expiry (optional)': 'মেয়াদ (ঐচ্ছিক)',
  'Create voucher': 'ভাউচার তৈরি',
  'Collectible voucher': 'সংগ্রহযোগ্য ভাউচার',
  'Public coupon': 'সাধারণ কুপন',
  'No vouchers or coupons have been created yet.': 'এখনও কোনো ভাউচার বা কুপন তৈরি হয়নি।',
  'Collectible voucher created': 'সংগ্রহযোগ্য ভাউচার তৈরি হয়েছে',
  'Voucher collected': 'ভাউচার সংগ্রহ হয়েছে',
  'Voucher status updated': 'ভাউচারের অবস্থা আপডেট হয়েছে',
  'Verify for BMS Mall': 'BMS যাচাইকৃত স্টোর হিসেবে অনুমোদন',
  'Remove BMS Mall verification': 'BMS যাচাইকৃত স্টোরের অনুমোদন সরান',
  'Ends in': 'শেষ হতে বাকি',
  'All products': 'সব পণ্য',
  products: 'টি পণ্য',
  Popular: 'জনপ্রিয়',
  'Price: Low to High': 'কম দাম থেকে বেশি',
  'Price: High to Low': 'বেশি দাম থেকে কম',
  'Top Rated': 'সেরা রেটিং',
  'Add to wishlist': 'পছন্দের তালিকায় যোগ করুন',
  'Add to Cart': 'কার্টে যোগ করুন',
  'Order Now': 'এখনই অর্ডার করুন',
  'Load More Products': 'আরও পণ্য দেখুন',
  'Curated for you': 'আপনার জন্য বাছাই করা',
  'Shop by Collection': 'কালেকশন অনুযায়ী কিনুন',
  'See all': 'সব দেখুন',
  'Work From Home': 'ঘরে বসে কাজ',
  'Active Lifestyle': 'সক্রিয় জীবনধারা',
  'Beauty Essentials': 'রূপচর্চার প্রয়োজনীয় পণ্য',
  'Kitchen Stories': 'রান্নাঘরের পণ্য',
  'BMS Mobile App': 'BMS মোবাইল অ্যাপ',
  'Shop faster, anywhere': 'যেকোনো জায়গায় দ্রুত কেনাকাটা',
  'Progressive Web App': 'প্রগ্রেসিভ ওয়েব অ্যাপ',
  'Install BMS on your home screen for quick access. Notifications depend on browser support and server setup.': 'দ্রুত ব্যবহারের জন্য BMS ফোনের হোম স্ক্রিনে ইনস্টল করুন। নোটিফিকেশনের জন্য ব্রাউজার সমর্থন ও সার্ভার সেটআপ প্রয়োজন।',
  'Use your browser menu to add BMS to your home screen.': 'ব্রাউজারের মেনু থেকে BMS হোম স্ক্রিনে যোগ করুন।',
  'Exclusive app-only deals, order updates and secure checkout.': 'অ্যাপে বিশেষ অফার, অর্ডারের আপডেট এবং নিরাপদ চেকআউট।',
  'Shopping Made Better': 'আরও সহজ কেনাকাটা',
  'Previous slide': 'আগের স্লাইড',
  'Next slide': 'পরের স্লাইড',
  'Go to slide': 'স্লাইডে যান',
  'Hero slides': 'হিরো স্লাইড',
  'Featured promotions': 'বিশেষ অফার',
  'Pause slideshow': 'স্লাইড থামান',
  'Play slideshow': 'স্লাইড চালান',
  'Verified customer review': 'যাচাইকৃত ক্রেতার রিভিউ',
  'What customers say': 'ক্রেতারা যা বলছেন',
  'Previous review': 'আগের রিভিউ',
  'Next review': 'পরের রিভিউ',
  'Go to review': 'রিভিউতে যান',
  'Loading reviews...': 'রিভিউ লোড হচ্ছে...',
  'Could not load customer reviews.': 'ক্রেতার রিভিউ লোড করা যায়নি।',
  'Could not save chat position': 'চ্যাট বাটনের অবস্থান সংরক্ষণ করা যায়নি।',
  'Drag to move the chat button. Use arrow keys to reposition.': 'চ্যাট বাটন টেনে সরান, অথবা তীর চিহ্নের বোতাম দিয়ে সরান।',
  'Original products': 'আসল পণ্য',
  'Check seller and verification details on each product listing. BMS Mall identifies approved stores.': 'প্রতিটি পণ্যের পাতায় বিক্রেতা ও যাচাইয়ের তথ্য দেখুন। BMS Mall ব্যাজ অনুমোদিত স্টোর চিহ্নিত করে।',
  'Secure payment': 'নিরাপদ পেমেন্ট',
  'Checkout offers Cash on Delivery and SSLCOMMERZ hosted checkout when gateway credentials are configured.': 'চেকআউটে ক্যাশ অন ডেলিভারি এবং গেটওয়ে কনফিগার করা থাকলে SSLCOMMERZ checkout পাওয়া যায়।',
  'Fast delivery': 'দ্রুত ডেলিভারি',
  'Choose a delivery date and time window at checkout. These are preferences, not live courier reservations.': 'চেকআউটে ডেলিভারির তারিখ ও সময় বেছে নিন। এগুলো পছন্দের সময়, লাইভ কুরিয়ার বুকিং নয়।',
  'Easy returns': 'সহজ রিটার্ন',
  'Request a return after delivery; requests are reviewed manually. Paid orders may need a separate refund through the payment provider.': 'পণ্য পাওয়ার পর রিটার্নের অনুরোধ করা যায়; অনুরোধ হাতে যাচাই হয়। পেমেন্ট করা অর্ডারের refund পেমেন্ট প্রদানকারীর মাধ্যমে আলাদাভাবে করতে হতে পারে।',
  'Close menu': 'মেনু বন্ধ করুন',
  'Shop categories': 'ক্যাটাগরি দেখুন',
  'Shop by Category': 'ক্যাটাগরি অনুযায়ী কিনুন',
  'Shop this category': 'এই ক্যাটাগরি দেখুন',
  'Featured categories': 'জনপ্রিয় ক্যাটাগরি',
  'Get exclusive deals': 'বিশেষ অফার পান',
  'Join our newsletter for member-only discounts and new arrivals.': 'মেম্বারদের জন্য বিশেষ ছাড় ও নতুন পণ্যের খবর পেতে নিউজলেটারে যোগ দিন।',
  'Subscribe': 'সাবস্ক্রাইব',
  'Popular stores': 'জনপ্রিয় স্টোর',
  'Subscription successful': 'সাবস্ক্রিপশন সফল হয়েছে',
  'Member-only offer': 'মেম্বারের বিশেষ অফার',
  'Extra 10% off': 'আরও ১০% ছাড়',
  'Shop now': 'এখনই কিনুন',
  'Fashion Week': 'ফ্যাশন উইক',
  'New season styles': 'নতুন মৌসুমের স্টাইল',
  'Smart Living': 'স্মার্ট জীবন',
  'Upgrade your home': 'আপনার বাড়ি আপগ্রেড করুন',
  'Continue browsing': 'আবার দেখুন',
  'Recently Viewed': 'সম্প্রতি দেখা',
  Shopping: 'কেনাকাটা',
  'My Cart': 'আমার কার্ট',
  Remove: 'সরান',
  'Order Summary': 'অর্ডারের সারাংশ',
  Subtotal: 'সাবটোটাল',
  Delivery: 'ডেলিভারি',
  Apply: 'প্রয়োগ করুন',
  Total: 'সর্বমোট',
  'Proceed to Checkout': 'চেকআউটে যান',
  Checkout: 'চেকআউট',
  'Delivery Information': 'ডেলিভারির তথ্য',
  'Full name': 'পুরো নাম',
  'Phone number': 'ফোন নম্বর',
  'Delivery address': 'ডেলিভারির ঠিকানা',
  'Delivery date': 'ডেলিভারির তারিখ',
  'Delivery time slot': 'ডেলিভারির সময়',
  'Choose a delivery slot': 'ডেলিভারির সময় বাছুন',
  'Share wishlist': 'পছন্দের তালিকা শেয়ার করুন',
  'Create share link': 'শেয়ার লিংক তৈরি',
  'Copy link': 'লিংক কপি করুন',
  'Shared wishlist': 'শেয়ার করা পছন্দের তালিকা',
  'This shared wishlist is unavailable or has expired': 'এই শেয়ার করা তালিকাটি পাওয়া যাচ্ছে না বা মেয়াদ শেষ',
  'Sign in to share wishlist': 'পছন্দের তালিকা শেয়ার করতে লগইন করুন',
  'Wishlist link created': 'শেয়ার লিংক তৈরি হয়েছে',
  'Link copied': 'লিংক কপি হয়েছে',
  'Delivery slot': 'ডেলিভারির সময়',
  'Payment method': 'পেমেন্ট পদ্ধতি',
  'Cash on Delivery': 'ক্যাশ অন ডেলিভারি',
  bKash: 'বিকাশ',
  Nagad: 'নগদ',
  Card: 'কার্ড',
  Payment: 'পেমেন্ট',
  Items: 'পণ্য',
  Payable: 'পরিশোধযোগ্য',
  'Place Order': 'অর্ডার করুন',
  'My Wishlist': 'আমার পছন্দের তালিকা',
  'Personal information': 'ব্যক্তিগত তথ্য',
  'Email address': 'ইমেইল ঠিকানা',
  'Account type': 'অ্যাকাউন্টের ধরন',
  'Member since': 'সদস্য হয়েছেন',
  'My Orders': 'আমার অর্ডার',
  'Admin Dashboard': 'অ্যাডমিন ড্যাশবোর্ড',
  'Manage your marketplace from one place.': 'এক জায়গা থেকে আপনার মার্কেটপ্লেস পরিচালনা করুন।',
  Workspace: 'কর্মক্ষেত্র',
  Administrator: 'অ্যাডমিন',
  'Seller Dashboard': 'সেলার ড্যাশবোর্ড',
  Overview: 'সারসংক্ষেপ',
  Users: 'ব্যবহারকারী',
  Vendors: 'বিক্রেতারা',
  Orders: 'অর্ডার',
  Products: 'পণ্য',
  Settings: 'সেটিংস',
  'Support Chat': 'সাপোর্ট চ্যাট',
  Revenue: 'আয়',
  'Total revenue': 'মোট আয়',
  'Total orders': 'মোট অর্ডার',
  'Across the marketplace': 'মার্কেটপ্লেসের সব অর্ডার',
  'Registered customers': 'নিবন্ধিত ক্রেতা',
  'Active products': 'সক্রিয় পণ্য',
  'Currently listed': 'বর্তমানে তালিকাভুক্ত',
  Sales: 'বিক্রি',
  'Gross sales': 'মোট বিক্রি',
  'Paid sales': 'পরিশোধিত বিক্রি',
  'Estimated commission on paid orders': 'পরিশোধিত অর্ডারের আনুমানিক কমিশন',
  'Low stock (5 or fewer)': 'কম স্টক (৫ বা কম)',
  'Low stock': 'কম স্টক',
  'Units sold': 'বিক্রি হওয়া ইউনিট',
  'Seller storefront settings': 'বিক্রেতার স্টোর সেটিংস',
  'Store tagline': 'স্টোরের পরিচিতি',
  'Storefront theme': 'স্টোরের থিম',
  Classic: 'ক্লাসিক',
  Night: 'নাইট',
  Forest: 'ফরেস্ট',
  Rose: 'রোজ',
  'Save storefront settings': 'স্টোর সেটিংস সংরক্ষণ',
  'Product description': 'পণ্যের বিবরণ',
  'SEO title': 'SEO শিরোনাম',
  'SEO description': 'SEO বিবরণ',
  'Save product': 'পণ্য সংরক্ষণ',
  'Draft product content': 'পণ্যের বিবরণ খসড়া তৈরি',
  'Template-based product draft created. Review and edit it before listing.': 'টেমপ্লেট দিয়ে পণ্যের বিবরণ তৈরি হয়েছে। তালিকাভুক্তির আগে দেখে সম্পাদনা করুন।',
  'Enter a product name before drafting content': 'বিবরণ তৈরির আগে পণ্যের নাম লিখুন',
  'Vendor management': 'বিক্রেতা পরিচালনা',
  'Commission rate': 'কমিশনের হার',
  'Save rate': 'হার সংরক্ষণ',
  'Block seller': 'বিক্রেতাকে ব্লক করুন',
  'Activate seller': 'বিক্রেতাকে সক্রিয় করুন',
  'Est. commission': 'আনুমানিক কমিশন',
  'Vendor settings updated': 'বিক্রেতার সেটিংস আপডেট হয়েছে',
  'No seller accounts are registered yet.': 'এখনও কোনো বিক্রেতা অ্যাকাউন্ট নেই।',
  'Payouts are manual; transfer funds outside BMS.': 'পেআউট ম্যানুয়াল; BMS-এর বাইরে টাকা পাঠাতে হবে।',
  'Payouts': 'পেআউট',
  'Seller Wallet': 'সেলার ওয়ালেট',
  'Available balance': 'উত্তোলনযোগ্য ব্যালেন্স',
  'Lifetime earnings': 'মোট আয়',
  'Pending earnings': 'অপেক্ষমাণ আয়',
  'On hold for returns': 'রিটার্নের জন্য আটকে আছে',
  'Pending withdrawals': 'অপেক্ষমাণ উত্তোলন',
  'Paid out': 'পরিশোধিত',
  'Request withdrawal': 'টাকা তোলার অনুরোধ',
  'Withdrawal amount': 'উত্তোলনের পরিমাণ',
  'Payout method': 'পেমেন্ট পদ্ধতি',
  'Account holder name': 'অ্যাকাউন্টধারীর নাম',
  'Account number / bank details': 'অ্যাকাউন্ট নম্বর / ব্যাংকের তথ্য',
  'Recent transactions': 'সাম্প্রতিক লেনদেন',
  'No wallet transactions yet.': 'এখনও কোনো ওয়ালেট লেনদেন নেই।',
  'Seller orders': 'সেলার অর্ডার',
  'Gross subtotal': 'মোট সাবটোটাল',
  Discount: 'ছাড়',
  'Package total': 'প্যাকেজ মোট',
  'Admin commission': 'অ্যাডমিন কমিশন',
  'Seller earnings': 'সেলারের আয়',
  'Mark cash paid': 'ক্যাশ পেমেন্ট নিশ্চিত করুন',
  'Payment status': 'পেমেন্টের অবস্থা',
  'Payout Requests': 'পেআউট অনুরোধ',
  'Manual payout review': 'ম্যানুয়াল পেআউট যাচাই',
  'Payout destination': 'পেআউটের গন্তব্য',
  'Mark as paid': 'পরিশোধিত হিসেবে চিহ্নিত করুন',
  'Reject request': 'অনুরোধ বাতিল করুন',
  'No payout requests.': 'কোনো পেআউট অনুরোধ নেই।',
  'Manual payouts only. BMS does not transfer funds automatically.': 'শুধু ম্যানুয়াল পেআউট। BMS স্বয়ংক্রিয়ভাবে টাকা পাঠায় না।',
  'There are no seller orders yet.': 'এখনও কোনো সেলার অর্ডার নেই।',
  'Order status': 'অর্ডারের অবস্থা',
  Reference: 'রেফারেন্স',
  'Admin note': 'অ্যাডমিন নোট',
  'Withdrawal request submitted': 'টাকা তোলার অনুরোধ জমা হয়েছে',
  'Cash payment confirmed': 'ক্যাশ পেমেন্ট নিশ্চিত হয়েছে',
  'Payout paid': 'পেআউট পরিশোধিত হয়েছে',
  'Payout rejected': 'পেআউট অনুরোধ বাতিল হয়েছে',
  'On hold': 'আটকে আছে',
  Pending: 'অপেক্ষমাণ',
  Paid: 'পরিশোধিত',
  'Current records': 'বর্তমান হিসাব',
  'Platform Overview': 'প্ল্যাটফর্ম সারসংক্ষেপ',
  'No orders have been placed yet.': 'এখনও কোনো অর্ডার করা হয়নি।',
  'Quick Actions': 'দ্রুত কাজ',
  'Manage Orders': 'অর্ডার পরিচালনা',
  'Manage Products': 'পণ্য পরিচালনা',
  'Store Settings': 'স্টোর সেটিংস',
  'User Management': 'ব্যবহারকারী পরিচালনা',
  'Register Account': 'অ্যাকাউন্ট নিবন্ধন',
  Email: 'ইমেইল',
  Password: 'পাসওয়ার্ড',
  Role: 'ভূমিকা',
  Register: 'নিবন্ধন',
  Admin: 'অ্যাডমিন',
  Seller: 'বিক্রেতা',
  Customer: 'ক্রেতা',
  Block: 'ব্লক করুন',
  Activate: 'সক্রিয় করুন',
  'Order Management': 'অর্ডার পরিচালনা',
  'Tracking code': 'ট্র্যাকিং কোড',
  'Book Steadfast courier': 'Steadfast কুরিয়ার বুক করুন',
  'Refresh courier status': 'কুরিয়ার স্ট্যাটাস দেখুন',
  'Steadfast courier booked': 'Steadfast কুরিয়ার বুক হয়েছে',
  'Courier status updated': 'কুরিয়ার স্ট্যাটাস আপডেট হয়েছে',
  'Booking…': 'বুক হচ্ছে…',
  'Updating…': 'আপডেট হচ্ছে…',
  'COD risk': 'COD ঝুঁকি',
  'Risk indicators use BMS history only and never auto-block an order.': 'ঝুঁকি সূচক শুধু BMS-এর ইতিহাস দেখে; কোনো অর্ডার স্বয়ংক্রিয়ভাবে ব্লক করে না।',
  Low: 'কম',
  'Needs review': 'যাচাই করুন',
  High: 'বেশি',
  'Product Management': 'পণ্য পরিচালনা',
  'Add Product': 'পণ্য যোগ করুন',
  'Product name': 'পণ্যের নাম',
  Category: 'ক্যাটাগরি',
  Price: 'দাম',
  'Old price': 'আগের দাম',
  Stock: 'স্টক',
  'Image URL': 'ছবির লিংক',
  'Delivery areas and fees': 'ডেলিভারি এলাকা ও চার্জ',
  'Add delivery area': 'ডেলিভারি এলাকা যোগ করুন',
  Area: 'এলাকা',
  'Homepage categories': 'হোমপেজের ক্যাটাগরি',
  'Add category': 'ক্যাটাগরি যোগ করুন',
  'Category name': 'ক্যাটাগরির নাম',
  Icon: 'আইকন',
  'English label': 'ইংরেজি নাম',
  'Bengali label': 'বাংলা নাম',
  'Homepage promotions': 'হোমপেজের প্রমোশন',
  'Add promotion': 'প্রমোশন যোগ করুন',
  'Select category': 'ক্যাটাগরি বাছুন',
  'Eyebrow (English)': 'ছোট শিরোনাম (ইংরেজি)',
  'Eyebrow (Bengali)': 'ছোট শিরোনাম (বাংলা)',
  'Title (English)': 'শিরোনাম (ইংরেজি)',
  'Title (Bengali)': 'শিরোনাম (বাংলা)',
  'Offer (English)': 'অফার (ইংরেজি)',
  'Offer (Bengali)': 'অফার (বাংলা)',
  'Discount badge': 'ছাড়ের লেবেল',
  'Image alt text (English)': 'ছবির বিকল্প লেখা (ইংরেজি)',
  'Image alt text (Bengali)': 'ছবির বিকল্প লেখা (বাংলা)',
  'Pickup points': 'পিকআপ পয়েন্ট',
  'Add pickup point': 'পিকআপ পয়েন্ট যোগ করুন',
  'Pickup name': 'পিকআপ পয়েন্টের নাম',
  'Optional Bengali and image text': 'ঐচ্ছিক বাংলা ও ছবির লেখা',
  Address: 'ঠিকানা',
  'Choose image from device': 'ডিভাইস থেকে ছবি বাছুন',
  'Selected product image preview': 'নির্বাচিত ছবির প্রিভিউ',
  'Remove image': 'ছবি সরান',
  'Choose JPG, PNG, or WebP under 5 MB.': '৫ MB-এর কম JPG, PNG বা WebP ছবি বাছুন।',
  'Could not read the selected image.': 'নির্বাচিত ছবিটি পড়া যায়নি।',
  'Image URL or uploaded image is required': 'ছবির লিংক দিন অথবা ডিভাইস থেকে ছবি বাছুন',
  'Review photo (optional)': 'রিভিউর ছবি (ঐচ্ছিক)',
  'Save Product': 'পণ্য সংরক্ষণ',
  'Enter a valid email address': 'সঠিক ইমেইল ঠিকানা লিখুন',
  'Please correct the following before saving:': 'সংরক্ষণের আগে নিচের বিষয়গুলো ঠিক করুন:',
  'Digital products cannot also be pre-orders': 'ডিজিটাল পণ্য প্রি-অর্ডার হতে পারে না',
  'Pre-order quantity limit must be between 1 and 10,000': 'প্রি-অর্ডারের পরিমাণ ১ থেকে ১০,০০০-এর মধ্যে হতে হবে',
  'Add up to 12 valid HTTP(S) or BMS-upload gallery image URLs': 'গ্যালারিতে সর্বোচ্চ ১২টি বৈধ HTTP(S) বা BMS-এ আপলোড করা ছবির লিংক দিন',
  'Enter the size chart as valid JSON': 'সাইজ চার্ট সঠিক JSON ফরম্যাটে লিখুন',
  'Each size-chart row needs a size and valid height/weight ranges': 'সাইজ চার্টের প্রতিটি সারিতে সাইজ এবং সঠিক উচ্চতা/ওজনের সীমা দিন',
  'Support conversations': 'সাপোর্ট কথোপকথন',
  'No customer chats yet.': 'এখনও কোনো কাস্টমার মেসেজ নেই।',
  'No messages': 'কোনো মেসেজ নেই',
  'Write a reply…': 'উত্তর লিখুন…',
  Send: 'পাঠান',
  'Select a conversation to reply.': 'উত্তর দিতে একটি কথোপকথন বাছুন।',
  'Track Order': 'অর্ডার ট্র্যাক করুন',
  Invoice: 'ইনভয়েস',
  'My Order History': 'আমার অর্ডারের ইতিহাস',
  'No orders on this account yet.': 'এই অ্যাকাউন্টে এখনও কোনো অর্ডার নেই।',
  Home: 'হোম',
  'Open chat': 'চ্যাট খুলুন',
  Online: 'অনলাইন',
  'Write your message…': 'আপনার মেসেজ লিখুন…',
  'Customer Care': 'কাস্টমার কেয়ার',
  'Sell on BMS': 'BMS-এ বিক্রি করুন',
  'Seller Policy': 'বিক্রেতা নীতিমালা',
  'About BMS': 'BMS সম্পর্কে',
  'About Us': 'আমাদের সম্পর্কে',
  Careers: 'ক্যারিয়ার',
  'Terms & Privacy': 'শর্তাবলি ও গোপনীয়তা',
  'Need help?': 'সাহায্য প্রয়োজন?',
  'Welcome Back': 'আবার স্বাগতম',
  'Sign in to continue shopping': 'কেনাকাটা চালিয়ে যেতে লগইন করুন',
  'Join BMS in just a few steps': 'সহজেই BMS-এ অ্যাকাউন্ট খুলুন',
  'Create Account': 'অ্যাকাউন্ট তৈরি করুন',
  'New to BMS? Create account': 'BMS-এ নতুন? অ্যাকাউন্ট খুলুন',
  'Already have an account? Login': 'আগে অ্যাকাউন্ট আছে? লগইন করুন',
  Logout: 'লগআউট',
  'Hi! How can we help you today?': 'হ্যালো! কীভাবে সাহায্য করতে পারি?',
  'Search products': 'পণ্য খুঁজুন',
  'Sort products': 'পণ্য সাজান',
  Close: 'বন্ধ করুন',
  Accessories: 'এক্সেসরিজ',
  'No products found for this search.': 'এই অনুসন্ধানে কোনো পণ্য পাওয়া যায়নি।',
  'Your cart is empty.': 'আপনার কার্ট এখন খালি।',
  'Your wishlist is empty.': 'আপনার পছন্দের তালিকা খালি।',
  'Coupon code': 'কুপন কোড',
  discount: 'ছাড়',
  off: 'ছাড়',
  over: 'এর বেশি অর্ডারে',
  Free: 'ফ্রি',
  'Your name': 'আপনার নাম',
  'House, street, area': 'বাড়ি, রাস্তা, এলাকা',
  'Please sign in to view your profile.': 'প্রোফাইল দেখতে লগইন করুন।',
  'Access denied. Sign in with an admin account.': 'অনুমতি নেই। অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।',
  'recorded orders': 'টি অর্ডার রেকর্ড হয়েছে',
  'active products': 'টি সক্রিয় পণ্য',
  'Recent Orders': 'সাম্প্রতিক অর্ডার',
  'View all': 'সব দেখুন',
  users: 'জন ব্যবহারকারী',
  orders: 'টি অর্ডার',
  'Seller account required': 'সেলার বা অ্যাডমিন অ্যাকাউন্ট প্রয়োজন',
  Processing: 'প্রক্রিয়াধীন',
  Confirmed: 'নিশ্চিত',
  Shipped: 'পাঠানো হয়েছে',
  Delivered: 'ডেলিভার হয়েছে',
  Cancelled: 'বাতিল',
  'in stock': 'টি স্টকে আছে',
  'In stock': 'স্টকে আছে',
  Delete: 'মুছুন',
  'Changes are saved to the BMS API': 'পরিবর্তনগুলো BMS-এ সংরক্ষিত হয়',
  'Store name': 'স্টোরের নাম',
  'Support email': 'সাপোর্ট ইমেইল',
  'Support phone': 'সাপোর্ট ফোন',
  'Delivery fee': 'ডেলিভারি চার্জ',
  'Free delivery from': 'ফ্রি ডেলিভারি (ন্যূনতম)',
  'Delivery area': 'ডেলিভারি এলাকা',
  'Choose a delivery area': 'ডেলিভারি এলাকা নির্বাচন করুন',
  'Open-box delivery': 'ওপেন-বক্স ডেলিভারি',
  'Open-box delivery lets you inspect the parcel before accepting it.': 'ওপেন-বক্স ডেলিভারিতে গ্রহণের আগে পার্সেল দেখে নিতে পারবেন।',
  'Delivery areas and fees (JSON)': 'ডেলিভারি এলাকা ও চার্জ (JSON)',
  'Homepage categories (JSON)': 'হোমপেজের ক্যাটাগরি (JSON)',
  'Homepage promotions (JSON)': 'হোমপেজের প্রমোশন (JSON)',
  'Pickup points (JSON)': 'পিকআপ পয়েন্ট (JSON)',
  'Use unique category names with an icon and Bengali/English labels.': 'আলাদা ক্যাটাগরি নাম, একটি আইকন এবং বাংলা/ইংরেজি লেবেল দিন।',
  'Promotion IDs must be unique and each category must exist above.': 'প্রমোশনের ID আলাদা রাখুন এবং প্রতিটি ক্যাটাগরি উপরের তালিকায় থাকতে হবে।',
  'Pickup IDs must be unique lowercase letters, numbers, or hyphens.': 'পিকআপ ID আলাদা হতে হবে; ছোট হাতের অক্ষর, সংখ্যা ও হাইফেন ব্যবহার করুন।',
  'Enter homepage categories as valid JSON': 'হোমপেজের ক্যাটাগরি সঠিক JSON ফরম্যাটে লিখুন',
  'Enter homepage promotions as valid JSON': 'হোমপেজের প্রমোশন সঠিক JSON ফরম্যাটে লিখুন',
  'Enter pickup points as valid JSON': 'পিকআপ পয়েন্ট সঠিক JSON ফরম্যাটে লিখুন',
  'Categories need unique names, icons, and valid bilingual labels': 'ক্যাটাগরির নাম ও আইকন আলাদা হতে হবে এবং বাংলা/ইংরেজি নাম সঠিক হতে হবে',
  'Homepage promotions need unique IDs, valid text, categories, and HTTP(S) images': 'হোমপেজ প্রমোশনের ID আলাদা রাখুন এবং সঠিক লেখা, ক্যাটাগরি ও HTTP(S) ছবি দিন',
  'Pickup points need unique IDs, names, addresses, and cities': 'পিকআপ পয়েন্টের ID আলাদা রাখুন এবং নাম, ঠিকানা ও শহর দিন',
  'No featured promotions are set.': 'এখনো কোনো হোমপেজ প্রমোশন সেট করা হয়নি।',
  'Enter delivery areas as valid JSON': 'ডেলিভারি এলাকা সঠিক JSON ফরম্যাটে লিখুন',
  'Allow pop-ups to print the invoice.': 'চালান প্রিন্ট করতে পপ-আপ চালু করুন।',
  'Could not prepare the invoice': 'চালান প্রস্তুত করা যায়নি',
  'Upload an NID or trade-license document': 'এনআইডি বা ট্রেড লাইসেন্সের ডকুমেন্ট আপলোড করুন',
  'KYC document must be smaller than 5 MB': 'KYC ডকুমেন্ট ৫ MB-এর ছোট হতে হবে',
  'Private seller verification document': 'সেলারের ব্যক্তিগত যাচাইয়ের ডকুমেন্ট',
  'NID': 'এনআইডি',
  'Trade license': 'ট্রেড লাইসেন্স',
  'Allow pop-ups to view the private KYC file.': 'ব্যক্তিগত KYC ফাইল দেখতে পপ-আপ চালু করুন।',
  'View private KYC': 'ব্যক্তিগত KYC দেখুন',
  'KYC document': 'KYC ডকুমেন্ট',
  'Maintenance mode': 'রক্ষণাবেক্ষণ মোড',
  'Store maintenance': 'স্টোর রক্ষণাবেক্ষণ চলছে',
  'Store unavailable': 'স্টোরটি সাময়িকভাবে অনুপলব্ধ',
  'The store is temporarily unavailable while we make improvements. Please check back soon.': 'আমরা স্টোরে কিছু উন্নয়নের কাজ করছি। অনুগ্রহ করে কিছুক্ষণ পর আবার দেখুন।',
  'Checking store availability...': 'স্টোরের অবস্থা যাচাই করা হচ্ছে...',
  'Store status could not be loaded. Please try again later.': 'স্টোরের অবস্থা লোড করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।',
  'Admin login': 'অ্যাডমিন লগইন',
  'Admin account required': 'এই পেজে প্রবেশের জন্য অ্যাডমিন অ্যাকাউন্ট প্রয়োজন।',
  'Save Settings': 'সেটিংস সংরক্ষণ',
  'Loading store settings…': 'স্টোর সেটিংস লোড হচ্ছে…',
  conversations: 'টি কথোপকথন',
  'Order ID': 'অর্ডার নম্বর',
  'Phone used at checkout': 'অর্ডারের সময় দেওয়া ফোন নম্বর',
  Placed: 'অর্ডার হয়েছে',
  'BMS Support': 'BMS সাপোর্ট',
  Reviews: 'টি রিভিউ',
  'Premium quality, fast delivery and 7-day easy return available across Bangladesh.': 'বাংলাদেশজুড়ে উন্নত মান, দ্রুত ডেলিভারি এবং ৭ দিনের সহজ রিটার্ন।',
  Option: 'অপশন',
  'Excellent quality and fast delivery': 'চমৎকার মান ও দ্রুত ডেলিভারি',
  available: 'টি পাওয়া যাচ্ছে',
  'Wishlist updated': 'পছন্দের তালিকা আপডেট হয়েছে',
  'Switch to customer login': 'সাধারণ লগইনে ফিরুন',
  'Sign in with a seller or admin account': 'সেলার অথবা অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন',
  'Use your email and password. Your account role opens the correct page.': 'ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন; আপনার ভূমিকা অনুযায়ী পেজ খুলবে।',
  'Login successful': 'লগইন সফল হয়েছে',
  'Account created': 'অ্যাকাউন্ট তৈরি হয়েছে',
  'Logged out successfully': 'লগআউট সফল হয়েছে',
  'Could not load admin data': 'অ্যাডমিন তথ্য লোড করা যায়নি',
  'Could not load chat messages': 'চ্যাট মেসেজ লোড করা যায়নি',
  'Could not load store settings': 'স্টোর সেটিংস লোড করা যায়নি',
  'Could not load coupons': 'কুপন লোড করা যায়নি',
  'Coupon code is invalid or expired': 'কুপন কোডটি ভুল অথবা মেয়াদ শেষ',
  'Invalid email or password': 'ইমেইল অথবা পাসওয়ার্ড ভুল',
  'This account is blocked': 'এই অ্যাকাউন্টটি ব্লক করা হয়েছে',
  'This admin account is no longer active.': 'এই অ্যাডমিন অ্যাকাউন্টটি আর সক্রিয় নেই।',
  'This account is not an admin': 'এই অ্যাকাউন্টটি অ্যাডমিন নয়',
  'This account is not a seller': 'এই অ্যাকাউন্টটি সেলার নয়',
  'Name, email and password are required': 'নাম, ইমেইল ও পাসওয়ার্ড দিতে হবে',
  'This email is already registered': 'এই ইমেইল দিয়ে অ্যাকাউন্ট রয়েছে',
  'Login required': 'লগইন করতে হবে',
  'You do not have permission to access this panel': 'এই প্যানেল ব্যবহারের অনুমতি নেই',
  'Order placed! Order ID:': 'অর্ডার সফল! অর্ডার নম্বর:',
  'Bangladesh’s trusted online marketplace. Shop securely with fast delivery and easy returns.': 'বাংলাদেশের বিশ্বস্ত অনলাইন মার্কেটপ্লেস। নিরাপদ কেনাকাটা, দ্রুত ডেলিভারি ও সহজ রিটার্ন।',
  'Account registered': 'অ্যাকাউন্ট নিবন্ধিত হয়েছে',
  'Product removed': 'পণ্য সরানো হয়েছে',
  'Product added to the store': 'স্টোরে পণ্য যোগ হয়েছে',
  'Store settings saved': 'স্টোর সেটিংস সংরক্ষিত হয়েছে',
  Active: 'সক্রিয়',
  Blocked: 'ব্লক করা',
  Standard: 'সাধারণ',
  Premium: 'প্রিমিয়াম',
  Bundle: 'বান্ডেল',
  Chat: 'চ্যাট',
  Search: 'খুঁজুন',
  Menu: 'মেনু',
  'BMS home': 'BMS হোম',
  'Remove from wishlist': 'পছন্দের তালিকা থেকে সরান',
  'Display currency': 'মুদ্রা দেখুন',
  'Install app': 'অ্যাপ ইনস্টল করুন',
  'Subscribing…': 'সাবস্ক্রাইব হচ্ছে…',
  'Marketplace features': 'মার্কেটপ্লেস ফিচার',
  'More features': 'আরও ফিচার',
  'Seller stores': 'সেলার স্টোর',
  'Chat with sellers': 'সেলারের সঙ্গে চ্যাট',
  'Chat with seller': 'সেলারের সঙ্গে চ্যাট',
  'Buyer messages': 'ক্রেতার বার্তা',
  'Followed shop updates': 'অনুসরণ করা দোকানের আপডেট',
  'Follow shop': 'দোকান অনুসরণ করুন',
  'Unfollow shop': 'দোকান অনুসরণ বন্ধ করুন',
  'Shop followed': 'দোকান অনুসরণ করা হয়েছে',
  'Shop unfollowed': 'দোকান অনুসরণ বন্ধ হয়েছে',
  'Choose a seller': 'সেলার বাছুন',
  'Product': 'পণ্য',
  'Message': 'বার্তা',
  'Ask about size, stock, or product details': 'সাইজ, স্টক বা পণ্য সম্পর্কে জানতে লিখুন',
  'Send to seller': 'সেলারকে পাঠান',
  'Reply': 'উত্তর',
  'Buyer': 'ক্রেতা',
  'No seller conversations yet.': 'এখনও কোনো সেলার কথোপকথন নেই।',
  'Shop offer': 'দোকানের অফার',
  'New product': 'নতুন পণ্য',
  'No new shop updates yet.': 'এখনও দোকানের নতুন আপডেট নেই।',
  'Follow a shop to see new products and offers here.': 'নতুন পণ্য ও অফার দেখতে কোনো দোকান অনুসরণ করুন।',
  Compare: 'তুলনা',
  'Compare products': 'পণ্য তুলনা',
  'Choose up to four products from the catalog to compare.': 'তুলনার জন্য ক্যাটালগ থেকে সর্বোচ্চ চারটি পণ্য বাছুন।',
  'No products selected for comparison.': 'তুলনার জন্য কোনো পণ্য বাছাই করা হয়নি।',
  'Remove from comparison': 'তুলনা থেকে সরান',
  'You can compare up to four products': 'সর্বোচ্চ চারটি পণ্য তুলনা করা যাবে',
  'Out of stock': 'স্টকে নেই',
  'All sellers': 'সব সেলার',
  'New seller': 'নতুন সেলার',
  reviews: 'টি রিভিউ',
  'No seller stores are available yet.': 'এখনও কোনো সেলার স্টোর নেই।',
  'This seller has no listed products yet.': 'এই সেলারের কোনো পণ্য তালিকাভুক্ত নেই।',
  'Saved addresses': 'সংরক্ষিত ঠিকানা',
  Default: 'ডিফল্ট',
  'No saved addresses yet.': 'এখনও কোনো ঠিকানা সংরক্ষণ করা হয়নি।',
  'Street address': 'রাস্তার ঠিকানা',
  City: 'শহর',
  'Postal code': 'পোস্ট কোড',
  'Make default': 'ডিফল্ট হিসেবে রাখুন',
  'Save address': 'ঠিকানা সংরক্ষণ',
  'Address saved': 'ঠিকানা সংরক্ষিত হয়েছে',
  'Address removed': 'ঠিকানা সরানো হয়েছে',
  'Use a saved address': 'সংরক্ষিত ঠিকানা ব্যবহার করুন',
  'Choose an address': 'ঠিকানা বাছুন',
  'Points & gift cards': 'পয়েন্ট ও গিফট কার্ড',
  Points: 'পয়েন্ট',
  points: 'পয়েন্ট',
  'Gift card balance': 'গিফট কার্ড ব্যালেন্স',
  'Successful referrals': 'সফল রেফারেল',
  'Referral code': 'রেফারেল কোড',
  'Earn 1 point per 100 BDT spent; a referred friend earns you 100 points after their first delivered order.': 'প্রতি ১০০ টাকা কেনাকাটায় ১ পয়েন্ট; রেফার করা বন্ধু প্রথম অর্ডার পেলে ১০০ পয়েন্ট পাবেন।',
  'Gift card credit': 'গিফট কার্ড ক্রেডিট',
  'Redeem gift card': 'গিফট কার্ড ব্যবহার করুন',
  Redeem: 'রিডিম করুন',
  'Gift card redeemed': 'গিফট কার্ড রিডিম হয়েছে',
  'Returns & refunds': 'রিটার্ন ও রিফান্ড',
  'Manage returns': 'রিটার্ন পরিচালনা',
  'Delivered order': 'ডেলিভার হওয়া অর্ডার',
  'Choose an order': 'অর্ডার বাছুন',
  'Reason for return': 'রিটার্নের কারণ',
  'Request return': 'রিটার্ন অনুরোধ',
  'Return request submitted': 'রিটার্ন অনুরোধ জমা হয়েছে',
  'No return requests yet.': 'এখনও কোনো রিটার্ন অনুরোধ নেই।',
  Requested: 'অনুরোধ করা হয়েছে',
  Approved: 'অনুমোদিত',
  Rejected: 'প্রত্যাখ্যাত',
  Completed: 'সম্পন্ন',
  Approve: 'অনুমোদন',
  Reject: 'প্রত্যাখ্যান',
  'Complete return': 'রিটার্ন সম্পন্ন করুন',
  'Return approved': 'রিটার্ন অনুমোদিত হয়েছে',
  'Return rejected': 'রিটার্ন প্রত্যাখ্যাত হয়েছে',
  'Return completed; issue any required refund manually': 'রিটার্ন সম্পন্ন; প্রয়োজনীয় রিফান্ড পেমেন্ট সেবায় আলাদাভাবে দিন',
  Disputed: 'বিরোধ জানানো হয়েছে',
  Dispute: 'বিরোধ',
  'Dispute this decision': 'এই সিদ্ধান্তের বিরুদ্ধে আপত্তি জানান',
  'Submit dispute': 'আপত্তি জমা দিন',
  'Dispute submitted': 'আপত্তি জমা হয়েছে',
  'CSV product tools': 'CSV পণ্য টুল',
  'Export products CSV': 'পণ্যের CSV এক্সপোর্ট',
  'Import products CSV': 'পণ্যের CSV ইমপোর্ট',
  'Choose CSV file': 'CSV ফাইল বাছুন',
  'Products imported': 'পণ্য ইমপোর্ট হয়েছে',
  'Product CSV downloaded': 'পণ্যের CSV ডাউনলোড হয়েছে',
  'Choose a CSV file to import': 'ইমপোর্টের জন্য CSV ফাইল বাছুন',
  'Audit & backup': 'অডিট ও ব্যাকআপ',
  'Admin audit log': 'অ্যাডমিন কার্যক্রমের লগ',
  'Download JSON backup': 'JSON ব্যাকআপ ডাউনলোড',
  'JSON backup downloaded': 'JSON ব্যাকআপ ডাউনলোড হয়েছে',
  'No admin activity has been recorded yet.': 'এখনও কোনো অ্যাডমিন কার্যক্রম রেকর্ড হয়নি।',
  'The backup contains application JSON data. Uploaded image files are stored separately and are not included.': 'ব্যাকআপে অ্যাপের JSON ডেটা থাকবে। আপলোড করা ছবি আলাদা সংরক্ষিত হয় এবং এতে নেই।',
  'Import CSV with name, category, price, oldPrice, stock and image columns. Maximum 200 rows per import.': 'name, category, price, oldPrice, stock ও image কলামসহ CSV ইমপোর্ট করুন। একবারে সর্বোচ্চ ২০০ সারি।',
  'Paid orders require a manual refund through the payment provider; BMS does not claim to refund automatically.': 'পেইড অর্ডারের রিফান্ড পেমেন্ট সেবায় হাতে করতে হবে; BMS স্বয়ংক্রিয় রিফান্ড করে না।',
  'Price & stock alerts': 'দাম ও স্টক অ্যালার্ট',
  'Price target': 'লক্ষ্য দাম',
  Target: 'লক্ষ্য',
  'Waiting for stock': 'স্টকে ফেরার অপেক্ষায়',
  'No alerts set yet. Open a product and choose an alert.': 'কোনো অ্যালার্ট নেই। পণ্য খুলে অ্যালার্ট বাছুন।',
  'Price alert saved': 'দামের অ্যালার্ট সংরক্ষিত হয়েছে',
  'Back-in-stock alert saved': 'স্টক অ্যালার্ট সংরক্ষিত হয়েছে',
  'Alert removed': 'অ্যালার্ট সরানো হয়েছে',
  'Alert me at this price': 'এই দামে অ্যালার্ট দিন',
  'Alert me when in stock': 'স্টকে এলে অ্যালার্ট দিন',
  'Price target (BDT)': 'লক্ষ্য দাম (টাকা)',
  'Sales reports': 'বিক্রির রিপোর্ট',
  'Paid revenue': 'পরিশোধিত বিক্রি',
  'Pending payments': 'অপেক্ষমাণ পেমেন্ট',
  Customers: 'ক্রেতা',
  Sellers: 'সেলার',
  Returns: 'রিটার্ন',
  'Best-selling products': 'সবচেয়ে বেশি বিক্রি হওয়া পণ্য',
  sold: 'টি বিক্রি',
  'Seller products': 'সেলারের পণ্য',
  'My products': 'আমার পণ্য',
  'No seller products yet.': 'এখনও কোনো সেলার পণ্য নেই।',
  'List product': 'পণ্য তালিকাভুক্ত করুন',
  'Product listed': 'পণ্য তালিকাভুক্ত হয়েছে',
  'Issue gift cards': 'গিফট কার্ড ইস্যু',
  'Amount (BDT)': 'পরিমাণ (টাকা)',
  'Expires in days': 'মেয়াদ (দিন)',
  'Create gift card': 'গিফট কার্ড তৈরি করুন',
  'Give this code to the recipient': 'এই কোডটি প্রাপককে দিন',
  'Referral code (optional)': 'রেফারেল কোড (ঐচ্ছিক)',
  'Min price (BDT)': 'সর্বনিম্ন দাম (টাকা)',
  'Max price (BDT)': 'সর্বোচ্চ দাম (টাকা)',
  'Minimum rating': 'সর্বনিম্ন রেটিং',
  'Any rating': 'যেকোনো রেটিং',
  'In-stock only': 'শুধু স্টকে আছে',
  'Clear filters': 'ফিল্টার মুছুন',
  'Trusted seller': 'বিশ্বস্ত সেলার',
  'Sold by': 'বিক্রেতা',
  'Customer reviews': 'ক্রেতার রিভিউ',
  'Verified purchase': 'যাচাইকৃত কেনাকাটা',
  'No reviews yet.': 'এখনও কোনো রিভিউ নেই।',
  'Your rating': 'আপনার রেটিং',
  Review: 'রিভিউ',
  'Submit review': 'রিভিউ জমা দিন',
  'Review submitted': 'রিভিউ জমা হয়েছে',
  'Online payment (SSLCOMMERZ sandbox)': 'অনলাইন পেমেন্ট (SSLCOMMERZ স্যান্ডবক্স)',
  'Displayed USD prices are estimates. All checkout and gateway charges are in BDT.': 'USD দাম আনুমানিক। চেকআউট ও পেমেন্ট টাকা (BDT)-তে হবে।',
  'Use points': 'পয়েন্ট ব্যবহার করুন',
  'Use gift card balance': 'গিফট কার্ড ব্যালেন্স ব্যবহার করুন',
  'Payment confirmed': 'পেমেন্ট নিশ্চিত হয়েছে',
  'Payment was not completed': 'পেমেন্ট সম্পন্ন হয়নি',
  'SSLCOMMERZ sandbox credentials are not configured on the server': 'সার্ভারে SSLCOMMERZ স্যান্ডবক্স ক্রেডেনশিয়াল সেট করা নেই',
  'Online payments must be completed through the payment gateway': 'অনলাইন পেমেন্ট গেটওয়ের মাধ্যমে সম্পন্ন করতে হবে',
  'Online payment requires a positive payable amount': 'অনলাইন পেমেন্টের পরিমাণ শূন্যের বেশি হতে হবে',
  'Only customers with a delivered purchase can review this product': 'ডেলিভারি পাওয়া ক্রেতারাই এই পণ্যে রিভিউ দিতে পারবেন',
  'You have already reviewed this product': 'আপনি এই পণ্যে ইতিমধ্যে রিভিউ দিয়েছেন',
  'A return request already exists for this order': 'এই অর্ডারের রিটার্ন অনুরোধ আগে থেকেই আছে',
  'Choose between 1 and 100 products to share': 'শেয়ার করতে ১ থেকে ১০০টি পণ্য বাছুন',
  'Only delivered orders can be returned': 'শুধু ডেলিভার হওয়া অর্ডার রিটার্ন করা যাবে',
  'The 30-day return window has ended': 'রিটার্নের ৩০ দিনের সময়সীমা শেষ হয়েছে',
  'Please provide a return reason': 'রিটার্নের কারণ লিখুন',
  'Gift card is invalid, expired or already used': 'গিফট কার্ড ভুল, মেয়াদোত্তীর্ণ অথবা ইতিমধ্যে ব্যবহৃত',
  'Added to cart': 'কার্টে যোগ হয়েছে',
  Accessibility: 'অ্যাক্সেসিবিলিটি',
  'Accessibility settings': 'অ্যাক্সেসিবিলিটি সেটিংস',
  'Text size': 'লেখার আকার',
  'Decrease text size': 'লেখা ছোট করুন',
  'Increase text size': 'লেখা বড় করুন',
  'High contrast': 'উচ্চ কনট্রাস্ট',
  'Reduce motion': 'অ্যানিমেশন কমান',
  'Search by voice': 'কণ্ঠে খুঁজুন',
  'Stop voice search': 'ভয়েস সার্চ বন্ধ করুন',
  'Voice search is not supported in this browser': 'এই ব্রাউজারে ভয়েস সার্চ সমর্থিত নয়',
  'Microphone access is blocked. Allow microphone access for this site in your browser settings, then try again.': 'মাইক্রোফোনের অনুমতি বন্ধ আছে। ব্রাউজারের site settings থেকে এই সাইটের Microphone Allow করে আবার চেষ্টা করুন।',
  'No microphone was found. Connect a microphone and try again.': 'কোনো মাইক্রোফোন পাওয়া যায়নি। মাইক্রোফোন সংযোগ করে আবার চেষ্টা করুন।',
  'No speech detected. Try again.': 'কোনো কথা শোনা যায়নি। আবার চেষ্টা করুন।',
  'Product questions & answers': 'পণ্য নিয়ে প্রশ্ন ও উত্তর',
  'No questions yet.': 'এখনও কোনো প্রশ্ন নেই।',
  'Waiting for seller answer': 'সেলারের উত্তরের অপেক্ষায়',
  'Seller answer': 'সেলারের উত্তর',
  'Ask about this product': 'এই পণ্য সম্পর্কে প্রশ্ন করুন',
  'Submit question': 'প্রশ্ন জমা দিন',
  'Question submitted': 'প্রশ্ন জমা হয়েছে',
  'Sign in to ask a question': 'প্রশ্ন করতে লগইন করুন',
  'Price history': 'দামের ইতিহাস',
  'No price history available yet.': 'এখনও দামের ইতিহাস নেই।',
  'Seller is on vacation; ordering is temporarily unavailable.': 'সেলার ছুটিতে আছেন; আপাতত অর্ডার করা যাবে না।',
  'Bundles & subscriptions': 'বান্ডেল ও সাবস্ক্রিপশন',
  'Bundle deals': 'বান্ডেল অফার',
  'Add every item in a bundle to your cart to apply its discount at checkout.': 'চেকআউটে ছাড় পেতে বান্ডেলের সব পণ্য কার্টে যোগ করুন।',
  'Bundle price': 'বান্ডেলের দাম',
  'Add bundle to cart': 'বান্ডেল কার্টে যোগ করুন',
  'No bundle deals are available right now.': 'এখন কোনো বান্ডেল অফার নেই।',
  'Subscriptions are reminders only. Renewals require you to place and pay for a new order.': 'সাবস্ক্রিপশন শুধু মনে করিয়ে দেয়। নবায়নের জন্য আপনাকে নতুন অর্ডার ও পেমেন্ট করতে হবে।',
  'This bundle is already in your cart': 'এই বান্ডেলটি ইতিমধ্যে কার্টে আছে',
  'One or more bundle items are unavailable': 'বান্ডেলের এক বা একাধিক পণ্য পাওয়া যাচ্ছে না',
  'This product is currently unavailable': 'এই পণ্যটি এখন অর্ডার করা যাচ্ছে না',
  'Bundle added to cart': 'বান্ডেল কার্টে যোগ হয়েছে',
  'My subscriptions': 'আমার সাবস্ক্রিপশন',
  'Subscriptions do not charge or create orders automatically. You choose when to reorder.': 'সাবস্ক্রিপশনে স্বয়ংক্রিয় চার্জ বা অর্ডার হয় না। কখন আবার কিনবেন তা আপনি ঠিক করবেন।',
  'Next reminder': 'পরবর্তী মনে করিয়ে দেওয়ার তারিখ',
  'No subscriptions yet.': 'এখনও কোনো সাবস্ক্রিপশন নেই।',
  'Choose a product': 'পণ্য বাছুন',
  'Renewal frequency': 'নবায়নের বিরতি',
  weekly: 'সাপ্তাহিক',
  monthly: 'মাসিক',
  'Create reminder': 'মনে করিয়ে দেওয়া তৈরি করুন',
  'Subscription reminder created': 'সাবস্ক্রিপশন রিমাইন্ডার তৈরি হয়েছে',
  'Add to cart to reorder': 'আবার কিনতে কার্টে যোগ করুন',
  'Subscription items added to cart': 'সাবস্ক্রিপশনের পণ্য কার্টে যোগ হয়েছে',
  'Cancel subscription': 'সাবস্ক্রিপশন বাতিল করুন',
  'Subscription cancelled': 'সাবস্ক্রিপশন বাতিল হয়েছে',
  'Warranty service requests': 'ওয়ারেন্টি সার্ভিস অনুরোধ',
  'Requests are reviewed manually. Submitting a request does not guarantee warranty coverage.': 'অনুরোধ হাতে যাচাই করা হয়। অনুরোধ জমা দিলেই ওয়ারেন্টি নিশ্চিত হয় না।',
  'Delivered product': 'ডেলিভার হওয়া পণ্য',
  'Choose a delivered item': 'ডেলিভার হওয়া পণ্য বাছুন',
  'Describe the issue': 'সমস্যাটি লিখুন',
  'Submit service request': 'সার্ভিস অনুরোধ জমা দিন',
  'Service request submitted for review': 'সার্ভিস অনুরোধ যাচাইয়ের জন্য জমা হয়েছে',
  'No service requests yet.': 'এখনও কোনো সার্ভিস অনুরোধ নেই।',
  'Warranty requests': 'ওয়ারেন্টি অনুরোধ',
  'Under Review': 'যাচাই চলছে',
  'Service request under review': 'সার্ভিস অনুরোধ যাচাই চলছে',
  'Service request approved': 'সার্ভিস অনুরোধ অনুমোদিত',
  'Service request rejected': 'সার্ভিস অনুরোধ প্রত্যাখ্যাত',
  'Service request completed': 'সার্ভিস অনুরোধ সম্পন্ন',
  'Product Q&A': 'পণ্য প্রশ্নোত্তর',
  'BMS Help Bot': 'BMS সহায়তা বট',
  'Automated help is active': 'স্বয়ংক্রিয় সহায়তা চালু',
  'Talk to human support': 'মানব সহায়তা নিন',
  'Support ticket opened': 'সহায়তা টিকিট খোলা হয়েছে',
  'Waiting for support': 'সহায়তার অপেক্ষায়',
  'In progress': 'কাজ চলছে',
  'Open': 'খোলা',
  'Chat with our support bot about orders, delivery, returns, payments, or products.': 'অর্ডার, ডেলিভারি, রিটার্ন, পেমেন্ট বা পণ্য নিয়ে সহায়তা বটকে জিজ্ঞাসা করুন।',
  'No product questions yet.': 'এখনও পণ্য নিয়ে কোনো প্রশ্ন নেই।',
  'Your answer': 'আপনার উত্তর',
  'Send answer': 'উত্তর পাঠান',
  'Answer sent': 'উত্তর পাঠানো হয়েছে',
  'Seller settings': 'সেলার সেটিংস',
  'Loading seller settings...': 'সেলার সেটিংস লোড হচ্ছে...',
  'Vacation mode (pause new orders)': 'ছুটির মোড (নতুন অর্ডার বন্ধ)',
  'Your listings stay visible while vacation mode is on, but customers cannot place new orders.': 'ছুটির মোড চালু থাকলেও পণ্য দেখা যাবে, তবে নতুন অর্ডার করা যাবে না।',
  'Vacation mode enabled': 'ছুটির মোড চালু হয়েছে',
  'Vacation mode disabled': 'ছুটির মোড বন্ধ হয়েছে',
  'Manage bundles': 'বান্ডেল পরিচালনা',
  'Bundle name': 'বান্ডেলের নাম',
  'Discount percent': 'ছাড়ের শতাংশ',
  'Select 2–4 products': '২–৪টি পণ্য বাছুন',
  'Create bundle': 'বান্ডেল তৈরি করুন',
  'Bundle created': 'বান্ডেল তৈরি হয়েছে',
  'Bundle status updated': 'বান্ডেলের অবস্থা আপডেট হয়েছে',
  Deactivate: 'নিষ্ক্রিয় করুন',
  'Fulfillment method': 'পণ্য পাওয়ার পদ্ধতি',
  'Home delivery': 'বাসায় ডেলিভারি',
  'Pickup point': 'পিকআপ পয়েন্ট',
  'Choose a pickup point': 'পিকআপ পয়েন্ট বাছুন',
  'Add gift wrap': 'গিফট র‍্যাপ যোগ করুন',
  'Recipient name (optional)': 'প্রাপকের নাম (ঐচ্ছিক)',
  'Gift message (optional)': 'গিফট বার্তা (ঐচ্ছিক)',
  'Bundle discount': 'বান্ডেল ছাড়',
}

const banglaCategories = {
  Mobile: 'মোবাইল',
  Fashion: 'ফ্যাশন',
  Beauty: 'সৌন্দর্য',
  Home: 'গৃহস্থালি',
  Electronics: 'ইলেকট্রনিক্স',
  Grocery: 'মুদিপণ্য',
  Sports: 'খেলাধুলা',
  Kids: 'শিশু',
}

const taka = (amount) => {
  const currency = localStorage.getItem('bms-currency') === 'USD' ? 'USD' : 'BDT'
  const locale = localStorage.getItem('bms-language') === 'bn' ? 'bn-BD' : currency === 'USD' ? 'en-US' : 'en-BD'
  const value = currency === 'USD' ? Number(amount) / 122 : Number(amount)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'USD' ? 2 : 0,
  }).format(value)
}

function Icon({ name, size = 20 }) {
  const icons = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4.5 5-6.5 8-6.5s6.5 2 8 6.5" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

function StoreSettingsEditors({ adminSettings, t }) {
  const [deliveryZones, setDeliveryZones] = useState(adminSettings.deliveryZones || [])
  const [homepageCategories, setHomepageCategories] = useState(adminSettings.categories || [])
  const [heroSlides, setHeroSlides] = useState(adminSettings.heroSlides || [])
  const [pickupPoints, setPickupPoints] = useState(adminSettings.pickupPoints || [])

  const updateEntry = (setter, index, field, value) => {
    setter((items) => items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item,
    ))
  }
  const removeEntry = (setter, index) => {
    setter((items) => items.filter((_, itemIndex) => itemIndex !== index))
  }
  const nextId = (prefix, items) => {
    let number = items.length + 1
    let id = `${prefix}-${number}`
    while (items.some((item) => item.id === id)) {
      number += 1
      id = `${prefix}-${number}`
    }
    return id
  }

  return (
    <div className="settings-editors">
      <input type="hidden" name="deliveryZones" value={JSON.stringify(deliveryZones)} />
      <input type="hidden" name="categories" value={JSON.stringify(homepageCategories)} />
      <input type="hidden" name="heroSlides" value={JSON.stringify(heroSlides)} />
      <input type="hidden" name="pickupPoints" value={JSON.stringify(pickupPoints)} />

      <section className="settings-editor">
        <div className="settings-editor-heading">
          <h4>{t('Delivery areas and fees')}</h4>
          <button type="button" onClick={() => setDeliveryZones((items) => [...items, { area: '', fee: 0 }])}>
            {t('Add delivery area')}
          </button>
        </div>
        <div className="settings-editor-list">
          {deliveryZones.map((zone, index) => (
            <article className="settings-editor-card" key={`zone-${index}`}>
              <label>{t('Area')}<input value={zone.area} maxLength="80" required onChange={(event) => updateEntry(setDeliveryZones, index, 'area', event.target.value)} /></label>
              <label>{t('Delivery fee')} (৳)<input type="number" min="0" required value={zone.fee} onChange={(event) => updateEntry(setDeliveryZones, index, 'fee', event.target.value)} /></label>
              <button type="button" className="settings-remove" disabled={deliveryZones.length <= 1} onClick={() => removeEntry(setDeliveryZones, index)}>{t('Remove')}</button>
            </article>
          ))}
        </div>
      </section>

      <section className="settings-editor">
        <div className="settings-editor-heading">
          <h4>{t('Homepage categories')}</h4>
          <button type="button" onClick={() => setHomepageCategories((items) => [...items, { name: '', icon: '', labelEn: '', labelBn: '' }])}>
            {t('Add category')}
          </button>
        </div>
        <div className="settings-editor-list">
          {homepageCategories.map((category, index) => (
            <article className="settings-editor-card" key={`category-${index}`}>
              <label>{t('Category name')}<input value={category.name} maxLength="50" required onChange={(event) => updateEntry(setHomepageCategories, index, 'name', event.target.value)} /></label>
              <label>{t('Icon')}<input value={category.icon} maxLength="24" required onChange={(event) => updateEntry(setHomepageCategories, index, 'icon', event.target.value)} /></label>
              <label>{t('English label')}<input value={category.labelEn || ''} maxLength="60" onChange={(event) => updateEntry(setHomepageCategories, index, 'labelEn', event.target.value)} /></label>
              <label>{t('Bengali label')}<input value={category.labelBn || ''} maxLength="60" onChange={(event) => updateEntry(setHomepageCategories, index, 'labelBn', event.target.value)} /></label>
              <button type="button" className="settings-remove" disabled={homepageCategories.length <= 1} onClick={() => removeEntry(setHomepageCategories, index)}>{t('Remove')}</button>
            </article>
          ))}
        </div>
      </section>

      <section className="settings-editor">
        <div className="settings-editor-heading">
          <h4>{t('Homepage promotions')}</h4>
          <button type="button" onClick={() => setHeroSlides((items) => [...items, {
            id: nextId('promotion', items),
            eyebrow: '',
            eyebrowBn: '',
            title: '',
            titleBn: '',
            offer: '',
            offerBn: '',
            discount: '',
            category: homepageCategories[0]?.name || '',
            image: '',
            imageAlt: '',
            imageAltBn: '',
          }])}>
            {t('Add promotion')}
          </button>
        </div>
        <div className="settings-editor-list">
          {heroSlides.map((slide, index) => (
            <article className="settings-editor-card settings-promotion-card" key={`promotion-${index}`}>
              <label>{t('Category')}<select value={slide.category} required onChange={(event) => updateEntry(setHeroSlides, index, 'category', event.target.value)}>
                <option value="">{t('Select category')}</option>
                {homepageCategories.map((category) => <option key={category.name} value={category.name}>{category.name}</option>)}
              </select></label>
              <label>{t('Eyebrow (English)')}<input value={slide.eyebrow} maxLength="60" required onChange={(event) => updateEntry(setHeroSlides, index, 'eyebrow', event.target.value)} /></label>
              <label>{t('Title (English)')}<input value={slide.title} maxLength="120" required onChange={(event) => updateEntry(setHeroSlides, index, 'title', event.target.value)} /></label>
              <label>{t('Offer (English)')}<input value={slide.offer} maxLength="120" required onChange={(event) => updateEntry(setHeroSlides, index, 'offer', event.target.value)} /></label>
              <label>{t('Discount badge')}<input value={slide.discount} maxLength="20" required onChange={(event) => updateEntry(setHeroSlides, index, 'discount', event.target.value)} /></label>
              <label>{t('Image URL')}<input value={slide.image} placeholder="https://..." required onChange={(event) => updateEntry(setHeroSlides, index, 'image', event.target.value)} /></label>
              <details className="settings-editor-advanced">
                <summary>{t('Optional Bengali and image text')}</summary>
                <div className="settings-editor-card-fields">
                  <label>{t('Eyebrow (Bengali)')}<input value={slide.eyebrowBn || ''} maxLength="60" onChange={(event) => updateEntry(setHeroSlides, index, 'eyebrowBn', event.target.value)} /></label>
                  <label>{t('Title (Bengali)')}<input value={slide.titleBn || ''} maxLength="120" onChange={(event) => updateEntry(setHeroSlides, index, 'titleBn', event.target.value)} /></label>
                  <label>{t('Offer (Bengali)')}<input value={slide.offerBn || ''} maxLength="120" onChange={(event) => updateEntry(setHeroSlides, index, 'offerBn', event.target.value)} /></label>
                  <label>{t('Image alt text (English)')}<input value={slide.imageAlt || ''} maxLength="200" onChange={(event) => updateEntry(setHeroSlides, index, 'imageAlt', event.target.value)} /></label>
                  <label>{t('Image alt text (Bengali)')}<input value={slide.imageAltBn || ''} maxLength="200" onChange={(event) => updateEntry(setHeroSlides, index, 'imageAltBn', event.target.value)} /></label>
                </div>
              </details>
              <button type="button" className="settings-remove" onClick={() => removeEntry(setHeroSlides, index)}>{t('Remove')}</button>
            </article>
          ))}
        </div>
      </section>

      <section className="settings-editor">
        <div className="settings-editor-heading">
          <h4>{t('Pickup points')}</h4>
          <button type="button" onClick={() => setPickupPoints((items) => [...items, {
            id: nextId('pickup', items),
            name: '',
            address: '',
            city: '',
          }])}>
            {t('Add pickup point')}
          </button>
        </div>
        <div className="settings-editor-list">
          {pickupPoints.map((point, index) => (
            <article className="settings-editor-card" key={`pickup-${index}`}>
              <label>{t('Pickup name')}<input value={point.name} maxLength="100" required onChange={(event) => updateEntry(setPickupPoints, index, 'name', event.target.value)} /></label>
              <label>{t('Address')}<input value={point.address} maxLength="200" required onChange={(event) => updateEntry(setPickupPoints, index, 'address', event.target.value)} /></label>
              <label>{t('City')}<input value={point.city} maxLength="80" required onChange={(event) => updateEntry(setPickupPoints, index, 'city', event.target.value)} /></label>
              <button type="button" className="settings-remove" disabled={pickupPoints.length <= 1} onClick={() => removeEntry(setPickupPoints, index)}>{t('Remove')}</button>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem('bms-language') === 'bn' ? 'bn' : 'en')
  const [currency, setCurrency] = useState(() => localStorage.getItem('bms-currency') === 'USD' ? 'USD' : 'BDT')
  const [installPrompt, setInstallPrompt] = useState(null)
  const t = (text) => language === 'bn' ? banglaText[text] || text : text
  const paymentStatusOnLoad = new URLSearchParams(window.location.search).get('payment')
  const wishlistIdOnLoad = new URLSearchParams(window.location.search).get('wishlist')
  const paymentMessageOnLoad = paymentStatusOnLoad
    ? paymentStatusOnLoad === 'success' ? 'Payment confirmed' : 'Payment was not completed'
    : ''
  const roleLabel = (role) => t(role === 'admin' ? 'Admin' : role === 'seller' ? 'Seller' : 'Customer')
  const tabLabel = (tab) => t(({ overview: 'Overview', applications: 'Seller Requests', users: 'Users', vendors: 'Vendors', payouts: 'Payouts', orders: 'Orders', products: 'Products', settings: 'Settings', chats: 'Support Chat' })[tab] || tab)
  const adminTabs = ['overview', 'applications', 'users', 'vendors', 'payouts', 'orders', 'products', 'settings', 'chats']
  const adminTabIcons = { overview: '▦', applications: '♧', users: '♙', vendors: '◇', payouts: '৳', orders: '▤', products: '□', settings: '⚙', chats: '◉' }
  const selectLanguage = (nextLanguage) => {
    localStorage.setItem('bms-language', nextLanguage)
    setLanguage(nextLanguage)
  }
  const selectCurrency = (nextCurrency) => {
    localStorage.setItem('bms-currency', nextCurrency)
    setCurrency(nextCurrency)
  }
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  useEffect(() => {
    const captureInstallPrompt = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    window.addEventListener('beforeinstallprompt', captureInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', captureInstallPrompt)
  }, [])
  const [search, setSearch] = useState('')
  const [voiceListening, setVoiceListening] = useState(false)
  const voiceRecognition = useRef(null)
  const [accessibilityOpen, setAccessibilityOpen] = useState(false)
  const [largeText, setLargeText] = useState(() => localStorage.getItem('bms-large-text') === 'true')
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('bms-high-contrast') === 'true')
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem('bms-reduced-motion') === 'true')
  const [activeCategory, setActiveCategory] = useState('All')
  const [heroSlideIndex, setHeroSlideIndex] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedTrustInfo, setSelectedTrustInfo] = useState(null)
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bms-cart') || '[]') } catch { return [] }
  })
  const [cartBundleIds, setCartBundleIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bms-cart-bundles') || '[]') } catch { return [] }
  })
  const [bundles, setBundles] = useState([])
  const [pickupPoints, setPickupPoints] = useState([])
  const [fulfillmentMethod, setFulfillmentMethod] = useState('delivery')
  const [pickupPointId, setPickupPointId] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [deliveryWindow, setDeliveryWindow] = useState('')
  const [giftWrap, setGiftWrap] = useState(false)
  const [giftRecipientName, setGiftRecipientName] = useState('')
  const [giftMessage, setGiftMessage] = useState('')
  const [wish, setWish] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bms-wishlist') || '[]') } catch { return [] }
  })
  const [sharedWishlist, setSharedWishlist] = useState(null)
  const [sharedWishlistError, setSharedWishlistError] = useState('')
  const [wishlistShareLink, setWishlistShareLink] = useState('')
  const [creatingWishlistLink, setCreatingWishlistLink] = useState(false)
  const [compareIds, setCompareIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bms-compare') || '[]') } catch { return [] }
  })
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bms-user')) || null
    } catch {
      return null
    }
  })
  const [toast, setToast] = useState(() => paymentMessageOnLoad ? t(paymentMessageOnLoad) : '')
  const [socialProofPurchases, setSocialProofPurchases] = useState([])
  const [socialProofIndex, setSocialProofIndex] = useState(0)
  const [informationSlug, setInformationSlug] = useState(getInformationSlugFromPath)
  const [view, setView] = useState(() => {
    if (informationPages[getInformationSlugFromPath()]) return 'information'
    if (currentUser?.role === 'admin' && localStorage.getItem('bms-token')) return 'admin'
    if (paymentStatusOnLoad) return 'orders'
    return 'home'
  })
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState(0)
  const [sizeHeightInput, setSizeHeightInput] = useState('')
  const [sizeWeightInput, setSizeWeightInput] = useState('')
  const [digitalDelivery, setDigitalDelivery] = useState(null)
  const [productOffer, setProductOffer] = useState(null)
  const [productOfferAmount, setProductOfferAmount] = useState('')
  const [productGroupBuys, setProductGroupBuys] = useState([])
  const [creatorStoreView, setCreatorStoreView] = useState(null)
  const [productReviews, setProductReviews] = useState([])
  const [reviewImageDataUrl, setReviewImageDataUrl] = useState('')
  const [productQuestions, setProductQuestions] = useState([])
  const [productQuestionDraft, setProductQuestionDraft] = useState('')
  const [priceHistory, setPriceHistory] = useState([])
  const [reviewComment, setReviewComment] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [alertTargetPrice, setAlertTargetPrice] = useState('')
  const [authMode, setAuthMode] = useState(null)
  const [authSignupType, setAuthSignupType] = useState('customer')
  const [sellerApplicationSubmitted, setSellerApplicationSubmitted] = useState(false)
  const [sortBy, setSortBy] = useState('popular')
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false)
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false)
  const [newsletterError, setNewsletterError] = useState('')
  const [minPriceFilter, setMinPriceFilter] = useState('')
  const [maxPriceFilter, setMaxPriceFilter] = useState('')
  const [minRatingFilter, setMinRatingFilter] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [visibleCount, setVisibleCount] = useState(8)
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(null)
  const [availableCoupons, setAvailableCoupons] = useState([])
  const [campaigns, setCampaigns] = useState([])
  const [activeCampaignId, setActiveCampaignId] = useState('')
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 })
  const [storeConfig, setStoreConfig] = useState({
    supportEmail: 'support@bms.com',
    supportPhone: '09600-000000',
    deliveryFee: 60,
    freeDeliveryMinimum: 2000,
    deliveryZones: [{ area: 'Dhaka', fee: 60 }, { area: 'Chattogram', fee: 100 }, { area: 'Other', fee: 120 }],
    categories: [],
    heroSlides: [],
    openBoxDeliveryEnabled: true,
    maintenanceMode: false,
  })
  const [storeConfigLoaded, setStoreConfigLoaded] = useState(false)
  const [storeConfigError, setStoreConfigError] = useState('')
  const categories = useMemo(() => {
    const configured = storeConfig.categories || []
    const configuredNames = new Set(configured.map((category) => category.name.toLocaleLowerCase()))
    const discovered = [...new Set(products.map((product) => String(product.category || '').trim()).filter(Boolean))]
      .filter((name) => !configuredNames.has(name.toLocaleLowerCase()))
      .map((name) => ({ name, icon: '🏷️', labelEn: name, labelBn: banglaCategories[name] || name }))
    return [...configured, ...discovered]
  }, [products, storeConfig.categories])
  const heroSlides = storeConfig.heroSlides || []
  const categoryLabel = (categoryName) => {
    const category = categories.find((item) => item.name === categoryName)
    return language === 'bn'
      ? category?.labelBn || banglaCategories[categoryName] || categoryName
      : category?.labelEn || categoryName
  }
  const categoryIcon = (categoryName) => categories.find((item) => item.name === categoryName)?.icon || '🏷️'
  const localizedContent = (content, field) => language === 'bn'
    ? content[`${field}Bn`] || content[field]
    : content[field]
  const [myOrders, setMyOrders] = useState([])
  const [savedAddresses, setSavedAddresses] = useState([])
  const [loyaltyInfo, setLoyaltyInfo] = useState(null)
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [checkoutDetails, setCheckoutDetails] = useState({ customer: '', phone: '', address: '', email: '', deliveryArea: 'Other' })
  const [openBoxDelivery, setOpenBoxDelivery] = useState(false)
  const [pointsToRedeem, setPointsToRedeem] = useState(0)
  const [giftCardAmount, setGiftCardAmount] = useState(0)
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState('Cash on Delivery')
  const [trackingOrder, setTrackingOrder] = useState(null)
  const [trackingError, setTrackingError] = useState('')
  const [lastOrderId, setLastOrderId] = useState(() => paymentStatusOnLoad
    ? new URLSearchParams(window.location.search).get('orderId') || ''
    : '')
  const [trackingPhone, setTrackingPhone] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [userNotifications, setUserNotifications] = useState([])
  const [chatOpen, setChatOpen] = useState(false)
  const [chatPosition, setChatPosition] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bms-chat-position') || 'null')
      if (!Number.isFinite(saved?.left) || !Number.isFinite(saved?.top)) return null
      return {
        left: Math.max(8, Math.min(saved.left, window.innerWidth - 128)),
        top: Math.max(8, Math.min(saved.top, window.innerHeight - 56)),
      }
    } catch {
      return null
    }
  })
  const chatLauncherRef = useRef(null)
  const chatDragRef = useRef(null)
  const suppressChatClickRef = useRef(false)
  const [selectedVariant, setSelectedVariant] = useState('Standard')
  const [recentlyViewed, setRecentlyViewed] = useState([])
  const [featuredReviewResult, setFeaturedReviewResult] = useState({ key: '', reviews: [], error: '' })
  const [featuredReviewIndex, setFeaturedReviewIndex] = useState(0)
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('bms-token') || '')
  const isAdminDashboard = view === 'admin' && currentUser?.role === 'admin'
  const isMaintenanceView = currentUser?.role !== 'admin' && (
    !storeConfigLoaded || Boolean(storeConfigError) || storeConfig.maintenanceMode === true
  )
  const [pendingPanel, setPendingPanel] = useState('')
  const [adminUsers, setAdminUsers] = useState([])
  const [adminApplications, setAdminApplications] = useState([])
  const [adminVendors, setAdminVendors] = useState([])
  const [adminPayouts, setAdminPayouts] = useState([])
  const [adminOrders, setAdminOrders] = useState([])
  const [courierBusyOrders, setCourierBusyOrders] = useState({})
  const [sellerOrders, setSellerOrders] = useState([])
  const [sellerWallet, setSellerWallet] = useState(null)
  const [sellerDashboardProducts, setSellerDashboardProducts] = useState([])
  const [sellerAnalytics, setSellerAnalytics] = useState(null)
  const [adminChats, setAdminChats] = useState([])
  const [selectedAdminChat, setSelectedAdminChat] = useState('')
  const [adminReplyDraft, setAdminReplyDraft] = useState('')
  const [adminSettings, setAdminSettings] = useState(null)
  const [adminTab, setAdminTab] = useState('overview')
  const [adminProductSearch, setAdminProductSearch] = useState('')
  const [adminUserFormOpen, setAdminUserFormOpen] = useState(false)
  const [productFormOpen, setProductFormOpen] = useState(false)
  const [adminProductImageDataUrl, setAdminProductImageDataUrl] = useState('')
  const [adminProductFormErrors, setAdminProductFormErrors] = useState([])
  const [featureTab, setFeatureTab] = useState('compare')
  const [featureSellerId, setFeatureSellerId] = useState('')
  const [chatSessionId] = useState(() => {
    let id = localStorage.getItem('bms-chat-session')
    if (!id) {
      id = globalThis.crypto?.randomUUID?.() || `chat-${Date.now()}-${Math.random().toString(36).slice(2)}`
      localStorage.setItem('bms-chat-session', id)
    }
    return id
  })
  const [chatMessages, setChatMessages] = useState([])
  const [chatDraft, setChatDraft] = useState('')
  const [chatEscalated, setChatEscalated] = useState(false)

  useEffect(() => {
    const keepChatLauncherVisible = () => {
      const rect = chatLauncherRef.current?.getBoundingClientRect()
      if (!rect) return
      setChatPosition((position) => {
        if (!position) return position
        return {
          left: Math.max(8, Math.min(position.left, window.innerWidth - rect.width - 8)),
          top: Math.max(8, Math.min(position.top, window.innerHeight - rect.height - 8)),
        }
      })
    }
    window.addEventListener('resize', keepChatLauncherVisible)
    return () => window.removeEventListener('resize', keepChatLauncherVisible)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (!params.has('payment')) return
    window.history.replaceState({}, '', window.location.pathname)
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      const slug = getInformationSlugFromPath()
      if (informationPages[slug]) {
        setInformationSlug(slug)
        setView('information')
        return
      }
      setInformationSlug('')
      setView(currentUser?.role === 'admin' && localStorage.getItem('bms-token') ? 'admin' : 'home')
    }
    handlePopState()
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [currentUser?.role])

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('creator')
    if (!slug || !/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/u.test(slug)) return
    const attribution = { slug, expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 }
    localStorage.setItem('bms-creator-attribution', JSON.stringify(attribution))
    fetch(`/api/creators/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Creator storefront is unavailable')
        return data
      })
      .then((data) => {
        setCreatorStoreView(data)
        setView((currentView) => currentView === 'home' ? 'creator' : currentView)
      })
      .catch((error) => setToast(error.message))
  }, [])

  useEffect(() => {
    if (!wishlistIdOnLoad) return
    let active = true
    fetch(`/api/wishlists/${encodeURIComponent(wishlistIdOnLoad)}`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'This shared wishlist is unavailable or has expired')
        return data
      })
      .then((data) => {
        if (!active) return
        setSharedWishlist(data)
        setView('shared-wishlist')
      })
      .catch((error) => {
        if (!active) return
        setSharedWishlistError(error.message)
        setView('shared-wishlist')
      })
    return () => { active = false }
  }, [wishlistIdOnLoad])

  useEffect(() => {
    fetch('/api/products')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load products')
        return response.json()
      })
      .then((data) => setProducts(data))
      .catch((error) => {
        setProducts([])
        setToast(error.message)
      })
  }, [])

  useEffect(() => {
    let active = true
    const loadSocialProof = () => fetch('/api/social-proof/recent')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Could not load recent purchases')
        return data
      })
      .then((data) => {
        if (active) setSocialProofPurchases(data)
      })
      .catch((error) => {
        if (active) setToast(error.message)
      })
    loadSocialProof()
    const refreshTimer = window.setInterval(loadSocialProof, 120000)
    return () => {
      active = false
      window.clearInterval(refreshTimer)
    }
  }, [])

  useEffect(() => {
    if (socialProofPurchases.length < 2) return undefined
    const timer = window.setInterval(() => {
      setSocialProofIndex((index) => (index + 1) % socialProofPurchases.length)
    }, 12000)
    return () => window.clearInterval(timer)
  }, [socialProofPurchases.length])

  useEffect(() => {
    if (reducedMotion || heroPaused || !heroSlides.length) return undefined
    const timer = window.setInterval(() => {
      setHeroSlideIndex((index) => (index + 1) % heroSlides.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [heroPaused, reducedMotion, heroSlides.length])

  useEffect(() => {
    if (!mobileMenuOpen && !selectedTrustInfo) return undefined
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setMobileMenuOpen(false)
      setSelectedTrustInfo(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen, selectedTrustInfo])

  useEffect(() => {
    const reviewedProducts = products.filter((product) => Number(product.reviewCount) > 0).slice(0, 8)
    if (!reviewedProducts.length) return undefined

    let active = true
    const key = reviewedProducts.map((product) => product.id).join(',')
    Promise.all(reviewedProducts.map(async (product) => {
      const response = await fetch(`/api/products/${product.id}/reviews`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not load customer reviews.')
      return (Array.isArray(data.reviews) ? data.reviews : []).map((review) => ({
        ...review,
        productName: product.name,
        productImage: product.image,
      }))
    }))
      .then((reviewGroups) => {
        if (!active) return
        const reviews = reviewGroups.flat().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        setFeaturedReviewResult({ key, reviews, error: '' })
        setFeaturedReviewIndex(0)
      })
      .catch((error) => {
        if (!active) return
        setFeaturedReviewResult({ key, reviews: [], error: error.message || 'Could not load customer reviews.' })
      })
    return () => { active = false }
  }, [products])

  useEffect(() => {
    let active = true
    const loadCampaigns = () => fetch('/api/campaigns')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Could not load campaigns')
        if (active) setCampaigns(data)
      })
      .catch((error) => {
        if (active) setToast(error.message)
      })
    loadCampaigns()
    const timer = window.setInterval(loadCampaigns, 60000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  const selectedProductId = selectedProduct?.id
  const selectedProductGallery = selectedProduct
    ? [selectedProduct.image, ...(selectedProduct.galleryImages || [])].filter(Boolean)
    : []
  const recommendedSize = selectedProduct?.sizeChart?.find((row) =>
    sizeHeightInput && sizeWeightInput &&
    Number(sizeHeightInput) >= Number(row.minHeight) &&
    Number(sizeHeightInput) <= Number(row.maxHeight) &&
    Number(sizeWeightInput) >= Number(row.minWeight) &&
    Number(sizeWeightInput) <= Number(row.maxWeight),
  )
  useEffect(() => {
    if (!selectedProductId) return
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {}
    Promise.all([
      fetch(`/api/products/${selectedProductId}/reviews`),
      fetch(`/api/products/${selectedProductId}/questions`),
      fetch(`/api/products/${selectedProductId}/price-history`),
      fetch(`/api/group-buys?productId=${selectedProductId}`, { headers }),
      currentUser?.role === 'customer'
        ? fetch('/api/my/product-offers', { headers })
        : Promise.resolve(null),
    ])
      .then(async ([reviewsResponse, questionsResponse, historyResponse, groupBuysResponse, offersResponse]) => {
        const [reviews, questions, history, groupBuys] = await Promise.all([
          reviewsResponse.json(), questionsResponse.json(), historyResponse.json(),
          groupBuysResponse.json(),
        ])
        const offers = offersResponse ? await offersResponse.json() : []
        for (const [response, data] of [[reviewsResponse, reviews], [questionsResponse, questions], [historyResponse, history], [groupBuysResponse, groupBuys], ...(offersResponse ? [[offersResponse, offers]] : [])]) {
          if (!response.ok) throw new Error(data.message)
        }
        setProductReviews(reviews.reviews)
        setProductQuestions(questions)
        setPriceHistory(history)
        setProductGroupBuys(groupBuys)
        setProductOffer(offers.find((offer) => offer.productId === selectedProductId && ['Pending', 'Accepted', 'Countered'].includes(offer.status)) || null)
        setProductOfferAmount('')
      })
      .catch((error) => setToast(error.message))
  }, [selectedProductId, authToken, currentUser?.role])

  useEffect(() => {
    localStorage.setItem('bms-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('bms-cart-bundles', JSON.stringify(cartBundleIds))
  }, [cartBundleIds])

  useEffect(() => {
    localStorage.setItem('bms-large-text', String(largeText))
    localStorage.setItem('bms-high-contrast', String(highContrast))
    localStorage.setItem('bms-reduced-motion', String(reducedMotion))
  }, [largeText, highContrast, reducedMotion])

  useEffect(() => {
    localStorage.setItem('bms-wishlist', JSON.stringify(wish))
  }, [wish])

  useEffect(() => {
    localStorage.setItem('bms-compare', JSON.stringify(compareIds))
  }, [compareIds])

  useEffect(() => {
    fetch('/api/store')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load store settings')
        return response.json()
      })
      .then((config) => {
        setStoreConfig(config)
        setStoreConfigError('')
        setStoreConfigLoaded(true)
        setCheckoutDetails((details) => ({
          ...details,
          deliveryArea: (config.deliveryZones || []).some((zone) =>
            zone.area.toLocaleLowerCase() === String(details.deliveryArea).toLocaleLowerCase(),
          ) ? details.deliveryArea : config.deliveryZones?.[0]?.area || 'Other',
        }))
      })
      .catch((error) => {
        setStoreConfigError(error.message)
        setStoreConfigLoaded(true)
        setToast(error.message)
      })
  }, [])

  useEffect(() => {
    fetch('/api/coupons')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load coupons')
        return response.json()
      })
      .then(setAvailableCoupons)
      .catch((error) => setToast(error.message))
  }, [])

  useEffect(() => {
    fetch('/api/bundles')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        setBundles(data)
      })
      .catch((error) => setToast(error.message))
    fetch('/api/pickup-points')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        setPickupPoints(data)
      })
      .catch((error) => setToast(error.message))
  }, [])

  useEffect(() => {
    if (!authToken || currentUser?.role !== 'customer') {
      return undefined
    }
    const loadOrders = () => fetch('/api/my/orders', { headers: { Authorization: `Bearer ${authToken}` } })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        setMyOrders(data)
      })
      .catch((error) => setToast(error.message))
    loadOrders()
    const timer = window.setInterval(loadOrders, 15000)
    return () => window.clearInterval(timer)
  }, [authToken, currentUser?.role])

  useEffect(() => {
    if (!authToken || currentUser?.role !== 'customer') {
      return undefined
    }
    const loadNotifications = () => fetch('/api/my/notifications', { headers: { Authorization: `Bearer ${authToken}` } })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        setUserNotifications(data)
      })
      .catch((error) => setToast(error.message))
    loadNotifications()
    const timer = window.setInterval(loadNotifications, 15000)
    return () => window.clearInterval(timer)
  }, [authToken, currentUser?.role])

  useEffect(() => {
    if (!authToken || currentUser?.role !== 'customer') {
      return undefined
    }
    Promise.all([
      fetch('/api/my/addresses', { headers: { Authorization: `Bearer ${authToken}` } }).then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        return data
      }),
      fetch('/api/my/loyalty', { headers: { Authorization: `Bearer ${authToken}` } }).then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message)
        return data
      }),
    ]).then(([addresses, rewards]) => {
      setSavedAddresses(addresses)
      setLoyaltyInfo(rewards)
    }).catch((error) => setToast(error.message))
  }, [authToken, currentUser?.id, currentUser?.role, view])

  useEffect(() => {
    if (!authToken) return
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${authToken}` } })
      .then(async (response) => {
        const data = await response.json()
        if (response.status === 401) {
          localStorage.removeItem('bms-user')
          localStorage.removeItem('bms-token')
          setCurrentUser(null)
          setView('home')
          setMyOrders([])
          setUserNotifications([])
          setSavedAddresses([])
          setLoyaltyInfo(null)
          setAuthToken('')
          return
        }
        if (!response.ok) throw new Error(data.message)
        setCurrentUser(data.user)
        setView((currentView) => {
          if (informationPages[getInformationSlugFromPath()]) return 'information'
          if (data.user.role === 'admin') return 'admin'
          return currentView === 'admin' ? data.user.role === 'seller' ? 'seller' : 'home' : currentView
        })
      })
      .catch((error) => setToast(error.message))
  }, [authToken])

  useEffect(() => {
    if (view !== 'admin' || currentUser?.role !== 'admin' || !authToken) return
    const loadAdminData = () => Promise.all([
      fetch('/api/admin/users', { headers: { Authorization: `Bearer ${authToken}` } }),
      fetch('/api/admin/vendor-applications', { headers: { Authorization: `Bearer ${authToken}` } }),
      fetch('/api/admin/vendors', { headers: { Authorization: `Bearer ${authToken}` } }),
      fetch('/api/admin/payouts', { headers: { Authorization: `Bearer ${authToken}` } }),
      fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${authToken}` } }),
      fetch('/api/admin/settings', { headers: { Authorization: `Bearer ${authToken}` } }),
      fetch('/api/admin/chats', { headers: { Authorization: `Bearer ${authToken}` } }),
    ]).then(async ([usersResponse, applicationsResponse, vendorsResponse, payoutsResponse, ordersResponse, settingsResponse, chatsResponse]) => {
      if (usersResponse.ok) setAdminUsers(await usersResponse.json())
      if (applicationsResponse.ok) setAdminApplications(await applicationsResponse.json())
      if (vendorsResponse.ok) setAdminVendors(await vendorsResponse.json())
      if (payoutsResponse.ok) setAdminPayouts(await payoutsResponse.json())
      if (ordersResponse.ok) setAdminOrders(await ordersResponse.json())
      if (settingsResponse.ok) setAdminSettings(await settingsResponse.json())
      if (chatsResponse.ok) setAdminChats(await chatsResponse.json())
    }).catch(() => setToast('Could not load admin data'))
    loadAdminData()
    const timer = window.setInterval(loadAdminData, 10000)
    return () => window.clearInterval(timer)
  }, [view, currentUser, authToken])

  useEffect(() => {
    if (view !== 'seller' || !['admin', 'seller'].includes(currentUser?.role) || !authToken) return
    const loadSellerData = async () => {
      const requests = [
        fetch('/api/seller/orders', { headers: { Authorization: `Bearer ${authToken}` } }),
        fetch('/api/seller/products', { headers: { Authorization: `Bearer ${authToken}` } }),
      ]
      if (currentUser?.role === 'seller') {
        requests.push(fetch('/api/seller/analytics', { headers: { Authorization: `Bearer ${authToken}` } }))
        requests.push(fetch('/api/seller/wallet', { headers: { Authorization: `Bearer ${authToken}` } }))
      }
      const [ordersResponse, productsResponse, analyticsResponse, walletResponse] = await Promise.all(requests)
      const [orders, sellerProducts, analytics, wallet] = await Promise.all([
        ordersResponse.json(), productsResponse.json(), analyticsResponse?.json(), walletResponse?.json(),
      ])
      if (!ordersResponse.ok) throw new Error(orders.message || 'Could not load seller orders')
      if (!productsResponse.ok) throw new Error(sellerProducts.message || 'Could not load seller products')
      if (analyticsResponse && !analyticsResponse.ok) throw new Error(analytics.message || 'Could not load seller analytics')
      if (walletResponse && !walletResponse.ok) throw new Error(wallet.message || 'Could not load seller wallet')
      setSellerOrders(orders)
      setSellerDashboardProducts(sellerProducts)
      if (analytics) setSellerAnalytics(analytics)
      if (wallet) setSellerWallet(wallet)
    }
    loadSellerData().catch((error) => setToast(error.message))
    const timer = window.setInterval(() => loadSellerData().catch((error) => setToast(error.message)), 10000)
    return () => window.clearInterval(timer)
  }, [view, currentUser?.id, currentUser?.role, authToken])

  useEffect(() => {
    if (!chatOpen) return
    const loadMessages = () => fetch(`/api/chat/${chatSessionId}`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load chat messages')
        return response.json()
      })
      .then((conversation) => {
        setChatMessages(conversation.messages || [])
        setChatEscalated(Boolean(conversation.escalated))
      })
      .catch(() => setToast('Could not load chat messages'))
    loadMessages()
    const timer = window.setInterval(loadMessages, 5000)
    return () => window.clearInterval(timer)
  }, [chatOpen, chatSessionId])

  const activeCampaign = campaigns.find((campaign) => campaign.id === activeCampaignId) || null
  const featuredFlashCampaign = campaigns.find((campaign) => campaign.type === 'flash-sale') || null
  const countdownCampaign = activeCampaign || featuredFlashCampaign
  const countdownEndsAt = countdownCampaign?.endsAt

  useEffect(() => {
    if (!countdownEndsAt) return undefined
    const updateCountdown = () => {
      const remaining = Math.max(0, Date.parse(countdownEndsAt) - Date.now())
      const totalSeconds = Math.floor(remaining / 1000)
      setCountdown({
        hours: Math.floor(totalSeconds / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
      })
    }
    const initialUpdate = window.setTimeout(updateCountdown, 0)
    const timer = window.setInterval(updateCountdown, 1000)
    return () => {
      window.clearTimeout(initialUpdate)
      window.clearInterval(timer)
    }
  }, [countdownEndsAt])

  const filteredProducts = useMemo(() => {
    const queryTerms = search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    const filtered = products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory
      const matchesCampaign = !activeCampaign || activeCampaign.productIds.includes(product.id)
      const searchableText = `${product.name} ${product.category}`.toLocaleLowerCase()
      const matchesSearch = queryTerms.every((term) =>
        searchableText.includes(term) || (searchSynonyms[term] || []).some((synonym) => searchableText.includes(synonym)),
      )
      const matchesMinimumPrice = !minPriceFilter || product.price >= Number(minPriceFilter)
      const matchesMaximumPrice = !maxPriceFilter || product.price <= Number(maxPriceFilter)
      const matchesRating = !minRatingFilter || product.rating >= Number(minRatingFilter)
      const matchesStock = !inStockOnly || Number(product.stock) > 0
      return matchesCategory && matchesCampaign && matchesSearch && matchesMinimumPrice && matchesMaximumPrice && matchesRating && matchesStock
    })
    if (sortBy === 'low') return [...filtered].sort((a, b) => a.price - b.price)
    if (sortBy === 'high') return [...filtered].sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') return [...filtered].sort((a, b) => b.rating - a.rating)
    if (sortBy === 'recommended') {
      const categoryScores = new Map()
      recentlyViewed.forEach((product, index) => {
        categoryScores.set(product.category, (categoryScores.get(product.category) || 0) + (4 - index))
      })
      wish.forEach((productId) => {
        const product = products.find((item) => item.id === productId)
        if (product) categoryScores.set(product.category, (categoryScores.get(product.category) || 0) + 2)
      })
      return [...filtered].sort((a, b) =>
        (categoryScores.get(b.category) || 0) - (categoryScores.get(a.category) || 0) ||
        b.rating - a.rating,
      )
    }
    return filtered
  }, [activeCategory, activeCampaign, search, sortBy, products, minPriceFilter, maxPriceFilter, minRatingFilter, inStockOnly, recentlyViewed, wish])
  const adminFilteredProducts = useMemo(() => {
    const query = adminProductSearch.trim().toLocaleLowerCase()
    if (!query) return products
    return products.filter((product) =>
      `${product.name || ''} ${product.category || ''} ${product.sellerName || ''}`.toLocaleLowerCase().includes(query),
    )
  }, [products, adminProductSearch])

  const isProductOrderable = (product) => {
    const hasNoInventory = product.digital
      ? Number(product.stock) <= 0
      : product.preOrderEnabled
        ? Number(product.preOrderAvailable) <= 0
        : Number.isFinite(Number(product.stock)) && Number(product.stock) <= 0
    return !hasNoInventory && !product.sellerOnVacation
  }

  const addToCart = (product) => {
    if (!isProductOrderable(product)) {
      setToast(t(product.sellerOnVacation ? 'Seller is on vacation; ordering is temporarily unavailable.' : 'Out of stock'))
      return false
    }
    setCart((items) => [...items, product])
    setToast(t('Added to cart'))
    window.setTimeout(() => setToast(''), 2200)
    return true
  }

  const orderNow = (product) => {
    if (!isProductOrderable(product)) {
      setToast(t(product.sellerOnVacation ? 'Seller is on vacation; ordering is temporarily unavailable.' : 'Out of stock'))
      return
    }
    setCart([product])
    setCartBundleIds([])
    setCoupon('')
    setCouponApplied(null)
    setPointsToRedeem(0)
    setGiftCardAmount(0)
    setGiftWrap(false)
    setGiftRecipientName('')
    setGiftMessage('')
    setFulfillmentMethod('delivery')
    setPickupPointId('')
    setDeliveryDate('')
    setDeliveryWindow('')
    setSelectedProduct(null)
    setView('checkout')
  }

  const toggleWish = (id) => {
    setWish((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  }

  const createWishlistShareLink = async () => {
    if (currentUser?.role !== 'customer' || !authToken) {
      openAccount()
      setToast(t('Sign in to share wishlist'))
      return
    }
    setCreatingWishlistLink(true)
    try {
      const response = await fetch('/api/my/wishlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ productIds: wish }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      const shareUrl = new URL(window.location.href)
      shareUrl.search = ''
      shareUrl.searchParams.set('wishlist', data.id)
      setWishlistShareLink(shareUrl.toString())
      setToast(t('Wishlist link created'))
    } catch (error) {
      setToast(error.message)
    } finally {
      setCreatingWishlistLink(false)
    }
  }

  const toggleCompare = (id) => {
    if (compareIds.includes(id)) setCompareIds((items) => items.filter((item) => item !== id))
    else if (compareIds.length >= 4) setToast(t('You can compare up to four products'))
    else setCompareIds((items) => [...items, id])
  }

  const createProductAlert = async (type) => {
    if (!currentUser || currentUser.role !== 'customer') {
      openAccount()
      return
    }
    try {
      const response = await fetch('/api/my/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          productId: selectedProduct.id,
          type,
          ...(type === 'price' ? { targetPrice: Number(alertTargetPrice) } : {}),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setToast(t(type === 'price' ? 'Price alert saved' : 'Back-in-stock alert saved'))
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const submitProductOffer = async (event) => {
    event.preventDefault()
    if (currentUser?.role !== 'customer') {
      openAccount()
      return
    }
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ amount: Number(productOfferAmount) }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setProductOffer(data)
      setToast(t('Offer sent to seller'))
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const refreshProductGroupBuys = async () => {
    const response = await fetch(`/api/group-buys?productId=${selectedProduct.id}`, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message)
    setProductGroupBuys(data)
  }

  const startProductGroupBuy = async () => {
    if (currentUser?.role !== 'customer') {
      openAccount()
      return
    }
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}/group-buys`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      await refreshProductGroupBuys()
      setToast(t('Group buy started. Invite two friends to join within 24 hours.'))
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const joinProductGroupBuy = async (groupBuyId) => {
    if (currentUser?.role !== 'customer') {
      openAccount()
      return
    }
    try {
      const response = await fetch(`/api/group-buys/${groupBuyId}/join`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      await refreshProductGroupBuys()
      setToast(t(data.status === 'Ready' ? 'Group is ready. Members can order with 15% off.' : 'Joined group buy'))
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const submitProductReview = async (event) => {
    event.preventDefault()
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment, imageData: reviewImageDataUrl }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      const nextReviews = [data, ...productReviews]
      setProductReviews(nextReviews)
      setReviewImageDataUrl('')
      setSelectedProduct((product) => product ? {
        ...product,
        rating: Number((nextReviews.reduce((sum, review) => sum + review.rating, 0) / nextReviews.length).toFixed(1)),
        reviewCount: nextReviews.length,
      } : product)
      setReviewComment('')
      setToast(t('Review submitted'))
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const submitProductQuestion = async (event) => {
    event.preventDefault()
    if (currentUser?.role !== 'customer') {
      openAccount()
      return
    }
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ question: productQuestionDraft }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setProductQuestions((items) => [data, ...items])
      setProductQuestionDraft('')
      setToast(t('Question submitted'))
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const reportVoiceSearchError = (errorCode) => {
    if (['not-allowed', 'service-not-allowed', 'NotAllowedError'].includes(errorCode)) {
      setToast(t('Microphone access is blocked. Allow microphone access for this site in your browser settings, then try again.'))
      return
    }
    if (errorCode === 'audio-capture') {
      setToast(t('No microphone was found. Connect a microphone and try again.'))
      return
    }
    if (errorCode === 'no-speech') {
      setToast(t('No speech detected. Try again.'))
      return
    }
    setToast(t(`Voice search failed: ${errorCode}`))
  }

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setToast(t('Voice search is not supported in this browser'))
      return
    }
    if (voiceListening) {
      voiceRecognition.current?.stop()
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = language === 'bn' ? 'bn-BD' : 'en-US'
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript
      if (!transcript) return
      setSearch(transcript)
      if (isAdminDashboard) {
        setAdminProductSearch(transcript)
        setAdminTab('products')
        setMobileMenuOpen(false)
      } else {
        setView('home')
        setActiveCategory('All')
        setActiveCampaignId('')
        setVisibleCount(16)
        scrollToProducts()
      }
    }
    recognition.onerror = (event) => reportVoiceSearchError(event.error)
    recognition.onend = () => {
      setVoiceListening(false)
      voiceRecognition.current = null
    }
    voiceRecognition.current = recognition
    setVoiceListening(true)
    try {
      recognition.start()
    } catch (error) {
      voiceRecognition.current = null
      setVoiceListening(false)
      reportVoiceSearchError(error.name || error.message)
    }
  }

  const openProduct = (product) => {
    setProductReviews([])
    setProductQuestions([])
    setPriceHistory([])
    setSelectedProduct(product)
    setSelectedGalleryIndex(0)
    setSizeHeightInput('')
    setSizeWeightInput('')
    setSelectedVariant('Standard')
    setAlertTargetPrice(String(Math.max(1, product.price - 1)))
    setRecentlyViewed((items) => [product, ...items.filter((item) => item.id !== product.id)].slice(0, 4))
  }
  const addBundleToCart = (bundle) => {
    if (cartBundleIds.includes(bundle.id)) {
      setToast(t('This bundle is already in your cart'))
      return
    }
    const bundleProducts = bundle.productIds.map((id) => products.find((product) => product.id === id))
    if (bundleProducts.some((product) => !product ||
      (Number.isFinite(Number(product.stock)) && Number(product.stock) <= 0) || product.sellerOnVacation)) {
      setToast(t('One or more bundle items are unavailable'))
      return
    }
    setCart((items) => [...items, ...bundleProducts])
    setCartBundleIds((ids) => [...ids, bundle.id])
    setView('cart')
    setToast(t('Bundle added to cart'))
  }
  const addSubscriptionToCart = (product, quantity) => {
    if (!product || !Number.isInteger(quantity) || quantity < 1) return
    if (product.sellerOnVacation || (Number.isFinite(Number(product.stock)) && Number(product.stock) < quantity)) {
      setToast(t('This product is currently unavailable'))
      return
    }
    setCart((items) => [...items, ...Array.from({ length: quantity }, () => product)])
    setView('cart')
    setToast(t('Subscription items added to cart'))
  }
  const removeCartItem = (index) => {
    const nextCart = cart.filter((_, itemIndex) => itemIndex !== index)
    setCart(nextCart)
    setCartBundleIds((ids) => ids.filter((id) => {
      const bundle = bundles.find((item) => item.id === id)
      return bundle?.productIds.every((productId) => nextCart.some((product) => product.id === productId))
    }))
  }
  const goHome = () => {
    if (window.location.pathname.startsWith('/pages/')) window.history.pushState({}, '', '/')
    setInformationSlug('')
    if (currentUser?.role === 'admin') {
      setView('admin')
      return
    }
    setView('home')
    setActiveCategory('All')
    setActiveCampaignId('')
    setVisibleCount(16)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }
  const navigateToInformationPage = (slug, event) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return
    event?.preventDefault()
    if (!informationPages[slug]) return
    const path = `/pages/${slug}`
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setInformationSlug(slug)
    setView('information')
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }
  const scrollToProducts = () => {
    window.requestAnimationFrame(() => {
      document.querySelector('.products-section')?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }
  const showProductsFor = (category = 'All', campaignId = '') => {
    if (currentUser?.role === 'admin') return
    setView('home')
    setActiveCategory(category)
    setActiveCampaignId(campaignId)
    setSearch('')
    setVisibleCount(16)
    setMobileMenuOpen(false)
    scrollToProducts()
  }
  const constrainChatPosition = (left, top) => {
    const rect = chatLauncherRef.current?.getBoundingClientRect()
    const width = rect?.width || 100
    const height = rect?.height || 48
    return {
      left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
      top: Math.max(8, Math.min(top, window.innerHeight - height - 8)),
    }
  }
  const moveChatLauncher = (left, top, persist = false) => {
    const position = constrainChatPosition(left, top)
    setChatPosition(position)
    if (persist) {
      try {
        localStorage.setItem('bms-chat-position', JSON.stringify(position))
      } catch {
        setToast(t('Could not save chat position'))
      }
    }
    return position
  }
  const handleChatPointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    chatDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: rect.left,
      top: rect.top,
      position: { left: rect.left, top: rect.top },
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const handleChatPointerMove = (event) => {
    const drag = chatDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(deltaX, deltaY) < 5) return
    drag.moved = true
    event.preventDefault()
    drag.position = moveChatLauncher(drag.left + deltaX, drag.top + deltaY)
  }
  const handleChatPointerEnd = (event) => {
    const drag = chatDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (drag.moved) {
      moveChatLauncher(drag.position.left, drag.position.top, true)
      suppressChatClickRef.current = true
      window.setTimeout(() => { suppressChatClickRef.current = false }, 0)
    }
    chatDragRef.current = null
  }
  const handleChatKeyDown = (event) => {
    const offsets = {
      ArrowUp: [0, -24],
      ArrowDown: [0, 24],
      ArrowLeft: [-24, 0],
      ArrowRight: [24, 0],
    }
    const offset = offsets[event.key]
    if (!offset) return
    event.preventDefault()
    const rect = chatLauncherRef.current?.getBoundingClientRect()
    if (!rect) return
    moveChatLauncher((chatPosition?.left ?? rect.left) + offset[0], (chatPosition?.top ?? rect.top) + offset[1], true)
  }
  const cartTotal = cart.reduce((total, product) => total + product.price, 0)
  const appliedBundles = bundles.filter((bundle) =>
    cartBundleIds.includes(bundle.id) && bundle.productIds.every((id) => cart.some((product) => product.id === id)),
  )
  const bundleDiscount = Math.min(cartTotal, appliedBundles.reduce((sum, bundle) => {
    const bundleSubtotal = bundle.productIds.reduce((total, id) => {
      const item = cart.find((product) => product.id === id)
      return total + (item?.price || 0)
    }, 0)
    return sum + Math.round(bundleSubtotal * bundle.discountPercent / 100)
  }, 0))
  const selectedDeliveryZone = (storeConfig.deliveryZones || []).find((zone) =>
    zone.area.toLocaleLowerCase() === String(checkoutDetails.deliveryArea || 'Other').toLocaleLowerCase(),
  )
  const digitalOnlyCart = cart.length > 0 && cart.every((product) => product.digital)
  const requiresFullPayment = cart.some((product) => product.digital || product.preOrderEnabled)
  const deliveryFee = digitalOnlyCart || fulfillmentMethod === 'pickup' || cartTotal >= Number(storeConfig.freeDeliveryMinimum)
    ? 0
    : Number(selectedDeliveryZone?.fee ?? storeConfig.deliveryFee)
  const couponDiscount = couponApplied
    ? Math.round(cartTotal * couponApplied.discountPercent / 100)
    : 0
  const eligibleRewardSubtotal = Math.max(0, cartTotal - couponDiscount - bundleDiscount)
  const usablePoints = Math.min(pointsToRedeem, Number(loyaltyInfo?.points || 0), eligibleRewardSubtotal)
  const usableGiftCredit = Math.min(giftCardAmount, Number(loyaltyInfo?.giftBalance || 0), eligibleRewardSubtotal - usablePoints)
  const orderTotal = cartTotal + deliveryFee - couponDiscount - bundleDiscount - usablePoints - usableGiftCredit
  const dashboardOrders = view === 'seller' ? sellerOrders : adminOrders
  const dashboardProductCount = view === 'seller' ? sellerDashboardProducts.length : products.length
  const totalRevenue = dashboardOrders.reduce((sum, order) => sum + Number(order.total || 0), 0)
  const statusToClass = (status) => status.toLowerCase().replaceAll(' ', '-')
  const notifications = [
    ...(featuredFlashCampaign ? [{
      id: 'flash-sale', icon: '🎉', title: featuredFlashCampaign.title, detail: featuredFlashCampaign.subtitle,
    }] : []),
    ...userNotifications.slice(0, 6).map((notification) => ({
      id: notification.id,
      icon: notification.type === 'order' ? '📦' : '🔔',
      title: notification.title,
      detail: new Date(notification.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US'),
    })),
  ]
  const orderStatusSteps = ['Processing', 'Confirmed', 'Shipped', 'Delivered']
  const trackingStep = trackingOrder
    ? orderStatusSteps.indexOf(trackingOrder.status)
    : -1

  const applyCoupon = async () => {
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ code: coupon, subtotal: cartTotal }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setCouponApplied(data)
      setToast(`${data.code} applied — save ${taka(data.discountAmount)}`)
    } catch (error) {
      setCouponApplied(null)
      setToast(error.message)
    }
  }

  const trackOrder = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const query = new URLSearchParams({
      id: String(form.get('orderId') || ''),
      phone: String(form.get('phone') || ''),
    })
    try {
      const response = await fetch(`/api/orders/track?${query}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setTrackingError('')
      setTrackingOrder(data)
      setLastOrderId(data.id)
    } catch (error) {
      setTrackingOrder(null)
      setTrackingError(error.message)
    }
  }

  const loadDigitalDelivery = async (orderId) => {
    try {
      const response = await fetch(`/api/my/orders/${orderId}/digital-delivery`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setDigitalDelivery(data)
    } catch (error) {
      setToast(error.message)
    }
  }

  const downloadInvoice = async (order) => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      setToast(t('Allow pop-ups to print the invoice.'))
      return
    }
    try {
      const qrCode = await QRCode.toDataURL(`BMS Order ${order.id}`, { margin: 1, width: 280 })
      printWindow.document.open()
      printWindow.document.write(createInvoiceHtml(order, qrCode, storeConfig.storeName || 'BMS'))
      printWindow.document.close()
    } catch (error) {
      printWindow.close()
      setToast(`${t('Could not prepare the invoice')}: ${error.message}`)
    }
  }

  const openProtectedPanel = (panel) => {
    if (panel === 'admin' && currentUser?.role === 'admin') {
      setView('admin')
      return
    }
    if (panel === 'seller' && ['admin', 'seller'].includes(currentUser?.role)) {
      setView('seller')
      return
    }
    setPendingPanel(panel)
    setAuthMode('login')
  }

  const openAccount = () => {
    if (currentUser?.role === 'admin') {
      setView('admin')
      return
    }
    if (currentUser) {
      setView('profile')
      return
    }
    setPendingPanel('')
    setAuthSignupType('customer')
    setAuthMode('login')
  }

  const openSellerSignup = () => {
    setPendingPanel('')
    setAuthSignupType('seller')
    setSellerApplicationSubmitted(false)
    setAuthMode('signup')
  }

  const openAdminAwareAccount = () => {
    if (currentUser?.role === 'admin') {
      setView('admin')
      return
    }
    openAccount()
  }

  const closeAuthModal = () => {
    setAuthMode(null)
    setPendingPanel('')
    setAuthSignupType('customer')
  }

  const logout = async () => {
    if (authToken) {
      await fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } }).catch(() => {})
    }
    localStorage.removeItem('bms-user')
    localStorage.removeItem('bms-token')
    setCurrentUser(null)
    setMyOrders([])
    setUserNotifications([])
    setSavedAddresses([])
    setLoyaltyInfo(null)
    setAuthToken('')
    setPendingPanel('')
    setView('home')
    setToast('Logged out successfully')
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup'
    const body = authMode === 'login'
      ? { identifier: form.get('identifier'), password: form.get('password') }
      : {
        name: form.get('name'),
        identifier: form.get('identifier'),
        password: form.get('password'),
        accountType: authSignupType,
        shopName: form.get('shopName'),
        shopAddress: form.get('shopAddress'),
        contactPhone: form.get('contactPhone'),
        referralCode: form.get('referralCode'),
      }

    try {
      if (authMode === 'signup' && authSignupType === 'seller') {
        const document = form.get('kycDocument')
        if (!(document instanceof File) || !document.size) {
          throw new Error(t('Upload an NID or trade-license document'))
        }
        if (document.size > 5 * 1024 * 1024) {
          throw new Error(t('KYC document must be smaller than 5 MB'))
        }
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = () => reject(reader.error || new Error('Could not read the selected KYC file'))
          reader.readAsDataURL(document)
        })
        body.sellerKyc = { kind: form.get('kycKind'), data }
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      if (data.applicationSubmitted) {
        setAuthMode(null)
        setSellerApplicationSubmitted(true)
        setAuthSignupType('customer')
        return
      }
      if (pendingPanel === 'admin' && data.user.role !== 'admin') {
        throw new Error('This account is not an admin')
      }
      if (pendingPanel === 'seller' && !['admin', 'seller'].includes(data.user.role)) {
        throw new Error('This account is not a seller')
      }

      localStorage.setItem('bms-user', JSON.stringify(data.user))
      localStorage.setItem('bms-token', data.token)
      setCurrentUser(data.user)
      setAuthToken(data.token)
      setAuthMode(null)
      setAuthSignupType('customer')
      setToast(t(authMode === 'signup' ? 'Account created' : 'Login successful'))
      setView(pendingPanel || (data.user.role === 'admin' ? 'admin' : data.user.role === 'seller' ? 'seller' : 'profile'))
      setPendingPanel('')
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const sendChatMessage = async (event) => {
    event.preventDefault()
    const message = chatDraft.trim()
    if (!message) return
    try {
      const response = await fetch(`/api/chat/${chatSessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, customer: currentUser?.name || 'Guest', language }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setChatMessages(data.messages)
      setChatEscalated(Boolean(data.escalated))
      setChatDraft('')
    } catch (error) {
      setToast(error.message)
    }
  }

  const requestHumanSupport = async () => {
    try {
      const response = await fetch(`/api/chat/${chatSessionId}/escalate`, { method: 'POST' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setChatMessages(data.messages)
      setChatEscalated(Boolean(data.escalated))
      setToast(t('Support ticket opened'))
    } catch (error) {
      setToast(error.message)
    }
  }

  const sendAdminChatReply = async (event) => {
    event.preventDefault()
    const message = adminReplyDraft.trim()
    if (!selectedAdminChat || !message) return
    try {
      const response = await fetch(`/api/admin/chats/${selectedAdminChat}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ message }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminChats((chats) => chats.map((chat) => chat.id === data.id ? data : chat))
      setAdminReplyDraft('')
    } catch (error) {
      setToast(error.message)
    }
  }

  const subscribeNewsletter = async (event) => {
    event.preventDefault()
    setNewsletterError('')
    setNewsletterSubmitting(true)
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not subscribe to the newsletter')
      setNewsletterSubscribed(true)
      setNewsletterEmail('')
    } catch (error) {
      setNewsletterError(t(error.message))
    } finally {
      setNewsletterSubmitting(false)
    }
  }

  const saveStoreSettings = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const body = Object.fromEntries(form.entries())
    body.deliveryFee = Number(body.deliveryFee)
    body.freeDeliveryMinimum = Number(body.freeDeliveryMinimum)
    body.sponsoredListingRatePerDay = Number(body.sponsoredListingRatePerDay)
    for (const [field, message] of [
      ['deliveryZones', 'Enter delivery areas as valid JSON'],
      ['categories', 'Enter homepage categories as valid JSON'],
      ['heroSlides', 'Enter homepage promotions as valid JSON'],
      ['pickupPoints', 'Enter pickup points as valid JSON'],
    ]) {
      try {
        body[field] = JSON.parse(body[field])
      } catch {
        setToast(t(message))
        return
      }
    }
    body.openBoxDeliveryEnabled = body.openBoxDeliveryEnabled === 'on'
    body.maintenanceMode = body.maintenanceMode === 'on'
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminSettings(data)
      setStoreConfig(data)
      setPickupPoints(data.pickupPoints || [])
      setToast('Store settings saved')
    } catch (error) {
      setToast(t(error.message))
    }
  }

  const createAdminProduct = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const body = Object.fromEntries(form.entries())
    body.price = Number(body.price)
    body.oldPrice = Number(body.oldPrice)
    body.stock = Number(body.stock)
    body.imageData = adminProductImageDataUrl
    for (const field of ['preOrderEnabled', 'digital', 'makeOfferEnabled', 'groupBuyEnabled']) {
      body[field] = Boolean(formElement.elements[field]?.checked)
    }
    const formErrors = []
    const addFormError = (field, message) => formErrors.push({ field, message })
    if (body.preOrderEnabled && body.digital) {
      addFormError('digital', 'Digital products cannot also be pre-orders')
    }
    if (body.preOrderEnabled &&
        (!Number.isInteger(Number(body.preOrderLimit)) || Number(body.preOrderLimit) < 1 || Number(body.preOrderLimit) > 10000)) {
      addFormError('preOrderLimit', 'Pre-order quantity limit must be between 1 and 10,000')
    }
    const galleryImages = String(body.galleryImages || '').split(/\r?\n/u).map((url) => url.trim()).filter(Boolean)
    const isValidMediaUrl = (value) => {
      if (value.startsWith('/api/uploads/')) return true
      try {
        return ['http:', 'https:'].includes(new URL(value).protocol)
      } catch {
        return false
      }
    }
    if (galleryImages.length > 12 || galleryImages.some((url) => !isValidMediaUrl(url))) {
      addFormError('galleryImages', 'Add up to 12 valid HTTP(S) or BMS-upload gallery image URLs')
    }
    if (body.sizeChart) {
      let sizeChart
      try {
        sizeChart = JSON.parse(body.sizeChart)
      } catch {
        addFormError('sizeChart', 'Enter the size chart as valid JSON')
      }
      if (sizeChart !== undefined && (!Array.isArray(sizeChart) || sizeChart.length > 12 ||
          sizeChart.some((row) => !row || typeof row.size !== 'string' || !row.size.trim() ||
            !Number.isFinite(Number(row.minHeight)) || !Number.isFinite(Number(row.maxHeight)) ||
            !Number.isFinite(Number(row.minWeight)) || !Number.isFinite(Number(row.maxWeight)) ||
            Number(row.minHeight) > Number(row.maxHeight) || Number(row.minWeight) > Number(row.maxWeight)))) {
        addFormError('sizeChart', 'Each size-chart row needs a size and valid height/weight ranges')
      }
    }
    if (formErrors.length) {
      setAdminProductFormErrors(formErrors)
      const firstInvalidField = formElement.elements.namedItem(formErrors[0].field)
      firstInvalidField?.closest('details')?.setAttribute('open', '')
      firstInvalidField?.focus()
      return
    }
    setAdminProductFormErrors([])
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setProducts((items) => [...items, data])
      setProductFormOpen(false)
      setAdminProductImageDataUrl('')
      setAdminProductFormErrors([])
      setToast('Product added to the store')
    } catch (error) {
      setAdminProductFormErrors([{ field: '', message: error.message }])
      setToast(error.message)
    }
  }

  const updateAdminOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminOrders((items) => items.map((item) => item.id === orderId ? data : item))
      setMyOrders((items) => items.map((item) => item.id === orderId ? { ...item, status } : item))
      setToast(`Order ${orderId} updated`)
    } catch (error) {
      setToast(error.message)
    }
  }

  const updateOrderCourier = async (orderId, action) => {
    setCourierBusyOrders((orders) => ({ ...orders, [orderId]: true }))
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/${action === 'book' ? 'courier-booking' : 'courier-status'}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminOrders((orders) => orders.map((order) => order.id === orderId
        ? action === 'book' ? data : { ...order, courier: data }
        : order))
      setToast(action === 'book' ? t('Steadfast courier booked') : t('Courier status updated'))
    } catch (error) {
      setToast(error.message)
    } finally {
      setCourierBusyOrders((orders) => ({ ...orders, [orderId]: false }))
    }
  }

  const updateSellerOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`/api/seller/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setSellerOrders((orders) => orders.map((order) => order.orderId === orderId ? { ...order, ...data } : order))
      setToast(`Order ${orderId} updated`)
    } catch (error) {
      setToast(error.message)
    }
  }

  const requestSellerPayout = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      const response = await fetch('/api/seller/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          amount: Number(form.get('amount')),
          method: form.get('method'),
          accountName: form.get('accountName'),
          accountNumber: form.get('accountNumber'),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setSellerWallet(data.wallet)
      formElement.reset()
      setToast(t('Withdrawal request submitted'))
    } catch (error) {
      setToast(error.message)
    }
  }

  const updateAdminPayoutStatus = async (payoutId, status) => {
    try {
      const response = await fetch(`/api/admin/payouts/${payoutId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminPayouts((payouts) => payouts.map((payout) => payout.id === payoutId ? data : payout))
      setToast(t(status === 'Paid' ? 'Payout paid' : 'Payout rejected'))
    } catch (error) {
      setToast(error.message)
    }
  }

  const confirmCashPayment = async (orderId, sellerId) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/payment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify(sellerId === undefined ? {} : { sellerId }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminOrders((orders) => orders.map((order) => order.id === orderId ? data : order))
      setToast(t('Cash payment confirmed'))
    } catch (error) {
      setToast(error.message)
    }
  }

  const toggleAccountStatus = async (user) => {
    const status = user.status === 'Active' ? 'Blocked' : 'Active'
    try {
      const response = await fetch(`/api/admin/users/${user.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminUsers((items) => items.map((item) => item.id === user.id ? data : item))
    } catch (error) {
      setToast(error.message)
    }
  }

  const updateVendor = async (vendorId, changes) => {
    try {
      const response = await fetch(`/api/admin/vendors/${vendorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify(changes),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminVendors((items) => items.map((item) => item.id === data.id ? data : item))
      setAdminUsers((items) => items.map((item) => item.id === data.id ? { ...item, status: data.status } : item))
      setToast(t('Vendor settings updated'))
    } catch (error) {
      setToast(error.message)
    }
  }

  const reviewSellerApplication = async (sellerId, decision) => {
    try {
      const response = await fetch(`/api/admin/vendor-applications/${sellerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ decision }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setAdminApplications((applications) => applications.filter((application) => application.id !== sellerId))
      setAdminUsers((users) => users.map((user) => user.id === sellerId ? data : user))
      if (decision === 'approved') {
        try {
          const vendorsResponse = await fetch('/api/admin/vendors', { headers: { Authorization: `Bearer ${authToken}` } })
          const vendors = await vendorsResponse.json()
          if (!vendorsResponse.ok) throw new Error(vendors.message)
          setAdminVendors(vendors)
        } catch (error) {
          setToast(`${t('Seller application approved')}: ${error.message}`)
          return
        }

      }
      setToast(t(decision === 'approved' ? 'Seller application approved' : 'Seller application rejected'))
    } catch (error) {
      setToast(error.message)
    }
  }

  const viewSellerKyc = async (sellerId) => {
    const preview = window.open('', '_blank')
    if (!preview) {
      setToast(t('Allow pop-ups to view the private KYC file.'))
      return
    }
    try {
      const response = await fetch(`/api/admin/vendor-applications/${sellerId}/kyc`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message)
      }
      preview.location.href = URL.createObjectURL(await response.blob())
    } catch (error) {
      preview.close()
      setToast(error.message)
    }
  }

  const canReviewSelectedProduct = Boolean(currentUser?.role === 'customer' && myOrders.some((order) =>
    order.status === 'Delivered' && order.items.some((item) => item.id === selectedProduct?.id),
  ))
  const hasReviewedSelectedProduct = Boolean(productReviews.some((review) => review.userId === currentUser?.id))
  const activeHeroSlide = heroSlides.length ? heroSlides[heroSlideIndex % heroSlides.length] : null
  const heroSideProducts = products.slice(0, 2)
  const reviewedProductKey = products.filter((product) => Number(product.reviewCount) > 0).slice(0, 8).map((product) => product.id).join(',')
  const featuredReviews = featuredReviewResult.key === reviewedProductKey ? featuredReviewResult.reviews : []
  const featuredReviewsLoading = Boolean(reviewedProductKey && featuredReviewResult.key !== reviewedProductKey)
  const featuredReviewsError = featuredReviewResult.key === reviewedProductKey ? featuredReviewResult.error : ''
  const featuredReview = featuredReviews[featuredReviewIndex]
  const showMobileNav = ['home', 'wishlist', 'cart', 'checkout', 'orders', 'profile'].includes(view)
  const renderAccessibilityControl = (className = '') => (
    <div className={`accessibility-control ${className}`}>
      <button className="icon-action accessibility-action" aria-expanded={accessibilityOpen} aria-label={t('Accessibility settings')} onClick={() => setAccessibilityOpen((open) => !open)}><span aria-hidden="true">A+</span><span>{t('Accessibility')}</span></button>
      {accessibilityOpen && (
        <div className="accessibility-panel" role="group" aria-label={t('Accessibility settings')}>
          <strong>{t('Accessibility settings')}</strong>
          <div className="accessibility-size">
            <span>{t('Text size')}</span>
            <button aria-label={t('Decrease text size')} onClick={() => setLargeText(false)}>A−</button>
            <button aria-label={t('Increase text size')} onClick={() => setLargeText(true)}>A+</button>
          </div>
          <label><input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} /> {t('High contrast')}</label>
          <label><input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} /> {t('Reduce motion')}</label>
        </div>
      )}
    </div>
  )
  const chatPanelStyle = chatPosition ? (() => {
    const panelWidth = Math.min(320, window.innerWidth - 24)
    const left = Math.max(12, Math.min(
      chatPosition.left + 92 - panelWidth,
      window.innerWidth - panelWidth - 12,
    ))
    const below = chatPosition.top + 48 + 12
    const aboveSpace = chatPosition.top - 12
    const belowSpace = window.innerHeight - below - 12
    if (aboveSpace >= belowSpace) {
      return {
        left,
        top: 'auto',
        right: 'auto',
        bottom: window.innerHeight - chatPosition.top + 12,
        width: panelWidth,
        maxHeight: Math.min(430, aboveSpace),
      }
    }
    return {
      left,
      top: below,
      right: 'auto',
      bottom: 'auto',
      width: panelWidth,
      maxHeight: Math.min(430, belowSpace),
    }
  })() : undefined

  return (
    <div className={`shop${largeText ? ' large-text' : ''}${highContrast ? ' high-contrast' : ''}${reducedMotion ? ' reduced-motion' : ''}`}>
      {isMaintenanceView && (
        <main className="maintenance-page" aria-live="polite">
          <section className="maintenance-card">
            <img className="brand-logo" src="/bms-logo.jpg" alt="BMS" />
            <span className="section-kicker">BMS</span>
            <h1>{storeConfigError
              ? t('Store unavailable')
              : storeConfigLoaded
                ? t('Store maintenance')
                : t('Checking store availability...')}</h1>
            <p>{storeConfigError
              ? t('Store status could not be loaded. Please try again later.')
              : storeConfigLoaded
                ? t('The store is temporarily unavailable while we make improvements. Please check back soon.')
                : t('Checking store availability...')}</p>
            <button className="primary-btn" type="button" onClick={() => openProtectedPanel('admin')}>
              {t('Admin login')}
            </button>
          </section>
        </main>
      )}
      <div className={isMaintenanceView ? 'maintenance-hidden' : ''}>
      <div className={`topbar${isAdminDashboard ? ' admin-hidden' : ''}`}>
        <div className="container topbar-inner">
          <div className="top-links">
            <button onClick={() => openProtectedPanel('seller')}>{t('Seller Center')}</button>
            <button onClick={openSellerSignup}>{t('Become a Seller')}</button>
            <button onClick={() => setView('orders')}>{t('Track My Order')}</button>
            <button onClick={() => { setFeatureTab('sellers'); setView('features') }}>{t('Seller stores')}</button>
            <button onClick={() => {
              if (!currentUser) openAccount()
              else if (currentUser.role === 'customer') { setFeatureTab('vouchers'); setView('features') }
              else setToast(t('Customer account required'))
            }}>{t('Vouchers')}</button>
            <button onClick={() => { setFeatureTab('compare'); setView('features') }}>{t('Compare')} {compareIds.length > 0 && `(${compareIds.length})`}</button>
          </div>
          <div className="top-links">
            <button onClick={() => {
              if (!currentUser) openAccount()
              else setView(currentUser.role === 'admin' ? 'admin' : currentUser.role === 'seller' ? 'seller' : 'profile')
            }}>{t(!currentUser ? 'Login' : currentUser.role === 'admin' ? 'Admin Panel' : currentUser.role === 'seller' ? 'Seller Center' : 'My Profile')}</button>
            <button onClick={() => selectLanguage(language === 'bn' ? 'en' : 'bn')}>{language === 'bn' ? 'English' : 'বাংলা'}</button>
            {installPrompt && <button onClick={async () => {
              await installPrompt.prompt()
              setInstallPrompt(null)
            }}>{t('Install app')}</button>}
            <select aria-label={t('Display currency')} value={currency} onChange={(event) => selectCurrency(event.target.value)}>
              <option value="BDT">BDT</option>
              <option value="USD">USD (approx.)</option>
            </select>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <button
            className="mobile-menu"
            aria-label={t('Menu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu-panel"
            onClick={() => setMobileMenuOpen((open) => !open)}
          ><Icon name="menu" /></button>
          <a className="brand" href="#" aria-label={t('BMS home')} onClick={(event) => { event.preventDefault(); goHome() }}>
            <img className="brand-logo" src="/bms-logo.jpg" alt="BMS" />
          </a>
          <form className="search-wrap" onSubmit={(event) => {
            event.preventDefault()
            if (isAdminDashboard) {
              setAdminProductSearch(search.trim())
              setAdminTab('products')
              setMobileMenuOpen(false)
              return
            }
            setView('home')
            setActiveCategory('All')
            setActiveCampaignId('')
            setVisibleCount(16)
            scrollToProducts()
          }}>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                if (!isAdminDashboard) {
                  setView('home')
                  setActiveCategory('All')
                  setActiveCampaignId('')
                  setVisibleCount(16)
                }
              }}
              placeholder={t('What are you looking for?')}
              aria-label={t('Search products')}
            />
            <button type="button" className={`voice-search-button${voiceListening ? ' listening' : ''}`} onClick={startVoiceSearch} aria-label={t(voiceListening ? 'Stop voice search' : 'Search by voice')} aria-pressed={voiceListening}>🎙</button>
            <button type="submit" aria-label={t('Search')}><Icon name="search" /></button>
          </form>
          <div className="header-actions">
            {renderAccessibilityControl()}
            <button
              className="icon-action account-action"
              aria-label={t(currentUser?.role === 'admin' ? 'Admin Panel' : currentUser ? 'My Profile' : 'Login')}
              onClick={openAdminAwareAccount}
            >
              <Icon name="user" /><span>{t(currentUser?.role === 'admin' ? 'Admin Panel' : currentUser ? 'My Profile' : 'Login')}</span>
            </button>
            {!isAdminDashboard && (
              <>
                <button className="icon-action" aria-label={t('Wishlist')} onClick={() => setView('wishlist')}><Icon name="heart" /><span>{t('Wishlist')}</span>{wish.length > 0 && <b>{wish.length}</b>}</button>
                <button className="icon-action notification-action" aria-label={t('Notifications')} onClick={() => setNotificationsOpen((open) => !open)}>
                  <span className="bell-icon">🔔</span><span>{t('Alerts')}</span><b>{notifications.length}</b>
                </button>
                <button className="icon-action cart-action" aria-label={t('Cart')} onClick={() => setView('cart')}><Icon name="bag" /><span>{t('Cart')}</span>{cart.length > 0 && <b>{cart.length}</b>}</button>
              </>
            )}
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-menu-overlay">
          <button className="mobile-menu-scrim" aria-label={t('Close menu')} onClick={() => setMobileMenuOpen(false)} />
          <nav id="mobile-menu-panel" className="mobile-menu-panel" aria-label={t(isAdminDashboard ? 'Admin navigation' : 'Shop categories')}>
            <div className="mobile-menu-heading">
              <strong>{t(isAdminDashboard ? 'Admin navigation' : 'Shop categories')}</strong>
              <button aria-label={t('Close menu')} onClick={() => setMobileMenuOpen(false)}>×</button>
            </div>
            {isAdminDashboard
              ? adminTabs.map((tab) => (
                <button
                  className={adminTab === tab ? 'active' : ''}
                  key={tab}
                  aria-current={adminTab === tab ? 'page' : undefined}
                  onClick={() => {
                    setAdminTab(tab)
                    setMobileMenuOpen(false)
                    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
                  }}
                >
                  {tabLabel(tab)}<b>→</b>
                </button>
              ))
              : categories.map((category) => (
              <button
                className={activeCategory === category.name ? 'active' : ''}
                key={category.name}
                onClick={() => showProductsFor(category.name)}
              >
                <span>{category.icon}</span>{categoryLabel(category.name)}<b>→</b>
              </button>
              ))}
            <div className="mobile-menu-language" role="group" aria-label={t('Language')}>
              <span>{t('Language')}</span>
              <div>
                <button type="button" className={language === 'bn' ? 'active' : ''} aria-pressed={language === 'bn'} onClick={() => selectLanguage('bn')}>বাংলা</button>
                <button type="button" className={language === 'en' ? 'active' : ''} aria-pressed={language === 'en'} onClick={() => selectLanguage('en')}>English</button>
              </div>
            </div>
            <div className="mobile-menu-tools">
              {renderAccessibilityControl('mobile-menu-accessibility')}
              {!isAdminDashboard && <button type="button" onClick={() => { setView('cart'); setMobileMenuOpen(false) }}>
                <Icon name="bag" /><span>{t('Cart')}</span>{cart.length > 0 && <b>{cart.length}</b>}
              </button>}
            </div>
            <div className="mobile-menu-shortcuts">
              {!isAdminDashboard && <button onClick={() => { setMobileMenuOpen(false); openSellerSignup() }}>{t('Become a Seller')}</button>}
              {!isAdminDashboard && <button onClick={() => { setView('wishlist'); setMobileMenuOpen(false) }}>{t('Wishlist')}</button>}
              {!isAdminDashboard && <button onClick={() => { setView('orders'); setMobileMenuOpen(false) }}>{t('Track My Order')}</button>}
            </div>
          </nav>
        </div>
      )}

      {sellerApplicationSubmitted && (
        <div className="modal-backdrop" onMouseDown={() => setSellerApplicationSubmitted(false)}>
          <section className="auth-modal seller-application-success" role="dialog" aria-modal="true" aria-labelledby="seller-application-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSellerApplicationSubmitted(false)} aria-label={t('Close')}>×</button>
            <div className="application-success-icon" aria-hidden="true">✓</div>
            <h2 id="seller-application-title">{t('Application submitted')}</h2>
            <p>{t('Your seller application has been submitted. An admin will review your shop details. You can log in to your seller dashboard after approval.')}</p>
            <button className="primary-btn" onClick={() => setSellerApplicationSubmitted(false)}>{t('Continue shopping')}</button>
          </section>
        </div>
      )}

      {notificationsOpen && (
        <div className="notification-panel">
          <div className="panel-heading"><h3>{t('Notifications')}</h3><button onClick={() => setNotificationsOpen(false)}>{t('Close')}</button></div>
          {notifications.map((notification) => (
            <button key={notification.id} onClick={() => {
              if (notification.id !== 'flash-sale') setView('orders')
              setNotificationsOpen(false)
            }}>
              <span>{notification.icon}</span>
              <div><strong>{notification.title}</strong><small>{notification.detail}</small></div>
            </button>
          ))}
        </div>
      )}

      <main>
        {view === 'information' && informationPages[informationSlug] && (
          <section className="container information-page">
            <a className="information-breadcrumb" href="/" onClick={(event) => {
              event.preventDefault()
              goHome()
            }}>{t('Home')} / {informationPages[informationSlug].title[language]}</a>
            <header>
              <span className="section-kicker">BMS</span>
              <h1>{informationPages[informationSlug].title[language]}</h1>
              <p>{informationPages[informationSlug].intro[language]}</p>
            </header>
            <div className="information-sections">
              {informationPages[informationSlug].sections.map((section) => (
                <article key={section.title.en}>
                  <h2>{section.title[language]}</h2>
                  <p>{section.body[language]}</p>
                </article>
              ))}
            </div>
            <div className="information-contact">
              <strong>{t('Need help?')}</strong>
              <a href={`mailto:${storeConfig.supportEmail}`}>{storeConfig.supportEmail}</a>
            </div>
          </section>
        )}
        {view === 'creator' && (
          <section className="container products-section">
            {creatorStoreView ? <>
              <div className="section-heading">
                <div><span className="section-kicker">{t('Featured products')}</span><h1>{creatorStoreView.displayName}</h1></div>
                <button className="view-all" onClick={goHome}>{t('Continue shopping')} →</button>
              </div>
              {creatorStoreView.products.length ? <div className="product-grid">
                {creatorStoreView.products.map((creatorProduct) => {
                  const product = products.find((item) => item.id === creatorProduct.id) || creatorProduct
                  return <article className="product-card" key={creatorProduct.id} onClick={() => openProduct(product)}>
                    <div className="product-image"><img src={creatorProduct.image} alt={creatorProduct.name} /></div>
                    <div className="product-info">
                      <span className="product-category">{categoryLabel(creatorProduct.category)}</span>
                      <h3>{creatorProduct.name}</h3>
                      <div className="rating"><span>★</span> {creatorProduct.rating}</div>
                      <div className="product-price"><strong>{taka(creatorProduct.price)}</strong>{creatorProduct.oldPrice > creatorProduct.price && <del>{taka(creatorProduct.oldPrice)}</del>}</div>
                      <div className="product-purchase-actions">
                        <button type="button" className="add-cart" disabled={!isProductOrderable(product)} onClick={(event) => {
                          event.stopPropagation()
                          addToCart(product)
                        }}>{t('Add to Cart')}</button>
                        <button type="button" className="buy-now" disabled={!isProductOrderable(product)} onClick={(event) => {
                          event.stopPropagation()
                          orderNow(product)
                        }}>{t('Order Now')}</button>
                      </div>
                    </div>
                  </article>
                })}
              </div> : <p>{t('No featured products are available right now.')}</p>}
            </> : <p>{t('Loading creator storefront...')}</p>}
          </section>
        )}
        {view === 'home' && (
        <>
        <section className="hero-section">
          <div className="container hero-grid">
            <aside className="category-menu">
              {categories.map((category) => (
                <button
                  key={category.name}
                  className={activeCategory === category.name ? 'active' : ''}
                  onClick={() => showProductsFor(category.name)}
                >
                  <span>{category.icon}</span>{categoryLabel(category.name)}
                </button>
              ))}
            </aside>
            {activeHeroSlide ? (
              <div className={`hero-banner hero-slide-${Math.min(heroSlideIndex, 2)}`} role="region" aria-label={t('Featured promotions')} aria-roledescription="carousel">
                <div className="hero-copy">
                  <span className="eyebrow">{localizedContent(activeHeroSlide, 'eyebrow')}</span>
                  <h1>{localizedContent(activeHeroSlide, 'title')}</h1>
                  <p>{localizedContent(activeHeroSlide, 'offer')}</p>
                  <button onClick={() => showProductsFor(activeHeroSlide.category)}>{t('Start shopping')} <span>→</span></button>
                </div>
                <div className="hero-product">
                  <div className="sale-tag"><strong>{activeHeroSlide.discount}</strong><span>{activeHeroSlide.discount === 'FREE' ? t('Delivery') : t('OFF')}</span></div>
                  <img src={activeHeroSlide.image} alt={localizedContent(activeHeroSlide, 'imageAlt')} />
                </div>
                {heroSlides.length > 1 && <>
                  <div className="hero-slide-controls">
                    <button
                      type="button"
                      aria-label={t('Previous slide')}
                      onClick={() => setHeroSlideIndex((index) => (index - 1 + heroSlides.length) % heroSlides.length)}
                    >‹</button>
                    <button
                      type="button"
                      aria-label={t(heroPaused ? 'Play slideshow' : 'Pause slideshow')}
                      onClick={() => setHeroPaused((paused) => !paused)}
                    >{heroPaused ? '▶' : 'Ⅱ'}</button>
                    <button
                      type="button"
                      aria-label={t('Next slide')}
                      onClick={() => setHeroSlideIndex((index) => (index + 1) % heroSlides.length)}
                    >›</button>
                  </div>
                  <div className="hero-slide-dots" role="group" aria-label={t('Hero slides')}>
                    {heroSlides.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        className={index === heroSlideIndex % heroSlides.length ? 'active' : ''}
                        aria-label={`${t('Go to slide')} ${index + 1}`}
                        aria-current={index === heroSlideIndex % heroSlides.length ? 'true' : undefined}
                        onClick={() => setHeroSlideIndex(index)}
                      />
                    ))}
                  </div>
                </>}
              </div>
            ) : <div className="hero-banner hero-banner-empty"><h1>{t('No featured promotions are set.')}</h1></div>}
            <aside className="hero-side">
              {heroSideProducts.map((product, index) => (
                <div
                  className={`side-card ${index % 2 ? 'blue' : 'pink'}`}
                  key={product.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openProduct(product)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      openProduct(product)
                    }
                  }}
                >
                  <div><span>{categoryLabel(product.category)}</span><h3>{product.name}</h3></div>
                  <img src={product.image} alt={product.name} />
                </div>
              ))}
            </aside>
          </div>
        </section>

        <section className="container trust-strip" aria-label={t('Shopping Made Better')}>
          {trustBenefits.map((benefit) => (
            <button
              type="button"
              key={benefit.title}
              aria-haspopup="dialog"
              onClick={() => setSelectedTrustInfo(benefit)}
            >
              <span aria-hidden="true">{benefit.icon}</span><b>{t(benefit.title)}</b>
            </button>
          ))}
        </section>

        <section className="container category-strip">
          {categories.map((category) => (
            <button
              key={category.name}
              className={activeCategory === category.name ? 'selected' : ''}
              onClick={() => showProductsFor(activeCategory === category.name ? 'All' : category.name)}
            >
              <span className="category-icon">{categoryIcon(category.name)}</span>
              <span>{categoryLabel(category.name)}</span>
            </button>
          ))}
        </section>

        {campaigns.length > 0 && <section className="container campaign-strip">
          {campaigns.slice(0, 3).map((campaign, index) => (
            <button
              key={campaign.id}
              className={`campaign-card campaign-${['orange', 'purple', 'green'][index]}`}
              onClick={() => showProductsFor('All', campaign.id)}
            >
              <div>
                <span>{t(campaign.type === 'flash-sale' ? 'Flash Sale' : 'Special campaign')}</span>
                <h3>{campaign.title}</h3>
                <p>{campaign.subtitle}</p>
                <small>{campaign.products.length} {t('products')}</small>
              </div>
              <img src={campaign.products[0]?.image || '/bms-logo.jpg'} alt={campaign.title} />
            </button>
          ))}
        </section>}

        {campaigns.length > 3 && <section className="container promo-grid">
          {campaigns.slice(3, 5).map((campaign, index) => (
            <button key={campaign.id} className={`promo-card ${index ? 'promo-home' : 'promo-fashion'}`} onClick={() => showProductsFor('All', campaign.id)}>
              <img src={campaign.products[0]?.image || '/bms-logo.jpg'} alt={campaign.title} />
              <div><span>{t(campaign.type === 'flash-sale' ? 'Flash Sale' : 'Special campaign')}</span><h3>{campaign.title}</h3><b>{t('Shop now')} →</b></div>
            </button>
          ))}
        </section>}

        <section className="container brand-section">
          <div className="section-heading">
            <div><span className="section-kicker">{t('Featured categories')}</span><h2>{t('Shop by Category')}</h2></div>
          </div>
          <div className="brand-grid">
            {categories.map((category) => {
              const product = products.find((item) => String(item.category || '').toLocaleLowerCase() === category.name.toLocaleLowerCase())
              return product && <button className="brand-card" key={category.name} onClick={() => showProductsFor(category.name)}>
                <img src={product.image} alt={categoryLabel(category.name)} />
                <strong>{categoryLabel(category.name)}</strong>
                <span>{t('Shop this category')} →</span>
              </button>
            })}
          </div>
        </section>

        <section className="container products-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">{t('Just for you')}</span>
              <h2>{activeCampaign?.title || (activeCategory === 'All' ? featuredFlashCampaign?.title || t('Flash Sale') : categoryLabel(activeCategory))}</h2>
            </div>
            {(activeCategory === 'All' || activeCampaign) && countdownCampaign && (
              <div className="flash-timer">
                <span>{t('Ends in')}</span>
                <b>{String(countdown.hours).padStart(2, '0')}</b>
                <i>:</i>
                <b>{String(countdown.minutes).padStart(2, '0')}</b>
                <i>:</i>
                <b>{String(countdown.seconds).padStart(2, '0')}</b>
              </div>
            )}
            <button className="view-all" onClick={() => showProductsFor('All')}>{t('All products')} <span>→</span></button>
          </div>

          <div className="product-toolbar">
            <span>{filteredProducts.length} {t('products')}</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label={t('Sort products')}>
              <option value="popular">{t('Popular')}</option>
              <option value="low">{t('Price: Low to High')}</option>
              <option value="high">{t('Price: High to Low')}</option>
              <option value="rating">{t('Top Rated')}</option>
              <option value="recommended">{t('Recommended for you')}</option>
            </select>
          </div>
          <div className="product-filters">
            <label>{t('Min price (BDT)')}<input type="number" min="0" value={minPriceFilter} onChange={(event) => setMinPriceFilter(event.target.value)} /></label>
            <label>{t('Max price (BDT)')}<input type="number" min="0" value={maxPriceFilter} onChange={(event) => setMaxPriceFilter(event.target.value)} /></label>
            <label>{t('Minimum rating')}<select value={minRatingFilter} onChange={(event) => setMinRatingFilter(event.target.value)}>
              <option value="">{t('Any rating')}</option><option value="4">4★+</option><option value="3">3★+</option>
            </select></label>
            <label className="stock-filter"><input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} /> {t('In-stock only')}</label>
            <button type="button" onClick={() => { setMinPriceFilter(''); setMaxPriceFilter(''); setMinRatingFilter(''); setInStockOnly(false) }}>{t('Clear filters')}</button>
          </div>

          {filteredProducts.length ? (
            <div className="product-grid">
              {filteredProducts.slice(0, visibleCount).map((product) => (
                <article className="product-card" key={product.id} onClick={() => openProduct(product)}>
                  <div className="product-image">
                    <span className="discount">-{product.discount}%</span>
                    {product.sponsored && <span className="sponsored-badge">{t('Sponsored')}</span>}
                    <button
                      className={`wish-btn ${wish.includes(product.id) ? 'liked' : ''}`}
                      onClick={(event) => { event.stopPropagation(); toggleWish(product.id) }}
                      aria-label={t('Add to wishlist')}
                    >
                      <Icon name="heart" size={18} />
                    </button>
                    <img src={product.image} alt={product.name} />
                  </div>
                  <div className="product-info">
                    <span className="product-category">{categoryLabel(product.category)}</span>
                    <h3>{product.name}</h3>
                    <div className="rating"><span>★</span> {product.rating}</div>
                    {product.sellerId && <small className="seller-rating-badge">
                      {product.sellerName} · ★ {product.sellerRating || t('New seller')} {product.trustedSeller && `· ${t('Trusted seller')}`}
                    </small>}
                    {product.sellerMallVerified && <span className="mall-badge">{t('BMS Mall')}</span>}
                    <div className="price-row">
                      <strong>{taka(product.price)}</strong>
                      <del>{taka(product.oldPrice)}</del>
                    </div>
                    <div className="product-purchase-actions">
                      <button className="add-cart" disabled={!isProductOrderable(product)} onClick={(event) => { event.stopPropagation(); addToCart(product) }}>
                        <Icon name="bag" size={17} /> {t('Add to Cart')}
                      </button>
                      <button className="buy-now" disabled={!isProductOrderable(product)} onClick={(event) => { event.stopPropagation(); orderNow(product) }}>
                        {t('Order Now')}
                      </button>
                    </div>
                    <button className="compare-product-button" onClick={(event) => { event.stopPropagation(); toggleCompare(product.id) }}>
                      {t(compareIds.includes(product.id) ? 'Remove from comparison' : 'Compare')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">{t('No products found for this search.')}</div>
          )}
          {filteredProducts.length > visibleCount && (
            <button className="load-more" onClick={() => setVisibleCount((count) => count + 8)}>
              {t('Load More Products')}
            </button>
          )}
        </section>

        {activeCategory === 'All' && (
          <>
            <section className="container customer-reviews-section">
              <div className="section-heading">
                <div><span className="section-kicker">{t('Verified customer review')}</span><h2>{t('What customers say')}</h2></div>
                {featuredReviews.length > 1 && (
                  <div className="review-carousel-controls">
                    <button
                      type="button"
                      aria-label={t('Previous review')}
                      onClick={() => setFeaturedReviewIndex((index) => (index - 1 + featuredReviews.length) % featuredReviews.length)}
                    >‹</button>
                    <button
                      type="button"
                      aria-label={t('Next review')}
                      onClick={() => setFeaturedReviewIndex((index) => (index + 1) % featuredReviews.length)}
                    >›</button>
                  </div>
                )}
              </div>
              {featuredReviewsLoading ? (
                <p className="review-status" role="status">{t('Loading reviews...')}</p>
              ) : featuredReviewsError ? (
                <p className="review-status" role="alert">{t('Could not load customer reviews.')}</p>
              ) : featuredReview ? (
                <article className="customer-review-card">
                  <div className="customer-review-copy">
                    <div className="customer-review-stars" aria-label={`${featuredReview.rating} out of 5 stars`}>
                      {'★'.repeat(featuredReview.rating)}{'☆'.repeat(5 - featuredReview.rating)}
                    </div>
                    {featuredReview.comment && <blockquote>“{featuredReview.comment}”</blockquote>}
                    <div className="customer-review-author">
                      <strong>{featuredReview.customerName}</strong>
                      {featuredReview.verifiedPurchase && <span>✓ {t('Verified purchase')}</span>}
                    </div>
                    <button className="customer-review-product" onClick={() => {
                      const product = products.find((item) => item.id === featuredReview.productId)
                      if (product) openProduct(product)
                    }}>
                      {featuredReview.productName} <span>→</span>
                    </button>
                  </div>
                  {featuredReview.productImage && <img src={featuredReview.productImage} alt={featuredReview.productName} />}
                </article>
              ) : (
                <p className="review-status">{t('No reviews yet.')}</p>
              )}
              {featuredReviews.length > 1 && (
                <div className="review-carousel-dots" role="group" aria-label={t('Customer reviews')}>
                  {featuredReviews.map((review, index) => (
                    <button
                      key={review.id}
                      type="button"
                      className={index === featuredReviewIndex ? 'active' : ''}
                      aria-label={`${t('Go to review')} ${index + 1}`}
                      aria-current={index === featuredReviewIndex ? 'true' : undefined}
                      onClick={() => setFeaturedReviewIndex(index)}
                    />
                  ))}
                </div>
              )}
            </section>

            {bundles.length > 0 && <section className="container collection-section">
              <div className="section-heading">
                <div><span className="section-kicker">{t('Curated for you')}</span><h2>{t('Shop by Collection')}</h2></div>
                <button className="view-all" onClick={() => showProductsFor('All')}>{t('See all')} <span>→</span></button>
              </div>
              <div className="collection-grid">
                {bundles.slice(0, 4).map((bundle) => (
                  <button
                    className="collection-card"
                    key={bundle.id}
                    onClick={() => addBundleToCart(bundle)}
                  >
                    <img src={bundle.products[0]?.image || '/bms-logo.jpg'} alt={bundle.name} />
                    <span>{bundle.name}<b>{t('Add to Cart')} →</b></span>
                  </button>
                ))}
              </div>
            </section>}

            <section className="container newsletter-section">
              <div>
                <span className="section-kicker">{t('Member-only offer')}</span>
                <h2>{t('Get exclusive deals')}</h2>
                <p>{t('Join our newsletter for member-only discounts and new arrivals.')}</p>
              </div>
              <form onSubmit={subscribeNewsletter}>
                {newsletterSubscribed ? (
                  <strong className="newsletter-success" role="status">✓ {t('Subscription successful')}</strong>
                ) : (
                  <>
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(event) => { setNewsletterEmail(event.target.value); setNewsletterError('') }}
                      placeholder={t('Email address')}
                      aria-label={t('Email address')}
                      aria-invalid={Boolean(newsletterError)}
                    />
                    <button type="submit" disabled={newsletterSubmitting}>{t(newsletterSubmitting ? 'Subscribing…' : 'Subscribe')}</button>
                  </>
                )}
                {newsletterError && <small className="newsletter-error" role="alert">{newsletterError}</small>}
              </form>
            </section>

            <section className="container app-download">
              <div>
                <span className="section-kicker">{t('Progressive Web App')}</span>
                <h2>{t('Shop faster, anywhere')}</h2>
                <p>{t('Install BMS on your home screen for quick access. Notifications depend on browser support and server setup.')}</p>
              </div>
              <div className="download-actions">
                {installPrompt ? (
                  <button type="button" onClick={async () => {
                    await installPrompt.prompt()
                    setInstallPrompt(null)
                  }}>{t('Install app')}</button>
                ) : <p>{t('Use your browser menu to add BMS to your home screen.')}</p>}
              </div>
            </section>

            {recentlyViewed.length > 0 && (
              <section className="container recently-viewed">
                <div className="section-heading"><div><span className="section-kicker">{t('Continue browsing')}</span><h2>{t('Recently Viewed')}</h2></div></div>
                <div className="recent-grid">
                  {recentlyViewed.map((product) => (
                    <button key={product.id} onClick={() => openProduct(product)}>
                      <img src={product.image} alt={product.name} />
                      <span><strong>{product.name}</strong><b>{taka(product.price)}</b></span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
        </>
        )}

        {(view === 'cart' || view === 'checkout') && (
          <section className="container app-page cart-page">
            {view === 'cart' ? (
              <>
                <div className="page-heading"><button onClick={goHome}>← {t('Shopping')}</button><h1>{t('My Cart')} ({cart.length})</h1></div>
                {cart.length ? (
                  <div className="cart-layout">
                    <div className="cart-items">
                      {cart.map((item, index) => (
                        <div className="cart-row" key={`${item.id}-${index}`}>
                          <img src={item.image} alt={item.name} />
                          <div><h3>{item.name}</h3><span>{item.category}</span></div>
                          <strong>{taka(item.price)}</strong>
                          <button onClick={() => removeCartItem(index)}>{t('Remove')}</button>
                        </div>
                      ))}
                    </div>
                    <aside className="order-summary">
                      <h3>{t('Order Summary')}</h3>
                      <div><span>{t('Subtotal')}</span><strong>{taka(cartTotal)}</strong></div>
                      {couponApplied && <div className="coupon-discount"><span>{couponApplied.code} {t('discount')}</span><strong>-{taka(couponDiscount)}</strong></div>}
                      {bundleDiscount > 0 && <div className="coupon-discount"><span>{t('Bundle discount')}</span><strong>-{taka(bundleDiscount)}</strong></div>}
                      <div><span>{t('Delivery')}</span><strong>{deliveryFee ? taka(deliveryFee) : t('Free')}</strong></div>
                      <div className="coupon-box">
                        <input value={coupon} onChange={(event) => { setCoupon(event.target.value); setCouponApplied(null) }} placeholder={t('Coupon code')} />
                        <button type="button" onClick={applyCoupon}>{t('Apply')}</button>
                      </div>
                      {availableCoupons.map((item) => (
                        <button className="coupon-suggestion" type="button" key={item.code} onClick={() => setCoupon(item.code)}>
                          {item.code} · {item.discountPercent}% {t('off')}
                          {item.minimumSubtotal > 0 && ` ${t('over')} ${taka(item.minimumSubtotal)}`}
                        </button>
                      ))}
                      <div className="summary-total"><span>{t('Total')}</span><strong>{taka(orderTotal)}</strong></div>
                      <button className="primary-btn" onClick={() => setView('checkout')}>{t('Proceed to Checkout')}</button>
                    </aside>
                  </div>
                ) : <div className="empty-state">{t('Your cart is empty.')}</div>}
              </>
            ) : (
              <>
                <div className="page-heading"><button onClick={() => setView('cart')}>← {t('Cart')}</button><h1>{t('Checkout')}</h1></div>
                <div className="checkout-layout">
                  <form className="checkout-form" onSubmit={async (event) => {
                    event.preventDefault()
                    const form = new FormData(event.currentTarget)
                    const paymentMethod = requiresFullPayment
                      ? 'SSLCOMMERZ'
                      : String(form.get('payment') || 'Cash on Delivery')
                    const orderBody = {
                      customer: form.get('customer'),
                      email: form.get('email'),
                      phone: form.get('phone'),
                      address: form.get('address'),
                      deliveryArea: form.get('deliveryArea') || 'Other',
                      openBoxDelivery: digitalOnlyCart ? false : openBoxDelivery,
                      fulfillmentMethod: digitalOnlyCart ? 'digital' : fulfillmentMethod,
                      pickupPointId: fulfillmentMethod === 'pickup' ? pickupPointId : '',
                      deliveryDate: !digitalOnlyCart && fulfillmentMethod === 'delivery' ? deliveryDate : '',
                      deliveryWindow: !digitalOnlyCart && fulfillmentMethod === 'delivery' ? deliveryWindow : '',
                      paymentMethod,
                      items: cart,
                      offerIds: Object.fromEntries(cart.filter((product) => product.appliedOfferId).map((product) => [String(product.id), product.appliedOfferId])),
                      groupBuyIds: Object.fromEntries(cart.filter((product) => product.appliedGroupBuyId).map((product) => [String(product.id), product.appliedGroupBuyId])),
                      creatorSlug: getCreatorAttributionSlug(),
                      bundleIds: appliedBundles.map((bundle) => bundle.id),
                      couponCode: couponApplied?.code || '',
                      pointsToRedeem: usablePoints,
                      giftCardAmount: usableGiftCredit,
                      giftDetails: giftWrap ? {
                        wrap: true,
                        recipientName: giftRecipientName,
                        message: giftMessage,
                      } : null,
                    }
                    try {
                      const response = await fetch(
                        paymentMethod === 'SSLCOMMERZ' ? '/api/payments/sslcommerz/init' : '/api/orders',
                        {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
                        },
                        body: JSON.stringify(orderBody),
                      })
                      const data = await response.json()
                      if (!response.ok) throw new Error(data.message)
                      if (paymentMethod === 'SSLCOMMERZ') {
                        window.location.assign(data.gatewayUrl)
                        return
                      }
                      setToast(`${t('Order placed! Order ID:')} ${data.id}`)
                      setLastOrderId(data.id)
                      setTrackingPhone(String(form.get('phone')))
                      setTrackingOrder(data)
                      if (currentUser) setMyOrders((orders) => [data, ...orders])
                      if (loyaltyInfo) setLoyaltyInfo((info) => ({
                        ...info,
                        points: Math.max(0, info.points - usablePoints),
                        giftBalance: Math.max(0, info.giftBalance - usableGiftCredit),
                      }))
                      setProducts((items) => items.map((product) => {
                        const ordered = data.items.find((item) => item.id === product.id)
                        return ordered && Number.isFinite(product.stock)
                          ? { ...product, stock: product.stock - ordered.quantity }
                          : product
                      }))
                      setCart([])
                      setCartBundleIds([])
                      setCouponApplied(null)
                      setGiftWrap(false)
                      setGiftRecipientName('')
                      setGiftMessage('')
                      setFulfillmentMethod('delivery')
                      setPickupPointId('')
                      setOpenBoxDelivery(false)
                      setView('orders')
                    } catch (error) {
                      setToast(error.message)
                    }
                  }}>
                    <h3>{t(digitalOnlyCart ? 'Digital Delivery' : 'Delivery Information')}</h3>
                    {digitalOnlyCart && <p>{t('Digital codes are delivered to your account after SSLCOMMERZ confirms payment.')}</p>}
                    {!digitalOnlyCart && <label>{t('Fulfillment method')}<select value={fulfillmentMethod} onChange={(event) => {
                      setFulfillmentMethod(event.target.value)
                      if (event.target.value === 'pickup') setOpenBoxDelivery(false)
                    }}>
                      <option value="delivery">{t('Home delivery')}</option>
                      <option value="pickup">{t('Pickup point')}</option>
                    </select></label>}
                    {!digitalOnlyCart && fulfillmentMethod === 'pickup' && <label>{t('Choose a pickup point')}<select value={pickupPointId} onChange={(event) => setPickupPointId(event.target.value)} required>
                      <option value="">{t('Choose a pickup point')}</option>
                      {pickupPoints.map((point) => <option key={point.id} value={point.id}>{point.name} · {point.address}</option>)}
                    </select></label>}
                    {!digitalOnlyCart && fulfillmentMethod === 'delivery' && <>
                      <label>{t('Delivery area')}<select name="deliveryArea" value={checkoutDetails.deliveryArea || 'Other'} onChange={(event) => setCheckoutDetails((details) => ({ ...details, deliveryArea: event.target.value }))} required>
                        <option value="">{t('Choose a delivery area')}</option>
                        {(storeConfig.deliveryZones || []).map((zone) => <option key={zone.area} value={zone.area}>{zone.area} · {taka(zone.fee)}</option>)}
                      </select></label>
                      <label>{t('Delivery date')}<input type="date" min={getDeliveryDate(1)} max={getDeliveryDate(14)} value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} required /></label>
                      <label>{t('Delivery time slot')}<select value={deliveryWindow} onChange={(event) => setDeliveryWindow(event.target.value)} required>
                        <option value="">{t('Choose a delivery slot')}</option>
                        {deliveryWindows.map((window) => <option key={window} value={window}>{window}</option>)}
                      </select></label>
                    </>}
                    {!digitalOnlyCart && savedAddresses.length > 0 && <label>{t('Use a saved address')}<select value={selectedAddressId} onChange={(event) => {
                      const selectedAddress = savedAddresses.find((address) => address.id === event.target.value)
                      setSelectedAddressId(event.target.value)
                      if (selectedAddress) setCheckoutDetails({
                        customer: selectedAddress.name,
                        phone: selectedAddress.phone,
                        address: `${selectedAddress.street}, ${selectedAddress.city}${selectedAddress.postalCode ? ` ${selectedAddress.postalCode}` : ''}`,
                        email: currentUser?.email || '',
                        deliveryArea: (storeConfig.deliveryZones || []).some((zone) => zone.area.toLocaleLowerCase() === String(selectedAddress.city).toLocaleLowerCase())
                          ? selectedAddress.city
                          : 'Other',
                      })
                    }}>
                      <option value="">{t('Choose an address')}</option>
                      {savedAddresses.map((address) => <option key={address.id} value={address.id}>{address.name} · {address.street}</option>)}
                    </select></label>}
                    <label>{t('Full name')}<input name="customer" value={checkoutDetails.customer || currentUser?.name || ''} onChange={(event) => setCheckoutDetails((details) => ({ ...details, customer: event.target.value }))} required placeholder={t('Your name')} /></label>
                    <label>{t('Phone number')}<input name="phone" value={checkoutDetails.phone} onChange={(event) => setCheckoutDetails((details) => ({ ...details, phone: event.target.value }))} required placeholder="01XXXXXXXXX" /></label>
                    {!digitalOnlyCart && fulfillmentMethod === 'delivery' && <>
                      <label>{t('Delivery address')}<textarea name="address" value={checkoutDetails.address} onChange={(event) => setCheckoutDetails((details) => ({ ...details, address: event.target.value }))} required placeholder={t('House, street, area')} /></label>
                      {storeConfig.openBoxDeliveryEnabled !== false && <div className="gift-checkout">
                        <label><input type="checkbox" checked={openBoxDelivery} onChange={(event) => setOpenBoxDelivery(event.target.checked)} /> {t('Open-box delivery')}</label>
                        <p>{t('Open-box delivery lets you inspect the parcel before accepting it.')}</p>
                      </div>}
                    </>}
                    <div className="gift-checkout">
                      <label><input type="checkbox" checked={giftWrap} onChange={(event) => setGiftWrap(event.target.checked)} /> {t('Add gift wrap')}</label>
                      {giftWrap && <>
                        <label>{t('Recipient name (optional)')}<input value={giftRecipientName} onChange={(event) => setGiftRecipientName(event.target.value)} maxLength="100" /></label>
                        <label>{t('Gift message (optional)')}<textarea value={giftMessage} onChange={(event) => setGiftMessage(event.target.value)} maxLength="500" /></label>
                      </>}
                    </div>
                    <label>{t('Email')}<input name="email" type="email" value={checkoutDetails.email || currentUser?.email || ''} onChange={(event) => setCheckoutDetails((details) => ({ ...details, email: event.target.value }))} required={checkoutPaymentMethod === 'SSLCOMMERZ'} placeholder="you@example.com" /></label>
                    <label>{t('Payment method')}
                      <select name="payment" value={requiresFullPayment ? 'SSLCOMMERZ' : checkoutPaymentMethod} disabled={requiresFullPayment} onChange={(event) => setCheckoutPaymentMethod(event.target.value)}>
                        <option value="Cash on Delivery">{t('Cash on Delivery')}</option>
                        <option value="SSLCOMMERZ">{t('Online payment (SSLCOMMERZ sandbox)')}</option>
                      </select>
                    </label>
                    {requiresFullPayment && <p>{t('Pre-orders and digital products require full online payment at booking.')}</p>}
                    {currentUser?.role === 'customer' && loyaltyInfo && <div className="checkout-rewards">
                      <label>{t('Use points')} ({loyaltyInfo.points} {t('available')})<input type="number" min="0" max={Math.min(loyaltyInfo.points, eligibleRewardSubtotal)} value={pointsToRedeem} onChange={(event) => setPointsToRedeem(Number(event.target.value))} /></label>
                      <label>{t('Use gift card balance')} ({loyaltyInfo.giftBalance} BDT)<input type="number" min="0" max={Math.min(loyaltyInfo.giftBalance, Math.max(0, eligibleRewardSubtotal - usablePoints))} value={giftCardAmount} onChange={(event) => setGiftCardAmount(Number(event.target.value))} /></label>
                    </div>}
                    <p className="checkout-payment-note">{t('Displayed USD prices are estimates. All checkout and gateway charges are in BDT.')}</p>
                    <button className="primary-btn" type="submit">{t('Place Order')} · {taka(orderTotal)}</button>
                  </form>
                  <aside className="order-summary"><h3>{t('Payment')}</h3><div><span>{t('Items')}</span><strong>{cart.length}</strong></div>{bundleDiscount > 0 && <div className="coupon-discount"><span>{t('Bundle discount')}</span><strong>-{taka(bundleDiscount)}</strong></div>}<div><span>{t('Delivery')}</span><strong>{deliveryFee ? taka(deliveryFee) : t('Free')}</strong></div><div className="summary-total"><span>{t('Payable')}</span><strong>{taka(orderTotal)}</strong></div></aside>
                </div>
              </>
            )}
          </section>
        )}

        {view === 'wishlist' && (
          <section className="container app-page">
            <div className="page-heading">
              <button onClick={goHome}>← {t('Shopping')}</button>
              <h1>{t('My Wishlist')} ({wish.length})</h1>
              {wish.length > 0 && <button className="primary-btn" onClick={createWishlistShareLink} disabled={creatingWishlistLink}>{t('Share wishlist')}</button>}
            </div>
            {wishlistShareLink && (
              <div className="wishlist-share-link">
                <label>{t('Share wishlist')}<input value={wishlistShareLink} readOnly onFocus={(event) => event.target.select()} /></label>
                <button onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(wishlistShareLink)
                    setToast(t('Link copied'))
                  } catch {
                    setToast(t('Select and copy the share link'))
                  }
                }}>{t('Copy link')}</button>
              </div>
            )}
            {wish.length ? (
              <div className="product-grid wishlist-grid">
                {products.filter((product) => wish.includes(product.id)).map((product) => (
                  <article className="product-card" key={product.id} onClick={() => openProduct(product)}>
                    <div className="product-image">
                      <span className="discount">-{product.discount}%</span>
                      {product.sponsored && <span className="sponsored-badge">{t('Sponsored')}</span>}
                      <button className="wish-btn liked" onClick={(event) => { event.stopPropagation(); toggleWish(product.id) }} aria-label={t('Remove from wishlist')}>
                        <Icon name="heart" size={18} />
                      </button>
                      <img src={product.image} alt={product.name} />
                    </div>
                    <div className="product-info">
                      <span className="product-category">{categoryLabel(product.category)}</span>
                      <h3>{product.name}</h3>
                      <div className="rating"><span>★</span> {product.rating}</div>
                      <div className="price-row"><strong>{taka(product.price)}</strong><del>{taka(product.oldPrice)}</del></div>
                      <div className="product-purchase-actions">
                        <button className="add-cart" disabled={!isProductOrderable(product)} onClick={(event) => { event.stopPropagation(); addToCart(product) }}><Icon name="bag" size={17} /> {t('Add to Cart')}</button>
                        <button className="buy-now" disabled={!isProductOrderable(product)} onClick={(event) => { event.stopPropagation(); orderNow(product) }}>{t('Order Now')}</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">{t('Your wishlist is empty.')}</div>
            )}
          </section>
        )}

        {view === 'shared-wishlist' && (
          <section className="container app-page">
            <div className="page-heading"><button onClick={goHome}>← {t('Shopping')}</button><h1>{t('Shared wishlist')}</h1></div>
            {sharedWishlistError ? (
              <div className="empty-state">{t(sharedWishlistError)}</div>
            ) : sharedWishlist ? (
              sharedWishlist.products.length ? (
                <div className="product-grid wishlist-grid">
                  {sharedWishlist.products.map((product) => (
                    <article className="product-card" key={product.id} onClick={() => openProduct(product)}>
                      <div className="product-image"><img src={product.image} alt={product.name} /></div>
                      <div className="product-info">
                        <span className="product-category">{categoryLabel(product.category)}</span>
                        <h3>{product.name}</h3>
                        <div className="rating"><span>★</span> {product.rating}</div>
                        <div className="price-row"><strong>{taka(product.price)}</strong><del>{taka(product.oldPrice)}</del></div>
                        <div className="product-purchase-actions">
                          <button className="add-cart" disabled={!isProductOrderable(product)} onClick={(event) => { event.stopPropagation(); addToCart(product) }}><Icon name="bag" size={17} /> {t('Add to Cart')}</button>
                          <button className="buy-now" disabled={!isProductOrderable(product)} onClick={(event) => { event.stopPropagation(); orderNow(product) }}>{t('Order Now')}</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <div className="empty-state">{t('This shared wishlist has no available products.')}</div>
            ) : <div className="empty-state">{t('Loading shared wishlist...')}</div>}
          </section>
        )}

        {view === 'profile' && (
          <section className="container app-page">
            <div className="page-heading">
              <button onClick={goHome}>← {t('Shopping')}</button>
              <h1>{t('My Profile')}</h1>
              {currentUser && <button className="logout-button" onClick={logout}>{t('Logout')}</button>}
            </div>
            {currentUser ? (
              <div className="profile-grid">
                <div className="panel profile-card">
                  <div className="profile-avatar">{currentUser.name?.charAt(0).toUpperCase() || 'U'}</div>
                  <h2>{currentUser.name}</h2>
                  <p>{currentUser.email}</p>
                  <span className="profile-role">{roleLabel(currentUser.role)}</span>
                </div>
                <div className="panel profile-details">
                  <h3>{t('Personal information')}</h3>
                  <div><span>{t('Full name')}</span><strong>{currentUser.name}</strong></div>
                  <div><span>{t('Email address')}</span><strong>{currentUser.email}</strong></div>
                  <div><span>{t('Account type')}</span><strong>{roleLabel(currentUser.role)}</strong></div>
                  <div><span>{t('Member since')}</span><strong>{currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US') : '—'}</strong></div>
                  <div className="profile-actions">
                    <button className="primary-btn" onClick={() => setView('orders')}>{t('My Orders')}</button>
                    <button onClick={() => setView('wishlist')}>{t('My Wishlist')}</button>
                    <button onClick={() => { setFeatureTab('compare'); setView('features') }}>{t('More features')}</button>
                    {currentUser.role === 'admin' && <button onClick={() => setView('admin')}>{t('Admin Panel')}</button>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                {t('Please sign in to view your profile.')}
                <button className="primary-btn" onClick={openAccount}>{t('Login')}</button>
              </div>
            )}
          </section>
        )}

        {view === 'features' && (
          <section className="container app-page">
            <div className="page-heading">
              <button onClick={goHome}>← {t('Home')}</button>
              <h1>{t('Marketplace features')}</h1>
            </div>
            <MarketplaceFeatures
              key={featureTab}
              authToken={authToken}
              currentUser={currentUser}
              products={products}
              categories={categories}
              compareIds={compareIds}
              setCompareIds={setCompareIds}
              t={t}
              formatMoney={taka}
              initialTab={featureTab}
              initialSellerId={featureSellerId}
              onProductCreated={(product) => setProducts((items) => items.some((item) => item.id === product.id)
                ? items.map((item) => item.id === product.id ? product : item)
                : [...items, product])}
              onAddBundle={addBundleToCart}
              onAddSubscription={addSubscriptionToCart}
              onUseVoucher={(code) => {
                setCoupon(code)
                setCouponApplied(null)
                setView('cart')
              }}
              onCampaignsChanged={setCampaigns}
            />
          </section>
        )}

        {(view === 'seller' || view === 'admin') && (
          <section className={`container app-page dashboard-page${isAdminDashboard ? ' admin-dashboard-page' : ''}`}>
            <div className={`page-heading${isAdminDashboard ? ' admin-page-heading' : ''}`}>
              {!isAdminDashboard && <button onClick={goHome}>← {t('Home')}</button>}
              <div>
                <h1>{view === 'seller' ? t('Seller Dashboard') : t('Admin Dashboard')}</h1>
                {isAdminDashboard && <p>{t('Manage your marketplace from one place.')}</p>}
              </div>
              {view === 'admin' && currentUser?.role === 'admin' && <button className="logout-button" onClick={logout}>{t('Logout')}</button>}
            </div>
            {view === 'admin' && currentUser?.role !== 'admin' && (
              <div className="empty-state">{t('Access denied. Sign in with an admin account.')}</div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && (
              <nav className="admin-tabs" aria-label={t('Admin navigation')}>
                <span className="admin-nav-caption">{t('Workspace')}</span>
                {adminTabs.map((tab) => (
                  <button key={tab} className={adminTab === tab ? 'active' : ''} aria-current={adminTab === tab ? 'page' : undefined} onClick={() => setAdminTab(tab)}>
                    <span aria-hidden="true">{adminTabIcons[tab]}</span>{tabLabel(tab)}
                  </button>
                ))}
                <div className="admin-sidebar-account">
                  <span>{currentUser.name?.charAt(0).toUpperCase() || 'A'}</span>
                  <div><strong>{currentUser.name}</strong><small>{t('Administrator')}</small></div>
                </div>
              </nav>
            )}
            {isAdminDashboard ? (
              <div className="stat-grid admin-stat-grid">
                <article><span>{t('Total revenue')}</span><strong>{taka(totalRevenue)}</strong><small>{adminOrders.length} {t('recorded orders')}</small></article>
                <article><span>{t('Total orders')}</span><strong>{adminOrders.length}</strong><small>{t('Across the marketplace')}</small></article>
                <article><span>{t('Customers')}</span><strong>{adminUsers.filter((user) => user.role === 'customer').length}</strong><small>{t('Registered customers')}</small></article>
                <article><span>{t('Active products')}</span><strong>{dashboardProductCount}</strong><small>{t('Currently listed')}</small></article>
              </div>
            ) : (
              <div className="stat-grid">
                <article><span>{t('Gross sales')}</span><strong>{taka(sellerAnalytics?.grossSales ?? totalRevenue)}</strong><small>{dashboardOrders.length} {t('recorded orders')}</small></article>
                <article><span>{t('Orders')}</span><strong>{sellerAnalytics?.orderCount ?? dashboardOrders.length}</strong><small>{t('Current records')}</small></article>
                <article><span>{t('Products')}</span><strong>{sellerAnalytics?.productCount ?? dashboardProductCount}</strong><small>{dashboardProductCount} {t('active products')}</small></article>
              </div>
            )}
            {view === 'seller' && sellerAnalytics && <div className="seller-analytics-strip">
              <article><span>{t('Paid sales')}</span><strong>{taka(sellerAnalytics.paidSales)}</strong></article>
              <article><span>{t('Estimated commission on paid orders')}</span><strong>{taka(sellerAnalytics.estimatedCommission)}</strong></article>
              <article><span>{t('Low stock (5 or fewer)')}</span><strong>{sellerAnalytics.lowStockCount}</strong></article>
              <article><span>{t('Units sold')}</span><strong>{sellerAnalytics.unitsSold}</strong></article>
            </div>}
            {view === 'seller' && currentUser?.role === 'seller' && sellerWallet && (
              <div className="seller-finance-grid">
                <section className="panel seller-wallet-panel">
                  <div className="panel-heading"><h3>{t('Seller Wallet')}</h3></div>
                  <div className="seller-wallet-metrics">
                    <article><span>{t('Available balance')}</span><strong>{taka(sellerWallet.availableBalance)}</strong></article>
                    <article><span>{t('Lifetime earnings')}</span><strong>{taka(sellerWallet.lifetimeEarnings)}</strong></article>
                    <article><span>{t('Pending earnings')}</span><strong>{taka(sellerWallet.pendingEarnings)}</strong></article>
                    <article><span>{t('On hold for returns')}</span><strong>{taka(sellerWallet.heldAmount)}</strong></article>
                    <article><span>{t('Pending withdrawals')}</span><strong>{taka(sellerWallet.pendingPayoutAmount)}</strong></article>
                    <article><span>{t('Paid out')}</span><strong>{taka(sellerWallet.paidOutAmount)}</strong></article>
                  </div>
                  <p className="seller-payout-note">{t('Manual payouts only. BMS does not transfer funds automatically.')}</p>
                  <form className="seller-payout-form" onSubmit={requestSellerPayout}>
                    <h4>{t('Request withdrawal')}</h4>
                    <label>{t('Withdrawal amount')} (৳)<input name="amount" type="number" min="1" max={sellerWallet.availableBalance} step="1" required /></label>
                    <label>{t('Payout method')}<select name="method" defaultValue="bKash"><option value="bKash">bKash</option><option value="Nagad">Nagad</option><option value="Bank">Bank</option></select></label>
                    <label>{t('Account holder name')}<input name="accountName" required maxLength="100" /></label>
                    <label>{t('Account number / bank details')}<input name="accountNumber" required minLength="5" maxLength="100" /></label>
                    <button className="primary-btn" type="submit" disabled={sellerWallet.availableBalance < 1}>{t('Request withdrawal')}</button>
                  </form>
                </section>
                <section className="panel seller-transactions-panel">
                  <div className="panel-heading"><h3>{t('Recent transactions')}</h3></div>
                  {sellerWallet.transactions.slice(0, 10).map((transaction) => (
                    <div className="seller-transaction-row" key={transaction.id}>
                      <div><strong>{transaction.title}</strong><small>{new Date(transaction.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}</small></div>
                      <strong>{taka(transaction.amount)}</strong>
                      <span className={`payout-status ${statusToClass(transaction.status)}`}>{t(transaction.status)}</span>
                      {transaction.reference && <small>{t('Reference')}: {transaction.reference}</small>}
                      {transaction.note && <small>{t('Admin note')}: {transaction.note}</small>}
                    </div>
                  ))}
                  {!sellerWallet.transactions.length && <p className="empty-panel">{t('No wallet transactions yet.')}</p>}
                </section>
                <section className="panel seller-orders-panel">
                  <div className="panel-heading"><h3>{t('Seller orders')}</h3><span>{sellerOrders.length} {t('orders')}</span></div>
                  {sellerOrders.map((order) => {
                    const nextStatuses = {
                      Processing: ['Processing', 'Confirmed', 'Shipped'],
                      Confirmed: ['Confirmed', 'Shipped'],
                      Shipped: ['Shipped', 'Delivered'],
                      Delivered: ['Delivered'],
                    }[order.status] || [order.status]
                    return (
                      <article className="seller-order-card" key={order.id}>
                        <div className="seller-order-heading">
                          <strong>{order.orderId}</strong>
                          <span className={`payout-status ${statusToClass(order.paymentStatus)}`}>{t(order.paymentStatus)}</span>
                        </div>
                        <div className="seller-order-details">
                          <span>{order.customer} · {order.phone}</span>
                          <small>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</small>
                          <small>{order.address}</small>
                        </div>
                        <div className="seller-order-totals">
                          <span>{t('Gross subtotal')}: {taka(order.grossSubtotal)}</span>
                          <span>{t('Discount')}: {taka(order.discountAmount)}</span>
                          <span>{t('Delivery fee')}: {taka(order.deliveryFee)}</span>
                          <span>{t('Admin commission')}: {taka(order.commissionAmount)}</span>
                          <strong>{t('Seller earnings')}: {taka(order.sellerEarning)}</strong>
                          <strong>{t('Package total')}: {taka(order.total)}</strong>
                        </div>
                        <label>{t('Order status')}
                          <select value={order.status} onChange={(event) => updateSellerOrderStatus(order.orderId, event.target.value)}>
                            {nextStatuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}
                          </select>
                        </label>
                      </article>
                    )
                  })}
                  {!sellerOrders.length && <p className="empty-panel">{t('There are no seller orders yet.')}</p>}
                </section>
              </div>
            )}
            {adminTab === 'overview' && <div className="dashboard-grid">
              <div className="panel"><div className="panel-heading"><h3>{t(view === 'seller' ? 'Recent Orders' : 'Platform Overview')}</h3><button onClick={() => {
                if (view === 'seller') {
                  setFeatureTab('seller-products')
                  setView('features')
                } else {
                  setAdminTab('orders')
                }
              }}>{t(view === 'seller' ? 'Manage Products' : 'View all')}</button></div>
                {dashboardOrders.slice(0, 4).map((order) => (
                  <div className="table-row" key={order.id}><strong>{order.id}</strong><span>{order.status}</span><b>{taka(order.total)}</b></div>
                ))}
                {!dashboardOrders.length && <p className="empty-panel">{t('No orders have been placed yet.')}</p>}
              </div>
              {view === 'admin' && currentUser?.role === 'admin' && <div className="panel"><div className="panel-heading"><h3>{t('Quick Actions')}</h3></div>
                <div className="quick-actions">
                  <button onClick={() => { setAdminTab('products'); setProductFormOpen(true) }}>+ {t('Add Product')}</button>
                  <button onClick={() => setAdminTab('orders')}>{t('Manage Orders')}</button>
                  <button onClick={() => setAdminTab('settings')}>{t('Store Settings')}</button>
                  <button onClick={() => setAdminTab('chats')}>{t('Support Chat')}</button>
                  <button onClick={() => { setFeatureTab('campaigns-admin'); setView('features') }}>{t('Campaigns & vouchers')}</button>
                  <button onClick={() => { setFeatureTab('sponsored-admin'); setView('features') }}>{t('Sponsored listings')}</button>
                </div>
              </div>}
            </div>}
            {isAdminDashboard && adminTab === 'applications' && (
              <div className="panel admin-management seller-applications">
                <div className="panel-heading">
                  <h3>{t('Seller Requests')}</h3>
                  <span>{adminApplications.length} {t('Pending approval')}</span>
                </div>
                {adminApplications.map((application) => (
                  <article className="seller-application-row" key={application.id}>
                    <div className="seller-application-details">
                      <strong>{application.shopName}</strong>
                      <span>{application.name}</span>
                      <small>{[application.email, application.contactPhone || application.phone].filter(Boolean).join(' · ')}</small>
                      <small>{application.shopAddress}</small>
                      <small>{t('KYC document')}: {t(application.kycType === 'nid' ? 'NID' : 'Trade license')} · {t(application.kycStatus || 'Pending')}</small>
                      <small>{new Date(application.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}</small>
                    </div>
                    <div className="seller-application-actions">
                      <button type="button" onClick={() => viewSellerKyc(application.id)}>{t('View private KYC')}</button>
                      <button type="button" className="seller-approve-button" onClick={() => reviewSellerApplication(application.id, 'approved')}>{t('Approve')}</button>
                      <button type="button" className="seller-reject-button" onClick={() => reviewSellerApplication(application.id, 'rejected')}>{t('Reject')}</button>
                    </div>
                  </article>
                ))}
                {!adminApplications.length && <p className="empty-panel">{t('No pending seller applications.')}</p>}
              </div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'users' && (
              <div className="panel admin-management">
                <div className="panel-heading">
                  <h3>{t('User Management')}</h3>
                  <span>{adminUsers.length} {t('users')}</span>
                  <button type="button" onClick={() => setAdminUserFormOpen((open) => !open)}>+ {t('Register Account')}</button>
                </div>
                {adminUserFormOpen && (
                  <form className="admin-create-form" onSubmit={async (event) => {
                    event.preventDefault()
                    const formElement = event.currentTarget
                    const form = new FormData(formElement)
                    try {
                      const response = await fetch('/api/admin/users', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
                        body: JSON.stringify({
                          name: form.get('name'),
                          email: form.get('email'),
                          password: form.get('password'),
                          role: form.get('role'),
                        }),
                      })
                      const data = await response.json()
                      if (!response.ok) throw new Error(data.message)
                      setAdminUsers((users) => [...users, data])
                      setAdminUserFormOpen(false)
                      formElement.reset()
                      setToast(`${t(roleLabel(data.role))} ${t('Account registered')}`)
                    } catch (error) {
                      setToast(error.message)
                    }
                  }}>
                    <label>{t('Full name')}<input name="name" required /></label>
                    <label>{t('Email')}<input name="email" type="email" required /></label>
                    <label>{t('Password')}<input name="password" type="password" minLength="8" required /></label>
                    <label>{t('Role')}<select name="role" defaultValue="admin"><option value="admin">{t('Admin')}</option><option value="seller">{t('Seller')}</option><option value="customer">{t('Customer')}</option></select></label>
                    <button className="primary-btn" type="submit">{t('Register')}</button>
                  </form>
                )}
                {adminUsers.map((user) => (
                  <div className="admin-user-row" key={user.id}>
                    <div><strong>{user.name}</strong><small>{user.email}</small></div>
                    <span className={`role-badge ${user.role}`}>{roleLabel(user.role)}</span>
                    <span className={user.status === 'Active' ? 'status-active' : 'status-blocked'}>{t(user.status)}</span>
                    {user.role === 'seller' && user.approvalStatus === 'pending' ? (
                      <button onClick={() => setAdminTab('applications')}>{t('Review application')}</button>
                    ) : user.role !== 'admin' ? (
                      <button onClick={() => toggleAccountStatus(user)}>{t(user.status === 'Active' ? 'Block' : 'Activate')}</button>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'vendors' && (
              <div className="panel admin-management vendor-management">
                <div className="panel-heading"><h3>{t('Vendor management')}</h3><span>{adminVendors.length} {t('Sellers')}</span></div>
                {adminVendors.map((vendor) => (
                  <article className="vendor-management-card" key={vendor.id}>
                    <div className="vendor-heading">
                      <div><strong>{vendor.name}</strong><small>{vendor.email}</small></div>
                      <span className={vendor.status === 'Active' ? 'status-active' : 'status-blocked'}>{t(vendor.status)}</span>
                    </div>
                    <div className="vendor-metrics">
                      <span>{vendor.productCount} {t('products')}</span>
                      <span>{vendor.orderCount} {t('orders')}</span>
                      <span>{t('Paid sales')}: {taka(vendor.paidSales)}</span>
                      <span>{t('Est. commission')}: {taka(vendor.estimatedCommission)}</span>
                    </div>
                    <form className="vendor-commission-form" onSubmit={(event) => {
                      event.preventDefault()
                      const commissionPercent = Number(new FormData(event.currentTarget).get('commissionPercent'))
                      updateVendor(vendor.id, { commissionPercent })
                    }}>
                      <label>{t('Commission rate')} (%)<input name="commissionPercent" type="number" min="0" max="30" step="0.1" defaultValue={vendor.commissionPercent} required /></label>
                      <button className="primary-btn" type="submit">{t('Save rate')}</button>
                      <button type="button" onClick={() => updateVendor(vendor.id, { status: vendor.status === 'Active' ? 'Blocked' : 'Active' })}>
                        {t(vendor.status === 'Active' ? 'Block seller' : 'Activate seller')}
                      </button>
                      <button type="button" onClick={() => updateVendor(vendor.id, { mallVerified: !vendor.mallVerified })}>
                        {t(vendor.mallVerified ? 'Remove BMS Mall verification' : 'Verify for BMS Mall')}
                      </button>
                    </form>
                  </article>
                ))}
                {!adminVendors.length && <p className="empty-panel">{t('No seller accounts are registered yet.')}</p>}
                <p>{t('Payouts are manual; transfer funds outside BMS.')}</p>
              </div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'orders' && (
              <div className="panel admin-management">
                <div className="panel-heading"><h3>{t('Order Management')}</h3><span>{adminOrders.length} {t('orders')}</span></div>
                <p>{t('Risk indicators use BMS history only and never auto-block an order.')}</p>
                {adminOrders.map((order) => (
                  <div className="admin-order-row" key={order.id}>
                    <div>
                      <strong>{order.id}</strong><small>{order.customer}</small>
                      {order.fraudRisk && <small>{t('COD risk')}: {t(order.fraudRisk.level)} ({order.fraudRisk.score}/100){order.fraudRisk.reasons.length ? ` · ${order.fraudRisk.reasons.join('; ')}` : ''}</small>}
                    </div>
                    <strong>{taka(order.total)}</strong>
                    <select value={order.status} onChange={(event) => updateAdminOrderStatus(order.id, event.target.value)}>
                      <option value="Processing">{t('Processing')}</option><option value="Confirmed">{t('Confirmed')}</option><option value="Shipped">{t('Shipped')}</option><option value="Delivered">{t('Delivered')}</option><option value="Cancelled">{t('Cancelled')}</option>
                    </select>
                    <div className="admin-order-payment">
                      <span>{t('Payment status')}: {t(order.paymentStatus)}</span>
                      {order.fulfillmentMethod === 'delivery' && (
                        <div className="admin-courier-management">
                          {order.courier?.provider === 'Steadfast' ? (
                            <>
                              <small>Steadfast · {order.courier.status}</small>
                              <small>{t('Tracking code')}: {order.courier.trackingCode}</small>
                              <button type="button" disabled={courierBusyOrders[order.id]} onClick={() => updateOrderCourier(order.id, 'status')}>
                                {t(courierBusyOrders[order.id] ? 'Updating…' : 'Refresh courier status')}
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={courierBusyOrders[order.id] || !['Processing', 'Confirmed'].includes(order.status)}
                              onClick={() => updateOrderCourier(order.id, 'book')}
                            >
                              {t(courierBusyOrders[order.id] ? 'Booking…' : 'Book Steadfast courier')}
                            </button>
                          )}
                        </div>
                      )}
                      {order.subOrders?.length > 1 && order.subOrders.map((subOrder) => (
                        <div className="admin-package-payment" key={subOrder.id}>
                          <span>{adminUsers.find((user) => user.id === subOrder.sellerId)?.name || `${t('Seller')} #${subOrder.sellerId}`}: {t(subOrder.status)} · {t(subOrder.paymentStatus)}</span>
                          {order.paymentMethod === 'Cash on Delivery' && subOrder.status === 'Delivered' && subOrder.paymentStatus !== 'Paid' && (
                            <button type="button" onClick={() => confirmCashPayment(order.id, subOrder.sellerId)}>{t('Mark cash paid')}</button>
                          )}
                        </div>
                      ))}
                      {order.paymentMethod === 'Cash on Delivery' && order.status === 'Delivered' && order.paymentStatus !== 'Paid' && (order.subOrders?.length || 0) <= 1 && (
                        <button type="button" onClick={() => confirmCashPayment(order.id)}>{t('Mark cash paid')}</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'payouts' && (
              <div className="panel admin-management payout-management">
                <div className="panel-heading">
                  <h3>{t('Payout Requests')}</h3>
                  <span>{adminPayouts.filter((payout) => payout.status === 'Pending').length} {t('Pending')}</span>
                </div>
                <p className="seller-payout-note">{t('Manual payout review')}</p>
                {adminPayouts.map((payout) => (
                  <article className="admin-payout-row" key={payout.id}>
                    <div className="admin-payout-details">
                      <strong>{payout.sellerName} · {taka(payout.amount)}</strong>
                      <span>{payout.method} · {payout.accountName}</span>
                      <small className="payout-destination">{payout.accountNumber}</small>
                      <small>{new Date(payout.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}</small>
                      {payout.reference && <small>{t('Reference')}: {payout.reference}</small>}
                    </div>
                    <span className={`payout-status ${statusToClass(payout.status)}`}>{t(payout.status)}</span>
                    {payout.status === 'Pending' && (
                      <div className="admin-payout-actions">
                        <button type="button" className="seller-approve-button" onClick={() => updateAdminPayoutStatus(payout.id, 'Paid')}>{t('Mark as paid')}</button>
                        <button type="button" className="seller-reject-button" onClick={() => updateAdminPayoutStatus(payout.id, 'Rejected')}>{t('Reject request')}</button>
                      </div>
                    )}
                  </article>
                ))}
                {!adminPayouts.length && <p className="empty-panel">{t('No payout requests.')}</p>}
              </div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'products' && (
              <div className="panel admin-management">
                <div className="panel-heading"><h3>{t('Product Management')}</h3><span>{adminFilteredProducts.length} {t('products')}</span><button onClick={() => setProductFormOpen((open) => !open)}>+ {t('Add Product')}</button></div>
                {productFormOpen && (
                  <form className="admin-create-form product-create-form" onSubmit={createAdminProduct}>
                    <label>{t('Product name')}<input name="name" required maxLength="150" /></label>
                    <label>{t('Category')}<input name="category" list="admin-product-categories" required defaultValue={categories[0]?.name || ''} /></label>
                    <datalist id="admin-product-categories">{categories.map((category) => <option key={category.name} value={category.name}>{categoryLabel(category.name)}</option>)}</datalist>
                    <label>{t('Price')} (৳)<input name="price" type="number" min="1" required /></label>
                    <label>{t('Old price')} (৳)<input name="oldPrice" type="number" min="1" required /></label>
                    <label>{t('Stock')}<input name="stock" type="number" min="0" step="1" required /></label>
                    <label>{t('Image URL')}<input name="image" type="url" placeholder="https://..." /></label>
                    <ImageUploadField t={t} value={adminProductImageDataUrl} onChange={setAdminProductImageDataUrl} />
                    <details className="product-feature-settings">
                      <summary>{t('Advanced product features')}</summary>
                      <label className="maintenance-toggle"><input name="preOrderEnabled" type="checkbox" /> {t('Enable full-payment pre-orders')}</label>
                      <label>{t('Pre-order limit')}<input name="preOrderLimit" type="number" min="1" max="10000" /></label>
                      <label>{t('Expected release date')}<input name="preOrderReleaseDate" type="date" /></label>
                      <label className="maintenance-toggle"><input name="digital" type="checkbox" /> {t('Digital product (single-use codes)')}</label>
                      <label>{t('Product video URL')}<input name="videoUrl" type="url" /></label>
                      <label>{t('360° gallery image URLs (one per line)')}<textarea name="galleryImages" rows="4" /></label>
                      <label>{t('Size chart JSON')}<textarea name="sizeChart" rows="5" defaultValue="[]" /></label>
                      <label className="maintenance-toggle"><input name="makeOfferEnabled" type="checkbox" /> {t('Allow customer offers')}</label>
                      <label className="maintenance-toggle"><input name="groupBuyEnabled" type="checkbox" /> {t('Allow group buys')}</label>
                    </details>
                    {adminProductFormErrors.length > 0 && (
                      <div className="product-form-errors" role="alert">
                        <strong>{t('Please correct the following before saving:')}</strong>
                        <ul>{adminProductFormErrors.map((error, index) => <li key={`${error.field}-${index}`}>{t(error.message)}</li>)}</ul>
                      </div>
                    )}
                    <button className="primary-btn" type="submit">{t('Save Product')}</button>
                  </form>
                )}
                {adminFilteredProducts.map((product) => (
                  <div className="admin-product-row" key={product.id}>
                    <img src={product.image} alt={product.name} />
                    <div><strong>{product.name}</strong><small>{categoryLabel(product.category)}</small></div>
                    <strong>{taka(product.price)}</strong>
                    <span>{product.stock || 0} {t('in stock')}</span>
                    <button onClick={async () => {
                      try {
                        const response = await fetch(`/api/admin/products/${product.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${authToken}` },
                        })
                        if (!response.ok) {
                          const data = await response.json()
                          throw new Error(data.message)
                        }
                        setProducts((items) => items.filter((item) => item.id !== product.id))
                        setToast(t('Product removed'))
                      } catch (error) {
                        setToast(error.message)
                      }
                    }}>{t('Delete')}</button>
                  </div>
                ))}
                {!adminFilteredProducts.length && <p className="empty-panel">{t('No products found for this search.')}</p>}
              </div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'settings' && adminSettings && (
              <form className="panel store-settings-form" onSubmit={saveStoreSettings}>
                <div className="panel-heading"><h3>{t('Store Settings')}</h3><span>{t('Changes are saved to the BMS API')}</span></div>
                <div className="settings-fields">
                  <label>{t('Store name')}<input name="storeName" required defaultValue={adminSettings.storeName} /></label>
                  <label>{t('Support email')}<input name="supportEmail" type="email" required defaultValue={adminSettings.supportEmail} /></label>
                  <label>{t('Support phone')}<input name="supportPhone" defaultValue={adminSettings.supportPhone} /></label>
                  <label>{t('Delivery fee')} (৳)<input name="deliveryFee" type="number" min="0" required defaultValue={adminSettings.deliveryFee} /></label>
                  <label>{t('Free delivery from')} (৳)<input name="freeDeliveryMinimum" type="number" min="0" required defaultValue={adminSettings.freeDeliveryMinimum} /></label>
                  <label>{t('Sponsored listing price per day')} (৳)<input name="sponsoredListingRatePerDay" type="number" min="1" max="100000" required defaultValue={adminSettings.sponsoredListingRatePerDay || 100} /></label>
                  <label className="maintenance-toggle"><input name="openBoxDeliveryEnabled" type="checkbox" defaultChecked={adminSettings.openBoxDeliveryEnabled !== false} /> {t('Open-box delivery')}</label>
                  <label className="maintenance-toggle"><input name="maintenanceMode" type="checkbox" defaultChecked={adminSettings.maintenanceMode} /> {t('Maintenance mode')}</label>
                </div>
                <StoreSettingsEditors adminSettings={adminSettings} t={t} />
                <button className="primary-btn settings-save" type="submit">{t('Save Settings')}</button>
              </form>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'settings' && !adminSettings && (
              <div className="empty-state">{t('Loading store settings…')}</div>
            )}
            {view === 'admin' && currentUser?.role === 'admin' && adminTab === 'chats' && (
              <div className="panel admin-chat">
                <div className="panel-heading"><h3>{t('Support conversations')}</h3><span>{adminChats.length} {t('conversations')}</span></div>
                <div className="admin-chat-layout">
                  <div className="conversation-list">
                    {adminChats.map((conversation) => (
                      <button key={conversation.id} className={selectedAdminChat === conversation.id ? 'selected' : ''} onClick={() => setSelectedAdminChat(conversation.id)}>
                        <strong>{conversation.customer}</strong>
                        {conversation.escalated && <small>{t(conversation.status || 'Waiting for support')}</small>}
                        <small>{conversation.messages.at(-1)?.text || t('No messages')}</small>
                      </button>
                    ))}
                    {!adminChats.length && <p>{t('No customer chats yet.')}</p>}
                  </div>
                  <div className="admin-chat-thread">
                    {adminChats.find((conversation) => conversation.id === selectedAdminChat) ? (
                      <>
                        <div className="thread-messages">
                          {adminChats.find((conversation) => conversation.id === selectedAdminChat).messages.map((message) => (
                            <div key={message.id} className={`thread-message ${message.sender === 'bot' ? 'support' : message.sender}`}>{message.sender === 'bot' && <strong>{t('BMS Help Bot')}: </strong>}{message.text}</div>
                          ))}
                        </div>
                        <form onSubmit={sendAdminChatReply}>
                          <input value={adminReplyDraft} onChange={(event) => setAdminReplyDraft(event.target.value)} placeholder={t('Write a reply…')} />
                          <button type="submit">{t('Send')}</button>
                        </form>
                      </>
                    ) : <p>{t('Select a conversation to reply.')}</p>}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {view === 'orders' && (
          <section className="container app-page">
            <div className="page-heading"><button onClick={goHome}>← {t('Home')}</button><h1>{t('Track My Order')}</h1></div>
            <form className="tracking-panel" onSubmit={trackOrder}>
              <label>{t('Order ID')}<input name="orderId" value={lastOrderId} onChange={(event) => setLastOrderId(event.target.value)} placeholder="BMS-ABC123" required /></label>
              <label>{t('Phone number')}<input name="phone" value={trackingPhone} onChange={(event) => setTrackingPhone(event.target.value)} placeholder={t('Phone used at checkout')} required /></label>
              <button className="primary-btn" type="submit">{t('Track Order')}</button>
              {trackingError && <p className="tracking-error">{trackingError}</p>}
              {trackingOrder && (
                <>
                  <div className="tracking-result">
                    <strong>{trackingOrder.id}</strong>
                    <span>{trackingOrder.status}</span>
                    <b>{taka(trackingOrder.total)}</b>
                  </div>
                  <div className="tracking-steps">
                    {orderStatusSteps.map((status, index) => (
                      <span key={status} className={index <= trackingStep ? 'done' : ''}>{t(status)}</span>
                    ))}
                  </div>
                  {trackingOrder.status === 'Cancelled' && <p>{t('Cancelled')}</p>}
                  {trackingOrder.deliverySlot && <p>{t('Delivery slot')}: {new Date(`${trackingOrder.deliverySlot.date}T00:00:00`).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')} · {trackingOrder.deliverySlot.window}</p>}
                  {trackingOrder.courier?.trackingCode && <p>{trackingOrder.courier.provider} · {t('Tracking code')}: <strong>{trackingOrder.courier.trackingCode}</strong> · {trackingOrder.courier.status}</p>}
                  <ol className="tracking-history">
                    {[...(trackingOrder.statusHistory || [])].reverse().map((entry, index) => (
                      <li key={`${entry.status}-${entry.createdAt}-${index}`}>
                        <strong>{t(entry.status)}</strong>
                        <time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}</time>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </form>
            {currentUser && (
              <div className="order-history">
                <h3>{t('My Order History')}</h3>
                {myOrders.map((order) => (
                  <div className="history-row" key={order.id}>
                    <div>
                      <strong>{order.id}</strong>
                      <small>{t('Placed')} {new Date(order.createdAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}</small>
                      {order.deliverySlot && <small>{t('Delivery slot')}: {new Date(`${order.deliverySlot.date}T00:00:00`).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')} · {order.deliverySlot.window}</small>}
                    </div>
                    <span className={`status-${statusToClass(order.status)}`}>{t(order.status)}</span>
                    <strong>{taka(order.total)}</strong>
                    <button onClick={() => downloadInvoice(order)}>{t('Invoice')}</button>
                    {currentUser?.role === 'customer' && order.paymentStatus === 'Paid' &&
                      order.items?.some((item) => item.digital) && (
                        <button onClick={() => loadDigitalDelivery(order.id)}>{t('View digital delivery')}</button>
                      )}
                  </div>
                ))}
                {!myOrders.length && <p className="order-history-empty">{t('No orders on this account yet.')}</p>}
                {digitalDelivery && (
                  <section className="digital-delivery-panel">
                    <h3>{t('Digital delivery')} · {digitalDelivery.orderId}</h3>
                    {digitalDelivery.codes.map((item, index) => (
                      <article key={`${item.product}-${index}`}><strong>{item.product}</strong><code>{item.code}</code></article>
                    ))}
                  </section>
                )}
              </div>
            )}
          </section>
        )}
        {socialProofPurchases.length > 0 && !isAdminDashboard && (
          <aside className="live-sales-popup" aria-live="polite">
            <span aria-hidden="true">✓</span>
            <div>
              <strong>{t('Recently delivered and paid')}</strong>
              <small>{socialProofPurchases[socialProofIndex]?.productName} · {socialProofPurchases[socialProofIndex]?.area || t('Bangladesh')}</small>
            </div>
          </aside>
        )}
      </main>

      {selectedTrustInfo && (
        <div
          className="trust-info-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedTrustInfo(null)
          }}
        >
          <section className="trust-info-dialog" role="dialog" aria-modal="true" aria-labelledby="trust-info-title">
            <button className="trust-info-close" aria-label={t('Close')} autoFocus onClick={() => setSelectedTrustInfo(null)}>×</button>
            <span className="trust-info-icon" aria-hidden="true">{selectedTrustInfo.icon}</span>
            <h2 id="trust-info-title">{t(selectedTrustInfo.title)}</h2>
            <p>{t(selectedTrustInfo.detail)}</p>
          </section>
        </div>
      )}

      {showMobileNav && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <button className={view === 'home' ? 'active' : ''} aria-current={view === 'home' ? 'page' : undefined} onClick={goHome}><span>⌂</span>{t('Home')}</button>
          <button onClick={() => {
            setView('home')
            window.setTimeout(() => document.querySelector('.search-wrap input')?.focus(), 0)
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
          }}><Icon name="search" size={19} />{t('Search')}</button>
          <button className={view === 'wishlist' ? 'active' : ''} aria-current={view === 'wishlist' ? 'page' : undefined} onClick={() => setView('wishlist')}><Icon name="heart" size={19} />{t('Wishlist')}{wish.length > 0 && <b>{wish.length}</b>}</button>
          <button className={view === 'cart' || view === 'checkout' ? 'active mobile-cart' : 'mobile-cart'} aria-current={view === 'cart' || view === 'checkout' ? 'page' : undefined} onClick={() => setView('cart')}><Icon name="bag" size={19} />{t('Cart')}{cart.length > 0 && <b>{cart.length}</b>}</button>
          <button className={view === 'profile' ? 'active' : ''} aria-current={view === 'profile' ? 'page' : undefined} onClick={openAccount}><Icon name="user" size={19} />{t('Account')}</button>
        </nav>
      )}

      <button
        ref={chatLauncherRef}
        className="chat-launcher"
        style={chatPosition ? { left: chatPosition.left, top: chatPosition.top, right: 'auto', bottom: 'auto' } : undefined}
        onClick={() => {
          if (suppressChatClickRef.current) return
          if (isAdminDashboard) {
            setChatOpen(false)
            setAdminTab('chats')
            window.requestAnimationFrame(() => document.querySelector('.admin-chat')?.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
              block: 'start',
            }))
            return
          }
          setChatOpen((open) => !open)
        }}
        onPointerDown={handleChatPointerDown}
        onPointerMove={handleChatPointerMove}
        onPointerUp={handleChatPointerEnd}
        onPointerCancel={handleChatPointerEnd}
        onLostPointerCapture={handleChatPointerEnd}
        onKeyDown={handleChatKeyDown}
        aria-label={t(isAdminDashboard ? 'Support Chat' : 'Open chat')}
        aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
        title={t(isAdminDashboard ? 'Support Chat' : 'Drag to move the chat button. Use arrow keys to reposition.')}
      >
        <span>💬</span><b>{t('Chat')}</b>
      </button>

      {chatOpen && (
        <div className="chat-panel" style={chatPanelStyle}>
          <div className="chat-header"><div><strong>{t('BMS Help Bot')}</strong><small><i /> {t('Automated help is active')}</small></div><button onClick={() => setChatOpen(false)}>×</button></div>
          <div className="chat-messages">
            <div className="support-message">{t('Chat with our support bot about orders, delivery, returns, payments, or products.')}</div>
            {chatMessages.map((message) => (
              <div key={message.id} className={`chat-message ${message.sender === 'bot' ? 'support' : message.sender}`}>{message.sender === 'bot' && <strong>{t('BMS Help Bot')}: </strong>}{message.text}</div>
            ))}
            {!chatEscalated && chatMessages.length > 0 && <button className="chat-escalate" type="button" onClick={requestHumanSupport}>{t('Talk to human support')}</button>}
            {chatEscalated && <div className="chat-ticket-status">{t('Waiting for support')}</div>}
            <form onSubmit={sendChatMessage}>
              <input value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} placeholder={t('Write your message…')} maxLength="1000" />
              <button type="submit" disabled={!chatDraft.trim()}>{t('Send')}</button>
            </form>
          </div>
        </div>
      )}

      <footer className={isAdminDashboard ? 'admin-hidden' : ''}>
        <div className="container footer-inner">
          <div className="footer-grid">
            <div>
              <div className="footer-brand"><img className="brand-logo" src="/bms-logo.jpg" alt="BMS" /></div>
              <p>{t('Bangladesh’s trusted online marketplace. Shop securely with fast delivery and easy returns.')}</p>
            </div>
            <div><h4>{t('Customer Care')}</h4><button onClick={() => setView('orders')}>{t('Track Order')}</button><a href={`mailto:${storeConfig.supportEmail}`}>{storeConfig.supportEmail}</a><a href={`tel:${storeConfig.supportPhone}`}>{storeConfig.supportPhone}</a></div>
            <div><h4>{t('Sell on BMS')}</h4><button onClick={() => openProtectedPanel('seller')}>{t('Seller Center')}</button><button onClick={openSellerSignup}>{t('Become a Seller')}</button><a href="/pages/seller-policy" onClick={(event) => navigateToInformationPage('seller-policy', event)}>{t('Seller Policy')}</a></div>
            <div><h4>{t('About BMS')}</h4><a href="/pages/about-us" onClick={(event) => navigateToInformationPage('about-us', event)}>{t('About Us')}</a><a href="/pages/careers" onClick={(event) => navigateToInformationPage('careers', event)}>{t('Careers')}</a><a href="/pages/terms-privacy" onClick={(event) => navigateToInformationPage('terms-privacy', event)}>{t('Terms & Privacy')}</a></div>
          </div>
          <div className="footer-bottom"><span>© {currentYear} BMS Marketplace</span><div className="footer-links"><button onClick={() => selectLanguage('bn')}>বাংলা</button><button onClick={() => selectLanguage('en')}>English</button></div></div>
        </div>
      </footer>

      {selectedProduct && (
        <div className="modal-backdrop" onMouseDown={() => setSelectedProduct(null)}>
          <div className="product-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)} aria-label={t('Close')}>×</button>
            <div className="product-gallery">
              <div className="product-gallery-main">
                <img src={selectedProductGallery[selectedGalleryIndex] || selectedProduct.image} alt={selectedProduct.name} />
                {selectedProductGallery.length > 1 && <>
                  <button type="button" aria-label={t('Previous product image')} onClick={() => setSelectedGalleryIndex((index) => (index + selectedProductGallery.length - 1) % selectedProductGallery.length)}>‹</button>
                  <button type="button" aria-label={t('Next product image')} onClick={() => setSelectedGalleryIndex((index) => (index + 1) % selectedProductGallery.length)}>›</button>
                </>}
              </div>
              {selectedProductGallery.length > 1 && <div className="product-gallery-thumbnails">
                {selectedProductGallery.map((image, index) => (
                  <button key={`${image}-${index}`} type="button" className={index === selectedGalleryIndex ? 'selected' : ''} onClick={() => setSelectedGalleryIndex(index)}>
                    <img src={image} alt={`${selectedProduct.name} view ${index + 1}`} />
                  </button>
                ))}
              </div>}
              {selectedProduct.videoUrl && <video controls preload="metadata" src={selectedProduct.videoUrl}>{t('Your browser does not support product video.')}</video>}
            </div>
            <div className="modal-info">
              <span>{categoryLabel(selectedProduct.category)}</span>
              <h2>{selectedProduct.name}</h2>
              <div className="rating"><span>★</span> {selectedProduct.rating} · {productReviews.length} {t('Reviews')}</div>
              {selectedProduct.sellerId && <button className="text-button" onClick={() => {
                setSelectedProduct(null)
                setFeatureTab('sellers')
                setView('features')
              }}>{t('Sold by')} {selectedProduct.sellerName || t('Seller')} · ★ {selectedProduct.sellerRating || t('New seller')}{selectedProduct.sellerMallVerified && ` · ${t('BMS Mall')}`}</button>}
              {selectedProduct.sellerId && currentUser?.role === 'customer' && <button className="text-button" onClick={() => {
                setSelectedProduct(null)
                setFeatureSellerId(String(selectedProduct.sellerId))
                setFeatureTab('seller-chat')
                setView('features')
              }}>{t('Chat with seller')}</button>}
              <div className="modal-price"><strong>{taka(selectedProduct.price)}</strong><del>{taka(selectedProduct.oldPrice)}</del><b>-{selectedProduct.discount}%</b></div>
              <p>{selectedProduct.description || t('Premium quality, fast delivery and 7-day easy return available across Bangladesh.')}</p>
              {selectedProduct.preOrderEnabled && <div className="preorder-notice">
                <strong>{t('Pre-order')}</strong>
                <span>{t('Full online payment is required to reserve this item.')}</span>
                {selectedProduct.preOrderReleaseDate && <span>{t('Expected release')}: {selectedProduct.preOrderReleaseDate}</span>}
                <span>{selectedProduct.preOrderAvailable} {t('pre-order slots remaining')}</span>
              </div>}
              {selectedProduct.digital && <div className="preorder-notice">
                <strong>{t('Digital product')}</strong>
                <span>{t('A single-use code is delivered to your account after payment.')}</span>
              </div>}
              {selectedProduct.sizeChart?.length > 0 && <form className="product-size-recommender" onSubmit={(event) => event.preventDefault()}>
                <h3>{t('Smart size suggestion')}</h3>
                <label>{t('Height (cm)')}<input type="number" min="80" max="230" value={sizeHeightInput} onChange={(event) => setSizeHeightInput(event.target.value)} required /></label>
                <label>{t('Weight (kg)')}<input type="number" min="20" max="250" value={sizeWeightInput} onChange={(event) => setSizeWeightInput(event.target.value)} required /></label>
                {recommendedSize
                  ? <p>{t('Suggested size')}: <strong>{recommendedSize.size}</strong> · {t('Based on the seller size chart; fit may vary.')}</p>
                  : sizeHeightInput && sizeWeightInput && <p>{t('No size range matches those measurements; check the seller chart.')}</p>}
              </form>}
              <div className="variant-box">
                <span>{t('Option')}</span>
                <div>
                  {['Standard', 'Premium', 'Bundle'].map((variant) => (
                    <button key={variant} className={selectedVariant === variant ? 'selected' : ''} onClick={() => setSelectedVariant(variant)}>{t(variant)}</button>
                  ))}
                </div>
              </div>
              <div className="product-review-list">
                <h3>{t('Customer reviews')}</h3>
                {productReviews.map((review) => (
                  <article key={review.id}>
                    <strong>{review.customerName} · {'★'.repeat(review.rating)}</strong>
                    <span>{review.verifiedPurchase && t('Verified purchase')}</span>
                    <p>{review.comment}</p>
                    {review.image && <img className="review-image" src={review.image} alt={t('Review photo (optional)')} />}
                  </article>
                ))}
                {!productReviews.length && <p>{t('No reviews yet.')}</p>}
                {canReviewSelectedProduct && !hasReviewedSelectedProduct && (
                  <form className="feature-form" onSubmit={submitProductReview}>
                    <label>{t('Your rating')}<select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))}>
                      {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} ★</option>)}
                    </select></label>
                    <label>{t('Review')}<input value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} maxLength="1000" required /></label>
                    <ImageUploadField t={t} value={reviewImageDataUrl} onChange={setReviewImageDataUrl} />
                    <button className="primary-btn" type="submit">{t('Submit review')}</button>
                  </form>
                )}
              </div>
              <div className="product-review-list">
                <h3>{t('Product questions & answers')}</h3>
                {productQuestions.map((item) => (
                  <article key={item.id}>
                    <strong>{item.customerName}: {item.question}</strong>
                    <p>{item.answer ? `${t('Seller answer')}: ${item.answer}` : t('Waiting for seller answer')}</p>
                  </article>
                ))}
                {!productQuestions.length && <p>{t('No questions yet.')}</p>}
                {currentUser?.role === 'customer' ? (
                  <form className="feature-form" onSubmit={submitProductQuestion}>
                    <label>{t('Ask about this product')}<input value={productQuestionDraft} onChange={(event) => setProductQuestionDraft(event.target.value)} maxLength="1000" required /></label>
                    <button className="primary-btn" type="submit">{t('Submit question')}</button>
                  </form>
                ) : <button className="text-button" onClick={openAccount}>{t('Sign in to ask a question')}</button>}
              </div>
              <div className="product-review-list">
                <h3>{t('Price history')}</h3>
                {priceHistory.length ? priceHistory.slice(-8).reverse().map((entry) => (
                  <article key={entry.id}>
                    <strong>{taka(entry.price)}</strong>
                    <span>{new Date(entry.recordedAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}</span>
                  </article>
                )) : <p>{t('No price history available yet.')}</p>}
              </div>
              {selectedProduct.sellerOnVacation && <p className="vacation-notice">{t('Seller is on vacation; ordering is temporarily unavailable.')}</p>}
              {selectedProduct.stock > 0 && !selectedProduct.preOrderEnabled && (
                <div className="stock-status"><i /> {t('In stock')} · {selectedProduct.stock} {t('available')}</div>
              )}
              {selectedProduct.digital && <div className="stock-status">{selectedProduct.stock} {t('codes available')}</div>}
              {selectedProduct.makeOfferEnabled && currentUser?.role === 'customer' && (
                <div className="product-review-list">
                  <h3>{t('Make an offer')}</h3>
                  {productOffer && <p>{t('Your offer')}: {t(productOffer.status)}{productOffer.acceptedPrice ? ` · ${taka(productOffer.acceptedPrice)}` : ''}</p>}
                  {!productOffer && <form className="feature-form compact-form" onSubmit={submitProductOffer}>
                    <label>{t('Your offer (BDT)')}<input type="number" min="1" max={selectedProduct.price - 1} value={productOfferAmount} onChange={(event) => setProductOfferAmount(event.target.value)} required /></label>
                    <button className="primary-btn" type="submit">{t('Send offer')}</button>
                  </form>}
                  {productOffer?.status === 'Countered' && <button type="button" onClick={async () => {
                    try {
                      const response = await fetch(`/api/my/product-offers/${productOffer.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
                        body: JSON.stringify({ action: 'accept' }),
                      })
                      const data = await response.json()
                      if (!response.ok) throw new Error(data.message)
                      setProductOffer(data)
                    } catch (error) {
                      setToast(t(error.message))
                    }
                  }}>{t('Accept counter-offer')}</button>}
                  {productOffer?.status === 'Accepted' && <button type="button" className="primary-btn" onClick={() => {
                    addToCart({ ...selectedProduct, price: Number(productOffer.acceptedPrice), appliedOfferId: productOffer.id })
                    setSelectedProduct(null)
                  }}>{t('Add accepted offer to cart')}</button>}
                </div>
              )}
              {selectedProduct.groupBuyEnabled && currentUser?.role === 'customer' && (
                <div className="product-review-list">
                  <h3>{t('Group buy')}</h3>
                  <p>{t('Three customers ordering within 24 hours get 15% off.')}</p>
                  <button type="button" onClick={startProductGroupBuy}>{t('Start a group')}</button>
                  {productGroupBuys.map((group) => (
                    <article key={group.id}>
                      <strong>{group.participantCount}/3 · {t(group.status)}</strong>
                      <span>{t('Ends')}: {new Date(group.expiresAt).toLocaleString()}</span>
                      {!group.joined && group.status === 'Active' && <button type="button" onClick={() => joinProductGroupBuy(group.id)}>{t('Join group')}</button>}
                      {group.joined && group.status === 'Ready' && <button type="button" className="primary-btn" onClick={() => {
                        addToCart({
                          ...selectedProduct,
                          price: Math.round(selectedProduct.price * 0.85),
                          appliedGroupBuyId: group.id,
                        })
                        setSelectedProduct(null)
                      }}>{t('Add with 15% group discount')}</button>}
                    </article>
                  ))}
                </div>
              )}
              <div className="product-alert-actions">
                <label>{t('Price target (BDT)')}<input type="number" min="1" max={selectedProduct.price - 1} value={alertTargetPrice || Math.max(1, selectedProduct.price - 1)} onChange={(event) => setAlertTargetPrice(event.target.value)} /></label>
                <button onClick={() => createProductAlert('price')}>{t('Alert me at this price')}</button>
                <button onClick={() => createProductAlert('stock')}>{t('Alert me when in stock')}</button>
              </div>
              <div className="modal-actions">
                <button onClick={() => { toggleWish(selectedProduct.id); setToast(t('Wishlist updated')) }}>♡ {t('Wishlist')}</button>
                <button disabled={!isProductOrderable(selectedProduct)} onClick={() => { addToCart(selectedProduct); setSelectedProduct(null) }}>
                  <Icon name="bag" size={17} /> {t(selectedProduct.preOrderEnabled ? 'Pre-order now' : 'Add to Cart')}
                </button>
                <button disabled={!isProductOrderable(selectedProduct)} onClick={() => orderNow(selectedProduct)}>{t('Order Now')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>

      {authMode && (
        <div className="modal-backdrop" onMouseDown={closeAuthModal}>
          <div className="auth-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={closeAuthModal} aria-label={t('Close')}>×</button>
            <div className="auth-brand"><img className="brand-logo" src="/bms-logo.jpg" alt="BMS" /></div>
            <h2>{authMode === 'login' ? t('Welcome Back') : t('Create Account')}</h2>
            <p>{pendingPanel === 'seller'
                ? t('Sign in with a seller or admin account')
                : authMode === 'login'
                  ? t('Use your email and password. Your account role opens the correct page.')
                  : authSignupType === 'seller'
                    ? t('Submit your shop details for admin review. You can start selling after approval.')
                    : t('Join BMS in just a few steps')}</p>
            {pendingPanel === 'seller' && <div className="auth-alert">{t('Seller account required')}</div>}
            {pendingPanel === 'admin' && <div className="auth-alert">{t('Admin account required')}</div>}
            {authMode === 'signup' && !pendingPanel && (
              <div className="auth-account-tabs" role="group" aria-label={t('Account type')}>
                <button type="button" className={authSignupType === 'customer' ? 'active' : ''} aria-pressed={authSignupType === 'customer'} onClick={() => setAuthSignupType('customer')}>{t('Customer Account')}</button>
                <button type="button" className={authSignupType === 'seller' ? 'active' : ''} aria-pressed={authSignupType === 'seller'} onClick={() => setAuthSignupType('seller')}>{t('Seller Account')}</button>
              </div>
            )}
            <form onSubmit={handleAuthSubmit}>
              {authMode === 'signup' && <label>{t('Full name')}<input name="name" required placeholder={t('Your name')} /></label>}
              <label>{t('Email or phone')}<input name="identifier" type="text" required placeholder="name@example.com / 01XXXXXXXXX" autoComplete="username" /></label>
              {authMode === 'signup' && authSignupType === 'seller' && (
                <>
                  <label>{t('Shop Name')}<input name="shopName" required maxLength="80" /></label>
                  <label>{t('Shop Address')}<input name="shopAddress" required minLength="5" maxLength="300" /></label>
                  <label>{t('Contact phone')}<input name="contactPhone" type="tel" inputMode="tel" required placeholder="01XXXXXXXXX" autoComplete="tel" /></label>
                  <label>{t('KYC document')}<select name="kycKind" required defaultValue="nid">
                    <option value="nid">{t('NID')}</option>
                    <option value="trade-license">{t('Trade license')}</option>
                  </select></label>
                  <label>{t('Private seller verification document')}<input name="kycDocument" type="file" accept="image/jpeg,image/png,application/pdf" required /></label>
                </>
              )}
              <label>{t('Password')}<input name="password" required minLength={authMode === 'signup' ? 8 : undefined} type="password" placeholder="••••••••" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} /></label>
              {authMode === 'signup' && authSignupType === 'customer' && <label>{t('Referral code (optional)')}<input name="referralCode" autoComplete="off" /></label>}
              <button className="primary-btn" type="submit">
                {authMode === 'login' ? t('Login') : authSignupType === 'seller' ? t('Submit seller application') : t('Create Account')}
              </button>
            </form>
            {pendingPanel ? (
              <button className="auth-switch" onClick={() => setPendingPanel('')}>{t('Switch to customer login')}</button>
            ) : (
              <button className="auth-switch" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                {t(authMode === 'login' ? 'New to BMS? Create account' : 'Already have an account? Login')}
              </button>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
