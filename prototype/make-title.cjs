// Turns the festival title into vector outlines. Usage: node make-title.cjs "<Game of Thrones.ttf>"
const ot=require('opentype.js'),fs=require('fs');
const load=p=>{const b=fs.readFileSync(p);return ot.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const got=load(process.argv[2]),cin=load('node_modules/@fontsource/cinzel/files/cinzel-latin-400-normal.woff');
const S=200,GAP=6,lines=['AAVAHAN ×','INNOVOVATE','2027'],glyphs=[];let W=0,y=0;const K={AV:-44,VA:-44,OV:-14,VO:-14,AT:-26,AA:-4};
const cap=f=>{const b=f.getPath('H',0,0,S).getBoundingBox();return b.y2-b.y1};
const gs=S*200/cap(got)*.75,cs=S*200/cap(cin)*.75; // equal 150-unit cap heights
lines.forEach((l,i)=>{y=150+i*186;let x=0;for(let k=0;k<l.length;k++){const ch=l[k];if(ch===' '){x+=48;continue}
 const g=/[A-Z]/.test(ch),f=g?got:cin,s=g?gs:ch==='×'?cs*.8:cs;const p=f.getPath(ch,0,0,s),b=p.getBoundingBox();
 const q=f.getPath(ch,x-b.x1,ch==='×'?y-22:y,s);glyphs.push({ch,line:i,d:q.toPathData(1)});x+=b.x2-b.x1+GAP+(K[ch+l[k+1]]||0);}
 W=Math.max(W,x-GAP)});
let minY=0;const out={w:Math.ceil(W+4),h:Math.ceil(y+8),glyphs};fs.writeFileSync('src/title.json',JSON.stringify(out));
const svg=c=>`<svg xmlns="http://www.w3.org/2000/svg" width="${out.w}" height="${out.h}" viewBox="0 0 ${out.w} ${out.h}">${glyphs.map(g=>`<path d="${g.d}" fill="${c}"/>`).join('')}</svg>`;
fs.writeFileSync('public/title.svg',svg('#fff'));console.log(out.w,out.h,fs.statSync('public/title.svg').size);
