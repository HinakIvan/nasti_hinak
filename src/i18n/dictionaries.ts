export type Locale = "en" | "ru";
export const dictionaries = {
  en: {
    heroEyebrow: "Dance · Choreography · Online education", heroTitle: "FIND YOUR MOVEMENT.",
    heroText: "A space to explore choreography, learn with intention and discover your own expression through movement.",
    exploreCta: "EXPLORE THE COLLECTION", signature: "A PERSONAL DANCE EXPERIENCE BY NASTI HINAK",
    curatedLabel: "A CURATED SELECTION", featuredTitle: "Find your next choreography.", viewAll: "VIEW ALL",
    philosophyLabel: "THE FRAME UP APPROACH", philosophyTitle: "Technique meets expression.",
    philosophyText: "Thoughtful choreography, detailed learning and a personal approach to movement. Explore at your own pace and make every detail your own.",
    aboutImageLabel: "MOVE WITH INTENTION", aboutLabel: "MEET THE CREATOR", aboutTitle: "A little about Nastia.",
    aboutText: "A personal introduction to the dancer, choreographer and educator behind Frame Up. Her story, experience and teaching philosophy will be presented here.",
    aboutCta: "DISCOVER MORE", nextChapterLabel: "YOUR NEXT CHAPTER", nextChapterTitle: "Ready to move differently?"
  },
  ru: {
    heroEyebrow: "Танец · Хореография · Онлайн-обучение", heroTitle: "НАЙДИ СВОЁ ДВИЖЕНИЕ.",
    heroText: "Пространство, где можно открывать хореографии, осознанно учиться и находить собственное выражение через движение.",
    exploreCta: "ОТКРЫТЬ КАТАЛОГ", signature: "ПЕРСОНАЛЬНЫЙ ТАНЦЕВАЛЬНЫЙ ОПЫТ ОТ НАСТИ ХИНАК",
    curatedLabel: "ПОДБОРКА FRAME UP", featuredTitle: "Найди свою следующую хореографию.", viewAll: "СМОТРЕТЬ ВСЁ",
    philosophyLabel: "ПОДХОД FRAME UP", philosophyTitle: "Техника встречается с самовыражением.",
    philosophyText: "Продуманные хореографии, детальные разборы и индивидуальный подход к движению. Учись в своём темпе и наполняй каждый элемент собственным смыслом.",
    aboutImageLabel: "ДВИГАЙСЯ ОСОЗНАННО", aboutLabel: "ЗНАКОМСТВО С АВТОРОМ", aboutTitle: "Немного о Насте.",
    aboutText: "Здесь появится история танцовщицы, хореографа и преподавателя, создавшей Frame Up: её путь, опыт и философия преподавания.",
    aboutCta: "УЗНАТЬ БОЛЬШЕ", nextChapterLabel: "ТВОЯ СЛЕДУЮЩАЯ ГЛАВА", nextChapterTitle: "Готова двигаться по-новому?"
  }
} satisfies Record<Locale, Record<string, string>>;
