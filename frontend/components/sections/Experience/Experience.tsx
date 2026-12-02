"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import {
  GraduationCap,
  Award,
  BookOpen,
  Users,
  CheckCircle2,
  X,
  Calendar,
  Building2,
  ChevronRight,
  Sparkles,
  Layers,
  Database,
  Cpu,
  Globe,
  Code2,
  Network,
  Eye,
  Box,
  Wrench,
  Terminal,
  Cloud,
  ShieldCheck,
  ArrowUpRight,
  type LucideIcon,
} from 'lucide-react';
import SectionReveal from '@/components/animations/SectionReveal';
import { SectionIndex } from '@/components/ui/SectionIndex';

interface DetailItem {
  key: string;
  isCourse?: boolean;
  category?: 'education' | 'certification' | 'community';
  icon?: LucideIcon;
  tags?: string[];
  tagsEn?: string[];
  detailsTr: string[];
  detailsEn: string[];
}

// 10 Üniversite Dersi
const coursesData: DetailItem[] = [
  {
    key: "dataStructures",
    isCourse: true,
    category: 'education',
    icon: Layers,
    detailsTr: [
      "Array, Linked List, Stack, Queue veri yapıları",
      "Tree ve Graph yapıları",
      "Sorting ve Searching algoritmaları",
      "Big O notasyonu ve karmaşıklık analizi",
      "Recursive ve iterative problem çözme"
    ],
    detailsEn: [
      "Array, Linked List, Stack, Queue data structures",
      "Tree and Graph structures",
      "Sorting and Searching algorithms",
      "Big O notation and complexity analysis",
      "Recursive and iterative problem solving"
    ]
  },
  {
    key: "oop",
    isCourse: true,
    category: 'education',
    icon: Box,
    detailsTr: [
      "Sınıf ve nesne kavramları",
      "Inheritance, Polymorphism, Encapsulation",
      "Abstract class ve Interface",
      "Design patterns temelleri",
      "UML diyagramları"
    ],
    detailsEn: [
      "Class and object fundamentals",
      "Inheritance, Polymorphism, Encapsulation",
      "Abstract classes and Interfaces",
      "Design patterns fundamentals",
      "UML diagrams"
    ]
  },
  {
    key: "database",
    isCourse: true,
    category: 'education',
    icon: Database,
    detailsTr: [
      "İlişkisel veritabanı tasarımı",
      "SQL sorguları (SELECT, JOIN, GROUP BY)",
      "Normalizasyon (1NF, 2NF, 3NF)",
      "ER diyagramları",
      "Transaction ve ACID prensipleri"
    ],
    detailsEn: [
      "Relational database design",
      "SQL queries (SELECT, JOIN, GROUP BY)",
      "Normalization (1NF, 2NF, 3NF)",
      "ER diagrams",
      "Transaction and ACID principles"
    ]
  },
  {
    key: "algorithms",
    isCourse: true,
    category: 'education',
    icon: Cpu,
    detailsTr: [
      "Divide and Conquer stratejisi",
      "Dynamic Programming",
      "Greedy algoritmaları",
      "Graph algoritmaları (BFS, DFS, Dijkstra)",
      "Algoritma karmaşıklık analizi"
    ],
    detailsEn: [
      "Divide and Conquer strategy",
      "Dynamic Programming",
      "Greedy algorithms",
      "Graph algorithms (BFS, DFS, Dijkstra)",
      "Algorithm complexity analysis"
    ]
  },
  {
    key: "ai",
    isCourse: true,
    category: 'education',
    icon: Sparkles,
    detailsTr: [
      "Arama algoritmaları (A*, BFS, DFS)",
      "Oyun teorisi ve minimax",
      "Makine öğrenmesi temelleri",
      "Karar ağaçları",
      "Yapay sinir ağları giriş"
    ],
    detailsEn: [
      "Search algorithms (A*, BFS, DFS)",
      "Game theory and minimax",
      "Machine learning fundamentals",
      "Decision trees",
      "Introduction to neural networks"
    ]
  },
  {
    key: "imageProcessing",
    isCourse: true,
    category: 'education',
    icon: Eye,
    detailsTr: [
      "Görüntü filtreleme teknikleri",
      "Edge detection algoritmaları",
      "Histogram işlemleri",
      "Morfolojik operasyonlar",
      "Renk uzayları ve dönüşümleri"
    ],
    detailsEn: [
      "Image filtering techniques",
      "Edge detection algorithms",
      "Histogram processing",
      "Morphological operations",
      "Color spaces and transformations"
    ]
  },
  {
    key: "computerNetworks",
    isCourse: true,
    category: 'education',
    icon: Network,
    detailsTr: [
      "OSI ve TCP/IP modelleri",
      "IP adresleme ve subnetting",
      "Routing protokolleri",
      "Socket programlama",
      "Network güvenliği temelleri"
    ],
    detailsEn: [
      "OSI and TCP/IP models",
      "IP addressing and subnetting",
      "Routing protocols",
      "Socket programming",
      "Network security fundamentals"
    ]
  },
  {
    key: "webProgramming",
    isCourse: true,
    category: 'education',
    icon: Globe,
    detailsTr: [
      "HTML, CSS, JavaScript temelleri",
      "Backend geliştirme (PHP/Node.js)",
      "REST API tasarımı",
      "Veritabanı entegrasyonu",
      "Session ve authentication"
    ],
    detailsEn: [
      "HTML, CSS, JavaScript fundamentals",
      "Backend development (PHP/Node.js)",
      "REST API design",
      "Database integration",
      "Session and authentication"
    ]
  },
  {
    key: "programmingLanguages",
    isCourse: true,
    category: 'education',
    icon: Code2,
    detailsTr: [
      "Programlama paradigmaları",
      "Syntax ve semantik analiz",
      "Compiler ve interpreter farkları",
      "Memory yönetimi",
      "Fonksiyonel programlama kavramları"
    ],
    detailsEn: [
      "Programming paradigms",
      "Syntax and semantic analysis",
      "Compiler vs interpreter differences",
      "Memory management",
      "Functional programming concepts"
    ]
  },
  {
    key: "softwareEng",
    isCourse: true,
    category: 'education',
    icon: Wrench,
    detailsTr: [
      "Yazılım geliştirme yaşam döngüsü",
      "Agile ve Scrum metodolojileri",
      "Gereksinim analizi",
      "Test stratejileri",
      "Versiyon kontrol sistemleri"
    ],
    detailsEn: [
      "Software development lifecycle",
      "Agile and Scrum methodologies",
      "Requirements analysis",
      "Testing strategies",
      "Version control systems"
    ]
  }
];

