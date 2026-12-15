// firebase + jsPDF libraries ne www/vendor ma copy kare (offline ma pan app / PDF chale)
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'www','vendor');fs.mkdirSync(out,{recursive:true});
const files=[
 ['firebase/firebase-app-compat.js','firebase-app-compat.js'],
 ['firebase/firebase-auth-compat.js','firebase-auth-compat.js'],
 ['firebase/firebase-firestore-compat.js','firebase-firestore-compat.js'],
 ['jspdf/dist/jspdf.umd.min.js','jspdf.umd.min.js'],
 ['jspdf-autotable/dist/jspdf.plugin.autotable.min.js','jspdf.plugin.autotable.min.js']];
files.forEach(([s,d])=>{const src=path.join(root,'node_modules',s);
 if(!fs.existsSync(src)){console.error('Missing '+s+' - pehla "npm install" chalavo');process.exit(1)}
 fs.copyFileSync(src,path.join(out,d));console.log('copied',d)});
