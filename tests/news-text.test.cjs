const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync('site/news-text.js', 'utf8'), context);
const { build, serialize } = context.window.NewsText;

test('每日导出 10 条一句话短讯，不附摘要或来源链接', () => {
  const news = JSON.parse(fs.readFileSync('site/data/2026-12-21.json')).news;
  const note = build(news, '2026-12-21');
  const lines = note.body.split('\n').filter(line => /^\d{2}｜/.test(line));
  assert.equal(lines.length, 10);
  news.slice(0, 10).forEach((n, index) => {
    assert.equal(lines[index], `${String(index + 1).padStart(2, '0')}｜${n.title}`);
    if (n.summary) assert.ok(!note.body.includes(n.summary.trim()));
  });
  assert.ok(!/https?:|来源：/.test(note.body));
  assert.ok(note.body.length < 600);
});
test('超过 10 条只取前 10 条，不足时如实显示数量', () => {
  const news = Array.from({length: 12}, (_, i) => ({title: `第${i + 1}条新闻`}));
  const note = build(news, '2026-12-21');
  assert.ok(note.body.includes('今日 10 条短讯'));
  assert.ok(!note.body.includes('第11条新闻'));
  assert.ok(build(news.slice(0, 2), '2026-12-21').body.includes('今日 2 条短讯'));
});
test('缺失标题回退卡片标题，清除夹带链接，跳过无内容记录', () => {
  const note = build([null, {}, {title: '消息\n [详情](https://example.com/a) https://example.com/b'}, {card: {headline: '备用标题', what: '不导出的长摘要'}}], '2026-12-21');
  assert.ok(note.body.includes('01｜消息 详情'));
  assert.ok(note.body.includes('02｜备用标题'));
  assert.ok(!/https?:|不导出的长摘要|undefined/.test(note.body));
  assert.throws(() => build([], '2026-12-21'));
  assert.throws(() => build([{}], '2026-12-21'));
});
test('TXT 使用编辑后的标题正文与话题', () => {
  const txt = serialize({title:'已改标题',body:'已改正文\n下一段',tags:'#已改话题'});
  for (const text of ['已改标题', '已改正文\n下一段', '#已改话题']) assert.ok(txt.includes(text));
});
