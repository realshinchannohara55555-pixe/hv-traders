const {app,BrowserWindow,shell}=require('electron');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','www'),PORT=38417,HOST='127.0.0.1';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
function serve(){return new Promise(res=>{
  const s=http.createServer((q,r)=>{
    let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
    const f=path.join(ROOT,p);if(!f.startsWith(ROOT)){r.writeHead(403);return r.end()}
    fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
  s.on('error',()=>res());s.listen(PORT,HOST,res)})}
async function create(){
  await serve();
  const w=new BrowserWindow({width:1280,height:820,backgroundColor:'#0b0b0b',autoHideMenuBar:true,title:'H.V. TRADERS ERP',icon:path.join(__dirname,'..','icons','icon.png')});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url)){shell.openExternal(url);return{action:'deny'}}return{action:'allow'}});
  w.loadURL('http://'+HOST+':'+PORT+'/index.html')}
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
