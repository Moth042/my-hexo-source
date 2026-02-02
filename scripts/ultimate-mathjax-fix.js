// scripts/ultimate-mathjax-fix.js

'use strict';

const util = require('util');

console.log('🚀 终极MathJax修复脚本加载 - 版本: ' + new Date().toISOString());

// 方法：在HTML生成后，使用字符串处理移除重复的LaTeX代码
hexo.extend.filter.register('after_render:html', function(str, data) {
  // 只处理包含数学公式的页面
  if (!str.includes('$') && !str.includes('MathJax') && !str.includes('mjx-')) {
    return str;
  }
  
  console.log('📄 处理页面:', data.path || data.title || '未知');
  
  let content = str;
  let changes = [];
  
  // 策略1：查找并删除所有在MathJax元素前后的$...$和$$...$$
  
  // 查找所有的MathJax元素
  const mathjaxPatterns = [
    /<mjx-[^>]+>[\s\S]*?<\/mjx-[^>]+>/gi,      // MathJax 3.x
    /<script[^>]*type="math\/tex"[^>]*>[\s\S]*?<\/script>/gi,  // MathJax 2.x
    /<span[^>]*class="[^"]*MathJax[^"]*"[^>]*>[\s\S]*?<\/span>/gi  // 其他MathJax
  ];
  
  // 对每个MathJax元素，删除其前后100个字符内的原始公式
  for (const pattern of mathjaxPatterns) {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const mathjaxHtml = match[0];
      const start = match.index;
      const end = start + mathjaxHtml.length;
      
      // 检查前后100个字符内是否有原始公式
      const checkRange = 100;
      const beforeStart = Math.max(0, start - checkRange);
      const afterEnd = Math.min(content.length, end + checkRange);
      
      const beforeText = content.substring(beforeStart, start);
      const afterText = content.substring(end, afterEnd);
      
      // 在前面的文本中查找并删除原始公式
      if (/\$[^$\n]+\$/.test(beforeText) || /\$\$/.test(beforeText)) {
        // 查找最后一个$...$并删除
        const lines = beforeText.split('\n');
        for (let i = lines.length - 1; i >= 0; i--) {
          if (lines[i].includes('$')) {
            const lineWithDollar = lines[i];
            const cleaned = lineWithDollar.replace(/\$[^$\n]+\$/g, '').replace(/\$\$/g, '');
            if (cleaned !== lineWithDollar) {
              changes.push(`删除前面的原始公式: "${lineWithDollar.substring(0, 30)}..."`);
              // 重建内容
              const beforeLines = content.substring(0, beforeStart).split('\n');
              const contextLines = beforeText.split('\n');
              const afterLines = content.substring(end).split('\n');
              
              contextLines[i] = cleaned;
              
              content = beforeLines.join('\n') + 
                       contextLines.join('\n') + 
                       mathjaxHtml + 
                       afterLines.join('\n');
              break;
            }
          }
        }
      }
      
      // 在后面的文本中查找并删除原始公式
      if (/\$[^$\n]+\$/.test(afterText) || /\$\$/.test(afterText)) {
        const lines = afterText.split('\n');
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].includes('$')) {
            const lineWithDollar = lines[i];
            const cleaned = lineWithDollar.replace(/\$[^$\n]+\$/g, '').replace(/\$\$/g, '');
            if (cleaned !== lineWithDollar) {
              changes.push(`删除后面的原始公式: "${lineWithDollar.substring(0, 30)}..."`);
              
              // 重建内容
              const beforeContent = content.substring(0, end);
              const afterLines = content.substring(end).split('\n');
              
              afterLines[i] = cleaned;
              
              content = beforeContent + afterLines.join('\n');
              break;
            }
          }
        }
      }
    }
  }
  
  // 策略2：直接按行处理 - 如果一行包含MathJax元素，删除该行所有$符号
  const lines = content.split('\n');
  const newLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const originalLine = line;
    
    // 检查是否包含MathJax元素
    const hasMathJax = line.includes('MathJax') || line.includes('mjx-') || line.includes('math/tex');
    
    if (hasMathJax && line.includes('$')) {
      // 删除所有$...$和$$...$$
      line = line.replace(/\$[^$\n]+\$/g, '');
      line = line.replace(/\$\$/g, '');
      
      if (line !== originalLine) {
        changes.push(`清理第${i+1}行: 删除MathJax行中的$符号`);
      }
    }
    
    newLines.push(line);
  }
  
  content = newLines.join('\n');
  
  // 策略3：删除所有残留的注释和临时标记
  content = content.replace(/<!--[^>]*-->/g, '');
  content = content.replace(/\{%[^%]*%\}/g, '');
  
  if (changes.length > 0) {
    console.log(`📝 处理了 ${changes.length} 处重复渲染:`);
    changes.forEach((change, index) => {
      console.log(`  ${index + 1}. ${change}`);
    });
  } else {
    console.log('✅ 未发现需要清理的重复渲染');
  }
  
  return content;
});

console.log('✅ 终极MathJax修复脚本加载完成');