import type { ScoreCue } from '../core/score'
import type { Impact } from '../weapons/pulse'
import type { Substance } from '../world/campus'

type Timbres = Record<Substance, { filter: number; pitch: number; decay: number; chips: number }>

function validTimbres(data: unknown): data is Timbres {
  if (!data || typeof data !== 'object') return false
  const sounds = data as Partial<Record<Substance, Partial<Timbres[Substance]>>>
  const positive = (value: unknown, max: number) =>
    typeof value === 'number' && value > 0 && value <= max
  return (['glass', 'metal', 'stone', 'wood', 'foliage'] as const).every(material => {
    const spec = sounds[material]
    return spec && positive(spec.filter, 20000) && positive(spec.pitch, 20000)
      && positive(spec.decay, 1) && Number.isInteger(spec.chips)
      && spec.chips! >= 0 && spec.chips! <= 48
  })
}

export async function loadAudio() {
  try {
    const response = await fetch('./assets/audio/impacts.json', { signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data: unknown = await response.json()
    if (!validTimbres(data)) throw new Error('材质音效参数异常')
    return new ImpactAudio(data)
  } catch (error) {
    console.warn('impacts.json 加载失败，改为静音', error)
    return undefined
  }
}

class ImpactAudio {
  private playing = new Set<AudioScheduledSourceNode>()
  private loop?: { source: OscillatorNode; gain: GainNode }
  private noise?: AudioBuffer
  private bus?: GainNode

  constructor(private sounds: Timbres) {}

  sustain(ctx: AudioContext | undefined, volume: number, contact: Impact | undefined, held: number, charge: number) {
    if (!ctx || !volume || ctx.state !== 'running' || (!contact && !charge)) return this.endLoop()
    const cutting = contact?.weapon === 'cutter'
    const now = ctx.currentTime
    if (!this.loop) {
      const source = ctx.createOscillator()
      source.type = cutting || charge ? 'triangle' : 'sine'
      source.frequency.value = cutting ? 320 : 54
      const gain = ctx.createGain()
      gain.gain.value = 0
      source.connect(gain).connect(ctx.destination)
      source.start()
      this.loop = {source,gain}
    }
    const {source,gain} = this.loop
    if (charge) {
      source.frequency.setTargetAtTime(82+charge*charge*425,now,.036)
      gain.gain.setTargetAtTime(volume*(.05+charge*.088),now,.032)
      return
    }
    const pitch = cutting ? (contact?.part ? 715 : 320) : 69 + held*2.8
    source.frequency.setTargetAtTime(pitch,now,cutting ? .025 : .34)
    gain.gain.setTargetAtTime(volume * (cutting ? contact.part ? .085 : .018 : held ? .16 : 0),now,.018)
  }

  endLoop() {
    if (!this.loop) return
    const {source,gain} = this.loop
    source.stop()
    source.disconnect()
    gain.disconnect()
    this.loop = undefined
  }

  play(ctx: AudioContext | undefined, volume: number, hit: Impact | 'web' | 'swoop' | 'leap' | 'land' | 'reset' | 'throw' | 'collapse' | {reward:ScoreCue,multiplier:number}) {
    if (!ctx || !volume || ctx.state !== 'running') return
    if (!this.bus) {
      this.bus = ctx.createGain()
      const limit = ctx.createDynamicsCompressor()
      limit.threshold.value = -10
      this.bus.connect(limit).connect(ctx.destination)
      this.noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      const data = this.noise.getChannelData(0)
      for(let i=0;i<data.length;i++) data[i] = Math.random()*2-1
    }
    const { bus, noise } = this
    bus.gain.value = volume
    const now = ctx.currentTime
    const burst = (hz: number, gain: number, delay: number, length: number, end?: number, attack=.004) => {
      if (this.playing.size >= 48) return
      const start = now + delay
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(0,start)
      envelope.gain.linearRampToValueAtTime(gain,start+attack)
      envelope.gain.exponentialRampToValueAtTime(.0001,start+length)
      envelope.connect(bus)
      let source: AudioScheduledSourceNode
      if (end) {
        const tone = ctx.createOscillator()
        tone.frequency.setValueAtTime(hz,start)
        tone.frequency.exponentialRampToValueAtTime(end,start+length*.7)
        tone.connect(envelope)
        source = tone
      } else {
        const crack = ctx.createBufferSource()
        crack.buffer = noise!
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.value = hz
        filter.Q.value = .65
        crack.connect(filter).connect(envelope)
        source = crack
      }
      this.playing.add(source)
      source.onended = () => {
        this.playing.delete(source)
        source.disconnect()
        envelope.disconnect()
      }
      source.start(start)
      source.stop(start+length)
    }

    if(hit==='web') {
      burst(4000,.36,0,.08)
      burst(1370,.11,.012,.15,215)
      return burst(620,.19,.028,.21)
    }
    if(hit==='swoop') {
      burst(880,.16,0,.52,undefined,.11)
      return burst(320,.45,.045,.77,undefined,.15)
    }
    if(hit==='leap') return burst(1050,.18,0,.19)
    if(hit==='land') {
      burst(440,.22,0,.14)
      return burst(116,.13,0,.1,45)
    }
    if (hit === 'reset') return burst(420,.24,0,.16,1170)
    if (hit === 'collapse') {
      burst(116,.48,0,.46,31)
      burst(390,.31,.052,.47)
      return burst(1620,.16,.14,.3)
    }
    if (hit === 'throw') {
      burst(176,.74,0,.39,33)
      return burst(550,.38,0,.32)
    }
    if ('reward' in hit) {
      // Short upward sweeps cut through the low impact noise. Keep the
      // ordinary ticks quiet so the rank changes remain distinct.
      const pitch=720+hit.multiplier*74
      if(hit.reward==='hit') return burst(pitch,.102,.012,.087,pitch*1.44)
      if(hit.reward==='bank') return burst(1190,.154,0,.24,615)
      const record=hit.reward==='record'
      const gain=hit.reward==='rush'?.126:.22
      burst(265,.27,0,.23,67)
      burst(pitch*.55,gain,.023,.16,pitch*1.16)
      burst(pitch*1.27,gain*.64,.105,record?.51:.28,pitch*1.73)
      if(record) burst(2650,.11,.18,.32,3790)
      return
    }
    if (hit.weapon === 'rail') {
      const power=hit.power ?? 0
      burst(2900,.35,0,.12,120)
      burst(186,.76+power*.24,.012,.5+power*.35,31)
      burst(460,.71,.022,.38)
      burst(1280,.28,.072,.4,85)
      if (power>.88) burst(88,.62,.135,.61,26)
    }
    if (hit.weapon === 'arc') {
      burst(5100,.45,0,.1)
      burst(1500,.28,0,.14,90)
      burst(139,.51,.006,.22,45)
      const jumps=hit.links?.length ?? 0
      for(let i=0;i<jumps;i+=2) burst(1900+Math.random()*3000,.24,.024*i,.082)
    }
    if (hit.implosion) {
      // Dry finger snap, accelerating suction, then two low pressure fronts.
      // Schedule with the other short effects so pause/reset stops every tail.
      const force=Math.min(1,(hit.wave ?? 0)/24)
      burst(3200,.65,0,.044)
      burst(785,.69,.003,.088,159)
      burst(160,.43,.019,.29,1210)
      burst(185,.36+force*.32,.18,.33,53)
      burst(620,.42,.44,.31)
      burst(106,.62+force*.29,.44,.72,29)
    } else if (hit.weapon === 'nova') {
      if (hit.wave) {
        burst(150-hit.wave*3,.9,0,.53,28)
        burst(240,.58,.012,.48)
        burst(950,.36,.065,.4)
      } else {
        burst(210,.64,0,.3,50)
        if (hit.part) {
          burst(68,.45,.012,.46,740)
          burst(1240,.25,.12,.36,110)
        }
      }
    }
    if (hit.weapon === 'pulse') {
      burst(174,.77,0,.29,35)
      burst(1720,.21,0,.148,86)
      burst(3500,.34,0,.105)
    }
    if (!hit.part) return
    const spec = this.sounds[hit.part.material]
    const gain = (hit.strength ?? 1) / (1 + hit.distance*.018)
    const delay = .018 + Math.min(.085,hit.distance*.0015)
    if (hit.part.material==='wood') {
      burst(211,.52*gain,delay,.23,61)
      burst(1520,.62*gain,delay+.063,.18)
      burst(117,.43*gain,delay+.19,.48,46)
    }
    if (hit.part.material==='foliage') {
      burst(spec.filter,.49*gain,delay+.08,spec.decay)
      burst(2150,.45*gain,delay+.16,.54)
      return burst(spec.pitch,.29*gain,delay,.22)
    }
    burst(spec.filter,gain,delay,spec.decay)
    burst(spec.pitch,.25*gain,delay,spec.decay,spec.pitch*.86)
    for (let i = 0; i < spec.chips; i++) {
      const p = spec.pitch*(1+Math.random()*2.6)
      burst(p,gain*.17,delay+.018+Math.random()*spec.decay*.66,.17,p*.68)
    }
  }

  stop() {
    this.endLoop()
    for (const source of this.playing) source.stop()
    this.playing.clear()
  }
}
