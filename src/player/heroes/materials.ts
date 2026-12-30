import * as T from 'three'

// Local projections of the supplied turnarounds are optional. A checkout
// without the source art still uses the sculpted panels and procedural suit.
const sources=import.meta.glob<string>('../../../art/characters/projected/*.webp',{
  eager:true,query:'?inline',import:'default',
})
const surfaces=new Map<string,T.MeshPhysicalMaterial>()

export async function loadHeroMaps() {
  const loader=new T.TextureLoader()
  await Promise.all(Object.entries(sources).map(async([path,url])=>{
    const name=path.split('/').at(-1)!.slice(0,-5)
    const map=await loader.loadAsync(url)
    map.name=name
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    const cloth=name.startsWith('spider')
    const armor=name.startsWith('iron')
    const skin=name==='thanos-arm'||name==='thanos-face'
    const surface=new T.MeshPhysicalMaterial({
      map,name,color:armor?0xece2e2:cloth?0xf2edfc:0xeeeae6,
      metalness:armor?.67:cloth||skin?.04:.59,
      roughness:armor?.36:cloth?.61:skin?.68:.49,
      clearcoat:armor?.48:.04,clearcoatRoughness:.21,
      sheen:cloth?.29:0,sheenColor:0x627798,sheenRoughness:.48,
    })
    surfaces.set(name,surface)
  }))
}

export function projected(name?:string) {
  return name?surfaces.get(name):undefined
}
