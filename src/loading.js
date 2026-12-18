const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))

// A single animation callback runs before paint. Leave a whole frame for
// the browser to present the change, including after a background-tab load.
export async function afterPaint(){
  do{
    if(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
    await frame()
    await frame()
  }while(document.hidden)
}

// Wait only at a scene boundary. A completed renderer.render() may still
// leave a large queue of work on the GPU, especially on the first drive.
async function waitForStreet(gl){
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(sync){
    gl.flush()
    try{
      let status
      do{
        await frame()
        status=gl.clientWaitSync(sync,0,0)
      }while(status===gl.TIMEOUT_EXPIRED)
      if(status===gl.WAIT_FAILED)gl.finish()
    }finally{gl.deleteSync(sync)}
  }else gl.finish()
  if(gl.isContextLost())throw Error('The graphics connection was lost.')
}

// Resizing can clear the canvas either while the GPU is busy or between
// dismissing the loader and painting the unobstructed street.
export async function presentStreet(gl,{render,needsRedraw,reveal,driving}){
  let revealed=false
  do{
    render()
    await waitForStreet(gl)
    if(needsRedraw())continue
    if(!revealed){reveal();revealed=true}
    if(driving)await afterPaint()
  }while(needsRedraw())
}

export function streetLoader(){
  const get=id=>document.getElementById(id)
  const dialog=get('streetLoading'),load=get('load'),actions=get('actions')
  const stage=get('loadStage'),count=get('loadCount'),bar=get('loadProgress')
  dialog.oncancel=e=>e.preventDefault()
  function begin(driving){
    load.hidden=false
    if(driving){
      dialog.append(load)
      dialog.showModal()
    }else actions.hidden=true
  }
  function step(n,label,done=0,total=0){
    if(stage.textContent!==label)stage.textContent=label
    count.textContent=total?done+' / '+total+(n===0?' files':' blocks'):'Step '+(n+1)+' of '+bar.max
    bar.value=n+(total?done/total:0)
  }
  async function files(jobs){
    let done=0
    const progress=()=>step(0,'Loading streets…',done,jobs.length)
    progress()
    return Promise.all(jobs.map(async job=>{
      const result=await job
      done++
      progress()
      return result
    }))
  }
  function end(){
    bar.value=bar.max
    load.hidden=true
    if(dialog.open){
      dialog.close()
      actions.before(load)
    }
    actions.hidden=false
  }
  return {begin,step,files,end}
}
