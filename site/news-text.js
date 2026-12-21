/** 拾闻 · 纯文本笔记。每日最多 10 条一句话短讯，不附摘要和链接。 */
window.NewsText = (function () {
  "use strict";
  const clean = value => typeof value === "string" ? value.trim() : "";

  // 使用事实标题作为一句短讯，不附完整摘要、分析或来源链接。
  function briefText(value) {
    return clean(value)
      .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/gi, "$1")
      .replace(/(?:https?:\/\/|www\.)[^\s<>，。；！？、）】]+/gi, "")
      .replace(/\s+/g, " ").trim();
  }

  function build(newsList, date) {
    const news = newsList.filter(n => n && typeof n === "object")
      .map(item => briefText(item.title) || briefText(item.card && item.card.headline))
      .filter(Boolean).slice(0, 10);
    if (!news.length) throw new Error("没有可导出的新闻");
    const sections = news.map((text, index) =>
      `${String(index + 1).padStart(2, "0")}｜${text}`);
    return {
      title: `拾闻｜${date.slice(5).replace("-", ".")}新闻短讯`,
      body: [`拾闻 · ${date}`, `今日 ${news.length} 条短讯`, ...sections].join("\n\n"),
      tags: "#拾闻 #新闻 #每日新闻",
    };
  }

  function serialize(note) {
    return `【笔记标题】\n${note.title}\n\n【文字转图片正文】\n${note.body}\n\n【话题】\n${note.tags}\n`;
  }

  return { build, serialize };
})();
