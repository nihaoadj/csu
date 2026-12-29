import { ink, iron, steel, chalk, teal, plum, both } from './prop-kit.js'

export function bike({box,rod,loop,curve,rock,far,solid},paint=0x19aeb0) {
  const tire=0x192332
  if(far){
    for(const s of both){
      const x=s*.542
      loop(tire,[x,.338,0],.307,.031)
      rod(steel,[x,.338,-.042],[x,.338,.042],.037)
      rod(paint,[x,.338,0],[-.028,.317,0],.021)
      rod(paint,[x,.338,0],[s>0?.149:-.393,.81,0],.025)
    }
    rod(paint,[-.024,.31,0],[.16,.861,0],.033)
    rod(paint,[-.43,.73,0],[.01,.361,0],.039)
    rod(iron,[-.426,.734,0],[-.35,1.047,0],.023)
    box(ink,[-.35,1.04,0],[.049,.045,.53])
    box(plum,[.175,.884,0],[.25,.066,.142])
    box(iron,[-.648,.846,0],[.31,.191,.293])
    box(ink,[.533,.736,0],[.41,.03,.152])
    return
  }
  for(const s of both) {
    const x=s*.542
    loop(tire,[x,.338,0],.307,.031)
    {
      loop(steel,[x,.338,0],.277,.012)
      for(let i=0;i<9;i++) {
        const a=i*Math.PI/9, dx=.28*Math.cos(a),dy=.28*Math.sin(a)
        rod(steel,[x-dx,.338-dy,0],[x+dx,.338+dy,0],.003,.003,4)
      }
      const arc=Array.from({length:11},(_,i)=>[x+.36*Math.cos(.35+i*.238),.338+.36*Math.sin(.35+i*.238),0])
      curve(paint,arc,.02)
      box(0xffae2c,[x+s*.172,.224,0],[.061,.029,.018])
    }
    rod(iron,[x,.338,-.063],[x,.338,.063],.039)
    for(const t of both){
      const z=t*.046
      if(s>0) {
        rod(paint,[x,.338,z],[-.022,.317,z],.018)
        rod(paint,[x,.338,z],[.125,.73,z],.017)
      } else rod(paint,[x,.338,z],[-.402,.842,z],.023)
    }
  }
  rod(paint,[-.028,.297,0],[.14,.793,0],.033)
  rod(steel,[.14,.79,0],[.162,.867,0],.024)
  rock(plum,[.188,.882,0],[.153,.045,.087],1)
  rod(paint,[-.465,.665,0],[-.383,.911,0],.034)
  rod(iron,[-.386,.894,0],[-.352,1.034,0],.017)
  curve(paint,[[-.428,.749,0],[-.189,.44,0],[-.039,.35,0],[.044,.35,0]],.036)
  rod(paint,[-.414,.784,0],[.051,.509,0],.021)
  curve(ink,[[-.236,1.06,-.29],[-.35,1.055,-.18],[-.356,1.03,0],[-.35,1.055,.18],[-.236,1.06,.29]],.017)
  rod(ink,[-.028,.317,-.077],[-.028,.317,.077],.068)
  for(const s of both){
    rod(plum,[-.312,1.055,.21*s],[-.214,1.06,.307*s],.024)
    rod(iron,[-.028,.317,.07*s],[-.026,.317+s*.133,.072*s],.012)
    box(ink,[-.026,.317+s*.133,.109*s],[.07,.025,.092])
    rod(iron,[.537,.34,s*.071],[.586,.731,s*.071],.008)
    rod(iron,[-.465,.652,s*.027],[-.686,.725,s*.094],.012)
  }
  box(iron,[.533,.736,0],[.424,.034,.158])
  box(0xe04d39,[.75,.718,0],[.035,.066,.07])
  box(ink,[-.639,.742,0],[.302,.032,.258])
  for(const s of both){
    box(ink,[-.639,.982,s*.158],[.354,.023,.023])
    box(ink,[-.639+s*.17,.982,0],[.023,.023,.323])
    for(let i=0;i<=6;i++) {
      const n=i/6-.5
      rod(iron,[-.639+.282*n,.748,.125*s],[-.639+.343*n,.982,.155*s],.007,.007,5)
      rod(iron,[-.639+s*.145,.748,.25*n],[-.639+s*.17,.982,.313*n],.007,.007,5)
    }
  }
  {
    // Recessed hub, tread blocks, a bell, brake levers and basket hoops.
    for(const t of both){
      for(const y of [.8,.858,.915]){
        const d=(y-.748)/.234
        box(iron,[-.639,y,t*(.126+.03*d)],[.292+.052*d,.009,.009])
        box(iron,[-.639+t*(.146+.024*d),y,0],[.009,.009,.254+.06*d])
      }
      rod(steel,[-.331,1.046,t*.185],[-.332,1.01,t*.3],.009)
      curve(ink,[[-.337,1.049,t*.153],[-.459,.971,t*.12],[-.432,.81,t*.057],[-.505,.513,t*.046]],.005)
      box(0xf7a835,[-.026,.317+t*.133,.156*t],[.047,.015,.003])
    }
    rod(steel,[-.336,1.053,-.14],[-.336,1.089,-.14],.023,.031)
    rock(ink,[-.336,1.09,-.14],[.033,.018,.033],1)
    rod(ink,[-.789,.817,0],[-.842,.817,0],.056,.049)
    rod(0xffeeb6,[-.842,.817,0],[-.851,.817,0],.042)
    rod(steel,[.542,.338,.064],[.542,.338,.084],.048,.04,16)
    loop(iron,[-.028,.317,.071],.071,.009,[0,0,0])
    curve(ink,[[-.321,1.043,.096],[-.51,.931,.068],[-.406,.693,.035]],.005)
    curve(iron,[[.533,.38,.074],[-.029,.39,.074],[-.088,.323,.074],[-.018,.25,.074],[.535,.301,.074]],.008)
  }
  rod(iron,[.092,.328,-.05],[.239,.01,-.195],.011)
  solid([0,.525,0],[1.633,1.05,.303])
}

