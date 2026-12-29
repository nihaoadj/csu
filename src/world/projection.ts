import * as T from 'three'
import site from './site.json'

// Convert exported coordinates back through WGS84 before applying the game projection.
export function campusTransform(meta:Record<string,unknown>) {
  const {localOrigin,xOffset,zOffset,xPerDegree,zPerDegree} = meta
  if (!Array.isArray(localOrigin) || localOrigin[0]!==112.925 || localOrigin[1]!==28.166 ||
      xOffset!==-1000 || zOffset!==-1000 || xPerDegree!==98200 || zPerDegree!==-110840)
    throw new Error('xiaoxiang.glb · 坐标约定已改变，请重新校准')
  const [lat,lon] = site.origin as [number,number]
  const angle = Math.PI/180, eccentricity = .00669437999014
  const f = 1-eccentricity*Math.sin(lat*angle)**2
  const north = 6378137*angle*(1-eccentricity)/f**1.5
  const east = 6378137*angle*Math.cos(lat*angle)/Math.sqrt(f)
  return new T.Matrix4().set(
    0,0,-north/zPerDegree,north*(lat-localOrigin[1]+zOffset/zPerDegree),
    0,1,0,0,
    -east/xPerDegree,0,0,east*(lon-localOrigin[0]+xOffset/xPerDegree),
    0,0,0,1)
}
