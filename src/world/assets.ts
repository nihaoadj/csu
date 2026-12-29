import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export const base = './assets/campus/xiaoxiang/'

export async function readAsset<T>(url: string, decode: (response: Response) => Promise<T>) {
  const signal = AbortSignal.timeout(15_000)
  try {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await decode(response)
  } catch (error) {
    const reason = signal.aborted ? '请求超时' : error instanceof Error ? error.message : '读取失败'
    throw new Error(`${url.split('/').pop()} 加载失败（${reason}）`, { cause: error })
  }
}

export async function loadModel(path:string) {
  return readAsset(base+path,async response=>
    (await new GLTFLoader().parseAsync(await response.arrayBuffer(),base)).scene)
}
