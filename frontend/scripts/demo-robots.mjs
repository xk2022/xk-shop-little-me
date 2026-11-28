// Next injects a second noindex tag on error pages. Apply the Showcase robots policy there too.
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

async function normalize(directory){
  for(const entry of await readdir(directory,{withFileTypes:true})){
    const path=join(directory,entry.name);
    if(entry.isDirectory())await normalize(path);
    else if(entry.name.endsWith('.html')){
      const html=await readFile(path,'utf8');
      const updated=html.replaceAll('<meta name="robots" content="noindex"/>','<meta name="robots" content="noindex, nofollow"/>');
      if(updated!==html)await writeFile(path,updated);
    }
  }
}
if(process.env.NEXT_PUBLIC_SHOP_DEMO==='1')await normalize('out');
