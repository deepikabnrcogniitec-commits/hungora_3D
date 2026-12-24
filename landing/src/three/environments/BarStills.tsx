import { Prop, type PropName } from '../components/Props'
import { BAR } from '../shots'


/** Objects set out along the marble bar, one for each feature, with a small light over each. */
export function BarStills({ items }: { items: PropName[] }) {
  return (
    <group>
      {items.map((name, i) => (
        <Prop key={name} name={name} at={[BAR.x(i, items.length), BAR.top, BAR.z, Math.PI + (i % 2 ? 0.35 : -0.35), 1.25]} />
      ))}
      <pointLight position={[0, 2, 15.6]} color="#ffd2a0" intensity={3.2} distance={7} decay={1.6} />
      {[-3, 3].map((lx) => (
        <pointLight key={lx} position={[lx, 1.9, 15.7]} color="#ffd2a0" intensity={2.4} distance={4.5} decay={1.6} />
      ))}
    </group>
  )
}
