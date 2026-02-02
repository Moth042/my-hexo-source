// 最简单的测试脚本
console.log('测试脚本被加载了！');

hexo.extend.filter.register('before_post_render', function(data) {
  console.log('过滤器执行了！文章:', data.title);
  return data;
});
