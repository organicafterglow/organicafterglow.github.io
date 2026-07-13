/* ========================================
   主脚本文件
   ========================================
   功能：
   1. 暗色/亮色主题切换
   2. 移动端菜单
   3. 首页最新文章渲染
   4. 博客列表页渲染与标签筛选
   5. 文章详情页 Markdown 渲染
   ======================================== */

/* ====== 1. 主题切换 ====== */
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const newTheme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
}

/* ====== 2. 移动端菜单 ====== */
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');
  navLinks.classList.toggle('active');
  menuToggle.classList.toggle('active');
}

// 点击页面其他区域关闭菜单
document.addEventListener('click', function(e) {
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');
  if (navLinks && menuToggle && !menuToggle.contains(e.target) && !navLinks.contains(e.target)) {
    navLinks.classList.remove('active');
    menuToggle.classList.remove('active');
  }
});

/* ====== 3. 工具函数 ====== */

// 格式化日期
function formatDate(dateStr) {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
}

// 获取所有标签（去重）
function getAllTags() {
  const tagSet = new Set();
  POSTS.forEach(post => {
    post.tags.forEach(tag => tagSet.add(tag));
  });
  return Array.from(tagSet);
}

// 创建文章卡片 HTML
function createPostCard(post) {
  const tagsHtml = post.tags.map(tag =>
    `<span class="post-tag">${tag}</span>`
  ).join('');

  return `
    <article class="post-card fade-in" onclick="window.location.href='post.html?id=${post.id}'">
      <div class="post-card-cover">${post.cover || '📄'}</div>
      <div class="post-card-body">
        <div class="post-card-tags">${tagsHtml}</div>
        <h3 class="post-card-title">${post.title}</h3>
        <p class="post-card-excerpt">${post.excerpt}</p>
        <div class="post-card-meta">
          <span>${formatDate(post.date)}</span>
          <span class="post-card-read-more">阅读全文 →</span>
        </div>
      </div>
    </article>
  `;
}

/* ====== 4. 首页最新文章 ====== */
function renderRecentPosts() {
  const container = document.getElementById('recentPosts');
  if (!container) return;

  // 按日期排序，取前3篇
  const recentPosts = [...POSTS]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  container.innerHTML = recentPosts.map(createPostCard).join('');
}

/* ====== 5. 博客列表页 ====== */
function renderBlogPage() {
  const postsGrid = document.getElementById('postsGrid');
  const tagFilter = document.getElementById('tagFilter');
  const emptyState = document.getElementById('emptyState');

  if (!postsGrid) return;

  // 渲染标签筛选按钮
  const allTags = getAllTags();
  const tagButtonsHtml = allTags.map(tag =>
    `<button class="tag-filter-btn" data-tag="${tag}" onclick="filterPosts('${tag}')">${tag}</button>`
  ).join('');

  if (tagFilter) {
    tagFilter.innerHTML =
      '<button class="tag-filter-btn active" data-tag="all" onclick="filterPosts(\'all\')">全部</button>' +
      tagButtonsHtml;
  }

  // 渲染文章列表
  renderPostsList(POSTS);
}

function renderPostsList(posts) {
  const postsGrid = document.getElementById('postsGrid');
  const emptyState = document.getElementById('emptyState');

  if (posts.length === 0) {
    postsGrid.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
  } else {
    if (emptyState) emptyState.style.display = 'none';
    // 按日期排序
    const sortedPosts = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
    postsGrid.innerHTML = sortedPosts.map(createPostCard).join('');
  }
}

function filterPosts(tag) {
  // 更新按钮状态
  document.querySelectorAll('.tag-filter-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-tag') === tag) {
      btn.classList.add('active');
    }
  });

  // 筛选文章
  if (tag === 'all') {
    renderPostsList(POSTS);
  } else {
    const filtered = POSTS.filter(post => post.tags.includes(tag));
    renderPostsList(filtered);
  }
}

/* ====== 6. 文章详情页 ====== */
function renderPostDetail() {
  // 从 URL 获取文章 ID
  const params = new URLSearchParams(window.location.search);
  const postId = params.get('id');

  const titleEl = document.getElementById('postTitle');
  const metaEl = document.getElementById('postMeta');
  const tagsEl = document.getElementById('postTags');
  const contentEl = document.getElementById('postContent');

  if (!postId) {
    // 未提供文章 ID，跳转到博客列表
    window.location.href = 'blog.html';
    return;
  }

  const post = POSTS.find(p => p.id === postId);

  if (!post) {
    // 文章不存在
    document.title = '文章未找到 | 观衡nexus';
    titleEl.textContent = '文章未找到';
    metaEl.textContent = '';
    tagsEl.innerHTML = '';
    contentEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p>抱歉，找不到这篇文章。</p>
        <p style="margin-top: 16px;">
          <a href="blog.html" class="btn btn-primary">返回博客列表</a>
        </p>
      </div>
    `;
    return;
  }

  // 更新页面标题
  document.title = `${post.title} | 观衡nexus`;

  // 渲染标签
  tagsEl.innerHTML = post.tags.map(tag =>
    `<span class="post-tag">${tag}</span>`
  ).join('');

  // 渲染标题
  titleEl.textContent = post.title;

  // 渲染元信息
  metaEl.textContent = `发布于 ${formatDate(post.date)}`;

  // 渲染 Markdown 内容
  // 检查 marked 是否可用
  if (typeof marked !== 'undefined') {
    contentEl.innerHTML = marked.parse(post.content);
  } else {
    // 如果 marked.js 加载失败，显示纯文本
    contentEl.innerHTML = `<pre style="white-space: pre-wrap;">${post.content}</pre>`;
    console.warn('Markdown 渲染库未加载，以纯文本显示。');
  }
}

/* ====== 页面加载完成后执行 ====== */
document.addEventListener('DOMContentLoaded', function() {
  // 渲染首页最新文章
  renderRecentPosts();
});
