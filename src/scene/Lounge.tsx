import { memo } from 'react'
import { Architecture, Lamps } from './room/Architecture'
import { Banquette } from './room/Banquette'
import { CoffeeTable } from './room/CoffeeTable'
import { Decor } from './room/Decor'
import { Settee } from './room/Settee'
import { Rug } from './room/Textiles'

/** The procedural room. Everything in it is static apart from lamps, light and tar. */
export const Lounge = memo(function Lounge() {
  return (
    <group>
      <Architecture />
      <Lamps />
      <Rug />
      <Banquette />
      <Settee />
      <CoffeeTable />
      <Decor />
    </group>
  )
})