// Lisans Derecesi
const degreeData: DetailItem = {
  key: "degree",
  category: 'education',
  icon: GraduationCap,
  detailsTr: [
    "Veri yapıları ve algoritmalar",
    "Nesne yönelimli programlama",
    "Veritabanı yönetim sistemleri",
    "Yapay zeka ve görüntü işleme",
    "Bilgisayar ağları",
    "Yazılım mühendisliği prensipleri"
  ],
  detailsEn: [
    "Data structures and algorithms",
    "Object-oriented programming",
    "Database management systems",
    "Artificial intelligence & computer vision",
    "Computer networks",
    "Software engineering principles"
  ]
};

// 6 Sertifika & Eğitim
const certificationsData: DetailItem[] = [
  {
    key: "mlCamp",
    category: 'certification',
    icon: Sparkles,
    detailsTr: [
      "End-to-end makine öğrenmesi pipeline'ı",
      "Feature engineering teknikleri",
      "Model seçimi ve değerlendirme",
      "Gerçek verilerle proje geliştirme",
      "Takım çalışması ve sunum"
    ],
    detailsEn: [
      "End-to-end machine learning pipeline",
      "Feature engineering techniques",
      "Model selection and evaluation",
      "Real-world project development",
      "Team collaboration and presentation"
    ]
  },
  {
    key: "featureEng",
    category: 'certification',
    icon: Cpu,
    detailsTr: [
      "Encoding teknikleri (Label, One-Hot, Target)",
      "Feature scaling ve normalization",
      "Missing value handling stratejileri",
      "Outlier detection ve treatment",
      "Feature extraction yöntemleri"
    ],
    detailsEn: [
      "Encoding techniques (Label, One-Hot, Target)",
      "Feature scaling and normalization",
      "Missing value handling strategies",
      "Outlier detection and treatment",
      "Feature extraction methods"
    ]
  },
  {
    key: "machineLearning",
    category: 'certification',
    icon: Terminal,
    detailsTr: [
      "Supervised learning algoritmaları",
      "Unsupervised learning teknikleri",
      "Model validation ve cross-validation",
      "Hyperparameter tuning",
      "Ensemble methods"
    ],
    detailsEn: [
      "Supervised learning algorithms",
      "Unsupervised learning techniques",
      "Model validation and cross-validation",
      "Hyperparameter tuning",
      "Ensemble methods"
    ]
  },
  {
    key: "pythonDS",
    category: 'certification',
    icon: Code2,
    detailsTr: [
      "NumPy ve Pandas ile veri manipülasyonu",
      "Matplotlib ve Seaborn ile görselleştirme",
      "Veri temizleme ve ön işleme",
      "Exploratory Data Analysis",
      "Python programlama best practices"
    ],
    detailsEn: [
      "Data manipulation with NumPy and Pandas",
      "Visualization with Matplotlib and Seaborn",
      "Data cleaning and preprocessing",
      "Exploratory Data Analysis",
      "Python programming best practices"
    ]
  },
  {
    key: "csharp",
    category: 'certification',
    icon: Box,
    detailsTr: [
      "C# syntax ve veri türleri",
      "OOP prensipleri (inheritance, polymorphism)",
      "Windows Forms ile GUI geliştirme",
      "Exception handling",
      "LINQ ve collections"
    ],
    detailsEn: [
      "C# syntax and data types",
      "OOP principles (inheritance, polymorphism)",
      "GUI development with Windows Forms",
      "Exception handling",
      "LINQ and collections"
    ]
  },
  {
    key: "cloudNight",
    category: 'certification',
    icon: Cloud,
    detailsTr: [
      "Cloud computing temelleri",
      "Huawei Cloud servisleri",
      "Sanal sunucu yönetimi",
      "Cloud storage ve networking",
      "DevOps pratikleri"
    ],
    detailsEn: [
      "Cloud computing fundamentals",
      "Huawei Cloud services",
      "Virtual server management",
      "Cloud storage and networking",
      "DevOps practices"
    ]
  }
];

