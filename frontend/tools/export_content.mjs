import {createServer} from 'vite'
import {readFile,writeFile} from 'node:fs/promises'
const server=await createServer({server:{middlewareMode:true,watch:null},appType:'custom'})
try{
 const [{outfitCatalog},{wardrobe,hairOptions,lipOptions,blushOptions,eyeOptions,glassesOptions,accessoryOptions},{tones},{observations}]=await Promise.all(['/src/data/outfitCatalog.ts','/src/data/curation.ts','/src/data/tones.ts','/src/data/preferenceEvidence.ts'].map(p=>server.ssrLoadModule(p)))
 const {assetRelations}=await server.ssrLoadModule('/src/data/assetRelations.ts')
 await writeFile(new URL('../../docs/assets/v31-relations.json',import.meta.url),JSON.stringify(assetRelations,null,2)+'\n')
 const path=new URL('../../backend/app/data/content.json',import.meta.url)
 const previous=JSON.parse(await readFile(path,'utf8'))
 await writeFile(path,JSON.stringify({...previous,candidates:outfitCatalog,wardrobe,tones,observations,beauty:{hairColor:hairOptions.map(x=>x.id),hairStyle:['straight','layered'],lip:lipOptions.map(x=>x.id),blush:blushOptions.map(x=>x.id),eye:eyeOptions.map(x=>x.id),glasses:glassesOptions.map(x=>x.id),accessory:accessoryOptions.map(x=>x.id)}},null,2)+'\n')
}finally{await server.close()}
