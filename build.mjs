import { cp, mkdir, writeFile } from 'node:fs/promises';
import { articles } from './articles.mjs';

const name = '文化祭案内室';
const email = 'zbdit94s@gmail.com';
const site = new URL('./dist/', import.meta.url);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const arrow = '<span aria-hidden="true" class="arrow">↗</span>';
const forward = '<span aria-hidden="true" class="forward">→</span>';
const link = slug => '/blog/' + slug + '/';
const brand = '<a class="brand" href="/"><img alt="" src="/assets/mark.svg" width="36" height="36"><span>' + name + '</span></a>';
function nav(active) {
  return '<header class="mast"><div class="wrap mast-inner">' + brand + '<nav aria-label="メインメニュー"><a href="/blog/"' + (active === 'blog' ? ' aria-current="page"' : '') + '>ブログ</a><a href="mailto:' + email + '">お問い合わせ</a><a class="nav-apply" href="/apply/"' + (active === 'apply' ? ' aria-current="page"' : '') + '>利用申込 ' + arrow + '</a></nav></div></header>';
}
function footer() {
  return '<footer class="foot"><div class="wrap foot-inner"><div>' + brand + '<p>文化祭案内・整理券受付システム</p></div><div class="foot-links"><a href="/blog/">ブログ ' + forward + '</a><a href="/apply/">利用申込フォーム ' + forward + '</a><a href="mailto:' + email + '">' + email + ' ' + arrow + '</a></div></div></footer>';
}
function layout(title, summary, body, section = '') {
  const fullTitle = title ? title + '｜' + name : name + '｜文化祭案内・整理券受付アプリ';
  return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" media="(prefers-color-scheme:light)" content="#eef5f5"><meta name="theme-color" media="(prefers-color-scheme:dark)" content="#161d1d"><meta name="description" content="' + escape(summary) + '"><meta property="og:type" content="' + (section === 'article' ? 'article' : 'website') + '"><meta property="og:title" content="' + escape(fullTitle) + '"><meta property="og:description" content="' + escape(summary) + '"><link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/site.css"><title>' + escape(fullTitle) + '</title></head><body><a class="skip" href="#main">本文へ移動</a>' + nav(section === 'article' ? 'blog' : section) + body + footer() + '</body></html>';
}
const plate = {
  ticket: '<div class="stub"><small>文化祭整理券</small><b>A–014</b><i></i></div>',
  time: '<div class="mini-chart"><i></i><i></i><i></i><b>15 <small>min</small></b></div>',
  map: '<div class="map-paper"><i></i><i></i><i></i><b></b></div>',
  desk: '<div class="stub"><small>入場受付</small><b>QR</b><i></i></div>',
  plan: '<div class="plan-sheet"><b>企画一覧</b><i></i><i></i><i></i></div>',
  rehearse: '<div class="board-mini"><b>08</b><b>15</b><b>30</b></div>',
  system: '<div class="system-plates"><i></i><i></i><i></i></div>'
};
function art(article) {
  return '<div class="plate ' + article.motif + '" aria-hidden="true">' + plate[article.motif] + '</div>';
}
function card(article) {
  return '<article class="card" data-category="' + escape(article.category) + '"><a href="' + link(article.slug) + '">' + art(article) + '<div class="card-text"><span class="category">' + article.category + '</span><h3>' + escape(article.title) + '</h3><p>' + escape(article.intro) + '</p></div></a></article>';
}
const intro = '混雑状況、校内マップ、整理券をひとつに。来場者と受付係員のための文化祭Webアプリを紹介します。';
const home = layout('', intro, '<main id="main"><section class="hero wrap"><div class="hero-copy"><p class="product-label"><i></i>文化祭案内・整理券受付アプリ</p><h1>文化祭を、<br>もっと<span class="ink-orange">歩こう。</span></h1><p class="hero-intro">次の企画を探す人にも、受付で迎える人にも。<br class="desktop">校内マップと待ち時間、整理券をひとつにまとめた、学校のためのWebアプリです。</p><div class="actions"><a class="button primary" href="/blog/">しくみを読む ' + forward + '</a><a class="text-link" href="/apply/">利用を申し込む ' + arrow + '</a></div></div><figure class="hero-picture"><img src="/assets/festival.webp" width="1440" height="960" fetchpriority="high" alt="旗と屋台で彩られた校庭を、来場者が巡る文化祭のイラスト"></figure></section><section class="reading"><div class="wrap"><div class="section-head"><div><p class="section-kicker">読みもの</p><h2>しくみがわかるブログ</h2></div><a class="text-link" href="/blog/">記事一覧 ' + forward + '</a></div><div class="cards">' + articles.slice(0, 3).map(card).join('') + '</div></div></section><section class="wrap invitation"><h2>あなたの学校で使うには</h2><div><p>開催時期や受付で試したいことを、実行委員・先生からご相談いただけます。</p><a class="button primary" href="/apply/">利用申込フォームへ ' + forward + '</a></div></section></main>');
const categories = [...new Set(articles.map(article => article.category))];
const blog = layout('ブログ', '整理券のしくみ、会場案内、学校での準備や技術をまとめた記事一覧。', '<main id="main" class="wrap blog-main"><a class="back" href="/">← ホーム</a><h1>運営ブログ</h1><p class="lede">発券から会場づくりまで。実際の場面で、アプリのしくみを読み解きます。</p><div class="filters" role="group" aria-label="記事の分類" hidden>' + ['すべて', ...categories].map((category, i) => '<button type="button" aria-pressed="' + (i === 0) + '" data-filter="' + escape(category) + '">' + category + '</button>').join('') + '</div><p class="sr" id="filter-count" role="status"></p><div class="cards all-cards">' + articles.map(card).join('') + '</div></main><script src="/assets/blog.js" defer></script>', 'blog');
function story(a, i) {
  const next = articles[(i + 1) % articles.length];
  const sections = a.sections.map(([heading, ...paragraphs], j) => '<section id="s' + (j + 1) + '"><h2>' + escape(heading) + '</h2>' + paragraphs.map(p => '<p>' + escape(p) + '</p>').join('') + '</section>').join('');
  const figure = a.image ? '<figure class="screen"><a href="/assets/' + a.image + '.webp"><img loading="lazy" src="/assets/' + a.image + '.webp" alt="' + escape(a.imageAlt) + '"></a><figcaption>練習データを使った画面例。画像を選ぶと拡大できます。</figcaption></figure>' : '';
  return layout(a.title, a.intro, '<main id="main" class="wrap article-main"><a class="back" href="/blog/">← 記事一覧</a><div class="article-head"><div><span class="category">' + a.category + '</span><h1>' + a.title + '</h1><p class="lede">' + a.intro + '</p></div>' + art(a) + '</div><div class="article-grid"><aside><div class="contents"><h2>この記事の内容</h2><ol>' + a.sections.map(([h], j) => '<li><a href="#s' + (j + 1) + '">' + h + '</a></li>').join('') + '</ol></div></aside><div class="prose">' + sections + figure + '<div class="next"><span class="category">次に読む</span><a href="' + link(next.slug) + '">' + next.title + ' ' + forward + '</a></div></div></div></main>', 'article');
}
const apply = layout('利用申込', '文化祭での利用を希望する学校・団体の申込フォームです。', '<main id="main" class="wrap apply-main"><a class="back" href="/">← ホーム</a><div class="apply-grid"><div class="apply-intro"><p class="section-kicker">学校・実行委員会向け</p><h1>利用申込</h1><p class="lede">学校の文化祭で使ってみたい方は、こちらからご連絡ください。開催日が決まる前でもお申し込みいただけます。</p><p>運営が内容を確認し、入力されたメールアドレスにご連絡します。</p><a class="text-link" href="mailto:' + email + '">お問い合わせ ' + arrow + '</a></div><form id="apply-form" action="/api/apply" method="post"><div id="feedback" role="status" tabindex="-1" hidden></div><fieldset id="fields"><legend>お申し込み内容</legend><label>学校・団体名 <small>必須</small><input name="school" required maxlength="120" autocomplete="organization"></label><label>担当者名 <small>必須</small><input name="contact_name" required maxlength="80" autocomplete="name"></label><label>返信先メールアドレス <small>必須</small><input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>開催予定日 <small>任意</small><input name="festival_date" type="date" min="2000-01-01" max="2100-12-31"></label><label>相談したいこと <small>任意</small><textarea name="message" rows="4" maxlength="2000" placeholder="整理券を使いたい企画や、受付について気になること"></textarea></label><div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><p class="form-note">入力内容は、利用申込の受付と返信に使用します。来場者名簿やパスワードの記載は不要です。</p><button class="button primary" type="submit">申し込みを送信 ' + forward + '</button></fieldset></form></div></main><script src="/assets/apply.js" defer></script>', 'apply');
async function output(path, html) {
  const file = new URL(path, site);
  await mkdir(new URL('./', file), { recursive: true });
  await writeFile(file, html);
}
await mkdir(site, {recursive:true});
await cp(new URL('./assets/', import.meta.url), new URL('assets/', site), {recursive:true});
await Promise.all([
  output('index.html', home), output('blog/index.html', blog), output('apply/index.html', apply),
  output('404.html', layout('ページが見つかりません', '指定のページは見つかりませんでした。', '<main id="main" class="wrap blog-main"><h1>ページが見つかりません</h1><a class="button primary" href="/">ホームへ戻る →</a></main>')),
  ...articles.map((a, i) => output('blog/' + a.slug + '/index.html', story(a,i)))
]);
console.log('Built homepage, application form, blog index and ' + articles.length + ' articles in dist/.');
