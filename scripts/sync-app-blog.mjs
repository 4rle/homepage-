import {readFile,writeFile,mkdir,copyFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {articles} from '../articles.mjs';

if(!process.argv[2])throw Error('文化祭アプリのルートを指定してください');
const app=resolve(process.argv[2]);
await access(join(app,'public/src/visitor.js'));
await import('../build.mjs');
const target=join(app,'public/blog');
await mkdir(join(target,'assets'),{recursive:true});
const assets=new Set();
for(const slug of ['',...articles.map(a=>a.slug)]){
  const input=new URL('../dist/blog/'+(slug?slug+'/':'')+'index.html',import.meta.url);
  const html=(await readFile(input,'utf8'))
    .replaceAll('href="/"','href="/blog/"')
    .replace(/<a [^>]*href="\/apply\/"[^>]*>.*?<\/a>/gs,'')
    .replace('</nav>','<button type="button" id="backToFestival">案内に戻る</button></nav>')
    .replace('</body>','<script src="/blog/assets/return.js" defer></script></body>')
    .replaceAll('="/assets/','="/blog/assets/');
  if(html.includes('/apply/'))throw Error('申込リンクが残っています');
  for(const [,name] of html.matchAll(/(?:src|href)="\/blog\/assets\/([\w.-]+)"/g))assets.add(name);
  await mkdir(join(target,slug),{recursive:true});
  await writeFile(join(target,slug,'index.html'),html);
}
for(const name of assets){
  if(name==='return.js')continue;
  await copyFile(new URL('../assets/'+name,import.meta.url),join(target,'assets',name));
}
await writeFile(join(target,'assets/return.js'),`
const back=document.querySelector('#backToFestival');
back.onclick=()=>{
  window.close();
  back.textContent='このタブを閉じ、元の文化祭案内に戻ってください';
};
`);