export function rack({box,curve,rod,far,solid}) {
  for(const s of both){
    box(iron,[0,.034,s*.284],[2.916,.068,.081])
    for(const t of both) box(ink,[1.361*t,.019,.284*s],[.161,.038,.186])
  }
  for(let i=0;i<6;i++){
    const x=-1.25+i*.5
    for(const s of both) curve(steel,[[x+s*.06,.06,-.282],[x+s*.06,.363,-.264],[x+s*.06,.425,-.184],[x+s*.06,.413,-.069],[x+s*.06,.075,.268]],.019)
    if(!far) rod(0xf3b447,[x-.064,.386,-.062],[x+.064,.386,-.062],.019)
  }
  solid([0,.211,0],[2.896,.422,.63])
}

export function shelter({box,rod,curve,far,solid,print}) {
  for(const s of both){
    const x=2.031*s
    box(0xb0b6b5,[x,.109,-.816],[.326,.218,.329],.025)
    box(ink,[x,1.171,-.816],[.131,2.27,.131],.012)
    rod(iron,[x,1.57,-.811],[x,2.439,.668],.051)
    solid([x,1.15,-.816],[.184,2.30,.184])
  }
  for(let i=0;i<=6;i++){
    const x=-2.133+4.266*i/(far?2:6)
    curve(ink,[[x,2.184,-1.189],[x,2.424,-.426],[x,2.486,.275],[x,2.345,1.196]],.039)
  }
  for(let i=0;i<8;i++){
    const a=(i-3.5)*.304
    box(i%2?0x64adb3:0x75bec0,[0,2.546-.146*(a-.267)**2,a],[4.528,.042,.319],0,[.284*(a-.267),0,0])
  }
  if(!far){
    for(const s of both){
      const x=s*2.031
      for(const t of both)for(const u of both)
        rod(steel,[x+t*.111,.21,-.816+u*.113],[x+t*.111,.24,-.816+u*.113],.021,.017,6)
      for(const y of [.57,.67])box(0xf2c764,[x,y,-.815],[.14,.047,.14])
    }
    for(const z of [-.6,.32,.95])box(iron,[0,2.495-.146*(z-.267)**2,z],[4.51,.052,.043])
    box(0xeef9e4,[0,2.398,.899],[2.12,.037,.098],.01,undefined,'glow')
    for(let i=-8;i<=8;i++){
      const x=i*.266
      curve(0x9bd7cf,[[x,2.256,-1.2],[x,2.492,-.461],[x,2.566,.286],[x,2.436,1.177]],.013)
    }
  }
  for(const s of both) box(teal,[0,s<0?2.229:2.395,1.197*s],[4.597,.145,.112],.009)
  for(const y of [.393,.833]) box(steel,[0,y,-.816],[4.023,.052,.053])
  // Wheel-bay corners painted onto the paving and a cycle symbol on the fascia.
  for(const s of both){
    box(chalk,[s*1.66,.018,.47],[.055,.009,2.03])
    for(const d of [-1,1])box(chalk,[s*1.44,.018,.47+d*.99],[.4,.009,.054])
  }
  solid([0,.445,-.816],[4,.89,.089])
  print([0,2.387,1.263],1.283,.197,(ctx,w,h)=>{
    ctx.fillStyle='#0d615e';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#fffde1';ctx.lineWidth=5
    for(const x of [64,165]){
      ctx.beginPath();ctx.arc(x,77,26,0,2*Math.PI);ctx.stroke()
    }
    ctx.beginPath();ctx.moveTo(64,77);ctx.lineTo(96,39);ctx.lineTo(117,77);ctx.lineTo(64,77)
    ctx.moveTo(117,77);ctx.lineTo(147,43);ctx.lineTo(165,77)
    ctx.moveTo(147,43);ctx.lineTo(140,28);ctx.lineTo(162,28)
    ctx.moveTo(78,37);ctx.lineTo(147,43);ctx.stroke()
    ctx.fillStyle='#fffde1';ctx.font='bold 62px Microsoft YaHei';ctx.fillText('自行车停放区',232,h*.5,505)
  })
  solid([0,2.435,0],[4.56,.282,2.42])
}

