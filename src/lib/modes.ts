/** stat — ключ статистики в localStorage (если у режима есть упражнения). */
export const MODES = [
  { href: "/lessons", title: "Уроки", ro: "Lecții", code: "LC", stat: null, desc: "Правила чтения и орфографии, грамматика и живая речь — с примерами и мини-тестами" },
  { href: "/verbs", title: "Глаголы", ro: "Verbe", code: "VB", stat: "verbs", desc: "Спряжение по лицам: prezent, perfect compus, imperfect, viitor, conjunctiv, condițional" },
  { href: "/nouns", title: "Существительные", ro: "Substantive", code: "SB", stat: "nouns", desc: "Род, множественное число, определённый артикль, родительный-дательный падеж" },
  { href: "/adjectives", title: "Прилагательные", ro: "Adjective", code: "AD", stat: "adjectives", desc: "Согласование прилагательного с существительным по роду и числу" },
  { href: "/vocab", title: "Слова", ro: "Vocabular", code: "VC", stat: "vocab", desc: "Перевод слов RU ↔ RO: существительные, глаголы, прилагательные, наречия, предлоги, числа, фразы" },
  { href: "/dictionary", title: "Словарь", ro: "Dicționar", code: "DX", stat: null, desc: "Все слова тренажёра с поиском, переводом и полными таблицами форм" },
  { href: "/sentences", title: "Предложения", ro: "Propoziții", code: "PR", stat: "sentences", desc: "Письменный перевод предложений с разбором ошибок и AI-проверкой" },
  { href: "/review", title: "Повторение", ro: "Recapitulare", code: "RV", stat: null, desc: "Интервальное повторение из всех режимов и работа над ошибками: что пора повторить — вернётся само" },
] as const;
