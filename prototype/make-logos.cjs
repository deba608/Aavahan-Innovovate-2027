// Draws the three logo options as SVG plus one comparison sheet. Wordmark: Cinzel (open licence).
const fs=require('fs'),ot=require('opentype.js'),sharp=require('sharp');
const load=w=>{const b=fs.readFileSync(`node_modules/@fontsource/cinzel/files/cinzel-latin-${w}-normal.woff`);return ot.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const F={700:load(700),400:load(400)};
const text=(s,cx,y,size,w,fill,track=0)=>{let x=0;const gs=[...s].map(c=>{const a=F[w].getAdvanceWidth(c,size),g=[c,x];x+=a+track;return g});const x0=cx-(x-track)/2;return `<path fill="${fill}" d="${gs.map(([c,p])=>F[w].getPath(c,x0+p,y,size).toPathData(1)).join('')}"/>`};
const steps=r=>{const q=[];for(let i=0;i<r;i++)q.push([i,-(r-i)],[i+1,-(r-i)]);return[...q,...q.map(([x,y])=>[-y,x]),...q.map(([x,y])=>[-x,-y]),...q.map(([x,y])=>[y,-x])]};
const dia=(cx,cy,r,u)=>'M'+steps(r).map(([x,y])=>`${cx+x*u} ${cy+y*u}`).join('L')+'Z';
const flame=(x,y,s)=>`M${x} ${y-60*s}C${x+8*s} ${y-34*s} ${x+34*s} ${y-22*s} ${x+34*s} ${y+10*s}C${x+34*s} ${y+36*s} ${x+18*s} ${y+50*s} ${x} ${y+50*s}C${x-18*s} ${y+50*s} ${x-34*s} ${y+36*s} ${x-34*s} ${y+10*s}C${x-34*s} ${y-6*s} ${x-22*s} ${y-14*s} ${x-18*s} ${y-30*s}C${x-6*s} ${y-22*s} ${x-2*s} ${y-40*s} ${x} ${y-60*s}Z`;
const marks={
 'a-twin-beacons':(g,i,bg)=>{ // two towers, one bridge, one shared flame
  const L='M72 440V300H88V276H104V236H120V196H136V156H152V196H168V236H184V276H200V300H216V440Z',R='M296 440V300H312V262L360 128L408 262V300H424V440Z';
  return `<g transform="translate(8 0)"><path fill="${g}" d="${L}"/><path fill="${i}" d="${R}"/><path fill="${bg}" d="M128 440V384Q144 352 160 384V440ZM344 440V384Q360 352 376 384V440Z"/>
  <path fill="${g}" d="M216 326H256V352Q222 356 216 398Z"/><path fill="${i}" d="M296 326H256V352Q290 356 296 398Z"/><path fill="${g}" d="${flame(256,150,1.15)}"/><path fill="${bg}" d="M256 146L268 166L256 186L244 166Z"/></g>`},
 'b-ikat-gate':(g,i,bg)=>`<clipPath id="l"><path d="M0 0H250V512H0Z"/></clipPath><clipPath id="r"><path d="M262 0H512V512H262Z"/></clipPath>
  <path clip-path="url(#l)" fill="${g}" d="${dia(256,256,9,25)}"/><path clip-path="url(#r)" fill="${i}" d="${dia(256,256,9,25)}"/>
  <path fill="none" stroke="${bg}" stroke-width="9" d="${dia(256,256,7,25)}"/>
  <path fill="${bg}" d="M176 366V246Q182 172 256 126Q330 172 336 246V366Z"/><path fill="${g}" d="${flame(256,284,1.2)}"/><path fill="${bg}" d="M256 282L268 302L256 322L244 302Z"/>`,
 'c-dragon-wings':(g,i,bg)=>{const w='M238 404C218 300 176 236 150 190C132 158 128 118 144 70C104 98 84 132 82 168C58 184 38 212 30 250C54 238 74 240 88 252C72 282 70 312 78 346C98 326 118 322 136 330C134 362 144 390 168 414C178 388 200 384 238 404Z',b='M150 190L88 252M150 190C156 240 150 290 136 330M150 190C186 250 190 330 168 414';
  const side=(c,t)=>`<g${t}><path fill="${c}" d="${w}"/><path fill="none" stroke="${bg}" stroke-width="7" stroke-linecap="round" d="${b}"/></g>`;
  return side(g,'')+side(i,' transform="translate(512 0) scale(-1 1)"')+`<path fill="${g}" d="M256 214L272 262V424L256 462L240 424V262Z"/><path fill="${g}" d="${flame(256,142,1.15)}"/><path fill="${bg}" d="M256 138L268 158L256 178L244 158Z"/>`}};
const GOLD='#C8A45C',ICE='#A9CFE2',BG='#0C0D10',out='../assets/logo-options/';
const svg=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`;
const uniq=(s,k)=>s.replace(/id="(\w)"/g,`id="$1${k}"`).replace(/url\(#(\w)\)/g,`url(#$1${k})`);
const lock=(m,g,i,bg,t)=>`<g transform="translate(244 10)">${m(g,i,bg)}</g>`+text('AAVAHAN × INNOVOVATE',500,584,66,700,t)+text('2027',500,650,44,400,t,14);
let sheet=`<rect width="2100" height="1290" fill="${BG}"/><rect y="980" width="2100" height="310" fill="#F6F7F8"/>`,k=0;
for(const[n,m]of Object.entries(marks)){
 fs.writeFileSync(out+n+'-mark.svg',svg(512,512,m(GOLD,ICE,BG)));fs.writeFileSync(out+n+'-logo.svg',svg(1000,690,lock(m,GOLD,ICE,BG,'#FFFFFF')));
 const x=k*700;sheet+=uniq(`<g transform="translate(${x+20} 40) scale(.66)">${lock(m,GOLD,ICE,BG,'#fff')}</g>`,'a'+k);
 [[128,60],[64,230],[32,340]].forEach(([s,dx],q)=>{sheet+=uniq(`<g transform="translate(${x+dx+100} ${700-s/2}) scale(${s/512})">${m(GOLD,ICE,BG)}</g>`,'b'+k+q)});
 sheet+=uniq(`<g transform="translate(${x+270} 800) scale(.27)">${m('#fff','#fff',BG)}</g>`,'c'+k);
 sheet+=uniq(`<g transform="translate(${x+165} 1005) scale(.37)">${lock(m,'#7A1420','#2F6480','#F6F7F8','#0C0D10')}</g>`,'d'+k);k++}
const L=['A  TWIN BEACONS','B  IKAT GATE','C  DRAGON WINGS'];L.forEach((t,q)=>sheet+=text(t,q*700+350,540,24,400,'#8E98A3',3));
sharp(Buffer.from(svg(2100,1290,sheet))).png().toFile(out+'compare.png').then(()=>console.log(fs.readdirSync(out)));
