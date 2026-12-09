export interface PrivacySection {
  id: string
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

export const PRIVACY_LAST_UPDATED = '9 December 2026'

export const PRIVACY_SUMMARY: string[] = [
  'We collect only what we need to take your order, book your table, or reply to you.',
  'We never sell your personal data.',
  'You can ask to see, correct or delete your data at any time by emailing us.',
]

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: 'who-we-are',
    title: '1. Who we are',
    paragraphs: [
      'Hestiia Restaurant (“Hestiia”, “we”, “us”) is a pure vegetarian restaurant in Shyam Nagar, Kanpur. This policy explains what personal information we collect through this website, why we collect it, and the choices you have. By using the website or submitting a form, you agree to this policy.',
    ],
  },
  {
    id: 'information-we-collect',
    title: '2. Information we collect',
    paragraphs: ['What we collect depends on what you do on the website:'],
    bullets: [
      'Orders: your name, phone number, email (optional), delivery address, landmark, pincode, order notes and the items you order.',
      'Table reservations: your name, phone number, email (optional), date, time, number of guests, occasion and any notes.',
      'Party and event enquiries: your name, phone number, email, type of event, date, number of guests and your message.',
      'Contact messages: your name, email, phone number (optional), subject and message.',
      'Reviews and photos: your name, rating, comment and any photo you choose to upload.',
      'Loyalty programme: your phone number, name and email if you give them, and your points history.',
      'Order messages: the messages you send us about an order.',
      'Payment details: if you pay by UPI, the transaction reference (UTR) you enter so we can match your payment.',
      'Data stored on your device: your cart, saved dishes, a random guest ID, your recent order numbers and, if you use Loyalty, your phone number.',
    ],
  },
  {
    id: 'how-we-use',
    title: '3. How we use your information',
    bullets: [
      'To take, prepare and deliver your orders.',
      'To confirm and manage your table bookings and event enquiries.',
      'To send you order and booking updates by call, SMS or WhatsApp.',
      'To answer your questions, requests and complaints.',
      'To run our loyalty programme and apply offers.',
      'To show reviews and photos you submitted, with the name you gave.',
      'To keep the website working, safe and easy to use.',
      'To meet legal, accounting and tax requirements.',
    ],
  },
  {
    id: 'payments',
    title: '4. Payments',
    paragraphs: [
      'We accept payment by UPI. Your payment is handled by your UPI app and your bank. We never ask for or store your card number, bank account number or UPI PIN.',
    ],
  },
  {
    id: 'cookies-and-storage',
    title: '5. Cookies and device storage',
    paragraphs: [
      'We do not use advertising cookies. To make the website work, your browser stores small pieces of information on your device, such as your cart, saved dishes and guest ID. This stays in your browser until you clear it, and you can clear it at any time in your browser settings.',
      'We may use basic usage statistics, for example which buttons are tapped, without your name or phone number.',
      'Our Contact page shows an embedded Google Map. Google may set its own cookies when the map loads.',
    ],
  },
  {
    id: 'who-we-share-with',
    title: '6. Who we share it with',
    paragraphs: [
      'We do not sell or rent your personal data.',
      'We share it only as needed: with our staff and delivery partners to complete your order; with technology providers that host the website and store data for us; with your bank or UPI app for payments; and with authorities when the law requires it.',
      'Our website links to other services such as Google Maps, Instagram, Facebook, Zomato, Swiggy, EazyDiner, District, Justdial and WhatsApp. They have their own privacy policies, and we are not responsible for them.',
    ],
  },
  {
    id: 'calls-sms-whatsapp',
    title: '7. Calls, SMS and WhatsApp',
    paragraphs: [
      'We contact you about your order or booking using the phone number you give us. We send offers or promotions only if you agree, and you can tell us to stop at any time.',
    ],
  },
  {
    id: 'retention',
    title: '8. How long we keep your information',
    // TODO client: confirm exact retention period.
    paragraphs: [
      'We keep order and booking records for as long as needed to serve you, handle complaints and meet legal and tax requirements, and then delete or anonymise them.',
    ],
  },
  {
    id: 'security',
    title: '9. Security',
    paragraphs: [
      'We use reasonable technical and organisational measures to protect your information. No website or system is completely secure, so we cannot guarantee absolute security.',
    ],
  },
  {
    id: 'your-rights',
    title: '10. Your rights and choices',
    paragraphs: [
      'Under applicable Indian law, including the Digital Personal Data Protection Act, 2023, you can:',
    ],
    bullets: [
      'Ask to see the personal information we hold about you.',
      'Ask us to correct or update it.',
      'Ask us to delete it.',
      'Withdraw your consent, or opt out of promotions.',
      'Make a complaint about how we handle your data.',
    ],
  },
  {
    id: 'children',
    title: '11. Children',
    paragraphs: [
      'Our website is not meant for children under 18. If you are under 18, please use it with a parent or guardian. If you think a child has given us personal information, contact us and we will delete it.',
    ],
  },
  {
    id: 'changes',
    title: '12. Changes to this policy',
    paragraphs: [
      'We may update this policy from time to time. The date at the top shows the latest version. If you keep using the website after an update, you accept the updated policy.',
    ],
  },
  {
    id: 'contact-us',
    title: '13. Contact us',
    // TODO client: name a grievance contact person if the client wants one shown.
    paragraphs: ['Questions, requests or complaints about your data:'],
  },
]
