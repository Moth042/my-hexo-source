// scripts/fix-matrix-linebreaks.js

console.log('🔧 矩阵换行修复脚本加载');

hexo.extend.filter.register('before_post_render', function(data) {
  if (!data.content) return data;
  
  console.log('处理文章:', data.title || data.source);
  
  let content = data.content;
  
  // 修复矩阵中的换行符
  // 查找所有矩阵环境并修复 \\ 换行符
  
  // 1. 修复所有 LaTeX 矩阵环境中的 \\ 换行符
  const matrixEnvironments = [
    'bmatrix',  // [1 2; 3 4]
    'pmatrix',  // (1 2; 3 4)
    'vmatrix',  // |1 2; 3 4|
    'Vmatrix',  // ‖1 2; 3 4‖
    'matrix',   // 1 2; 3 4
    'array',    // 数组环境
    'cases',    // 分段函数
    'aligned',  // 对齐环境
    'gathered', // 聚集环境
    'split'     // 拆分环境
  ];
  
  matrixEnvironments.forEach(env => {
    const pattern = new RegExp(`\\\\begin\\{${env}\\}([\\s\\S]*?)\\\\end\\{${env}\\}`, 'g');
    content = content.replace(pattern, function(match, inner) {
      // 将 &amp; 恢复为 &
      inner = inner.replace(/&amp;/g, '&');
      // 将 \\ 换行符从转义状态恢复
      inner = inner.replace(/\\\\/g, '\\\\\\\\');
      // 将其他转义的 LaTeX 命令恢复
      inner = inner.replace(/\\\\([a-zA-Z]+)/g, '\\\\$1');
      
      return `\\begin{${env}}${inner}\\end{${env}}`;
    });
  });
  
  // 2. 修复行内矩阵
  content = content.replace(/\\begin\\{([a-zA-Z]+)\\}([\\s\\S]*?)\\end\\{\1\}/g, function(match, env, inner) {
    if (matrixEnvironments.includes(env) || env.includes('matrix') || env.includes('array')) {
      inner = inner.replace(/&amp;/g, '&');
      inner = inner.replace(/\\\\/g, '\\\\\\\\');
      return `\\begin{${env}}${inner}\\end{${env}}`;
    }
    return match;
  });
  
  // 3. 修复所有 LaTeX 环境中的转义字符
  content = content.replace(/\$\$([\s\S]*?)\$\$/g, function(match, formula) {
    // 恢复转义的 LaTeX 字符
    formula = formula.replace(/&amp;/g, '&');
    formula = formula.replace(/&lt;/g, '<');
    formula = formula.replace(/&gt;/g, '>');
    formula = formula.replace(/&quot;/g, '"');
    formula = formula.replace(/&#39;/g, "'");
    formula = formula.replace(/&#x2F;/g, '/');
    
    // 特别处理矩阵换行
    formula = formula.replace(/\\\\/g, '\\\\\\\\');
    
    return '$$\n' + formula + '\n$$';
  });
  
  // 4. 修复行内公式中的转义
  content = content.replace(/\$([^$\n]+?)\$/g, function(match, formula) {
    formula = formula.replace(/&amp;/g, '&');
    formula = formula.replace(/\\\\/g, '\\\\\\\\');
    return '$' + formula + '$';
  });
  
  data.content = content;
  return data;
});

console.log('✅ 矩阵换行修复脚本加载完成');