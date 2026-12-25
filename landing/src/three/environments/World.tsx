import type { ReactNode } from 'react'
import { Terrace } from './Terrace'
import { DiningHall } from './DiningHall'
import { Feast, Served } from './Feast'
import { CHEF, TABLE_Y } from './layout'
import { KeyLight } from '../components/Lighting'
import { Model } from '../components/Batch'
import { FoodWall, Festoon } from './FoodWall'
import { phoneStand } from '../models/objects'
import { PhoneModel } from '../components/PhoneModel'

/** The whole restaurant, the same place on every page. Pages add their own objects as children. */
export function World({ children }: { children?: ReactNode }) {
  return (
    <>
      <Terrace />
      <DiningHall />
      <Feast at={CHEF} />
      <Served />
      <FoodWall />
      <Festoon />
      <group position={[-3.62, TABLE_Y + 0.0905, 6.95]} rotation={[-0.16, 0.42, 0]}>
        <PhoneModel />
      </group>
      <group position={[-3.62, TABLE_Y + 0.001, 6.95]} rotation-y={0.42}>
        <Model parts={phoneStand()} />
      </group>
      <KeyLight at={[2.3, 3.1, 0.7]} to={[0.6, 0.7, -1.5]} intensity={34} angle={0.6} reach={8} />
      <KeyLight at={[0.9, 3.7, 11.6]} to={[0, 0.75, 10.4]} intensity={42} angle={0.6} reach={7} />
      {children}
    </>
  )
}
