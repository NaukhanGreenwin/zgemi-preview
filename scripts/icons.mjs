import sharp from 'sharp'; import fs from 'fs';
const fav=fs.readFileSync('public/favicon.svg');
for (const [f,s] of [['favicon-32.png',32],['apple-touch-icon.png',180],['android-chrome-512.png',512]]) await sharp(fav,{density:600}).resize(s,s).png().toFile('public/'+f);
const logo=fs.readFileSync('public/brand/zgemi-logo-full.svg','utf8').replace(/currentColor/g,'#f2eee7');
const lg=await sharp(Buffer.from(logo)).resize(560).png().toBuffer();
const bg=await sharp('../research/img/hospitality-02-0.jpg').resize(1200,630,{fit:'cover'}).modulate({brightness:0.42}).toBuffer();
await sharp(bg).composite([{input:lg,gravity:'center'}]).jpeg({quality:84}).toFile('public/og.jpg');
console.log('icons ok');
