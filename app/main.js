const {app,BrowserWindow,Menu,shell}=require('electron'),path=require('path');
const web=u=>{try{if(/^https?:$/.test(new URL(u).protocol))shell.openExternal(u)}catch{}};
app.commandLine.appendSwitch('disable-component-update');app.commandLine.appendSwitch('disable-background-networking');
const SMOKE=process.argv.includes('--smoke');
let win;
const updates=app.isPackaged&&!SMOKE?require('./updates')(()=>win):null;
const go=n=>win?.webContents.executeJavaScript(`tab(${JSON.stringify(n)})`);
function open(){
  win=new BrowserWindow({width:1360,height:860,minWidth:420,minHeight:520,backgroundColor:'#2f6b34',title:'CRR College Map',icon:path.join(__dirname,'icon.png'),webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
  win.webContents.setWindowOpenHandler(({url})=>{web(url);return{action:'deny'}});
  // web links open in the normal browser, never inside the app
  win.webContents.on('will-frame-navigate',e=>{if(!e.url.startsWith('file:')){e.preventDefault();web(e.url)}});
  win.webContents.session.setPermissionRequestHandler((w,p,cb)=>cb(p==='clipboard-sanitized-write'||p==='fullscreen'));
  win.loadFile(path.join(__dirname,'index.html'));win.on('closed',()=>win=null);
}
Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:'Map',submenu:[{label:'College map',accelerator:'CmdOrCtrl+1',click:()=>go('map')},{label:'Make your own map',accelerator:'CmdOrCtrl+2',click:()=>go('make')},{type:'separator'},{role:'quit',label:'Exit'}]},
  {role:'editMenu',label:'Edit'},
  {label:'View',submenu:[{role:'zoomIn',label:'Larger text'},{role:'zoomOut',label:'Smaller text'},{role:'resetZoom',label:'Normal text'},{type:'separator'},{role:'togglefullscreen',label:'Full screen'}]},
  {label:'Help',submenu:[{label:'Check for updates',enabled:!!updates,click:()=>updates.manual()},{label:`Version ${app.getVersion()}`,enabled:false},{type:'separator'},{label:'OpenStreetMap credit and licence',click:()=>web('https://www.openstreetmap.org/copyright')},{label:'Export an area from OpenStreetMap',click:()=>web('https://www.openstreetmap.org/export')}]}]));
if(!app.requestSingleInstanceLock())app.quit();else{app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});app.whenReady().then(()=>{open();updates?.auto();if(SMOKE)smoke()});app.on('window-all-closed',()=>app.quit())}

// "--smoke" opens the app, checks that both maps draw, and exits with 0 or 1. The GitHub build uses it before each release.
async function smoke(){
  const until=async(f,js)=>{for(let i=0;i<60;i++){const x=win.webContents.mainFrame.frames.find(x=>x.url.endsWith(f));if(x&&await x.executeJavaScript(js).catch(()=>false))return true;await new Promise(r=>setTimeout(r,1000))}return false};
  await new Promise(r=>win.webContents.once('did-finish-load',r));
  const a=await until('map.html',"document.querySelectorAll('#lab button').length>=39&&!document.getElementById('stage').hidden");
  await go('make');
  const b=await until('make.html',"(document.getElementById('s-ex').click(),document.getElementById('v3').click(),document.querySelectorAll('.pin').length>=39)");
  console.log('smoke: map',a,'maker',b);app.exit(a&&b?0:1);
}
