import {articles} from './articles.mjs';
import {writeFile,access} from 'node:fs/promises';
const lines=['# 文化祭案内システム　運営ブログ','来場者への案内、企画の受付、文化祭を開くまでの手順を、練習用の画面で紹介します。','[運営管理を開く](https://festival-a4dbf.web.app/monitor) ・ [アプリのコードと利用手順](https://github.com/4rle/Festival-App) ・ [紹介サイトの説明](README.md)','## 記事一覧',articles.map(a=>'- ['+a.title+'](#'+a.slug+')').join('\n')];
for(const a of articles){const img='assets/'+a.image+(['board-screen','schedule-screen','desk-screen'].includes(a.image)?'-current.png':'.webp');await access(new URL(img,import.meta.url));lines.push('<a id="'+a.slug+'"></a>','## '+a.title,a.intro,'!['+a.imageAlt+']('+img+')');for(const [title,...body] of a.sections)lines.push('### '+title,...body);lines.push('[記事一覧に戻る](#記事一覧)')}
await writeFile(new URL('./BLOG.md',import.meta.url),lines.join('\n\n')+'\n');
