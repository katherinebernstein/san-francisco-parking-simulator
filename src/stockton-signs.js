import {canvas} from './shapes.js'

// These faces share a canvas. Bleed the awning colour into the gutters
// so mipmapping cannot pull a white stripe across the next shop.
const shops={
  trattoria:['ACQUOLINA','#bd5035','#fff2db','bold 76px Georgia'],
  pasta:['PIZZA   •   PASTA','#bd5035','#fff2db','bold 56px Georgia'],
  gelato:['Entropy Creamery','#201f20','#fffaf2','italic bold 63px Georgia'],
  pizza:['Tony’s','#a61b25','#ffdd8b','italic bold 102px Georgia'],
  napoli:['PIZZA  NAPOLETANA','#a61b25','#ffdd8b','bold 47px Georgia'],
  slice:['SLICE HOUSE','#962626','#fff2de','900 73px Arial'],
  flowers:['Angel Flowers','#1d5646','#fff6ed','italic 62px Georgia'],
  cantina:['NORTH BEACH  CANTINA','#303334','#e9c482','bold 50px Georgia'],
  clinic:['NORTH EAST MEDICAL SERVICES','#767371','#fff7ed','bold 35px Arial'],
  restaurant:['NORTH BEACH RESTAURANT','#26251f','#e6cc92','bold 42px Georgia'],
  local:['LUKE’S LOCAL','#f9ecd5','#244436','900 67px Arial'],
  inn:['WASHINGTON SQUARE INN','#263333','#f9deab','bold 44px Georgia'],
  club:['S. F.  ITALIAN  ATHLETIC  CLUB','#eee6d9','#484139','bold 36px Georgia'],
  station:['UNITED STATES POST OFFICE','#e1dcce','#25293c','bold 39px Georgia'],
  coffee:['HOLE IN THE WALL','#242321','#f8ecd3','bold 54px Georgia'],
  books:['Libreria Pino','#f4f1ee','#241f1e','79px Georgia']
}
const names=Object.keys(shops)
export function stocktonLettering(){
  const [map,c]=canvas(1024,1024)
  c.textAlign='center';c.textBaseline='middle'
  for(const [i,name] of names.entries()){
    const [title,back,ink,font]=shops[name]
    c.save();c.translate(i%2*512,Math.floor(i/2)*128)
    c.fillStyle=back;c.fillRect(0,0,512,128)
    c.font=font;c.fillStyle=ink
    if(name==='books'){
      c.fillText('Pino',394,66,169)
      c.fillStyle='#b82e26';c.fillText('Libreria',161,66,272)
    }else c.fillText(title,256,66,450)
    if(['pizza','napoli','pasta','trattoria','restaurant','slice','inn'].includes(name)){
      for(const y of [10,114])c.fillRect(5,y,502,3)
    }
    c.restore()
  }
  return map
}

export function lettering(p,name,x,y,z,w,h){
  const i=names.indexOf(name),u=(i%2)*.5,v=1-Math.floor(i/2)*.125
  p.panel('stockton',0xffffff,x,y,z,w,h,[u+.006,v-.121,u+.494,v-.004],.8)
}
