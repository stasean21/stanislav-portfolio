export type NavItem = {
  id: string;
  label: string;
};

export type StatItem = {
  value: number;
  suffix: string;
  label: string;
};

export type WorkItem = {
  title: string;
  platform: string;
  year: string;
  bullets: string[];
};

export type AiItem = {
  title: string;
  description: string;
};

export type VideoItem = {
  title: string;
  platform: string;
  year: string;
  bullets: string[];
};

export type ShowcaseCard = {
  kicker: string;
  title: string;
  bullets: string[];
  highlight: string;
  tall?: boolean;
};

export type MediaImage = {
  id: string;
  title: string;
  url: string;
  publicId?: string;
};

export type SiteContent = {
  navigation: {
    brand: string;
    ctaLabel: string;
    items: NavItem[];
  };
  profile: {
    name: string;
    subtitle: string;
    status: string;
    initials: string;
    avatarUrl?: string;
  };
  hero: {
    eyebrow: string;
    platformsText: string;
    specializations: string[];
    heading: string;
    bullets: string[];
    primaryCta: string;
    secondaryCta: string;
  };
  stats: StatItem[];
  showcase: ShowcaseCard[];
  infographicSection: {
    kicker: string;
    heading: string;
    openLabel: string;
    items: WorkItem[];
  };
  aiSection: {
    kicker: string;
    heading: string;
    badge: string;
    items: AiItem[];
    tools: string[];
  };
  videoSection: {
    kicker: string;
    heading: string;
    openLabel: string;
    items: VideoItem[];
  };
  contact: {
    kicker: string;
    heading: string;
    email: string;
    telegram: string;
    bullets: string[];
    submitLabel: string;
  };
  media: {
    images: MediaImage[];
  };
};

export const SITE_CONTENT_STORAGE_KEY = "stanislav-portfolio-content";

