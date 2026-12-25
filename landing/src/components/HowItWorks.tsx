import Room from './Room'
import Sheet, { Rows } from './Sheet'
import { photos } from '../content/photos'

const steps = [
  {
    title: 'Discover restaurants',
    highlight: 'curated selection',
    img: photos.diningRoom,
    body: 'Browse through a handpicked selection of top-tier restaurants, hidden gems, and local favorites.',
  },
  {
    title: 'Book your table',
    highlight: 'instant booking',
    img: photos.plating,
    body: 'Secure your preferred table in a few taps — no calls, no waiting. Choose time, seats, and occasion.',
  },
  {
    title: 'Hold your spot',
    highlight: 'reserved for you',
    img: photos.terrace,
    body: 'Your table is held for you. Arrive on time and walk straight in — no queues, no hassle.',
  },
  {
    title: 'Enjoy your meal',
    highlight: 'unforgettable experience',
    img: photos.platters,
    body: 'Step into an exceptional dining experience with your table ready and waiting.',
  },
  {
    title: 'Pay seamlessly',
    highlight: 'best price locked',
    img: photos.paying,
    body: 'Split bills, pay digitally, and unlock the best price with automatic discounts applied.',
  },
  {
    title: 'Earn rewards',
    highlight: 'exclusive benefits',
    img: photos.syrup,
    body: 'Collect points, unlock exclusive offers, and get rewarded for every reservation.',
  },
]

export default function HowItWorks() {
  return (
    <div id="how-it-works">
      <Room shot="how-top" className="page-top">
        <span className="label">How it works</span>
        <h1>
          Your dining journey, <span className="soft">simplified.</span>
        </h1>
        <p className="lead">From discovery to rewards — every step designed for you.</p>
      </Room>
      <Sheet>
        <Rows items={steps} />
      </Sheet>
    </div>
  )
}
