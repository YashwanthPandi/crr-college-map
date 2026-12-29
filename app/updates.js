// Looks for a newer version on the GitHub Releases page of this project.
// Downloads are checked against the SHA-512 in the release's latest.yml before they are installed.
const {app,dialog}=require('electron');
module.exports=function updates(win,updater=require('electron-updater').autoUpdater){
  let asked=false,ready=null,busy=false;
  const show=o=>{const w=win();return w?dialog.showMessageBox(w,o):dialog.showMessageBox(o)};
  updater.autoDownload=true;updater.autoInstallOnAppQuit=true;updater.allowDowngrade=false;updater.allowPrerelease=false;
  const offer=async()=>{const r=await show({type:'info',title:'Update ready',message:`Version ${ready} is ready to install.`,detail:'The app will close and open again. The names you typed are kept.',buttons:['Restart now','Later'],defaultId:0,cancelId:1});if(r.response===0)updater.quitAndInstall(true,true)};
  updater.on('update-available',i=>{if(asked)show({type:'info',title:'Update found',message:`Version ${i.version} is downloading.`,detail:'You can keep using the map. A message will appear when it is ready.'})});
  updater.on('update-not-available',()=>{if(asked)show({type:'info',title:'No update',message:'You have the latest version.',detail:`Version ${app.getVersion()}`});asked=false});
  updater.on('update-downloaded',i=>{asked=false;ready=i.version;offer()});
  // Being offline is normal for this app, so only a check the person asked for reports a problem.
  updater.on('error',e=>{console.error('update:',e?.message);if(asked)show({type:'warning',title:'Could not check',message:'The app could not check for updates.',detail:'Check the internet connection and try again. The map still works.'});asked=false});
  const check=async()=>{if(busy)return;busy=true;try{await updater.checkForUpdates()}catch{}finally{busy=false}};
  return{auto(){setTimeout(check,8000);setInterval(check,6*3600*1000)},manual(){if(ready)return offer();asked=true;return check()}};
};
