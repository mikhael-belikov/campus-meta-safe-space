/** Shared, mutated once per frame by <Lighting>; scenery reads it without re-rendering. */
export const ambience = {
  /** 0 = Sunlit Dreamscape, 1 = Candlelit Eerie. */
  eerie: 0,
  /** 1 while the CCTV reveal is running. */
  dim: 0,
  /** True once a winner is on the velvet sofa; `glory` eases towards it. */
  crowned: false,
  glory: 0,
}
