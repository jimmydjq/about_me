// 网页先列代表性会议报告，再列期刊与集刊论文。各组按时间倒序，同一时间保留这里的顺序。
// 三项依次为简体中文、繁体中文、英文。英文报告在各语言页面保留原文。
// year 是收录或报告年份。sortDate 可填会议开始日或出版日（YYYY-MM-DD），仅用于排序。url 指向简历提供的公开版本。
// projectCitation 将英文会议报告显示在指定作品简介后，复用作者、年份、题名、会场和链接。
window.PAPERS = [
  {
    kind: 'journal',
    year: '2026',
    authors: ['董嘉骐，侯微*', '董嘉騏，侯微*', 'Dong, J., & Hou, W.*'],
    title: [
      '计算诗学、数据权力与用户展演：小红书“年度诗篇”中的AIGC情感营销',
      '計算詩學、數據權力與用戶展演：小紅書「年度詩篇」中的AIGC情感營銷',
      'Computational poetics, data power, and user performance: AIGC affective marketing in Xiaohongshu’s “Annual Poetry” (in Chinese)'
    ],
    venue: [
      '《新闻传播研究前沿》（第二辑）',
      '《新聞傳播研究前沿》（第二輯）',
      'Xinwen Chuanbo Yanjiu Qianyan [新聞傳播研究前沿], Vol. 2'
    ],
    note: [
      '已录用，待出版。已于2026年国际传播学会（ICA）北京区域分会宣读。',
      '已錄用，待出版。已於2026年國際傳播學會（ICA）北京區域分會宣讀。',
      'Accepted, forthcoming. Also presented at the ICA Beijing Regional Hub Conference 2026, Beijing.'
    ],
    url: ''
  },
  {
    kind: 'journal',
    year: '2026',
    authors: ['沈悦，董嘉骐', '沈悅，董嘉騏', 'Shen, Y., & Dong, J.'],
    title: [
      '塞纳河旧书摊与巴黎文化：都市书业空间的形成、功能与治理',
      '塞納河舊書攤與巴黎文化：都市書業空間的形成、功能與治理',
      'Bookstalls along the Seine and Parisian culture: The formation, functions, and governance of urban bookselling spaces (in Chinese)'
    ],
    venue: [
      '《都市文化研究》（CSSCI来源集刊），35辑（2026年第2辑）',
      '《都市文化研究》（CSSCI來源集刊），35輯（2026年第2輯）',
      'Dushi Wenhua Yanjiu [都市文化研究], Vol. 35 (2026, No. 2), CSSCI source series'
    ],
    note: ['已录用，待出版', '已錄用，待出版', 'Accepted, forthcoming'],
    url: ''
  },
  {
    kind: 'conference',
    year: '2025',
    authors: ['董嘉骐', '董嘉騏', 'Dong, J.'],
    title: [
      '声音如何塑造现代地铁空间？——基于上海地铁“耳证者”数媒实践的考察',
      '聲音如何塑造現代地鐵空間？——基於上海地鐵「耳證者」數媒實踐的考察',
      'How Are Sonic Boundaries Shaped in Transit? A Study on Spatial Experiences and Digital Media Practices in Shanghai Metro (in Chinese)'
    ],
    venue: [
      '同济大学第二届“惟新”学术交流会，上海',
      '同濟大學第二屆「惟新」學術交流會，上海',
      '2nd “Weixin” Forum, Tongji University, Shanghai'
    ],
    note: ['获奖论文', '獲獎論文', 'Award-winning paper'],
    url: ''
  },
  {
    kind: 'conference',
    year: '2024',
    authors: ['董嘉骐', '董嘉騏', 'Dong, J.'],
    title: [
      '智能造颜时代的自我认同与社会适应——基于Z世代青年的考察',
      '智能造顏時代的自我認同與社會適應——基於Z世代青年的考察',
      'AI-Generated Beauty, Self-Identity and Social Adaptability: A Study on Generation Z (in Chinese)'
    ],
    venue: [
      '“拥抱数字未来：探索人工智能、传播与未来媒体的协同效应”国际论坛，香港',
      '「擁抱數字未來：探索人工智能、傳播與未來媒體的協同效應」國際論壇，香港',
      'International Symposium on Embracing Digital Futures: Exploring the Synergy of AI, Communication, and Future Media, Hong Kong'
    ],
    note: ['已发表于PSSXiv', '已發表於PSSXiv', 'Chinese version available on PSSXiv'],
    url: 'https://doi.org/10.12451/202601.01114'
  },
  {
    kind: 'conference',
    year: '2026',
    sortDate: '2026-05-16',
    projectCitation: {project: 'mindgate', showAward: true},
    authors: Array(3).fill('Dong, J.'),
    title: Array(3).fill('Interactional Silence and Aesthetic Trust: AI-Mediated Emotional Support for Health Anxiety in a Super-App Ecosystem'),
    venue: Array(3).fill('Asia-Pacific Communication Forum 2026 (APCF2026), Macau'),
    note: Array(3).fill('Innovation Potential Award'),
    url: ''
  },
  {
    kind: 'conference',
    year: '2026',
    sortDate: '2026-03-27',
    projectCitation: {
      project: 'mindgate', preprint: 'SSRN 6710746', status: 'full manuscript under review',
      venuePrefix: 'the ', linkText: 'http://dx.doi.org/10.2139/ssrn.6710746'
    },
    authors: Array(3).fill('Dong, J. J. & Hou, W.*'),
    title: Array(3).fill('From Appraisal to Reliance: Unpacking the Mediating Mechanisms and Conditional Effects of Health Beliefs in General-Purpose AI Health Consultations'),
    venue: Array(3).fill('2026 Symposium on Emerging Media for Communicating SDGs (EMCSDGs 2026), Hong Kong'),
    note: Array(3).fill('Available at SSRN 6710746. Full manuscript under review.'),
    url: 'https://doi.org/10.2139/ssrn.6710746'
  },
  {
    kind: 'conference',
    year: '2026',
    sortDate: '2026-03-19',
    authors: Array(3).fill('Dong, J. J.'),
    title: Array(3).fill('Reframing Media as “Social Architects”: A New “Journalism History” Approach to Shanghai Foreign-Language Television'),
    venue: Array(3).fill('How China Speaks with the World: International Relation and Global Communication Conference, supported by RGC General Research Fund, Hong Kong'),
    note: Array(3).fill('Best Student Paper Award. Chinese version available on PSSXiv.'),
    url: 'https://doi.org/10.12451/202602.02349'
  }
];