// Topluluk Aktiviteleri & Roller
const communityData: DetailItem[] = [
  {
    key: "hsdDevOps",
    category: 'community',
    icon: ShieldCheck,
    tags: ["CI/CD Pipelines", "Docker", "GitHub Actions", "Linux Server", "DevOps"],
    detailsTr: [
      "CI/CD pipeline tasarımı ve implementasyonu",
      "Docker container yönetimi ve orchestration",
      "GitHub Actions ile otomasyon workflow'ları",
      "Linux sunucu yönetimi ve güvenliği",
      "DevOps kültürü ve best practice'leri uygulama",
      "Topluluk projelerinde teknik altyapı kurulumu"
    ],
    detailsEn: [
      "CI/CD pipeline design and implementation",
      "Docker container management and orchestration",
      "Automation workflows with GitHub Actions",
      "Linux server administration and security",
      "DevOps culture and best practices",
      "Technical infrastructure setup for community projects"
    ]
  },
  {
    key: "cyberSecurityOrg",
    category: 'community',
    icon: Users,
    tags: ["Liderlik", "15+ Ekip Yönetimi", "Etkinlik Planlama", "Eğitim", "Siber Güvenlik"],
    tagsEn: ["Leadership", "15+ Team Management", "Event Planning", "Training", "Cybersecurity"],
    detailsTr: [
      "Topluluk etkinlikleri planlama ve yürütme",
      "Siber güvenlik eğitim programları organize etme",
      "15+ kişilik ekibi yönetme ve koordinasyon",
      "Sponsor ve paydaş ilişkileri yönetimi",
      "Siber güvenlik farkındalığı kampanyaları",
      "Liderlik ve iletişim becerilerini geliştirme"
    ],
    detailsEn: [
      "Planning and executing community events",
      "Organizing cybersecurity training programs",
      "Managing and coordinating 15+ team members",
      "Sponsor and stakeholder relations",
      "Cybersecurity awareness campaigns",
      "Leadership and organizational communication"
    ]
  }
];

// Modernized Modal Component (Monochrome, Zero Green, Portaled to document.body)
const subscribeClient = () => () => {};

