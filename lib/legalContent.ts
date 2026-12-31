/**
 * Canonical Privacy Policy & Terms for JBH International Limited.
 * Keep in sync with j-business-house/lib/legalContent.ts (the app and the website show the same text).
 *
 * When you change what the Platform collects or how pricing/fees work, update this file in BOTH
 * projects and bump LEGAL_LAST_UPDATED.
 */

export const LEGAL_CONTACT_EMAIL = "marketplace@jbhinternationallimited.com";
export const LEGAL_COMPANY = "JBH International Limited";
export const LEGAL_ADDRESS_EN = "Ahmed Tower, Banani, Dhaka, Bangladesh";
export const LEGAL_ADDRESS_BN = "আহমেদ টাওয়ার, বনানী, ঢাকা, বাংলাদেশ";
export const LEGAL_EFFECTIVE_DATE = "31 October 2026";
export const LEGAL_LAST_UPDATED = "31 December 2026";

export type LegalSection = {
  title: string;
  paragraphs: string[];
};

export type LegalDocument = {
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  sectionsEn: LegalSection[];
  sectionsBn: LegalSection[];
};

export const PRIVACY_POLICY: LegalDocument = {
  title: "Privacy Policy",
  effectiveDate: LEGAL_EFFECTIVE_DATE,
  lastUpdated: LEGAL_LAST_UPDATED,
  sectionsEn: [
    {
      title: "1. Who we are",
      paragraphs: [
        `${LEGAL_COMPANY} (“JBH”, “we”, “us”, or “our”) operates a B2B clothing marketplace through our Android mobile app and our website (together, the “Platform”). This Privacy Policy explains what personal data we collect, why, who can see it, and the choices you have.`,
        `Our address: ${LEGAL_ADDRESS_EN}. Contact for privacy questions: ${LEGAL_CONTACT_EMAIL}.`,
      ],
    },
    {
      title: "2. Scope",
      paragraphs: [
        "This Policy applies to everyone who uses the Platform: registered users (general users who buy, retail sellers and wholesale sellers) and visitors who only browse. It also covers the emails and push notifications we send. By creating an account, placing an order, or using the Platform, you acknowledge this Policy.",
      ],
    },
    {
      title: "3. Information we collect",
      paragraphs: [
        "Account and profile data: name, email address, phone number, password (handled by our authentication provider and never visible to us in readable form), profile photo, account type (general, retail or wholesale), and for seller accounts the store name and store address (district, upazila, address; optional for general accounts), referral code you enter at sign-up, and your account status (for example active, restricted, or freeze). When you create an account we confirm your mobile number with a one-time SMS code; a verified number can belong to only one account, and you can change it (again confirmed by SMS) once every 15 days.",
        "Photos you choose: the app asks for access to your photo library only when you pick a picture (for a profile photo, product images, or review photos). We do not browse your gallery, and the app does not use your location or contacts. The Android app uses your microphone only during an in-app call, and your camera only during a video call, after you allow it. Images are reduced in size on your device before upload. Pictures you upload to listings, profiles, and reviews can be opened by anyone who has the image link.",
        "Delivery and order data: saved delivery addresses; and, for each order, your name, phone number, email (if given), city and delivery address, the items, sizes, colours and quantities, and price records (base price, service charge rate, service charge amount, and final price).",
        "Ordering without an account (website only): on the website you can order without an account by confirming your mobile number with a one-time SMS code. We then keep a limited buyer record for that number (name, phone number and delivery address, plus an email address if you give one) so we can process, deliver and support your orders, and we keep it as part of those orders’ records. Orders placed this way are linked only to the verified number, never to an existing account that lists the same number. The app still requires an account.",
        "Marketplace activity: product listings you create (names, descriptions, images, prices you enter as base amounts, before the service charge, MOQ, stock and variants), reviews and ratings, and related notifications.",
        "Communications: chat messages between users (including product enquiries); messages we block because they contain a phone number (the text, who tried to send it, in which chat and when); records of in-app calls (who called whom, audio or video, the chat or order it came from, the result, when and for how long; calls are not recorded); support requests, reports you make about users or listings (reason and any details you add), and the list of users you block.",
        "Promotions and referrals: product advertisement requests, featured-store requests, and, if you apply to be a referral / content-creator partner, your name, phone number, social platform, profile link, follower count and message.",
        "Device and technical data: your push-notification token, the platform (for example Android) and device model, so we can deliver notifications; the app version (to offer updates); IP address, browser or device details and basic request logs on our servers; and short-lived security records such as failed verification attempts and the IP address that requested each SMS code (used to stop bulk or abusive code requests).",
        "Stored on your device or browser: your sign-in session, and your catalogue filter choices. The website uses essential cookies to keep you signed in. If you order without an account, the website also sets an essential cookie for 15 days after you verify your number, so you can order again and see or cancel your orders without a new code, and it saves a summary of your orders and your last delivery address in your browser’s local storage so you can see them later on that device. You can sign out of that cookie on one or all devices, and remove the saved summary, on the “My orders” page. Our website also uses the Meta Pixel, a tool from Meta (Facebook and Instagram) that sets cookies or similar identifiers so we can measure our advertising and show our ads to people who are likely to be interested. It tells Meta which pages and products are viewed and when someone starts checkout, places an order, creates an account or messages a seller, along with the product, quantity and value, your IP address and browser or device details. We do not send Meta your name, phone number, email or address through the Pixel. Meta may link this activity to your Meta account and uses it under its own privacy policy. You can limit it with your browser’s cookie settings or a content blocker, and in your ad preferences on Facebook.",
        "Email records: we use your account email to send service messages and, sometimes, announcements. We keep a list of email addresses that unsubscribed or could not be reached so we can respect that choice. For announcement campaigns we also record the name and email address of recipients and whether each message was sent.",
        "We do not collect payment card numbers on the Platform. Buyers pay for orders in cash on delivery to Pathao Courier, which passes the money to JBH, and JBH pays each seller.",
        "Seller payout details: sellers who want to withdraw their earnings give us a bKash or Nagad number, or bank account details (account holder’s name, account number, bank, branch and routing number). We use them only to send the seller’s money, show them partly hidden on screen, and send an SMS to the seller’s registered mobile number whenever they are added or changed. We keep a record of each withdrawal (amount, where it was sent and the transaction reference).",
      ],
    },
    {
      title: "4. How we use your information",
      paragraphs: [
        "To create and manage your account, check eligibility to sell or buy, and apply account statuses (restricted or freeze) when needed for safety, compliance, or policy enforcement.",
        "To run the marketplace: show listings (including wholesale/retail filters), calculate and show buyers prices that include the JBH service charge (currently 10% on wholesale sellers’ base prices and 15% on retail sellers’ base prices), process orders, tell the people involved about order events, and keep price and service charge records.",
        "To let you chat and call, receive notifications (push and in-app), contact support, leave reviews, block users, and report problems.",
        "To check chat messages, for safety and to keep dealings on the Platform. This happens automatically when you send a message: a message containing a phone number is blocked, including a number spelled out in words or sent in pieces. Messages that mention other messaging apps, payment outside cash on delivery, or exchanging contact details may be highlighted for our team. Highlighting alone does not change your account; a person on our team decides whether any action is needed.",
        "To process optional promotions (ads, featured stores) and referral partnerships you choose to join, including showing referral partners a limited summary of people who joined with their code.",
        "To send you service messages (orders, account, policy changes) and, where allowed, announcements by email. Every announcement email has an unsubscribe link.",
        "To keep the Platform secure, prevent fraud and abuse, fix problems, improve performance, and comply with the law.",
      ],
    },
    {
      title: "5. Who can see your information",
      paragraphs: [
        "Public information: a seller’s store page is visible to anyone, including without an account. It shows the store name, photo, the seller’s name, district, upazila and store address, and the listings. A general user has no store page: other users can see only their name and photo, never their address. Reviews show the reviewer’s name and photo, rating, comment, and any review photos.",
        "Between buyers and sellers: when you place an order, the seller sees your name, email (if given), and delivery address so they can fulfil it. You can see the seller’s name and store name for that order. Buyers and sellers are not shown each other’s phone numbers, and may not share them in chat; if there is a problem with an order, contact us.",
        "Your chats and calls: a chat is visible to the two people in it and to authorised members of our team, who may read chats, including blocked messages, to handle safety, fraud, disputes, support and breaches of our Terms. When a team member opens a chat, we record that in an internal log. Chats are not end-to-end encrypted. We do not record or listen to calls; our team can see call records.",
        "Referral partners: if you register with a referral code, that partner can see a summary that includes your display name (store name or name), account type, and join date. They do not see your phone, email, or address.",
        "Service providers that process data for us, under our instructions: Supabase (database, sign-in, and file storage), Resend (email delivery), Google Firebase Cloud Messaging (delivers notifications to the Android app; a notification can contain a sender’s or caller’s name and a short preview of a message), Google Play (app update checks), LiveKit (connects in-app calls and carries their sound and video, using an account ID and technical data such as the IP address), sms.net.bd (Alpha Net, sending SMS verification codes for sign-up, mobile number changes and ordering without an account), Pathao Courier (home delivery: for each order it receives the buyer’s name, phone number and delivery address, the parcel’s weight and contents description, and the cash-on-delivery amount, and for each seller the pickup address, contact name and phone number), and our hosting providers. Our team can also see account, order, report, support, chat and call-record information in internal admin tools in order to provide support and moderate the Platform.",
        "Others: authorities when the law requires it, and professional advisers under confidentiality.",
        "Advertising: Meta Platforms receives the website activity described in section 3 through the Meta Pixel. We do not sell your personal data.",
      ],
    },
    {
      title: "6. Account status, moderation, and visibility",
      paragraphs: [
        "We may mark accounts as restricted or frozen. Restricted accounts may lose selling or listing privileges while some buyer features can remain. Frozen accounts may lose buying, selling, messaging, and related privileges until we lift the status.",
        "Listings from sellers who are not eligible to be shown may be hidden from browsing and search. Order and chat history may still be kept for records and dispute handling.",
      ],
    },
    {
      title: "7. How long we keep data",
      paragraphs: [
        "We keep account and transaction data while your account is active and afterwards as needed for legal, accounting, dispute, and security purposes. Order price and service charge records are kept as part of order records.",
        "Chat messages, blocked messages and call records are kept while the accounts exist and afterwards as long as needed for safety, disputes, fraud prevention and legal purposes. Blocking another user does not delete earlier messages.",
        "Push tokens are switched off when you sign out or when a device stops accepting them. If you unsubscribe from emails, we keep your email address on a do-not-email list so we do not email you again.",
        "You can ask us to delete your account (see section 9). Some data may be kept where the law or a legitimate need (for example a dispute or fraud prevention) requires it, and some data may remain in backups for a limited period.",
      ],
    },
    {
      title: "8. Security",
      paragraphs: [
        "We use reasonable technical and organisational measures, including access controls, encrypted connections, and limited staff access. No method of transmission or storage is 100% secure. Please keep your login details private and tell us if you suspect unauthorised access.",
      ],
    },
    {
      title: "9. Your choices and rights",
      paragraphs: [
        "You can update most profile and delivery details in the app or on the website, and change notification settings in your device settings. Every announcement email includes an unsubscribe link, and service emails about your orders will still be sent.",
        "To close your account, use “Close account” in your profile in the app or on the website. It takes you to a request form hosted on Google Forms, so Google also processes what you type there. You can also email us. You can ask for access to, correction of, or deletion of your personal data, or raise a privacy concern, at the email below. We may need to confirm your identity before acting.",
      ],
    },
    {
      title: "10. Children",
      paragraphs: [
        "The Platform is intended for business users and is not directed at anyone under 18. If you believe a child has given us personal data, contact us and we will take appropriate steps.",
      ],
    },
    {
      title: "11. International processing",
      paragraphs: [
        "Some of our service providers may process data in countries other than Bangladesh. Where we transfer data, we take steps appropriate to the service and applicable law.",
      ],
    },
    {
      title: "12. Changes",
      paragraphs: [
        "We may update this Privacy Policy when the Platform or the law changes. The “Last updated” date will change when we do. Important changes may also be shown in the app, on the website, or by email. Continuing to use the Platform after the changes take effect means you accept the updated Policy, except where the law requires additional consent.",
      ],
    },
    {
      title: "13. Contact",
      paragraphs: [
        `${LEGAL_COMPANY}`,
        `Address: ${LEGAL_ADDRESS_EN}`,
        `Email: ${LEGAL_CONTACT_EMAIL}`,
      ],
    },
  ],
  sectionsBn: [
    {
      title: "১. আমরা কারা",
      paragraphs: [
        `${LEGAL_COMPANY} (“JBH”, “আমরা”, “আমাদের”) আমাদের অ্যান্ড্রয়েড মোবাইল অ্যাপ ও ওয়েবসাইটের মাধ্যমে একটি বি২বি পোশাক মার্কেটপ্লেস পরিচালনা করে (একত্রে “প্ল্যাটফর্ম”)। এই প্রাইভেসি পলিসিতে ব্যাখ্যা করা হয়েছে আমরা কী ব্যক্তিগত তথ্য সংগ্রহ করি, কেন করি, কারা তা দেখতে পারে এবং আপনার কী কী পছন্দ আছে।`,
        `আমাদের ঠিকানা: ${LEGAL_ADDRESS_BN}। গোপনীয়তা সংক্রান্ত যোগাযোগ: ${LEGAL_CONTACT_EMAIL}।`,
      ],
    },
    {
      title: "২. পরিধি",
      paragraphs: [
        "এই নীতি প্ল্যাটফর্মের সবার জন্য প্রযোজ্য: নিবন্ধিত ব্যবহারকারী (কেনাকাটা করা সাধারণ ব্যবহারকারী, খুচরা সেলার ও পাইকারি সেলার) এবং যারা শুধু ঘুরে দেখেন এমন ভিজিটর। আমরা যে ইমেইল ও পুশ নোটিফিকেশন পাঠাই সেগুলোও এর আওতায়। অ্যাকাউন্ট খুলে, অর্ডার করে বা প্ল্যাটফর্ম ব্যবহার করে আপনি এই নীতি স্বীকার করেন।",
      ],
    },
    {
      title: "৩. আমরা যে তথ্য সংগ্রহ করি",
      paragraphs: [
        "অ্যাকাউন্ট ও প্রোফাইল তথ্য: নাম, ইমেইল, ফোন নম্বর, পাসওয়ার্ড (আমাদের অথেন্টিকেশন প্রদানকারী এটি সামলায়; আমরা পড়ার মতো আকারে দেখতে পাই না), প্রোফাইল ছবি, অ্যাকাউন্টের ধরন (সাধারণ, খুচরা বা পাইকারি), এবং সেলার অ্যাকাউন্টের ক্ষেত্রে দোকানের নাম ও দোকানের ঠিকানা (জেলা, উপজেলা, ঠিকানা; সাধারণ অ্যাকাউন্টে ঐচ্ছিক), সাইন আপের সময় দেওয়া রেফারেল কোড এবং অ্যাকাউন্ট স্ট্যাটাস (যেমন active, restricted বা freeze)। অ্যাকাউন্ট খোলার সময় এককালীন SMS কোড দিয়ে আপনার মোবাইল নম্বর যাচাই করা হয়; একটি যাচাই করা নম্বর কেবল একটি অ্যাকাউন্টেই থাকতে পারে, এবং ১৫ দিনে একবার নম্বর পরিবর্তন করা যায় (তাও SMS কোড দিয়ে যাচাই করে)।",
        "আপনার বাছাই করা ছবি: প্রোফাইল ছবি, পণ্যের ছবি বা রিভিউয়ের ছবি দেওয়ার সময়ই কেবল অ্যাপ আপনার ফটো লাইব্রেরিতে প্রবেশের অনুমতি চায়। আমরা আপনার গ্যালারি ঘেঁটে দেখি না, আর অ্যাপ আপনার লোকেশন বা কন্টাক্ট ব্যবহার করে না। অ্যান্ড্রয়েড অ্যাপ আপনার অনুমতি নিয়ে কেবল অ্যাপের ভেতরের কলের সময় মাইক্রোফোন, আর ভিডিও কলের সময় ক্যামেরা ব্যবহার করে। আপলোডের আগে ছবি আপনার ডিভাইসেই ছোট করা হয়। তালিকা, প্রোফাইল ও রিভিউয়ে আপলোড করা ছবির লিংক যার কাছে আছে সে-ই ছবিটি খুলতে পারে।",
        "ডেলিভারি ও অর্ডার তথ্য: সংরক্ষিত ডেলিভারি ঠিকানা; এবং প্রতিটি অর্ডারে আপনার নাম, ফোন নম্বর, ইমেইল (দিলে), শহর ও ডেলিভারি ঠিকানা, পণ্য, সাইজ, রং ও পরিমাণ এবং মূল্যের রেকর্ড (বেস মূল্য, সার্ভিস চার্জ হার, সার্ভিস চার্জের পরিমাণ ও সার্ভিস চার্জসহ মূল্য)।",
        "অ্যাকাউন্ট ছাড়া অর্ডার (শুধু ওয়েবসাইটে): ওয়েবসাইটে এককালীন SMS কোড দিয়ে মোবাইল নম্বর যাচাই করে অ্যাকাউন্ট ছাড়াই অর্ডার করা যায়। তখন অর্ডার প্রক্রিয়া, ডেলিভারি ও সাপোর্টের জন্য ওই নম্বরের একটি সীমিত ক্রেতা-রেকর্ড রাখি (নাম, মোবাইল নম্বর ও ডেলিভারি ঠিকানা, আর ইমেইল দিলে সেটিও), এবং তা সেই অর্ডারগুলোর রেকর্ডের অংশ হিসেবে রাখি। এভাবে করা অর্ডার শুধু যাচাই করা নম্বরের সাথে যুক্ত থাকে, একই নম্বর দেওয়া অন্য কোনো অ্যাকাউন্টের সাথে কখনো নয়। অ্যাপে অর্ডার করতে এখনো অ্যাকাউন্ট লাগে।",
        "মার্কেটপ্লেস কার্যক্রম: আপনার তৈরি পণ্য তালিকা (নাম, বর্ণনা, ছবি, আপনার লেখা সার্ভিস চার্জ ছাড়া বেস মূল্য, MOQ, স্টক ও ভ্যারিয়েন্ট), রিভিউ ও রেটিং এবং সংশ্লিষ্ট নোটিফিকেশন।",
        "যোগাযোগ: ব্যবহারকারীদের মধ্যে চ্যাট মেসেজ (পণ্য সম্পর্কে জিজ্ঞাসাসহ); ফোন নম্বর থাকার কারণে আমরা যে মেসেজ আটকে দিই (লেখাটি, কে পাঠাতে চেয়েছিলেন, কোন চ্যাটে ও কখন); অ্যাপের ভেতরের কলের হিসাব (কে কাকে, অডিও না ভিডিও, কোন চ্যাট বা অর্ডার থেকে, ফলাফল, কখন ও কতক্ষণ; কলের কথা রেকর্ড করা হয় না); সাপোর্ট অনুরোধ, কোনো ব্যবহারকারী বা তালিকা সম্পর্কে আপনার রিপোর্ট (কারণ ও আপনার দেওয়া বিবরণ) এবং আপনার ব্লক করা ব্যবহারকারীদের তালিকা।",
        "প্রমোশন ও রেফারেল: পণ্য বিজ্ঞাপনের অনুরোধ, ফিচার্ড-স্টোর অনুরোধ এবং রেফারেল / কনটেন্ট-ক্রিয়েটর পার্টনার হতে আবেদন করলে আপনার নাম, ফোন নম্বর, সোশ্যাল প্ল্যাটফর্ম, প্রোফাইল লিংক, ফলোয়ার সংখ্যা ও বার্তা।",
        "ডিভাইস ও প্রযুক্তিগত তথ্য: নোটিফিকেশন পাঠানোর জন্য আপনার পুশ-নোটিফিকেশন টোকেন, প্ল্যাটফর্ম (যেমন অ্যান্ড্রয়েড) ও ডিভাইসের মডেল; আপডেট দেখানোর জন্য অ্যাপের সংস্করণ; আমাদের সার্ভারে আইপি ঠিকানা, ব্রাউজার বা ডিভাইসের তথ্য ও মৌলিক রিকোয়েস্ট লগ; এবং ব্যর্থ ভেরিফিকেশন চেষ্টা ও প্রতিটি SMS কোড কোন আইপি ঠিকানা থেকে চাওয়া হয়েছে তার মতো স্বল্পস্থায়ী নিরাপত্তা রেকর্ড (একসাথে অনেক বা অপব্যবহারমূলক কোড চাওয়া ঠেকাতে)।",
        "আপনার ডিভাইস বা ব্রাউজারে যা থাকে: আপনার সাইন-ইন সেশন এবং ক্যাটালগ ফিল্টারের পছন্দ। ওয়েবসাইট আপনাকে সাইন ইন রাখতে প্রয়োজনীয় কুকি ব্যবহার করে। অ্যাকাউন্ট ছাড়া অর্ডার করলে নম্বর যাচাইয়ের পর ওয়েবসাইট ১৫ দিনের জন্য একটি প্রয়োজনীয় কুকি রাখে, যাতে নতুন কোড ছাড়াই আবার অর্ডার করা এবং অর্ডার দেখা বা বাতিল করা যায়; এবং অর্ডারের সারসংক্ষেপ ও সর্বশেষ ডেলিভারি ঠিকানা আপনার ব্রাউজারের লোকাল স্টোরেজে রাখে, যাতে পরে ওই ডিভাইসে দেখতে পারেন। “আমার অর্ডার” পেজ থেকে এক বা সব ডিভাইসে ওই কুকি থেকে বের হতে এবং সেভ করা সারসংক্ষেপ মুছতে পারবেন। আমাদের ওয়েবসাইট Meta Pixel-ও ব্যবহার করে। এটি Meta-র (Facebook ও Instagram) একটি টুল, যা কুকি বা অনুরূপ আইডেন্টিফায়ার রাখে, যাতে আমরা আমাদের বিজ্ঞাপনের ফলাফল মাপতে পারি এবং আগ্রহী হতে পারেন এমন মানুষকে বিজ্ঞাপন দেখাতে পারি। কোন পেজ ও পণ্য দেখা হলো, কখন চেকআউট শুরু, অর্ডার, অ্যাকাউন্ট তৈরি বা সেলারকে মেসেজ করা হলো — পণ্য, পরিমাণ ও মূল্য, আপনার আইপি অ্যাড্রেস এবং ব্রাউজার বা ডিভাইসের তথ্যসহ Meta-কে জানায়। Pixel-এর মাধ্যমে আমরা আপনার নাম, ফোন নম্বর, ইমেইল বা ঠিকানা Meta-কে পাঠাই না। Meta এই কার্যকলাপ আপনার Meta অ্যাকাউন্টের সাথে যুক্ত করতে পারে এবং নিজস্ব প্রাইভেসি পলিসি অনুযায়ী ব্যবহার করে। ব্রাউজারের কুকি সেটিংস বা কনটেন্ট ব্লকার এবং Facebook-এর বিজ্ঞাপন পছন্দ থেকে আপনি এটি সীমিত করতে পারেন।",
        "ইমেইল রেকর্ড: আমরা আপনার অ্যাকাউন্টের ইমেইলে সার্ভিস বার্তা এবং মাঝে মাঝে ঘোষণা পাঠাই। যারা আনসাবস্ক্রাইব করেছেন বা যাদের কাছে ইমেইল পৌঁছায়নি তাদের ঠিকানার একটি তালিকা রাখি, যাতে সেই সিদ্ধান্তকে সম্মান করা যায়। ঘোষণা-ক্যাম্পেইনে প্রাপকের নাম, ইমেইল এবং প্রতিটি বার্তা পাঠানো হয়েছে কি না তাও রেকর্ড করি।",
        "আমরা প্ল্যাটফর্মে পেমেন্ট কার্ড নম্বর সংগ্রহ করি না। ক্রেতা অর্ডারের দাম ক্যাশ অন ডেলিভারিতে Pathao Courier-কে দেন, Pathao সেই টাকা JBH-কে দেয়, এবং JBH প্রত্যেক সেলারকে তার টাকা পাঠায়।",
        "সেলারের টাকা পাঠানোর তথ্য: যে সেলার আয়ের টাকা তুলতে চান, তিনি আমাদের বিকাশ বা নগদ নম্বর, অথবা ব্যাংক অ্যাকাউন্টের তথ্য (অ্যাকাউন্টধারীর নাম, অ্যাকাউন্ট নম্বর, ব্যাংক, শাখা ও রাউটিং নম্বর) দেন। আমরা এগুলো শুধু সেলারের টাকা পাঠাতে ব্যবহার করি, স্ক্রিনে আংশিক লুকিয়ে দেখাই, এবং যোগ বা পরিবর্তন করলে সেলারের নিবন্ধিত মোবাইল নম্বরে SMS পাঠাই। প্রতিটি টাকা তোলার রেকর্ড (পরিমাণ, কোথায় পাঠানো হয়েছে ও লেনদেনের রেফারেন্স) আমরা রাখি।",
      ],
    },
    {
      title: "৪. আপনার তথ্য কীভাবে ব্যবহার করি",
      paragraphs: [
        "আপনার অ্যাকাউন্ট তৈরি ও পরিচালনা করতে, বিক্রি বা কেনার যোগ্যতা যাচাই করতে এবং নিরাপত্তা, কমপ্লায়েন্স বা নীতি প্রয়োগের প্রয়োজনে restricted বা freeze স্ট্যাটাস দিতে।",
        "মার্কেটপ্লেস চালাতে: তালিকা দেখানো (পাইকারি/খুচরা ফিল্টারসহ), ক্রেতাদের জন্য সার্ভিস চার্জসহ মূল্য হিসাব ও প্রদর্শন (বর্তমানে পাইকারি সেলারের বেস মূল্যে ১০% এবং খুচরা সেলারের বেস মূল্যে ১৫%), অর্ডার প্রক্রিয়া করা, সংশ্লিষ্টদের অর্ডারের ঘটনা জানানো এবং মূল্য ও সার্ভিস চার্জের রেকর্ড রাখা।",
        "চ্যাট, কল, নোটিফিকেশন (পুশ ও ইন-অ্যাপ), সাপোর্ট, রিভিউ, ব্লক ও সমস্যা রিপোর্টের সুবিধা দিতে।",
        "নিরাপত্তার জন্য এবং লেনদেন প্ল্যাটফর্মের ভেতরে রাখতে চ্যাট মেসেজ যাচাই করতে। মেসেজ পাঠানোর সময় এটি স্বয়ংক্রিয়ভাবে হয়: ফোন নম্বর থাকা মেসেজ আটকে দেওয়া হয়, কথায় লেখা বা ভাগ ভাগ করে পাঠানো নম্বরও এর মধ্যে পড়ে। অন্য মেসেজিং অ্যাপ, ক্যাশ অন ডেলিভারির বাইরের পেমেন্ট বা যোগাযোগের তথ্য আদান-প্রদানের কথা থাকলে মেসেজটি আমাদের টিমের নজরে আনা হতে পারে। শুধু চিহ্নিত হওয়ার কারণে আপনার অ্যাকাউন্টে কোনো পরিবর্তন হয় না; ব্যবস্থা নেওয়া লাগবে কি না তা আমাদের টিমের একজন মানুষ ঠিক করেন।",
        "আপনি যে ঐচ্ছিক প্রমোশন (বিজ্ঞাপন, ফিচার্ড স্টোর) ও রেফারেল পার্টনারশিপে যোগ দেন তা প্রক্রিয়া করতে — রেফারেল পার্টনারদের তাদের কোডে যোগ দেওয়া ব্যক্তিদের একটি সীমিত সারসংক্ষেপ দেখানোসহ।",
        "আপনাকে সার্ভিস বার্তা (অর্ডার, অ্যাকাউন্ট, নীতির পরিবর্তন) এবং যেখানে অনুমোদিত সেখানে ইমেইলে ঘোষণা পাঠাতে। প্রতিটি ঘোষণা-ইমেইলে আনসাবস্ক্রাইব লিংক থাকে।",
        "প্ল্যাটফর্ম নিরাপদ রাখতে, জালিয়াতি ও অপব্যবহার ঠেকাতে, সমস্যা সারাতে, পারফরম্যান্স ভালো করতে এবং আইন মানতে।",
      ],
    },
    {
      title: "৫. আপনার তথ্য কারা দেখতে পারে",
      paragraphs: [
        "প্রকাশ্য তথ্য: সেলারের স্টোর পেজ অ্যাকাউন্ট ছাড়াও যে কেউ দেখতে পারে। সেখানে স্টোরের নাম, ছবি, সেলারের নাম, জেলা, উপজেলা ও দোকানের ঠিকানা এবং তালিকাভুক্ত পণ্য থাকে। সাধারণ ব্যবহারকারীর কোনো স্টোর পেজ নেই: অন্যরা শুধু তার নাম ও ছবি দেখতে পায়, ঠিকানা কখনো নয়। রিভিউয়ে রিভিউদাতার নাম ও ছবি, রেটিং, মন্তব্য এবং রিভিউয়ের ছবি দেখা যায়।",
        "ক্রেতা ও সেলারের মধ্যে: আপনি অর্ডার করলে সেলার তা পূরণ করতে আপনার নাম, ইমেইল (দিলে) ও ডেলিভারি ঠিকানা দেখতে পান। আপনি সেই অর্ডারের জন্য সেলারের নাম ও স্টোরের নাম দেখতে পান। ক্রেতা ও সেলার একে অপরের ফোন নম্বর দেখতে পান না, এবং চ্যাটে তা শেয়ার করতে পারবেন না; অর্ডার নিয়ে কোনো সমস্যা হলে আমাদের সাথে যোগাযোগ করুন।",
        "আপনার চ্যাট ও কল: একটি চ্যাট দেখতে পান চ্যাটের দুইজন এবং আমাদের টিমের অনুমোদিত সদস্যরা। নিরাপত্তা, জালিয়াতি, বিরোধ, সাপোর্ট ও শর্তাবলী ভঙ্গের বিষয় দেখতে টিম চ্যাট (আটকে দেওয়া মেসেজসহ) পড়তে পারে। টিমের কেউ কোনো চ্যাট খুললে তা অভ্যন্তরীণ লগে লেখা থাকে। চ্যাট এন্ড-টু-এন্ড এনক্রিপ্টেড নয়। আমরা কল রেকর্ড করি না বা শুনি না; আমাদের টিম কলের হিসাব দেখতে পারে।",
        "রেফারেল পার্টনার: আপনি রেফারেল কোড দিয়ে নিবন্ধন করলে সেই পার্টনার আপনার প্রদর্শন-নাম (দোকানের নাম বা নাম), অ্যাকাউন্টের ধরন ও যোগ দেওয়ার তারিখসহ একটি সারসংক্ষেপ দেখতে পান। আপনার ফোন, ইমেইল বা ঠিকানা তারা দেখেন না।",
        "আমাদের নির্দেশে যে সেবা প্রদানকারীরা তথ্য প্রক্রিয়া করে: Supabase (ডাটাবেস, সাইন-ইন ও ফাইল স্টোরেজ), Resend (ইমেইল পাঠানো), Google Firebase Cloud Messaging (অ্যান্ড্রয়েড অ্যাপে নোটিফিকেশন পৌঁছায়; নোটিফিকেশনে প্রেরক বা কলকারীর নাম এবং মেসেজের ছোট অংশ থাকতে পারে), Google Play (অ্যাপ আপডেট যাচাই), LiveKit (অ্যাপের ভেতরের কল সংযোগ ও অডিও-ভিডিও পৌঁছে দেওয়া; এজন্য একটি অ্যাকাউন্ট আইডি এবং আইপি ঠিকানার মতো প্রযুক্তিগত তথ্য ব্যবহার করে), sms.net.bd (Alpha Net, সাইন আপ, মোবাইল নম্বর পরিবর্তন ও অ্যাকাউন্ট ছাড়া অর্ডারের SMS যাচাই কোড পাঠানো), Pathao Courier (হোম ডেলিভারি: প্রতিটি অর্ডারের জন্য ক্রেতার নাম, ফোন নম্বর ও ডেলিভারি ঠিকানা, পার্সেলের ওজন ও পণ্যের বিবরণ এবং ক্যাশ অন ডেলিভারির পরিমাণ, আর প্রতিটি সেলারের পিকআপ ঠিকানা, যোগাযোগের নাম ও ফোন নম্বর পায়) এবং আমাদের হোস্টিং প্রদানকারী। সাপোর্ট দিতে ও প্ল্যাটফর্ম মডারেট করতে আমাদের টিম অভ্যন্তরীণ অ্যাডমিন টুলে অ্যাকাউন্ট, অর্ডার, রিপোর্ট, সাপোর্ট, চ্যাট ও কলের হিসাবের তথ্য দেখতে পারে।",
        "অন্যান্য: আইনে বাধ্য হলে সরকারি কর্তৃপক্ষ এবং গোপনীয়তার শর্তে পেশাদার উপদেষ্টা।",
        "বিজ্ঞাপন: ৩ নম্বর ধারায় বর্ণিত ওয়েবসাইট কার্যকলাপ Meta Pixel-এর মাধ্যমে Meta Platforms পায়। আমরা আপনার ব্যক্তিগত তথ্য বিক্রি করি না।",
      ],
    },
    {
      title: "৬. অ্যাকাউন্ট স্ট্যাটাস, মডারেশন ও দৃশ্যমানতা",
      paragraphs: [
        "আমরা অ্যাকাউন্টকে restricted বা frozen করতে পারি। Restricted অ্যাকাউন্টে বিক্রি বা তালিকা করার সুবিধা না-ও থাকতে পারে, যদিও কিছু ক্রেতা-সুবিধা থাকে। Frozen অ্যাকাউন্টে স্ট্যাটাস না তোলা পর্যন্ত কেনা, বিক্রি, মেসেজ ও সংশ্লিষ্ট সুবিধা বন্ধ থাকতে পারে।",
        "দেখানোর যোগ্য নয় এমন সেলারের তালিকা ব্রাউজ ও সার্চ থেকে লুকানো হতে পারে। রেকর্ড ও বিরোধ নিষ্পত্তির জন্য অর্ডার ও চ্যাটের ইতিহাস তবুও রাখা হতে পারে।",
      ],
    },
    {
      title: "৭. কতদিন তথ্য রাখি",
      paragraphs: [
        "আপনার অ্যাকাউন্ট সক্রিয় থাকাকালীন এবং তারপর আইনি, হিসাব, বিরোধ ও নিরাপত্তার প্রয়োজনে যতটুকু দরকার ততদিন অ্যাকাউন্ট ও লেনদেনের তথ্য রাখি। অর্ডারের মূল্য ও সার্ভিস চার্জের রেকর্ড অর্ডার রেকর্ডের অংশ হিসেবে থাকে।",
        "চ্যাট মেসেজ, আটকে দেওয়া মেসেজ ও কলের হিসাব অ্যাকাউন্ট থাকা পর্যন্ত এবং তারপর নিরাপত্তা, বিরোধ, জালিয়াতি প্রতিরোধ ও আইনি প্রয়োজনে যতদিন দরকার ততদিন রাখা হয়। কাউকে ব্লক করলে আগের মেসেজ মুছে যায় না।",
        "আপনি সাইন আউট করলে বা কোনো ডিভাইস নোটিফিকেশন নেওয়া বন্ধ করলে পুশ টোকেন বন্ধ করে দেওয়া হয়। আপনি ইমেইল আনসাবস্ক্রাইব করলে আপনাকে আর ইমেইল না পাঠাতে আপনার ঠিকানা একটি “ইমেইল পাঠানো যাবে না” তালিকায় রাখি।",
        "আপনি অ্যাকাউন্ট মুছে ফেলার অনুরোধ করতে পারেন (ধারা ৯ দেখুন)। আইন বা বৈধ প্রয়োজন (যেমন বিরোধ বা জালিয়াতি প্রতিরোধ) থাকলে কিছু তথ্য রাখতে হতে পারে এবং কিছু তথ্য সীমিত সময়ের জন্য ব্যাকআপে থাকতে পারে।",
      ],
    },
    {
      title: "৮. নিরাপত্তা",
      paragraphs: [
        "আমরা যুক্তিসঙ্গত প্রযুক্তিগত ও সাংগঠনিক ব্যবস্থা নিই — অ্যাক্সেস নিয়ন্ত্রণ, এনক্রিপ্টেড সংযোগ ও সীমিত কর্মী-প্রবেশসহ। কোনো প্রেরণ বা সংরক্ষণ পদ্ধতিই ১০০% নিরাপদ নয়। অনুগ্রহ করে লগইন তথ্য গোপন রাখুন এবং অননুমোদিত প্রবেশের সন্দেহ হলে আমাদের জানান।",
      ],
    },
    {
      title: "৯. আপনার পছন্দ ও অধিকার",
      paragraphs: [
        "আপনি অ্যাপ বা ওয়েবসাইটে প্রোফাইল ও ডেলিভারি তথ্যের বেশিরভাগ হালনাগাদ করতে পারেন এবং ডিভাইসের সেটিংসে নোটিফিকেশনের পছন্দ বদলাতে পারেন। প্রতিটি ঘোষণা-ইমেইলে আনসাবস্ক্রাইব লিংক থাকে; আপনার অর্ডার সংক্রান্ত সার্ভিস ইমেইল তবুও যাবে।",
        "অ্যাকাউন্ট বন্ধ করতে অ্যাপ বা ওয়েবসাইটে প্রোফাইলে “অ্যাকাউন্ট বন্ধ” ব্যবহার করুন। এটি আপনাকে Google Forms-এ হোস্ট করা একটি অনুরোধ ফর্মে নিয়ে যায়, তাই সেখানে আপনি যা লেখেন তা Google-ও প্রক্রিয়া করে। আপনি আমাদের ইমেইলও করতে পারেন। নিচের ইমেইলে আপনি আপনার ব্যক্তিগত তথ্য দেখা, সংশোধন বা মুছে ফেলার অনুরোধ অথবা গোপনীয়তা সংক্রান্ত উদ্বেগ জানাতে পারেন। ব্যবস্থা নেওয়ার আগে আমরা আপনার পরিচয় নিশ্চিত করতে পারি।",
      ],
    },
    {
      title: "১০. শিশু",
      paragraphs: [
        "প্ল্যাটফর্ম ব্যবসায়িক ব্যবহারকারীদের জন্য, ১৮ বছরের কমদের উদ্দেশ্যে নয়। কোনো শিশু আমাদের ব্যক্তিগত তথ্য দিয়েছে বলে মনে হলে আমাদের জানান; আমরা যথাযথ ব্যবস্থা নেব।",
      ],
    },
    {
      title: "১১. আন্তর্জাতিক প্রক্রিয়াকরণ",
      paragraphs: [
        "আমাদের কিছু সেবা প্রদানকারী বাংলাদেশের বাইরের দেশে তথ্য প্রক্রিয়া করতে পারে। তথ্য স্থানান্তর হলে আমরা সেবা ও প্রযোজ্য আইন অনুযায়ী উপযুক্ত পদক্ষেপ নিই।",
      ],
    },
    {
      title: "১২. পরিবর্তন",
      paragraphs: [
        "প্ল্যাটফর্ম বা আইন বদলালে আমরা এই প্রাইভেসি পলিসি হালনাগাদ করতে পারি। করলে “Last updated” তারিখ বদলাবে। গুরুত্বপূর্ণ পরিবর্তন অ্যাপ, ওয়েবসাইট বা ইমেইলেও জানানো হতে পারে। পরিবর্তন কার্যকর হওয়ার পর প্ল্যাটফর্ম ব্যবহার চালিয়ে গেলে আপনি হালনাগাদ নীতি মেনে নিয়েছেন ধরা হবে; আইনে অতিরিক্ত সম্মতি লাগলে তা আলাদা।",
      ],
    },
    {
      title: "১৩. যোগাযোগ",
      paragraphs: [
        `${LEGAL_COMPANY}`,
        `ঠিকানা: ${LEGAL_ADDRESS_BN}`,
        `ইমেইল: ${LEGAL_CONTACT_EMAIL}`,
      ],
    },
  ],
};