export const defaultSiteContent: SiteContent = {
  navigation: {
    brand: "Stanislav",
    ctaLabel: "Связаться",
    items: [
      { id: "about", label: "Обо мне" },
      { id: "infographics", label: "Инфографика" },
      { id: "ai-works", label: "AI-работы" },
      { id: "contact", label: "Контакт" },
    ],
  },
  profile: {
    name: "Станислав",
    subtitle: "Инфографика для маркетплейсов и AI-продакшн",
    status: "Открыт к проектам",
    initials: "ST",
    avatarUrl: "",
  },
  hero: {
    eyebrow: "Портфолио",
    platformsText: "Ozon · Wildberries · Яндекс Маркет",
    specializations: [
      "Инфографика для маркетплейсов",
      "AI-продакшн",
      "Продуктовая съёмка AI",
    ],
    heading: "Визуал, который делает карточку заметной и помогает продавать.",
    bullets: [
      "Разрабатываю уникальный дизайн под нишу и выдачу",
      "Собираю продающую структуру и прорабатываю УТП",
      "Подключаю AI-сцены, AI-модели и продуктовую съёмку",
    ],
    primaryCta: "Смотреть работы",
    secondaryCta: "Обсудить задачу",
  },
  stats: [
    { value: 50, suffix: "+", label: "проектов" },
    { value: 3, suffix: "", label: "платформы" },
    { value: 2020, suffix: "", label: "работаю с" },
  ],
  showcase: [
    {
      kicker: "Обо мне",
      title: "Обложка",
      bullets: [
        "Инфографика для маркетплейсов",
        "Примерка в выдаче и подбор референсов",
        "Ретушь фотографии и чистая подача товара",
        "2 круга правок и проработка УТП",
      ],
      highlight: "50+ кейсов",
      tall: true,
    },
    {
      kicker: "Подход",
      title: "Доп. слайды",
      bullets: [
        "Разработка уникального дизайна",
        "Ретушь фотографии и композиции",
        "Акцентные цифры и выгоды",
        "Проработка УТП под карточку",
      ],
      highlight: "3 платформы",
    },
    {
      kicker: "AI-направление",
      title: "Rich-контент",
      bullets: [
        "AI-модели для презентации продукта",
        "Продуктовые сцены и генеративная съёмка",
        "Бесшовные блоки и единый визуальный стиль",
      ],
      highlight: "с 2020",
    },
  ],
  infographicSection: {
    kicker: "Инфографика",
    heading: "Собираю карточки в стиле сильных коммерческих слайдов.",
    openLabel: "Открыть все",
    items: [
      {
        title: "Обложки карточек",
        platform: "Ozon",
        year: "2025",
        bullets: ["Уникальный дизайн", "Подбор референсов", "Ретушь фотографии", "2 круга правок"],
      },
      {
        title: "Доп. слайды",
        platform: "Wildberries",
        year: "2025",
        bullets: ["Сильная инфографика", "Продающие акценты", "Проработка УТП", "Адаптация под выдачу"],
      },
      {
        title: "Rich-контент",
        platform: "Яндекс Маркет",
        year: "2024",
        bullets: ["Бесшовные блоки", "Гибкая композиция", "Сборка серии", "Единый визуальный стиль"],
      },
      {
        title: "AI product scenes",
        platform: "Ozon",
        year: "2025",
        bullets: ["Новые ракурсы", "Гибрид AI + ретушь", "Выглядит коммерчески чисто", "Готово под карточку"],
      },
      {
        title: "Fashion AI models",
        platform: "Wildberries",
        year: "2025",
        bullets: ["Образ под нишу", "Подмена фона", "Интеграция товара", "Сцены под сезон"],
      },
      {
        title: "Category launch set",
        platform: "Яндекс Маркет",
        year: "2024",
        bullets: ["Карточки + баннеры", "Сильная иерархия", "Быстрое считывание", "Визуальная серия"],
      },
    ],
  },
  aiSection: {
    kicker: "Работа с нейросетями",
    heading: "Выделяю AI как отдельную сильную услугу, а не просто эффект.",
    badge: "Новое направление",
    items: [
      {
        title: "Нейрофотосессии",
        description:
          "Вписываю человека в среду, меняю одежду, собираю AI-аватары и визуалы для товарных карточек без классической студии.",
      },
      {
        title: "AI-модели для брендов",
        description:
          "Создаю персонажей и подачу под конкретную нишу: beauty, fashion, food, electronics и lifestyle-категории.",
      },
      {
        title: "Оживление обложки",
        description:
          "Подготавливаю motion-first версии первого слайда и презентационные ролики для промо, рекламы и социальных сетей.",
      },
    ],
    tools: ["Midjourney", "ComfyUI", "Stable Diffusion", "Photoshop", "Firefly"],
  },
  videoSection: {
    kicker: "Видео",
    heading: "Промо-ролики и оживлённые обложки для карточек и запуска продукта.",
    openLabel: "Смотреть все",
    items: [
      {
        title: "Промо для запуска карточки",
        platform: "Ozon",
        year: "2025",
        bullets: ["Сильный первый кадр", "Motion-переходы", "Цифры и выгоды", "Финальный CTA"],
      },
      {
        title: "Category launch reel",
        platform: "Wildberries",
        year: "2024",
        bullets: ["Серия под категорию", "Короткий монтаж", "Под вертикаль и stories", "Чистая графика"],
      },
      {
        title: "AI showcase teaser",
        platform: "AI",
        year: "2025",
        bullets: ["Модели и сцены", "Генеративный pipeline", "Переходы по кейсам", "Премиальная подача"],
      },
    ],
  },
  contact: {
    kicker: "Контакты",
    heading: "Готов к новым проектам. Давай соберём сильную карточку под твой продукт.",
    email: "stasean21@yandex.com",
    telegram: "@muntyanu_design",
    bullets: [
      "Ответ по проекту и оценка задачи",
      "Подбор формата под карточку или AI-контент",
      "Работаю с Ozon, WB и Яндекс Маркетом",
    ],
    submitLabel: "Написать",
  },
  media: {
    images: [],
  },
};

export async function loadContentFromServer(): Promise<SiteContent> {
  try {
    const response = await fetch("/api/content");
    if (!response.ok) throw new Error("Server error");
    const raw = await response.json();
    // если в базе пусто — вернуть дефолт
    if (!raw || Object.keys(raw).length === 0) {
      return cloneSiteContent(defaultSiteContent);
    }
    return normalizeContent(raw);
  } catch {
    return readStoredSiteContent(); // fallback на localStorage
  }
}

export async function saveContentToServer(content: SiteContent): Promise<void> {
  await fetch("/api/content", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  });
  writeStoredSiteContent(content); // дублируем в localStorage как кэш
}

export function cloneSiteContent(content: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(content)) as SiteContent;
}
