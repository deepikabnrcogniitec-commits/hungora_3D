import Sheet, { Head, Rows } from './Sheet'
import { photos } from '../content/photos'

const features = [
  {
    title: 'Instant table holds',
    highlight: '5-minute lock',
    img: photos.diningRoom,
    body: 'Reserve a table and we lock it for 5 minutes while payment confirms — you never lose a booking to a slow queue.',
  },
  {
    title: 'Smart offer stacking',
    highlight: 'best price always',
    img: photos.syrup,
    body: 'Restaurant, platform, and bank-funded discounts are calculated automatically so you always land the best price.',
  },
  {
    title: 'Split any way',
    highlight: 'flexible payments',
    img: photos.sharing,
    body: 'Even split, by item, or custom shares — everyone at the table pays their part in one tap.',
  },
  {
    title: 'Hungora Wallet',
    highlight: 'instant refunds',
    img: photos.sizzler,
    body: 'Top up once, pay everywhere. Refunds on cancelled bookings land back instantly.',
  },
  {
    title: 'Real-time everything',
    highlight: 'live updates',
    img: photos.flames,
    body: 'Live booking status, offer approvals, and payment confirmations the second they happen.',
  },
  {
    title: 'Bank-grade security',
    highlight: 'razorpay powered',
    img: photos.paying,
    body: 'Payments run on Razorpay with end-to-end encryption. Card details never touch our servers.',
  },
]

export default function Features() {
  return (
    <Sheet id="features">
      <Head label="Platform Features" lead="One platform for the entire dine-in journey — from booking to settlement.">
        Everything a table needs, <span className="soft">built in.</span>
      </Head>
      <Rows items={features} />
    </Sheet>
  )
}
