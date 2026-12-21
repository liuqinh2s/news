const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync('site/news-text.js', 'utf8'), context);
const { build, serialize } = context.window.NewsText;

test('保留整天顺序、完整摘要与全部来源，不导出筛选原因', () => {
  const news = JSON.parse(fs.readFileSync('site/data/2026-12-20.json')).news;
  const note = build(news, '2026-12-20');
  let position = -1;
  for (const n of news) {
    const next = note.body.indexOf(n.title, position + 1);
    assert.ok(next > position);
    position = next;
    assert.ok(note.body.includes(n.summary.trim()));
    for (const s of n.sources || []) {
      if (s.url) assert.ok(note.body.includes(s.url));
    }
  }
  assert.ok(note.body.includes(`本期 ${news.length} 条新闻`));
  assert.ok(!note.body.includes('AI筛选原因'));
});
test('兼容缺失摘要、混合来源、换行及超长文本', () => {
  const long = '很长的新闻。'.repeat(1000);
  const note = build([{ title: '<script>字面文本</script>', summary: long + '\n第二段', sources: ['新华社', null, { name: '媒体', url: 'https://example.com' }] }, { card: { headline: '备用标题', what: '备用正文' } }], '2026-12-21');
  assert.ok(note.body.includes(long + '\n第二段'));
  assert.ok(note.body.includes('备用正文'));
  assert.ok(note.body.includes('来源：未提供'));
  assert.ok(!note.body.includes('[object Object]'));
  assert.throws(() => build([], '2026-12-21'));
});
test('TXT 使用编辑后的标题正文与话题', () => {
  const txt = serialize({title:'已改标题',body:'已改正文\n下一段',tags:'#已改话题'});
  for (const text of ['已改标题', '已改正文\n下一段', '#已改话题']) assert.ok(txt.includes(text));
});
