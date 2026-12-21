/** 拾闻 · 纯文本笔记。仅整理现有内容，不改写或截断新闻。 */
window.NewsText = (function () {
  "use strict";
  const clean = value => typeof value === "string" ? value.trim() : "";

  function sourceText(source) {
    if (typeof source === "string") return clean(source);
    if (!source || typeof source !== "object") return "";
    return [clean(source.name), clean(source.url)].filter(Boolean).join(" ");
  }

  function build(newsList, date) {
    const news = newsList.filter(n => n && typeof n === "object");
    if (!news.length) throw new Error("没有可导出的新闻");
    const sections = news.map((item, index) => {
      const title = clean(item.title) || clean(item.card && item.card.headline) || "新闻";
      const summary = clean(item.summary) || clean(item.card && item.card.what);
      const sources = [...new Set((Array.isArray(item.sources) ? item.sources : []).map(sourceText).filter(Boolean))];
      return [
        `${String(index + 1).padStart(2, "0")}｜${title}`,
        summary,
        sources.length ? `来源：${sources.join("；")}` : "来源：未提供",
      ].filter(Boolean).join("\n");
    });
    return {
      title: `拾闻｜${date.slice(5).replace("-", ".")}新闻笔记`,
      body: [`拾闻 · ${date}`, `本期 ${news.length} 条新闻`, ...sections].join("\n\n"),
      tags: "#拾闻 #新闻 #每日新闻",
    };
  }

  function serialize(note) {
    return `【笔记标题】\n${note.title}\n\n【文字转图片正文】\n${note.body}\n\n【话题】\n${note.tags}\n`;
  }

  return { build, serialize };
})();
