hexo.extend.filter.register('after_render:html', function(str) {
  // 修复被拆散的$$公式块
  // 匹配 <p>$$</p> ... <p>$$</p> 模式
  const pattern = /<p>\$\$<\/p>\s*<p>([\s\S]*?)<\/p>\s*<p>\$\$<\/p>/g;
  
  return str.replace(pattern, function(match, formulaContent) {
    // 清理公式内容中的HTML标签
    let cleanFormula = formulaContent
      .replace(/<br\s*\/?>/g, '\n')  // 保留换行
      .replace(/<\/?p[^>]*>/g, '\n') // 移除p标签
      .replace(/&amp;/g, '&')        // 恢复&符号
      .replace(/&lt;/g, '<')         // 恢复<符号
      .replace(/&gt;/g, '>');        // 恢复>符号
    
    // 去除首尾空白
    cleanFormula = cleanFormula.trim();
    
    // 返回正确的公式块
    return `$$\n${cleanFormula}\n$$`;
  });
});