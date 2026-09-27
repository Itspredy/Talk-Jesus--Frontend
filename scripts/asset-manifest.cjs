const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const app = path.resolve(__dirname, '..');
const purpose = {
  'jesus-sunrise.png': 'Onboarding, Home, Chat backgrounds; Daily hero; Settings profile',
  'jesus-avatar-01-golden.png': 'Chat/history avatar and provisional app icon/splash/favicon',
  'paper-chat-card-v1.png': 'Assistant paper message cards',
  'paper-chat-card-blue-v1.png': 'User paper message cards',
  'paper-suggestion-card-cream-v2-compact.png': 'Quick reply suggestion cards',
};
const assets = Object.entries(purpose).map(([name,purpose])=>{
  const original = path.resolve(app,'../Assets/App',name);
  const bundled = path.join(app,'assets/app',name);
  const bytes = fs.readFileSync(bundled);
  const source = fs.readFileSync(original);
  const digest = value=>crypto.createHash('sha256').update(value).digest('hex');
  if(digest(bytes)!==digest(source)) throw new Error('Bundled artwork differs from approved original: '+name);
  return {source:'../Assets/App/'+name,bundled:'assets/app/'+name,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),sha256:digest(bytes),purpose,derived:false};
});
fs.writeFileSync(path.join(app,'docs/asset-manifest.json'),JSON.stringify({assets,fonts:['DMSans_400Regular','DMSans_500Medium','DMSans_700Bold','LibreCaslonDisplay_400Regular'],systemFont:'Georgia (iOS/browser availability must be checked)',notes:'Approved raster originals are unchanged. Fonts bundle through Expo Google Fonts packages. Provisional app icon needs owner approval and signed-build validation. No Imagegen assets were needed.'},null,2)+'\n');
console.log('Verified '+assets.length+' exact approved artwork copies; saved docs/asset-manifest.json');
