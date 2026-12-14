// firebase SDK ne www/vendor ma copy kare (offline ma pan app khule)
const fs=require('fs'),path=require('path');
const out=path.join(__dirname,'..','www','vendor');fs.mkdirSync(out,{recursive:true});
['firebase-app-compat.js','firebase-auth-compat.js','firebase-firestore-compat.js'].forEach(f=>{
  const src=path.join(__dirname,'..','node_modules','firebase',f);
  if(!fs.existsSync(src)){console.error('Missing '+src+' - pehla "npm install" chalavo');process.exit(1)}
  fs.copyFileSync(src,path.join(out,f));console.log('copied',f)});
