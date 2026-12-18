import {asset} from './asset.js'

export function makeSound(onChange=()=>{}){
  const levels={city:.43,engine:.36,tires:0,arrival:.96,signal:.62,message:.85,passby:.42,bell:.55,horn:.71,proximity:.58,knock:.85,leaving:1,shift:.9,curb:.83,radio:.36}
  const buffers={},loops={},shots=new Set()
  let ctx,bus,muted=false,arrivalPending=false,mode='idle',paused=false
  let radio=true,station
  const preference='sf-parking.title-radio'
  try{radio=localStorage.getItem(preference)!=='off'}catch{}
  function status(){
    onChange({muted,radio,playing:!!station&&ctx.state==='running'&&!muted,available:!!window.AudioContext})
  }
  function play(key,loop=false,gain=1){
    // Drive is a user gesture, and the first GPS cue can precede MP3
    // decoding. Start on the audio clock as soon as its buffer is ready.
    if(key==='arrival'&&ctx&&!buffers[key]){arrivalPending=true;return}
    if(!ctx||!buffers[key]||ctx.state!=='running'&&!loop&&key!=='arrival')return
    const node=ctx.createBufferSource(),amp=ctx.createGain()
    amp.gain.value=levels[key]*gain;node.buffer=buffers[key]
    node.loop=loop;node.connect(amp);amp.connect(bus)
    if(loop)loops[key]={node,amp}
    else{shots.add(node);node.onended=()=>shots.delete(node)}
    node.start()
  }
  function fade(param,v,time=.095){param?.setTargetAtTime(v,ctx.currentTime,time)}
  function tune(){
    // Give the radio and its opening bell their own fader. A delayed decode
    // or a pending autoplay request must never start a theme in the car.
    const wanted=mode==='title'&&radio&&buffers.radio
    if(!wanted&&station){
      fade(station.gain.gain,0,.053)
      for(const node of station.nodes)node.stop(ctx.currentTime+.32)
      station=null
    }else if(wanted&&!station){
      const gain=ctx.createGain()
      gain.gain.value=0;gain.connect(bus)
      fade(gain.gain,1,.19)
      station={gain,nodes:[]}
      function layer(key,level,delay,rate=1){
        const source=ctx.createBufferSource(),volume=ctx.createGain()
        volume.gain.value=level
        source.buffer=buffers[key];source.loop=key==='radio'
        source.playbackRate.value=rate
        source.connect(volume);volume.connect(gain)
        source.start(ctx.currentTime+delay)
        station.nodes.push(source)
      }
      layer('radio',levels.radio,0)
      if(buffers.bell)layer('bell',.235,2.75,.973)
    }
    status()
  }
  function init(title=false){
    if(!window.AudioContext){status();return}
    const next=title?'title':'game'
    const changed=mode!==next
    mode=next;paused=false
    if(!ctx){
      ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.value=muted?0:.95
      ctx.onstatechange=status
      for(const key of Object.keys(levels)){
        fetch(asset('/audio/'+key+'.mp3')).then(r=>r.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf)).then(data=>{
          buffers[key]=data
          if(key==='arrival'&&arrivalPending){arrivalPending=false;play(key)}
          if(key==='radio')tune()
          if(['city','tires','engine'].includes(key))play(key,true,mode==='title'&&key==='engine'?0:1)
        }).catch(err=>{if(key==='radio'){radio=false;status()}console.warn('Audio unavailable',key,err)})
      }
    }
    if(changed){
      fade(loops.city?.amp.gain,title?.43:.4)
      fade(loops.engine?.amp.gain,title?0:.34)
      fade(loops.tires?.amp.gain,0)
      if(title)stop()
    }
    tune()
    if(!document.hidden)ctx.resume().catch(status)
  }
  function update(p){
    if(!ctx||mode!=='game')return
    const speed=Math.abs(p.v)
    fade(loops.city?.amp.gain,p.gear===0?.58:.4)
    fade(loops.engine?.node.playbackRate,1+p.gas*.44+speed*.049)
    fade(loops.engine?.amp.gain,p.gear?.34+.13*p.gas:0)
    fade(loops.tires?.amp.gain,Math.min(.42,speed*.052))
  }
  function toggle(){
    muted=!muted
    if(bus)fade(bus.gain,muted?0:.95,.035)
    if(!muted&&!paused)ctx?.resume().catch(status)
    status()
  }
  function toggleRadio(){
    if(mode!=='title')return
    // When autoplay was denied, the first press means play, not mute.
    radio=!(station&&ctx.state==='running'&&!muted)
    try{localStorage.setItem(preference,radio?'on':'off')}catch{}
    if(radio&&muted)toggle()
    init(true)
  }
  function pause(){paused=true;ctx?.suspend().catch(()=>{})}
  function visibility(){
    if(document.hidden)ctx?.suspend().catch(()=>{})
    else if(!paused)ctx?.resume().catch(status)
  }
  function stop(){arrivalPending=false;for(const n of shots)n.stop();shots.clear()}
  return {init,update,play,toggle,toggleRadio,visibility,pause,stop,get time(){return ctx?.currentTime??0}}
}
