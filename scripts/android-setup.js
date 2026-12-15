// "cap add android" pachhi chalavo: native Print plugin android project ma mukhe
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const dest=path.join(root,'android','app','src','main','java','com','hvtraders','erp');
if(!fs.existsSync(path.join(root,'android'))){console.error('android folder nathi - pehla "npm run android:add" chalavo');process.exit(1)}
fs.mkdirSync(dest,{recursive:true});
['HvPrint.java','MainActivity.java'].forEach(f=>{fs.copyFileSync(path.join(root,'android-plugin',f),path.join(dest,f));console.log('installed',f)});
