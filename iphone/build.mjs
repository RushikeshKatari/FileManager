import {build} from 'vite'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import android from '../android/vite.config.ts'
const out='iphone/build'
await build({...android,plugins:[{
  name:'include-portal-styles',enforce:'pre',
  transform(css,id) {
    if(id.endsWith('/src/index.css')) return css+'\n@source "./";\n@source "../android";'
  }
},...android.plugins],configFile:false,root:'iphone',base:'./',
  build:{outDir:'build',emptyOutDir:true,target:'safari16.4'}})
const files=['index.html','manifest.webmanifest','icon.png',...readdirSync(out+'/assets').map(n=>'assets/'+n)]
const hash=createHash('sha256')
for (const name of files) hash.update(readFileSync(out+'/'+name))
const sw=readFileSync('iphone/worker.js','utf8')
writeFileSync(out+'/sw.js','const version="fm-offline-'+hash.digest('hex').slice(0,16)+'", files='+JSON.stringify(files)+';\n'+sw)