export function rail({box,rod,solid,far}) {
  for(const s of both) {
    box(chalk,[1.2*s,.556,0],[.167,1.112,.17],.014)
    box(0xbabeb5,[1.2*s,.095,0],[.229,.19,.228],.015)
    box(chalk,[1.2*s,1.12,0],[.241,.07,.23],.012)
  }
  for(const y of [.19,.839]) box(iron,[0,y,0],[2.28,.051,.048])
  rod(chalk,[-1.142,1.027,0],[1.142,1.027,0],.051)
  for(let i=-6;i<=6;i++) {
    const x=.172*i
    box(iron,[x,.519,0],[.023,.65,.023])
    if(!far && i%2===0) box(0xc69957,[x,.856,0],[.089,.089,.041],0,[0,0,Math.PI/4])
  }
  solid([0,.565,0],[2.475,1.13,.161])
}

export function bollard({rod,solid}) {
  rod(ink,[0,0,0],[0,.07,0],.145,.12)
  rod(iron,[0,.047,0],[0,.832,0],.091,.083)
  for(const y of [.132,.634,.734]) rod(0xffbd3b,[0,y,0],[0,y+.047,0],.093,.093)
  rod(ink,[0,.824,0],[0,.901,0],.096,.057)
  solid([0,.444,0],[.195,.888,.195])
}

export function cone({box,rod,solid}) {
  box(ink,[0,.032,0],[.419,.064,.419],.02)
  const marks=[.06,.242,.371,.494,.584,.713]
  for(let i=1;i<marks.length;i++){
    const a=marks[i-1],b=marks[i]
    rod(i%2?0xf66829:chalk,[0,a,0],[0,b,0],.182-.202*a,.182-.202*b,20)
  }
  rod(ink,[0,.713,0],[0,.715,0],.027)
  solid([0,.343,0],[.253,.686,.253])
}

export function sphere({rod,rock,solid}) {
  rod(0x878d89,[0,0,0],[0,.124,0],.288,.269,20)
  rod(0xc7cac4,[0,.084,0],[0,.157,0],.265,.214,20)
  rock(0xb7b6ae,[0,.384,0],[.309,.309,.309],2)
  solid([0,.328,0],[.55,.656,.55])
}
