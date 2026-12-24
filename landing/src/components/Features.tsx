import Room, { Tour } from './Room'

const features = [
  {
    title: 'Instant table holds',
    highlight: '5-minute lock',
    body: 'Reserve a table and we lock it for 5 minutes while payment confirms — you never lose a booking to a slow queue.',
  },
  {
    title: 'Smart offer stacking',
    highlight: 'best price always',
    body: 'Restaurant, platform, and bank-funded discounts are calculated automatically so you always land the best price.',
  },
  {
    title: 'Split any way',
    highlight: 'flexible payments',
    body: 'Even split, by item, or custom shares — everyone at the table pays their part in one tap.',
  },
  {
    title: 'Hungora Wallet',
    highlight: 'instant refunds',
    body: 'Top up once, pay everywhere. Refunds on cancelled bookings land back instantly.',
  },
  {
    title: 'Real-time everything',
    highlight: 'live updates',
    body: 'Live booking status, offer approvals, and payment confirmations the second they happen.',
  },
  {
    title: 'Bank-grade security',
    highlight: 'razorpay powered',
    body: 'Payments run on Razorpay with end-to-end encryption. Card details never touch our servers.',
  },
]

export default function Features() {
  return (
    <div id="features">
      <Room shot="features-top" side="right">
        <span className="label">Platform Features</span>
        <h2>
          Everything a table needs, <span className="soft">built in.</span>
        </h2>
        <p className="lead">One platform for the entire dine-in journey — from booking to settlement.</p>
      </Room>
      <Tour name="feature" items={features} />
    </div>
  )
}