export const TERMS_AND_CONDITIONS: LegalDocument = {
  title: "Terms & Conditions",
  effectiveDate: LEGAL_EFFECTIVE_DATE,
  lastUpdated: LEGAL_LAST_UPDATED,
  sectionsEn: [
    {
      title: "1. Agreement",
      paragraphs: [
        `These Terms & Conditions (“Terms”) govern your use of the ${LEGAL_COMPANY} marketplace available through our Android app and website (the “Platform”). By creating an account, placing an order, or otherwise using the Platform, you agree to these Terms and our Privacy Policy.`,
        "If you do not agree, do not use the Platform.",
      ],
    },
    {
      title: "2. The Platform (marketplace role)",
      paragraphs: [
        "JBH provides technology that connects clothing wholesalers, retail sellers and buyers. Unless we expressly say otherwise in writing for a specific transaction, JBH is not the buyer or seller of listed goods, does not take ownership of them, and is not a party to the sales contract between users.",
        "Sellers are responsible for product quality, legality, accurate stock, fulfilment, after-sales issues, and any warranties they give. Buyers are responsible for reading listings and checking suitability. Buyers pay in cash on delivery; Pathao Courier collects the money and passes it to JBH, and JBH pays the seller as described in section 5.",
      ],
    },
    {
      title: "3. Eligibility and accounts",
      paragraphs: [
        "You must be at least 18 and able to enter a binding contract under the laws of Bangladesh. You must give accurate registration information (and, for seller accounts, store information) and keep it up to date.",
        "You are responsible for keeping your login details safe and for activity under your account. Tell us promptly about any unauthorised use.",
        "Account types: there are three — general, retail and wholesale. General users can buy, message sellers and leave reviews but cannot list products; they can ask us through Support to switch to a seller account, and we decide whether to approve it. Wholesale and retail seller accounts may list products. New retail and wholesale seller accounts can sell as soon as they are created. Sellers can manage incoming sales orders. Any signed-in account may place orders unless it is frozen.",
        "You need an account to order in the app; creating one requires confirming a mobile number you own with an SMS code. On the website you can also order without an account after confirming your mobile number with an SMS code; you must use a number you own, and you are responsible for orders placed with it. Misrepresenting your account type, identity, or business details breaches these Terms.",
      ],
    },
    {
      title: "4. Listings, pricing, and service charge",
      paragraphs: [
        "Sellers enter a base unit price (before the service charge) for each product. For buyers, JBH adds a service charge on top of that base price: currently 10% where the seller’s store type is wholesale and 15% where it is retail, unless we publish a different rate. The service charge is shown to buyers as part of the order price.",
        "JBH does not currently deduct any commission or fee from a seller’s base price for sales made through the Platform. We may introduce or change fees in future; if we do, we will update these Terms and tell sellers before the change applies.",
        "The amount charged for an order is the unit price including the service charge calculated by our servers when the order is placed. Order records keep the base price, service charge rate, service charge amount, and inclusive price. Changing a product’s base price later does not change orders already placed.",
        "Each listing has a minimum order quantity (MOQ). Wholesale listings need an MOQ of at least 6; retail listings at least 1. Buyers must order at least the MOQ.",
        "Prices, stock, MOQ, images, and descriptions must be accurate and lawful. We may remove or hide listings that break the law, these Terms, or marketplace standards.",
      ],
    },
    {
      title: "5. Orders, cancellations, and reviews",
      paragraphs: [
        "Placing an order sends a request to the seller through the Platform. Order statuses (pending, processing, shipped, completed, or cancelled) are updated through the Platform. Every order is delivered by Pathao Courier to the buyer’s address. The buyer pays for the items plus the delivery charge shown at checkout, in cash on delivery. Sellers must add a pickup address before listing new products, and a product can only be ordered once its seller’s pickup address is active with Pathao. Pathao may call the seller before pickup and the buyer before delivery, and the seller may also contact the buyer through the Platform’s chat or in-app call to confirm the order and address.",
        "Seller earnings and withdrawals: when an order is delivered, the seller earns the product price they set, without the JBH service charge and the delivery charge. The money can be withdrawn once Pathao has paid it to JBH. Sellers withdraw from the Earnings page to a bKash, Nagad or bank account they have added; each withdrawal must be at least ৳200. JBH pays the transfer fee and aims to send the money within 2 hours of the request. A newly added or changed payment method can receive money 24 hours after the change. Sellers are responsible for giving correct account details. JBH may reject a withdrawal request with a reason shown to the seller, for example when the account details look wrong; the money then stays in the seller’s balance.",
        "A buyer may cancel an order in the Platform while it is pending or being processed. A seller may cancel an order at any time before it is completed. The other party is notified when an order is cancelled. Once a parcel has been sent, the buyer should contact us for help. We may step in for safety, fraud, or abuse, but we are not required to resolve every commercial dispute.",
        "After an order is completed, the buyer may leave one review with a rating, comment, and photos. Reviews must be honest and respectful, and they show your name and photo publicly. We may remove reviews that break these Terms.",
      ],
    },
    {
      title: "6. Messaging, calls, notifications, email, blocking, and reports",
      paragraphs: [
        "Chat, in-app calls, push and in-app notifications, and emails are provided to support marketplace communication. Do not use them for spam, harassment, scams, or illegal content. We send service emails about your account and orders, and may send announcements that you can unsubscribe from at any time.",
        "No phone numbers or outside dealing: do not share or ask for a personal phone number or other contact details (such as WhatsApp, imo, Messenger or email), and do not ask anyone to order or pay outside the Platform. A chat message containing a phone number is blocked and you are warned. Repeated attempts, including attempts to get around the block, can lead to your account being restricted, frozen or permanently banned.",
        "Chat review: chats are not private from JBH. Messages are checked automatically, and our authorised team may read them, including blocked ones, as described in the Privacy Policy. By using chat you agree to this.",
        "In-app calls are available in our Android app to signed-in users who share a chat or an order. JBH does not record them. Do not record another person on a call without their permission, and do not use calls to harass anyone. In-app calls cannot be used for emergency services. We may limit repeated unanswered calls.",
        "You may block other users or report users and listings. We may investigate and act, but we cannot promise a particular outcome or response time.",
      ],
    },
    {
      title: "7. Account restriction and freeze",
      paragraphs: [
        "We may set an account to restricted or freeze (or otherwise limit access) if we reasonably believe there is a policy breach, fraud risk, legal risk, abuse, repeated attempts to share phone numbers or to take dealings outside the Platform, unpaid amounts for optional Platform services, incomplete verification, or another serious concern.",
        "Restricted accounts usually cannot upload or manage listings while some buyer features may remain. Frozen accounts usually cannot place orders, sell, or use messaging until the status is lifted. Listings from ineligible sellers may be hidden.",
        "We may reinstate, further limit, or permanently close accounts. You remain responsible for obligations to other users that arose before the restriction or freeze.",
      ],
    },
    {
      title: "8. Optional services",
      paragraphs: [
        "Features such as product advertisements, featured-store placement, and referral / content-creator programmes may be offered under extra instructions shown in the request screens. The price, duration, and our approval decision for these services are as stated when you apply, and we may accept or decline a request.",
        "Promotions do not guarantee any number of views, orders, or sales.",
      ],
    },
    {
      title: "9. Prohibited conduct",
      paragraphs: [
        "You must not: break the law; list prohibited or counterfeit goods; infringe intellectual property; scrape or attack the Platform; bypass security or access controls; use another person’s phone number or identity to order; put phone numbers or other contact details in chats, listings, reviews, names or pictures; arrange sales or payment outside the Platform with people you found through it; record calls without permission; manipulate prices, stock, reviews, or rankings dishonestly; harass others; create fake accounts; or use the Platform to help carry out fraud.",
      ],
    },
    {
      title: "10. Intellectual property",
      paragraphs: [
        "JBH owns the Platform’s software, branding, and related materials (excluding user content). You keep your rights in content you upload and give JBH a non-exclusive licence to host, display, and use that content to run and promote the marketplace.",
        "You confirm that you have the rights to the images and text you upload. If you believe a listing infringes your rights, email us at the address below with the listing and details of your claim, and we may remove it.",
      ],
    },
    {
      title: "11. Disclaimers",
      paragraphs: [
        "THE PLATFORM IS PROVIDED “AS IS” AND “AS AVAILABLE”. To the fullest extent the law permits, we do not promise uninterrupted availability, error-free operation, or fitness for a particular purpose.",
        "We do not endorse every seller or listing. Relying on listings, chat statements, or payment arrangements made outside the Platform is at your own risk.",
      ],
    },
    {
      title: "12. Limitation of liability",
      paragraphs: [
        "To the fullest extent the law permits, JBH is not liable for indirect, incidental, special, consequential, or punitive damages, or for lost profits, data, or goodwill, arising from your use of the Platform or from dealings between users.",
        "Our total liability for claims relating to the Platform in any twelve-month period is limited to the fees (if any) you paid JBH for optional Platform services in that period, or BDT 5,000 if you paid no such fees — except where liability cannot be limited by law (for example our proven fraud or wilful misconduct).",
      ],
    },
    {
      title: "13. Indemnity",
      paragraphs: [
        "You agree to indemnify and hold harmless JBH and its officers from claims arising out of your listings, orders, content, misuse of the Platform, or breach of these Terms, to the extent the law allows.",
      ],
    },
    {
      title: "14. Suspension and termination",
      paragraphs: [
        "You may stop using the Platform at any time and can ask us to close your account as described in the Privacy Policy. We may suspend or end access for breach of these Terms or for operational or legal reasons. Provisions that by their nature should continue (including liability limits, indemnity, and intellectual property) continue after termination.",
      ],
    },
    {
      title: "15. Changes to the Terms",
      paragraphs: [
        "We may update these Terms. The “Last updated” date will change when we do, and important changes may be shown in the app, on the website, or by email. Continuing to use the Platform after changes take effect means you accept them, except where the law requires additional consent.",
      ],
    },
    {
      title: "16. Governing law",
      paragraphs: [
        "These Terms are governed by the laws of Bangladesh. The courts of Bangladesh have jurisdiction, without limiting any mandatory consumer or business protections that cannot be waived.",
      ],
    },
    {
      title: "17. Contact",
      paragraphs: [
        `${LEGAL_COMPANY}`,
        `Address: ${LEGAL_ADDRESS_EN}`,
        `Email: ${LEGAL_CONTACT_EMAIL}`,
      ],
    },
  ],
  sectionsBn: [
    {
      title: "১. চুক্তি",
      paragraphs: [
        `এই শর্তাবলী (“শর্তাবলী”) আমাদের অ্যান্ড্রয়েড অ্যাপ ও ওয়েবসাইটের মাধ্যমে উপলব্ধ ${LEGAL_COMPANY} মার্কেটপ্লেস (“প্ল্যাটফর্ম”) ব্যবহার নিয়ন্ত্রণ করে। অ্যাকাউন্ট খুলে, অর্ডার করে বা অন্যভাবে প্ল্যাটফর্ম ব্যবহার করে আপনি এই শর্তাবলী ও আমাদের প্রাইভেসি পলিসিতে সম্মত হন।`,
        "আপনি সম্মত না হলে প্ল্যাটফর্ম ব্যবহার করবেন না।",
      ],
    },
    {
      title: "২. প্ল্যাটফর্ম (মার্কেটপ্লেসের ভূমিকা)",
      paragraphs: [
        "JBH এমন প্রযুক্তি দেয় যা পোশাকের পাইকারি বিক্রেতা, খুচরা সেলার ও ক্রেতাদের যুক্ত করে। কোনো নির্দিষ্ট লেনদেনের জন্য আমরা লিখিতভাবে অন্য কিছু না বললে, JBH তালিকাভুক্ত পণ্যের ক্রেতা বা বিক্রেতা নয়, পণ্যের মালিকানা নেয় না এবং ব্যবহারকারীদের মধ্যকার বিক্রয়চুক্তির পক্ষ নয়।",
        "পণ্যের মান, বৈধতা, স্টকের সঠিকতা, সরবরাহ, বিক্রয়-পরবর্তী সমস্যা এবং তাদের দেওয়া ওয়ারেন্টির দায় সেলারদের। তালিকা পড়া ও উপযুক্ততা যাচাইয়ের দায় ক্রেতার। ক্রেতা ক্যাশ অন ডেলিভারিতে পরিশোধ করেন; Pathao Courier টাকা সংগ্রহ করে JBH-কে দেয়, এবং ৫ নম্বর অংশে বলা নিয়মে JBH সেলারকে টাকা পাঠায়।",
      ],
    },
    {
      title: "৩. যোগ্যতা ও অ্যাকাউন্ট",
      paragraphs: [
        "আপনার বয়স কমপক্ষে ১৮ হতে হবে এবং বাংলাদেশের আইনে বাধ্যতামূলক চুক্তি করার সামর্থ্য থাকতে হবে। নিবন্ধনের সঠিক তথ্য (এবং সেলার অ্যাকাউন্টের ক্ষেত্রে দোকানের তথ্য) দিতে হবে এবং তা হালনাগাদ রাখতে হবে।",
        "লগইন তথ্য নিরাপদ রাখার এবং আপনার অ্যাকাউন্টের সব কার্যক্রমের দায় আপনার। অননুমোদিত ব্যবহার হলে দ্রুত আমাদের জানান।",
        "অ্যাকাউন্টের ধরন তিনটি: সাধারণ, খুচরা ও পাইকারি। সাধারণ ব্যবহারকারীরা পণ্য কিনতে, সেলারদের মেসেজ করতে ও রিভিউ দিতে পারেন, কিন্তু পণ্য তালিকাভুক্ত করতে পারেন না; সেলার অ্যাকাউন্টে যেতে চাইলে সাপোর্টের মাধ্যমে আবেদন করতে পারেন, এবং অনুমোদন দেওয়া হবে কি না তা আমরা ঠিক করি। পাইকারি ও খুচরা — দুই ধরনের সেলার অ্যাকাউন্টই পণ্য তালিকাভুক্ত করতে পারে। নতুন খুচরা ও পাইকারি সেলার অ্যাকাউন্ট তৈরি হওয়ার সাথে সাথেই বিক্রি করতে পারে। সেলাররা আসা সেলস অর্ডার ম্যানেজ করতে পারেন। সাইন ইন করা যেকোনো অ্যাকাউন্ট অর্ডার করতে পারে, ফ্রিজ করা না থাকলে।",
        "অ্যাপে অর্ডার করতে অ্যাকাউন্ট লাগে; অ্যাকাউন্ট খুলতে SMS কোড দিয়ে নিজের মোবাইল নম্বর যাচাই করতে হয়। ওয়েবসাইটে SMS কোড দিয়ে মোবাইল নম্বর যাচাই করে অ্যাকাউন্ট ছাড়াও অর্ডার করা যায়; নিজের নম্বরই ব্যবহার করতে হবে এবং সেই নম্বরে করা অর্ডারের দায় আপনার। অ্যাকাউন্টের ধরন, পরিচয় বা ব্যবসার তথ্য ভুলভাবে উপস্থাপন করা এই শর্তাবলী ভঙ্গ।",
      ],
    },
    {
      title: "৪. তালিকা, মূল্য ও সার্ভিস চার্জ",
      paragraphs: [
        "সেলাররা প্রতিটি পণ্যের জন্য বেস (সার্ভিস চার্জ ছাড়া) ইউনিট মূল্য লেখেন। ক্রেতার জন্য JBH সেই বেস মূল্যের উপরে সার্ভিস চার্জ যোগ করে: বর্তমানে সেলারের দোকানের ধরন পাইকারি হলে ১০% এবং খুচরা হলে ১৫% (আমরা ভিন্ন হার প্রকাশ না করলে)। সার্ভিস চার্জ ক্রেতাকে অর্ডারের মূল্যের অংশ হিসেবে দেখানো হয়।",
        "প্ল্যাটফর্মের মাধ্যমে হওয়া বিক্রিতে JBH এখন সেলারের বেস মূল্য থেকে কোনো কমিশন বা ফি কাটে না। ভবিষ্যতে ফি চালু বা পরিবর্তন হলে আমরা এই শর্তাবলী হালনাগাদ করব এবং তা কার্যকর হওয়ার আগে সেলারদের জানাব।",
        "অর্ডারের জন্য যে অঙ্ক নেওয়া হয় তা অর্ডারের সময় আমাদের সার্ভারের হিসাব করা সার্ভিস চার্জসহ ইউনিট মূল্য। অর্ডার রেকর্ডে বেস মূল্য, সার্ভিস চার্জ হার, সার্ভিস চার্জের পরিমাণ ও সার্ভিস চার্জসহ মূল্য থাকে। পরে পণ্যের বেস মূল্য বদলালে আগে হয়ে যাওয়া অর্ডার বদলায় না।",
        "প্রতিটি তালিকায় একটি সর্বনিম্ন অর্ডার পরিমাণ (MOQ) থাকে। পাইকারি তালিকায় MOQ কমপক্ষে ৬ এবং খুচরা তালিকায় কমপক্ষে ১। ক্রেতাকে অন্তত MOQ-এর সমান অর্ডার করতে হবে।",
        "মূল্য, স্টক, MOQ, ছবি ও বর্ণনা সঠিক ও বৈধ হতে হবে। আইন, এই শর্তাবলী বা মার্কেটপ্লেসের মান ভঙ্গ করলে আমরা তালিকা সরাতে বা লুকাতে পারি।",
      ],
    },
    {
      title: "৫. অর্ডার, বাতিল ও রিভিউ",
      paragraphs: [
        "অর্ডার করলে প্ল্যাটফর্মের মাধ্যমে সেলারের কাছে অনুরোধ যায়। অর্ডারের স্ট্যাটাস (pending, processing, shipped, completed বা cancelled) প্ল্যাটফর্মে হালনাগাদ হয়। প্রতিটি অর্ডার Pathao Courier ক্রেতার ঠিকানায় পৌঁছে দেয়। ক্রেতা পণ্যের দাম এবং চেকআউটে দেখানো ডেলিভারি চার্জ ক্যাশ অন ডেলিভারিতে পরিশোধ করেন। নতুন পণ্য তালিকাভুক্ত করার আগে সেলারকে পিকআপ ঠিকানা দিতে হয়, এবং সেলারের পিকআপ ঠিকানা Pathao-তে চালু হলেই কেবল পণ্যটি অর্ডার করা যায়। পিকআপের আগে Pathao সেলারকে এবং ডেলিভারির আগে ক্রেতাকে ফোন করতে পারে, আর অর্ডার ও ঠিকানা নিশ্চিত করতে সেলার প্ল্যাটফর্মের চ্যাট বা অ্যাপের ভেতরের কলে ক্রেতার সাথে যোগাযোগ করতে পারেন।",
        "সেলারের আয় ও টাকা তোলা: অর্ডার ডেলিভারি হলে সেলার তার নির্ধারিত পণ্যের দাম পান, JBH সার্ভিস চার্জ ও ডেলিভারি চার্জ ছাড়া। Pathao সেই টাকা JBH-কে দেওয়ার পর তা তোলা যায়। সেলার 'আয় ও টাকা তোলা' পেজ থেকে নিজের যোগ করা বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে টাকা তোলেন; প্রতিবার কমপক্ষে ৳২০০ তুলতে হয়। পাঠানোর খরচ JBH দেয় এবং অনুরোধের ২ ঘণ্টার মধ্যে টাকা পাঠানোর চেষ্টা করে। নতুন যোগ করা বা পরিবর্তিত মাধ্যমে পরিবর্তনের ২৪ ঘণ্টা পর টাকা পাঠানো যায়। সঠিক অ্যাকাউন্টের তথ্য দেওয়ার দায় সেলারের। JBH কারণ জানিয়ে টাকা তোলার অনুরোধ বাতিল করতে পারে, যেমন অ্যাকাউন্টের তথ্য ভুল মনে হলে; তখন টাকা সেলারের ব্যালেন্সেই থাকে।",
        "অর্ডার pending বা processing অবস্থায় থাকলে ক্রেতা প্ল্যাটফর্মে অর্ডার বাতিল করতে পারেন। অর্ডার সম্পন্ন হওয়ার আগে যেকোনো সময় সেলার অর্ডার বাতিল করতে পারেন। অর্ডার বাতিল হলে অন্য পক্ষকে জানানো হয়। পার্সেল পাঠানো হয়ে গেলে সাহায্যের জন্য ক্রেতাকে আমাদের সাথে যোগাযোগ করতে হবে। নিরাপত্তা, জালিয়াতি বা অপব্যবহারের ক্ষেত্রে আমরা হস্তক্ষেপ করতে পারি, কিন্তু প্রতিটি বাণিজ্যিক বিরোধ মেটানো আমাদের বাধ্যবাধকতা নয়।",
        "অর্ডার সম্পন্ন হলে ক্রেতা রেটিং, মন্তব্য ও ছবিসহ একটি রিভিউ দিতে পারেন। রিভিউ সৎ ও ভদ্র হতে হবে এবং তাতে আপনার নাম ও ছবি প্রকাশ্যে দেখা যায়। শর্তাবলী ভঙ্গ করলে আমরা রিভিউ সরাতে পারি।",
      ],
    },
    {
      title: "৬. মেসেজিং, কল, নোটিফিকেশন, ইমেইল, ব্লক ও রিপোর্ট",
      paragraphs: [
        "চ্যাট, অ্যাপের ভেতরের কল, পুশ ও ইন-অ্যাপ নোটিফিকেশন এবং ইমেইল মার্কেটপ্লেসের যোগাযোগে সহায়তার জন্য। স্প্যাম, হয়রানি, প্রতারণা বা অবৈধ কনটেন্টের জন্য এগুলো ব্যবহার করবেন না। আমরা আপনার অ্যাকাউন্ট ও অর্ডার সংক্রান্ত সার্ভিস ইমেইল পাঠাই এবং মাঝে মাঝে ঘোষণা পাঠাতে পারি, যা আপনি যেকোনো সময় আনসাবস্ক্রাইব করতে পারেন।",
        "ফোন নম্বর শেয়ার ও বাইরে লেনদেন নিষেধ: ব্যক্তিগত ফোন নম্বর বা অন্য যোগাযোগের তথ্য (যেমন WhatsApp, imo, Messenger বা ইমেইল) শেয়ার করবেন না বা চাইবেন না, এবং কাউকে প্ল্যাটফর্মের বাইরে অর্ডার বা পেমেন্ট করতে বলবেন না। চ্যাটে ফোন নম্বর থাকা মেসেজ আটকে দেওয়া হয় এবং আপনাকে সতর্ক করা হয়। বারবার চেষ্টা করলে, আটকানো এড়ানোর চেষ্টাসহ, আপনার অ্যাকাউন্ট সীমিত, ফ্রিজ বা স্থায়ীভাবে ব্যান করা হতে পারে।",
        "চ্যাট পর্যালোচনা: আপনার চ্যাট JBH-এর কাছে গোপন নয়। মেসেজ স্বয়ংক্রিয়ভাবে যাচাই করা হয়, এবং প্রাইভেসি পলিসিতে বলা অনুযায়ী আমাদের অনুমোদিত টিম তা (আটকে দেওয়া মেসেজসহ) পড়তে পারে। চ্যাট ব্যবহার করে আপনি এতে সম্মতি দেন।",
        "অ্যাপের ভেতরের কল আমাদের অ্যান্ড্রয়েড অ্যাপে সাইন ইন করা সেই ব্যবহারকারীদের জন্য, যাদের মধ্যে চ্যাট বা অর্ডার আছে। JBH কল রেকর্ড করে না। অন্য পক্ষের অনুমতি ছাড়া কল রেকর্ড করবেন না এবং কাউকে হয়রানি করতে কল ব্যবহার করবেন না। এই কল দিয়ে জরুরি সেবায় যোগাযোগ করা যায় না। বারবার না ধরা কল আমরা সীমিত করতে পারি।",
        "আপনি অন্য ব্যবহারকারীকে ব্লক করতে বা ব্যবহারকারী ও তালিকা রিপোর্ট করতে পারেন। আমরা তদন্ত করে ব্যবস্থা নিতে পারি, কিন্তু নির্দিষ্ট ফলাফল বা সময়ের নিশ্চয়তা দিতে পারি না।",
      ],
    },
    {
      title: "৭. অ্যাকাউন্ট সীমিত ও ফ্রিজ",
      paragraphs: [
        "নীতি লঙ্ঘন, জালিয়াতির ঝুঁকি, আইনি ঝুঁকি, অপব্যবহার, বারবার ফোন নম্বর শেয়ার বা প্ল্যাটফর্মের বাইরে লেনদেনের চেষ্টা, ঐচ্ছিক প্ল্যাটফর্ম সেবার বকেয়া, অসম্পূর্ণ যাচাই বা অন্য গুরুতর উদ্বেগ আছে বলে যুক্তিসঙ্গতভাবে মনে করলে আমরা অ্যাকাউন্টকে restricted বা freeze করতে (বা অন্যভাবে প্রবেশ সীমিত করতে) পারি।",
        "Restricted অ্যাকাউন্ট সাধারণত সেলার হিসেবে তালিকা আপলোড বা ম্যানেজ করতে পারে না, কিছু ক্রেতা-সুবিধা থাকতে পারে। Frozen অ্যাকাউন্ট স্ট্যাটাস না তোলা পর্যন্ত সাধারণত অর্ডার, বিক্রি বা মেসেজ করতে পারে না। অযোগ্য সেলারের তালিকা লুকানো হতে পারে।",
        "আমরা অ্যাকাউন্ট পুনরায় চালু, আরও সীমিত বা স্থায়ীভাবে বন্ধ করতে পারি। সীমিত বা ফ্রিজ হওয়ার আগে অন্য ব্যবহারকারীদের প্রতি যে দায় তৈরি হয়েছে তা আপনার থেকেই যায়।",
      ],
    },
    {
      title: "৮. ঐচ্ছিক সেবা",
      paragraphs: [
        "পণ্যের বিজ্ঞাপন, ফিচার্ড-স্টোর এবং রেফারেল / কনটেন্ট-ক্রিয়েটর প্রোগ্রামের মতো সুবিধা আবেদনের স্ক্রিনে দেখানো অতিরিক্ত নির্দেশনার অধীনে দেওয়া হতে পারে। এসব সেবার মূল্য, মেয়াদ এবং আমাদের অনুমোদনের সিদ্ধান্ত আবেদনের সময় যেমন বলা হয় তেমনই; আমরা কোনো অনুরোধ গ্রহণ বা প্রত্যাখ্যান করতে পারি।",
        "প্রমোশন নির্দিষ্ট সংখ্যক ভিউ, অর্ডার বা বিক্রির নিশ্চয়তা দেয় না।",
      ],
    },
    {
      title: "৯. নিষিদ্ধ আচরণ",
      paragraphs: [
        "আপনি যা করতে পারবেন না: আইন ভঙ্গ করা; নিষিদ্ধ বা নকল পণ্য তালিকাভুক্ত করা; বুদ্ধিবৃত্তিক সম্পত্তি লঙ্ঘন করা; প্ল্যাটফর্ম স্ক্র্যাপ বা আক্রমণ করা; নিরাপত্তা বা অ্যাক্সেস নিয়ন্ত্রণ এড়ানো; অর্ডারে অন্যের ফোন নম্বর বা পরিচয় ব্যবহার করা; চ্যাট, তালিকা, রিভিউ, নাম বা ছবিতে ফোন নম্বর বা অন্য যোগাযোগের তথ্য দেওয়া; প্ল্যাটফর্মে পরিচয় হওয়া কারো সাথে বাইরে বিক্রি বা পেমেন্টের ব্যবস্থা করা; অনুমতি ছাড়া কল রেকর্ড করা; অসততার সাথে মূল্য, স্টক, রিভিউ বা র‍্যাঙ্কিং কারসাজি করা; অন্যকে হয়রানি করা; ভুয়া অ্যাকাউন্ট খোলা; বা জালিয়াতিতে সহায়তায় প্ল্যাটফর্ম ব্যবহার করা।",
      ],
    },
    {
      title: "১০. বুদ্ধিবৃত্তিক সম্পত্তি",
      paragraphs: [
        "প্ল্যাটফর্মের সফটওয়্যার, ব্র্যান্ডিং ও সংশ্লিষ্ট উপকরণের (ব্যবহারকারীর কনটেন্ট বাদে) মালিক JBH। আপনার আপলোড করা কনটেন্টের অধিকার আপনারই থাকে এবং মার্কেটপ্লেস চালাতে ও প্রচার করতে সেই কনটেন্ট হোস্ট, প্রদর্শন ও ব্যবহারের জন্য আপনি JBH-কে একটি অ-একচেটিয়া লাইসেন্স দেন।",
        "আপনি নিশ্চিত করেন যে আপনার আপলোড করা ছবি ও লেখার অধিকার আপনার আছে। কোনো তালিকা আপনার অধিকার লঙ্ঘন করছে মনে করলে তালিকাটি ও আপনার দাবির বিবরণ সহ নিচের ঠিকানায় ইমেইল করুন; আমরা তালিকাটি সরাতে পারি।",
      ],
    },
    {
      title: "১১. দাবিত্যাগ",
      paragraphs: [
        "প্ল্যাটফর্ম “যেমন আছে” এবং “যেমন পাওয়া যায়” ভিত্তিতে দেওয়া হয়। আইন যতদূর অনুমতি দেয়, আমরা নিরবচ্ছিন্ন সেবা, ত্রুটিমুক্ত পরিচালনা বা কোনো নির্দিষ্ট উদ্দেশ্যের উপযুক্ততার প্রতিশ্রুতি দিই না।",
        "আমরা প্রতিটি সেলার বা তালিকা সমর্থন করি না। তালিকা, চ্যাটের কথা বা প্ল্যাটফর্মের বাইরের পেমেন্ট ব্যবস্থার উপর নির্ভর করা আপনার নিজ ঝুঁকিতে।",
      ],
    },
    {
      title: "১২. দায়ের সীমাবদ্ধতা",
      paragraphs: [
        "আইন যতদূর অনুমতি দেয়, প্ল্যাটফর্ম ব্যবহার বা ব্যবহারকারীদের মধ্যকার লেনদেন থেকে উদ্ভূত পরোক্ষ, আনুষঙ্গিক, বিশেষ, ফলস্বরূপ বা শাস্তিমূলক ক্ষতি অথবা মুনাফা, তথ্য বা সুনামের ক্ষতির জন্য JBH দায়ী নয়।",
        "যেকোনো বারো মাসের সময়কালে প্ল্যাটফর্ম সম্পর্কিত দাবিতে আমাদের মোট দায় সেই সময়ে ঐচ্ছিক প্ল্যাটফর্ম সেবার জন্য আপনি JBH-কে যে ফি (যদি থাকে) দিয়েছেন তাতে সীমাবদ্ধ, অথবা কোনো ফি না দিলে BDT ৫,০০০ — যেখানে আইনে দায় সীমিত করা যায় না (যেমন আমাদের প্রমাণিত প্রতারণা বা ইচ্ছাকৃত অসদাচরণ) সেখানে ব্যতীত।",
      ],
    },
    {
      title: "১৩. ক্ষতিপূরণ",
      paragraphs: [
        "আইন যতদূর অনুমতি দেয়, আপনার তালিকা, অর্ডার, কনটেন্ট, প্ল্যাটফর্মের অপব্যবহার বা এই শর্তাবলী ভঙ্গ থেকে উদ্ভূত দাবি থেকে JBH ও এর কর্মকর্তাদের ক্ষতিপূরণ দিতে ও দায়মুক্ত রাখতে আপনি সম্মত।",
      ],
    },
    {
      title: "১৪. স্থগিত ও সমাপ্তি",
      paragraphs: [
        "আপনি যেকোনো সময় প্ল্যাটফর্ম ব্যবহার বন্ধ করতে পারেন এবং প্রাইভেসি পলিসিতে বলা পদ্ধতিতে অ্যাকাউন্ট বন্ধের অনুরোধ করতে পারেন। শর্তাবলী ভঙ্গ বা পরিচালনাগত/আইনি কারণে আমরা প্রবেশ স্থগিত বা বন্ধ করতে পারি। প্রকৃতিগতভাবে যেসব বিধান টিকে থাকার কথা (দায়ের সীমা, ক্ষতিপূরণ ও বুদ্ধিবৃত্তিক সম্পত্তিসহ) সেগুলো সমাপ্তির পরও বহাল থাকে।",
      ],
    },
    {
      title: "১৫. শর্তাবলীর পরিবর্তন",
      paragraphs: [
        "আমরা এই শর্তাবলী হালনাগাদ করতে পারি। করলে “Last updated” তারিখ বদলাবে এবং গুরুত্বপূর্ণ পরিবর্তন অ্যাপ, ওয়েবসাইট বা ইমেইলে জানানো হতে পারে। পরিবর্তন কার্যকর হওয়ার পর প্ল্যাটফর্ম ব্যবহার চালিয়ে গেলে আপনি তা মেনে নিয়েছেন ধরা হবে; আইনে অতিরিক্ত সম্মতি লাগলে তা আলাদা।",
      ],
    },
    {
      title: "১৬. প্রযোজ্য আইন",
      paragraphs: [
        "এই শর্তাবলী বাংলাদেশের আইন দ্বারা নিয়ন্ত্রিত। বাংলাদেশের আদালতের এখতিয়ার থাকবে; যে বাধ্যতামূলক ভোক্তা বা ব্যবসায়িক সুরক্ষা ছাড় দেওয়া যায় না তা এতে সীমিত হয় না।",
      ],
    },
    {
      title: "১৭. যোগাযোগ",
      paragraphs: [
        `${LEGAL_COMPANY}`,
        `ঠিকানা: ${LEGAL_ADDRESS_BN}`,
        `ইমেইল: ${LEGAL_CONTACT_EMAIL}`,
      ],
    },
  ],
};
