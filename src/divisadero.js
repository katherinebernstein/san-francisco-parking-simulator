// Measured along Divisadero from Fulton toward Fell. Addresses and labels
// stay fixed across parking seeds. See concepts/divisadero for provenance.
export const tenants={
  500:['MADRONE ART BAR',0x414349],
  507:['NEPA',0x913722],
  512:['SF HARDWARE',0x753420],
  518:['BÁNH MÌ VIỆT',0x216653],
  528:['HORSEFEATHER',0x302b23],
  530:['THE POSTAL CHASE',0x29455f],
  531:['SOUVLA',0x223c58],
  536:['ALAMO SQUARE CLEANERS',0x3e5159],
  537:['POPULATION',0x2b2a26],
  543:['CLUB WAZIEMA',0x63261d],
  550:['BI-RITE MARKET',0x243c50],
  553:['PHO DIVIS',0x42493a],
  559:['KATSUO + KOMBU',0x212426],
  600:['RARE DEVICE',0x495449],
  601:['BEAN BAG CAFE',0x573627],
  608:['LOVING CUP',0xe5e0d9],
  616:['EMPORIUM',0x2e2a28],
  624:['ASMBLY HALL',0x393b3c],
  628:['THE INDEPENDENT',0x211f1e],
  651:['LUMIÈRE OPTOMETRY',0x273238],
  655:['BAR CRUDO',0x2b3535],
  661:['BERETTA',0x463326],
  705:['4505 BURGERS & BBQ',0x883228],
  717:['PRECISION AUTO REPAIR',0x264465],
  728:['THE PERISH TRUST',0x253d4c]
}

// South edge of each frontage in chapter meters and the sign, if known.
// Zero leaves an unlettered shop. Omitted numbers retain housing or garages.
// Subdivisions inside a footprint are estimates where address points coincide.
const east=[
  [17.7],[26.2],[34.3],[43.3],[50.6,736],[59.9,728],[67.4],[75.6],[85],[105],
  [122,0],[132],[144.7],[164.5,628],[183.5,616],[191,0],[210,600],
  // The first 16 m after the intersection belong to the dedicated Nopa mesh.
  [245.2,550],[249.5,0],[257,536],[264.6,530],[272.4,528],[280.7,518],
  [288,512],[295.3,0],[315,500]
]
const west=[
  [20,0],[29,0],[39,0],[47,0],[55,0],[66,717],[80,705],[105],
  [124.2,661],[131.8,655],[139.8,651],[148,0],[155.7,0],[162.7,0],
  [175.5],[185,0],[210,601],
  [226.2,0],[233.4,559],[241.7,553],[249.2,543],[256.8,537],[264.5,531],
  [273,0],[281,507],[288],[295.5,0],[315,0]
]

export function frontages(block,side,from,to) {
  const rows=[]
  let a=from
  for(const [z,address] of side<0?east:west) {
    const b=Math.min(to,z-block.z)
    if(b<=a)continue
    rows.push({a,b,address})
    a=b
    if(a>=to)break
  }
  return rows
}
