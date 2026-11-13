export const PROJECTS = [
  {
    id: 'CYBER GYZN',
    title: 'CYBER GYZN',
    category: 'fullstack',
    categoryLabel: 'Phishing',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #0369a1 50%, #0284c7 100%)',
    image: '/assets/cyberGyzn.webp',
    mobileImage: '/assets/cyberGyzn-mobile.webp',
    description:
      'Ứng dụng bảng điều khiển (dashboard) tổng hợp dữ liệu liên kết phishing để theo dõi và phân tích an ninh mạng.',
    longDesc:
      'CYBER GYZN là ứng dụng di động giúp theo dõi và quản lý dữ liệu từ các liên kết phishing thông qua bảng điều khiển tích hợp, trực quan hóa thông tin và hỗ trợ phân tích an toàn thông tin mạng.',
    tags: [
      'HTML',
      'CSS',
      'JavaScript',
      'Capacitor',
      'Firebase',
      'VScode',
      'Android Studio',
      'Vercel',
    ],
  },
  {
    id: 'bot artikel',
    title: 'Bot Tạo Bài Viết',
    category: 'bot',
    categoryLabel: 'Tự động hóa',
    gradient: 'linear-gradient(135deg, #091e3a 0%, #1e3a8a 50%, #3b82f6 100%)',
    image: '/assets/botArtikel.webp',
    mobileImage: '/assets/botArtikel-mobile.webp',
    description:
      'Ứng dụng dashboard tự động tạo bài viết bằng AI giúp sản xuất, quản lý và theo dõi quy trình đăng tải bài viết lên website hiệu quả.',
    longDesc:
      'Website tự động hóa việc tạo bài viết ứng dụng trí tuệ nhân tạo (AI) để viết bài tự động theo từ khóa hoặc chủ đề được chỉ định, tích hợp tối ưu SEO, quản lý nội dung và lên lịch xuất bản trong cùng một bảng điều khiển.',
    tags: ['Python', 'HTML', 'CSS', 'JavaScript', 'VScode', 'Gemini', 'Chromium'],
  },
  {
    id: 'database',
    title: 'Cơ Sở Dữ Liệu Học Sinh',
    category: 'db',
    categoryLabel: 'Cơ sở dữ liệu',
    gradient: 'linear-gradient(135deg, #091e3a 0%, #1e3a8a 50%, #3b82f6 100%)',
    image: '/assets/dataSiswa.webp',
    mobileImage: '/assets/dataSiswa-mobile.webp',
    description:
      'Ứng dụng Bảng điều khiển Dữ liệu Học sinh là nền tảng web giúp theo dõi và quản lý thông tin học sinh tập trung.',
    longDesc:
      'Ứng dụng Bảng điều khiển Dữ liệu Học sinh là nền tảng web được thiết kế để quản lý dữ liệu học sinh một cách tập trung. Hệ thống giúp đơn giản hóa việc lưu trữ hồ sơ, quản lý lớp học, tìm kiếm thông tin và theo dõi trạng thái học sinh nhanh chóng, chính xác. Với giao diện dashboard hiện đại, tương tác mượt mà và đáp ứng đa thiết bị, ứng dụng góp phần nâng cao hiệu quả quản lý hành chính nhà trường và giảm thiểu sai sót dữ liệu.',
    tags: ['PHP', 'HTML', 'CSS', 'JavaScript', 'VScode', 'XAMPP', 'MySQL'],
  },
];

export const TECH_STACK_GROUPS = [
  {
    category: 'Phát triển Frontend',
    skills: [
      { name: 'React', logo: '/assets/icons/react.svg' },
      { name: 'JavaScript', logo: '/assets/icons/javascript.svg' },
      { name: 'HTML5', logo: '/assets/icons/html5.svg' },
      { name: 'CSS3', logo: '/assets/icons/css3.svg' },
      { name: 'Font Awesome', logo: '/assets/icons/fontawesome.svg' },
    ],
  },
  {
    category: 'Backend & Cơ sở dữ liệu',
    skills: [
      { name: 'Python', logo: '/assets/icons/python.svg' },
      { name: 'PHP', logo: '/assets/icons/php.svg' },
      { name: 'MySQL', logo: '/assets/mysql.svg' },
      { name: 'Supabase', logo: '/assets/icons/supabase.svg' },
      { name: 'Firebase', logo: '/assets/icons/firebase.svg' },
      { name: 'XAMPP', logo: '/assets/xampp.svg' },
    ],
  },
  {
    category: 'Công cụ & DevOps',
    skills: [
      { name: 'Git', logo: '/assets/icons/git.svg' },
      { name: 'GitHub', logo: '/assets/icons/github.svg', logoClass: 'is-light' },
      { name: 'Vite', logo: '/assets/icons/vite.svg' },
      { name: 'Vercel', logo: '/assets/icons/vercel.svg', logoClass: 'is-light' },
    ],
  },
];

export const TECH_ICONS = {
  'Android Studio': '/assets/android-studio.svg',
  Capacitor: '/assets/icons/capacitor.svg',
  Chromium: '/assets/icons/chromium.svg',
  CSS: '/assets/icons/css3.svg',
  Firebase: '/assets/icons/firebase.svg',
  Gemini: '/assets/icons/gemini.svg',
  HTML: '/assets/icons/html5.svg',
  JavaScript: '/assets/icons/javascript.svg',
  MySQL: '/assets/mysql.svg',
  PHP: '/assets/icons/php.svg',
  Python: '/assets/icons/python.svg',
  React: '/assets/icons/react.svg',
  Supabase: '/assets/icons/supabase.svg',
  Vercel: '/assets/icons/vercel.svg',
  VScode: '/assets/icons/vscode.svg',
  XAMPP: '/assets/xampp.svg',
};
