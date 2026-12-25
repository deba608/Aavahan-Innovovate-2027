// Writes web sizes of the logos (the sharpened, hole-free copies of the supplied originals), plus the point clouds for the ember finale.
import sharp from 'sharp';import fs from 'fs';
const L='../assets/logos/';fs.mkdirSync('public/brand',{recursive:true});
for(const [n,w] of [['aavahan',1300],['innovovate',1500],['tagline',1200],['cross',360]])await sharp(L+n+'.png').resize(w).webp({quality:88,alphaQuality:95}).toFile(`public/brand/${n}.webp`);
const cloud=async(n,box,count)=>{const {data,info:{width:w,height:h}}=await sharp(L+n+'-original.png').extract(box).ensureAlpha().raw().toBuffer({resolveWithObject:true});const c=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(data[(y*w+x)*4+3]>150)c.push([x,y])}
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const out=[];for(let i=0;i<count;i++){const [x,y]=c[Math.floor((i+r())/count*c.length)];out.push(+((x+r()-w/2)/w).toFixed(4),+((h/2-y-r())/w).toFixed(4))}return out};
const N=5200;fs.writeFileSync('src/stage/embers.json',JSON.stringify({crown:await cloud('aavahan',{left:340,top:10,width:248,height:168},N),dragon:await cloud('innovovate',{left:90,top:50,width:940,height:276},N)}));
for(const n of ['aavahan','innovovate','tagline','cross'])console.log(n,(({width,height})=>[width,height])(await sharp(`public/brand/${n}.webp`).metadata()),fs.statSync(`public/brand/${n}.webp`).size);