function DetailModal({
  item,
  onClose,
  t,
  locale
}: {
  item: DetailItem | null;
  onClose: () => void;
  t: (key: string) => string;
  locale: string;
}) {
  const mounted = useSyncExternalStore(subscribeClient, () => true, () => false);

  useEffect(() => {
    if (!item) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {item && (() => {
        const prefix = item.isCourse ? 'courses' : 'items';
        const Icon = item.icon || BookOpen;
        const details = locale === 'tr' ? item.detailsTr : item.detailsEn;

        return (
          <div
            key={item.key}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
          >
            {/* Backdrop: hafif yarı-saydam katman (arkadaki kartlar ve başlıklar kaybolmaz) */}
            <motion.div
              className="absolute inset-0 bg-[#0E0E0E]/65 portfolio-light:bg-paper-veil/38 backdrop-blur-[3px]"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />

            {/* Modal Window */}
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-lg bg-[#232323] portfolio-light:bg-paper-raised border border-[#636363]/45 portfolio-light:border-paper-line rounded-[22px] p-5 sm:p-7 shadow-[0_25px_60px_-15px_rgba(14,14,14,0.9)] portfolio-light:shadow-paper-elevated max-h-[82dvh] overflow-y-auto overscroll-contain"
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: "spring", damping: 28, stiffness: 360 }}
            >
              {/* Close button */}
              <button
                type="button"
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#0E0E0E]/60 portfolio-light:bg-paper-tint hover:bg-[#636363]/40 portfolio-light:hover:bg-paper-selected border border-[#636363]/40 portfolio-light:border-paper-line flex items-center justify-center text-[#CDCDCD]/75 portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink transition-colors"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="mb-5 pr-8">
                <div className="flex items-center gap-3 mb-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0E0E0E]/60 portfolio-light:bg-paper-tint border border-[#636363]/40 portfolio-light:border-paper-line flex items-center justify-center text-[#CDCDCD] portfolio-light:text-ink-accent shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink leading-snug">
                      {t(`${prefix}.${item.key}.title`)}
                    </h3>
                    {!item.isCourse && (
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-[#CDCDCD]/80 portfolio-light:text-ink-accent font-medium flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {t(`${prefix}.${item.key}.organization`)}
                        </span>
                        <span className="text-[#636363] portfolio-light:text-ink-muted">•</span>
                        <span className="text-[11px] font-mono text-[#CDCDCD]/60 portfolio-light:text-ink-muted flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {t(`${prefix}.${item.key}.period`)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-[#CDCDCD]/75 portfolio-light:text-ink-muted mb-6 leading-relaxed font-sans bg-[#0E0E0E]/45 portfolio-light:bg-paper-raised p-3.5 rounded-xl border border-[#636363]/25 portfolio-light:border-paper-line">
                {t(`${prefix}.${item.key}.description`)}
              </p>

              {/* Learnings list */}
              {details && details.length > 0 && (
                <div>
                  <h4 className="text-xs font-mono font-medium text-[#636363] portfolio-light:text-ink-accent normal-case tracking-normal mb-3 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#CDCDCD]/70 portfolio-light:text-ink-muted" />
                    {t('modal.learned')}
                  </h4>
                  <ul className="space-y-2.5">
                    {details.map((detail, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 text-xs sm:text-[13px] text-[#CDCDCD]/85 portfolio-light:text-ink-muted leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#CDCDCD] portfolio-light:text-ink-accent mt-0.5 shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </div>
        );
      })()}
    </AnimatePresence>,
    document.body
  );
}

export default function Experience() {
  const t = useTranslations('experience');
  const locale = useLocale();
  const [selectedItem, setSelectedItem] = useState<DetailItem | null>(null);
  const [activeTab, setActiveTab] = useState<'education' | 'community' | 'certifications'>('education');
  const handleCloseModal = useCallback(() => setSelectedItem(null), []);

  const tabs = [
    {
      id: 'education' as const,
      label: t('categories.education'),
      shortLabel: locale === 'tr' ? 'Eğitim' : 'Education',
      icon: GraduationCap,
      count: '10 ' + (locale === 'tr' ? 'Ders' : 'Courses'),
      shortCount: '10'
    },
    {
      id: 'community' as const,
      label: t('categories.community'),
      shortLabel: locale === 'tr' ? 'Topluluk' : 'Community',
      icon: Users,
      count: '2 ' + (locale === 'tr' ? 'Rol' : 'Roles'),
      shortCount: '2'
    },
    {
      id: 'certifications' as const,
      label: t('categories.certifications'),
      shortLabel: locale === 'tr' ? 'Sertifikalar' : 'Certs',
      icon: Award,
      count: '6 ' + (locale === 'tr' ? 'Sertifika' : 'Certs'),
      shortCount: '6'
    },
  ];

  return (
    <section id="experience" className="relative md:min-h-screen flex flex-col justify-center py-20 sm:py-24 md:py-28 lg:py-32 px-4 md:px-6 bg-[#0E0E0E] portfolio-light:bg-paper content-visibility-auto">
      <div className="relative z-10 max-w-[1100px] w-full mx-auto md:my-auto">
        {/* Section Header */}
        <SectionReveal delay={0}>
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10">
            <SectionIndex index="04" label={t('badge')} align="center" />
            <h2 className="text-2xl sm:text-4xl md:text-[52px] font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink tracking-tight leading-[1.1] mb-2 sm:mb-3">
              {t('title')}
            </h2>
          </div>
        </SectionReveal>

        {/* ========================================================
            ARCHITECTURAL HAIRLINE TAB RAIL
           ======================================================== */}
        <SectionReveal delay={0.15}>
          <div className="flex justify-center mb-8 sm:mb-12">
            <div
              role="tablist"
              aria-label={t('title')}
              className="w-full max-w-md sm:max-w-none sm:w-auto grid grid-cols-3 sm:inline-flex items-stretch border-b border-[#636363]/30 portfolio-light:border-paper-line gap-1 sm:gap-2"
            >
              {tabs.map((tab, tabIdx) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-1.5 sm:px-6 pt-2 pb-3 text-xs sm:text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-1 sm:gap-2 select-none cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#CDCDCD] portfolio-light:focus-visible:outline-[#0E0E0E] ${
                      isActive
                        ? 'text-[#CDCDCD] portfolio-light:text-ink'
                        : 'text-[#636363] portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink'
                    }`}
                  >
                    <span className="font-mono text-[9px] sm:text-[10px] opacity-65 tabular-nums">
                      0{tabIdx + 1}
                    </span>
                    <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isActive ? 'text-[#CDCDCD] portfolio-light:text-ink' : 'text-[#636363] portfolio-light:text-ink-accent'}`} />
                    <span className="font-sans font-semibold hidden sm:inline">{tab.label}</span>
                    <span className="font-sans font-semibold sm:hidden truncate">{tab.shortLabel}</span>
                    <span className="hidden sm:inline text-[10px] font-mono opacity-65 tabular-nums">
                      ({tab.shortCount})
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="experienceTab"
                        className="absolute inset-x-0 -bottom-px h-[2px] bg-[#CDCDCD] portfolio-light:bg-ink"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </SectionReveal>

        {/* ========================================================
            TAB CONTENT: Hairline Grid & Editorial Architecture
           ======================================================== */}
        <AnimatePresence mode="wait">
          
          {/* 1. EĞİTİM & MÜFREDAT */}
          {activeTab === 'education' && (
            <motion.div
              key="education"
              role="tabpanel"
              id="panel-education"
              aria-labelledby="tab-education"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12"
            >
              {/* Sol: Lisans Derecesi & Bilgiler (Top Hairline Plate) */}
              <div className="flex-1 max-w-xl w-full pt-5 border-t border-[#636363]/35 portfolio-light:border-paper-line">
                <div className="font-mono text-xs font-medium text-[#636363] portfolio-light:text-ink-accent tracking-normal normal-case mb-2">
                  01 / {t('categories.education')}
                </div>
                <h3 className="text-xl sm:text-3xl font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink tracking-tight mb-2">
                  {t('items.degree.title')}
                </h3>

                {/* Kurum, Dönem ve GPA Satırı */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 my-3 text-xs sm:text-sm">
                  <span className="font-semibold text-[#CDCDCD] portfolio-light:text-ink flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#CDCDCD]/80 portfolio-light:text-ink-accent" />
                    {t('items.degree.organization')}
                  </span>
                  <span className="text-[#636363] portfolio-light:text-ink-muted">•</span>
                  <span className="font-mono text-xs text-[#CDCDCD]/60 portfolio-light:text-ink-muted">
                    {t('items.degree.period')}
                  </span>
                  <span className="border-l-2 border-[#CDCDCD]/55 portfolio-light:border-ink-accent pl-2.5 font-mono text-[11px] sm:text-xs font-semibold text-[#CDCDCD] portfolio-light:text-ink">
                    GPA {t('items.degree.gpa')}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed sm:leading-[1.8] text-[#CDCDCD]/65 portfolio-light:text-ink-muted mt-3">
                  {t('items.degree.description')}
                </p>
              </div>

              {/* Sağ: 10 Üniversite Dersi — 2 Sütunlu Hairline Dizin Izgarası */}
              <div className="w-full lg:w-[500px] shrink-0">
                <div className="font-mono text-xs font-medium text-[#636363] portfolio-light:text-ink-muted tracking-normal normal-case mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#CDCDCD]/80 portfolio-light:text-ink-accent" />
                    {t('coursesTitle')}
                  </span>
                  <span className="text-[11px] text-[#636363] portfolio-light:text-ink-muted tabular-nums">
                    10 {locale === 'tr' ? 'Ders' : 'Courses'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#636363]/30 portfolio-light:border-paper-line">
                  {coursesData.map((course, cIdx) => {
                    const CourseIcon = course.icon || BookOpen;
                    return (
                      <button
                        key={course.key}
                        type="button"
                        onClick={() => setSelectedItem(course)}
                        className="group/chip py-2.5 sm:py-3 px-2 sm:px-3 border-b border-[#636363]/25 portfolio-light:border-paper-line sm:odd:border-r sm:odd:border-[#636363]/25 portfolio-light:sm:odd:border-paper-line hover:bg-[#232323]/45 portfolio-light:hover:bg-paper-raised/70 transition-colors text-left flex items-center justify-between gap-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#CDCDCD] portfolio-light:focus-visible:outline-[#0E0E0E]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[10px] text-[#636363] portfolio-light:text-ink-muted tabular-nums shrink-0 w-4">
                            {String(cIdx + 1).padStart(2, '0')}
                          </span>
                          <CourseIcon className="w-3.5 h-3.5 text-[#CDCDCD]/75 portfolio-light:text-ink-accent group-hover/chip:text-[#CDCDCD] portfolio-light:group-hover/chip:text-ink transition-colors shrink-0" />
                          <span className="text-[13px] font-medium leading-snug text-[#CDCDCD]/85 portfolio-light:text-ink-muted group-hover/chip:text-[#CDCDCD] portfolio-light:group-hover/chip:text-ink">
                            {t(`courses.${course.key}.title`)}
                          </span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#636363] portfolio-light:text-ink-muted group-hover/chip:text-[#CDCDCD] portfolio-light:group-hover/chip:text-ink group-hover/chip:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. TOPLULUK & LİDERLİK ROLLERİ (Kutusuz Çizgisel Dizi) */}
          {activeTab === 'community' && (
            <motion.div
              key="community"
              role="tabpanel"
              id="panel-community"
              aria-labelledby="tab-community"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-14"
            >
              {communityData.map((role, idx) => {
                const RoleIcon = role.icon || Users;
                const localizedTags =
                  locale === 'en' && role.tagsEn ? role.tagsEn : role.tags || [];
                return (
                  <div
                    key={role.key}
                    className="flex flex-col justify-between pt-5 sm:pt-6 border-t border-[#636363]/35 portfolio-light:border-paper-line"
                  >
                    <div>
                      {/* Üst İndeks, Kurum & Dönem */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-medium text-[#636363] portfolio-light:text-ink-accent inline-flex items-center gap-2">
                          <span className="tabular-nums text-[#CDCDCD]/70 portfolio-light:text-ink">
                            0{idx + 1}
                          </span>
                          <span>/</span>
                          <RoleIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(`items.${role.key}.organization`)}</span>
                        </span>
                        <span className="font-mono text-xs text-[#CDCDCD]/65 portfolio-light:text-ink-muted tabular-nums">
                          {t(`items.${role.key}.period`)}
                        </span>
                      </div>

                      {/* Başlık */}
                      <h3 className="text-xl sm:text-3xl font-display font-semibold text-[#CDCDCD] portfolio-light:text-ink tracking-tight mb-3">
                        {t(`items.${role.key}.title`)}
                      </h3>

                      {/* Açıklama Metni */}
                      <p className="text-sm sm:text-[15px] leading-relaxed sm:leading-[1.8] text-[#CDCDCD]/65 portfolio-light:text-ink-muted mb-4">
                        {t(`items.${role.key}.description`)}
                      </p>

                      {/* Etiketler */}
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-5">
                        {localizedTags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="font-mono text-[11px] sm:text-xs px-2 py-0.5 border border-[#636363]/35 portfolio-light:border-paper-line rounded text-[#CDCDCD]/75 portfolio-light:text-ink-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(role)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#636363]/40 portfolio-light:border-paper-line hover:border-[#CDCDCD]/60 portfolio-light:hover:border-paper-line-strong bg-[#151515]/70 portfolio-light:bg-paper-raised/70 font-mono text-xs text-[#CDCDCD]/85 portfolio-light:text-ink-accent hover:text-[#CDCDCD] portfolio-light:hover:text-ink transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CDCDCD] portfolio-light:focus-visible:outline-[#0E0E0E] group/role"
                      >
                        <span>{locale === 'tr' ? 'Sorumlulukları incele' : 'Inspect responsibilities'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover/role:translate-x-0.5 group-hover/role:-translate-y-0.5 transition-transform" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* 3. SERTİFİKALAR & BOOTCAMPLER (Editoryal Çizgisel Liste) */}
          {activeTab === 'certifications' && (
            <motion.div
              key="certifications"
              role="tabpanel"
              id="panel-certifications"
              aria-labelledby="tab-certifications"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="divide-y divide-[#636363]/30 portfolio-light:divide-paper-line border-y border-[#636363]/30 portfolio-light:border-paper-line"
            >
              {certificationsData.map((item, idx) => {
                const CertIcon = item.icon || Award;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="w-full text-left py-3.5 sm:py-5 flex items-center justify-between gap-3 sm:gap-4 group cursor-pointer transition-colors hover:bg-[#232323]/45 portfolio-light:hover:bg-paper-raised/70 px-1 sm:px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#CDCDCD] portfolio-light:focus-visible:outline-[#0E0E0E]"
                  >
                    <div className="flex items-center gap-3 sm:gap-6 min-w-0">
                      <span className="font-mono text-xs text-[#636363] portfolio-light:text-ink-accent font-semibold select-none w-5 sm:w-6 shrink-0 tabular-nums">
                        0{idx + 1}
                      </span>
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#636363]/35 portfolio-light:border-paper-line flex items-center justify-center shrink-0 text-[#CDCDCD]/80 portfolio-light:text-ink-accent group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink group-hover:border-[#CDCDCD]/45 portfolio-light:group-hover:border-paper-line-strong transition-colors">
                        <CertIcon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm sm:text-lg font-semibold text-[#CDCDCD] portfolio-light:text-ink transition-colors truncate">
                          {t(`items.${item.key}.title`)}
                        </h4>
                        <p className="hidden sm:block text-xs text-[#CDCDCD]/60 portfolio-light:text-ink-muted mt-0.5 truncate">
                          {t(`items.${item.key}.description`)}
                        </p>
                        <span className="inline-flex sm:hidden items-center gap-1.5 mt-1 px-2 py-0.5 rounded border border-[#636363]/35 portfolio-light:border-paper-line bg-[#151515]/75 portfolio-light:bg-paper-raised font-mono text-[10px] tracking-[0.08em] uppercase text-[#CDCDCD]/80 portfolio-light:text-ink-accent tabular-nums">
                          <span>{t(`items.${item.key}.organization`)}</span>
                          <span className="opacity-45" aria-hidden="true">·</span>
                          <span>{t(`items.${item.key}.period`)}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded border border-[#636363]/40 portfolio-light:border-paper-line-strong bg-[#151515]/85 portfolio-light:bg-paper-raised font-mono text-[10px] tracking-[0.14em] uppercase text-[#CDCDCD]/80 portfolio-light:text-ink-accent tabular-nums whitespace-nowrap">
                        <span>{t(`items.${item.key}.organization`)}</span>
                        <span className="opacity-40" aria-hidden="true">·</span>
                        <span className="text-[#CDCDCD] portfolio-light:text-ink font-semibold">
                          {t(`items.${item.key}.period`)}
                        </span>
                      </span>
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#636363]/35 portfolio-light:border-paper-line flex items-center justify-center text-[#636363] portfolio-light:text-ink-muted group-hover:text-[#CDCDCD] portfolio-light:group-hover:text-ink group-hover:border-[#CDCDCD]/45 portfolio-light:group-hover:border-paper-line-strong transition-colors">
                        <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}

        </AnimatePresence>

      </div>

      {/* Modal Dialog (Tıklanan ders / sertifikanın detayları — body portal ile render edilir) */}
      <DetailModal
        item={selectedItem}
        onClose={handleCloseModal}
        t={t}
        locale={locale}
      />
    </section>
  );
}
