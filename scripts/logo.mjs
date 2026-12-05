import sharp from 'sharp'; import potrace from 'potrace'; import fs from 'fs';
const src='../research/logo/site-icon-new-white-01.png';
const S=8;
async function trace(top,height,out){
  const meta=await sharp(src).metadata();
  const buf=await sharp(src).extract({left:0,top,width:meta.width,height}).extractChannel('alpha').resize(meta.width*S,height*S,{kernel:'lanczos3'}).blur(1.6).negate().png().toBuffer();
  await new Promise((res,rej)=>potrace.trace(buf,{threshold:128,turdSize:20,optTolerance:0.4,color:'currentColor'},(e,svg)=>{if(e)return rej(e);
    svg=svg.replace(/width="\d+" height="\d+"/,`viewBox="0 0 ${meta.width*S} ${height*S}" role="img" aria-label="Zgemi"`);fs.writeFileSync(out,svg);res()}));
}
await trace(0,177,'public/brand/zgemi-logo-full.svg');
await trace(0,98,'public/brand/zgemi-wordmark.svg');
console.log('ok');
