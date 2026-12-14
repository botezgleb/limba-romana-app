import { ENTRIES, ruVariants, type Entry } from "./dictionary";
import { normalize } from "./text";
import { PERSONS, TENSES, conjugate } from "./verbs";

// Поиск слова из текста в словаре — для подсказки при наведении.
// Румынское слово находится по любой форме (citesc → a citi, casele → casă),
// русское — по переводу с поправкой на окончания (книгу → carte).

/** Найденное слово: словарная статья или служебное слово из таблицы ниже. */
export type Hit = { id: string; ro: string; ru: string; tag: string; form?: string };

const fromEntry = (entry: Entry, form?: string): Hit => ({ id: entry.id, ro: entry.ro, ru: entry.ru, tag: entry.tag, form });

// Служебные слова и местоименные формы, которых нет в словаре отдельными статьями.
const RO_GRAMMAR: [string, string, string][] = [
  ["să", "чтобы; частица конъюнктива: vreau să merg — хочу пойти", "служебное"],
  ["de", "от, из; связывает слова: suc de mere — яблочный сок", "предлог"],
  ["o", "её; одна (артикль ж.р.); o să — частица будущего", "служебное"],
  ["un", "один; неопределённый артикль м./ср.р.", "служебное"],
  ["a", "частица инфинитива; её; он (вспом. глагол: a făcut)", "служебное"],
  ["al", "притяжательный артикль: al meu — мой", "служебное"],
  ["ai", "у тебя есть; вспом. глагол: ai făcut", "служебное"],
  ["ale", "притяжательный артикль мн.ч. ж.р.", "служебное"],
  ["aș", "бы (я): aș vrea — я бы хотел", "служебное"],
  ["ar", "бы (он, они): ar fi — было бы", "служебное"],
  ["ați", "вы (вспом. глагол): ați venit; бы (вы)", "служебное"],
  ["vom", "мы будем (будущее время)", "служебное"],
  ["vor", "они будут (будущее время)", "служебное"],
  ["va", "он будет (будущее время)", "служебное"],
  ["vei", "ты будешь (будущее время)", "служебное"],
  ["mă", "меня; -ся (я)", "местоимение"],
  ["te", "тебя; -ся (ты)", "местоимение"],
  ["se", "себя; -ся", "местоимение"],
  ["ne", "нас; нам", "местоимение"],
  ["vă", "вас; вам", "местоимение"],
  ["îmi", "мне", "местоимение"],
  ["îți", "тебе", "местоимение"],
  ["îi", "ему, ей; их", "местоимение"],
  ["îl", "его", "местоимение"],
  ["le", "им; их (ж.р.)", "местоимение"],
  ["mi", "мне (в сочетаниях: mi-e, mi-a)", "местоимение"],
  ["ți", "тебе (в сочетаниях: ți-e)", "местоимение"],
  ["i", "ему, ей (в сочетаниях: i-am spus)", "местоимение"],
  ["l", "его (в сочетаниях: l-am văzut)", "местоимение"],
  ["s", "себя, -ся (в сочетаниях: s-a dus)", "местоимение"],
  ["m", "меня (в сочетаниях: m-am spălat)", "местоимение"],
  ["v", "вас (в сочетаниях: v-am spus)", "местоимение"],
  ["n", "не (в сочетаниях: n-am)", "служебное"],
  ["e", "есть, является (= este)", "глагол"],
  ["într", "в (într-un, într-o)", "предлог"],
  ["dintr", "из (dintr-un, dintr-o)", "предлог"],
  ["mea", "моя", "местоимение"],
  ["mei", "мои (м.р.)", "местоимение"],
  ["mele", "мои (ж.р.)", "местоимение"],
  ["ta", "твоя", "местоимение"],
  ["noastră", "наша", "местоимение"],
  ["voastră", "ваша", "местоимение"],
  ["asta", "это; эта", "местоимение"],
  ["aceasta", "эта; это", "местоимение"],
  ["acest", "этот", "местоимение"],
  ["această", "эта", "местоимение"],
  ["toată", "вся", "местоимение"],
  ["toate", "все (ж.р.)", "местоимение"],
  ["câți", "сколько (м.р.)", "вопросительное слово"],
  ["câte", "сколько (ж.р.)", "вопросительное слово"],
  ["trebuie", "нужно, надо", "глагол"],
  ["românește", "по-румынски", "наречие"],
  ["rusește", "по-русски", "наречие"],
  ["română", "румынский язык; румынка", "сущ."],
];

const RU_GRAMMAR: [string, string][] = [
  ["я", "eu"], ["ты", "tu"], ["он", "el"], ["она", "ea"], ["оно", "el / ea"], ["мы", "noi"], ["вы", "voi; dumneavoastră"], ["они", "ei / ele"],
  ["меня", "pe mine; mă"], ["тебя", "pe tine; te"], ["мне", "mie; îmi"], ["тебе", "ție; îți"], ["его", "lui; îl"], ["её", "ei; o"], ["им", "lor; le"], ["нам", "nouă; ne"], ["вам", "vouă; vă"],
  ["мой", "meu"], ["моя", "mea"], ["моё", "meu"], ["мои", "mei / mele"], ["моего", "meu (род.)"], ["твой", "tău"], ["твоя", "ta"], ["наш", "nostru"], ["наша", "noastră"], ["ваш", "vostru"],
  ["и", "și"], ["а", "iar; dar"], ["но", "dar"], ["или", "sau"], ["что", "ce; că"], ["чтобы", "ca să; să"], ["если", "dacă"], ["бы", "aș / ai / ar (+ инфинитив)"], ["не", "nu"], ["ли", "dacă"],
  ["в", "în; la"], ["во", "în"], ["на", "pe; la"], ["у", "la; (у меня есть) am"], ["с", "cu; de la"], ["со", "cu"], ["по", "pe; după"], ["к", "la; spre"], ["о", "despre"], ["об", "despre"], ["от", "de la"], ["из", "din"], ["для", "pentru"], ["без", "fără"], ["до", "până la"], ["за", "după; pentru"], ["под", "sub"], ["над", "deasupra"], ["чем", "decât"],
  ["это", "asta; acesta"], ["этот", "acest; acesta"], ["эта", "această; aceasta"], ["тот", "acel; acela"], ["весь", "tot"], ["вся", "toată"], ["все", "toți / toate"], ["всё", "tot"],
  ["был", "a fost; era"], ["была", "a fost; era"], ["было", "a fost; era"], ["были", "au fost; erau"], ["будет", "va fi; o să fie"], ["есть", "este; a mânca"], ["нет", "nu; nu este"],
  ["хочу", "vreau"], ["хочешь", "vrei"], ["можешь", "poți"], ["могу", "pot"], ["можно", "se poate"], ["нужно", "trebuie; e nevoie"], ["надо", "trebuie"], ["нужна", "am nevoie de"], ["зовут", "mă numesc (меня зовут)"],
  ["лет", "ani"], ["года", "ani; an"], ["по-русски", "rusește"], ["по-румынски", "românește"], ["пойдём", "hai să mergem"], ["свидания", "la revedere (до свидания)"], ["добрый", "bun / bună"], ["доброе", "bună (dimineața)"],
];

const RO_EXTRA = new Map(RO_GRAMMAR.map(([ro, ru, tag]) => [ro, { id: `g:${ro}`, ro, ru, tag } as Hit]));
const RU_EXTRA = new Map(RU_GRAMMAR.map(([ru, ro]) => [ru, { id: `gr:${ru}`, ro, ru, tag: "служебное" } as Hit]));

let roIndex: Map<string, Hit[]> | null = null;
let ruWords: { w: string; entry: Entry }[] | null = null;

const key = (s: string) => normalize(s, false);

function add(map: Map<string, Hit[]>, word: string, hit: Hit) {
  const k = key(word);
  if (!k) return;
  const list = map.get(k) ?? [];
  if (!list.some((h) => h.id === hit.id)) list.push(hit);
  map.set(k, list);
}

function buildRo() {
  const map = new Map<string, Hit[]>();
  for (const entry of ENTRIES) {
    if (entry.kind === "nouns") {
      const n = entry.noun;
      for (const f of [n.sg, n.sgDef, n.pl, n.plDef, n.gdSg, n.pl + "lor"]) add(map, f, fromEntry(entry, f === n.sg ? undefined : f));
    } else if (entry.kind === "verbs") {
      const v = entry.verb;
      add(map, v.inf, fromEntry(entry));
      for (const t of TENSES)
        PERSONS.forEach((_, p) => {
          // из составных форм («am citit», «voi citi») берём смысловую часть
          const f = conjugate(v, t.id, p).split(" ").pop()!;
          add(map, f, fromEntry(entry, f));
        });
    } else if (entry.kind === "adjectives") {
      const a = entry.adj;
      for (const f of [a.ms, a.fs, a.mp, a.fp]) add(map, f, fromEntry(entry, f === a.ms ? undefined : f));
    } else {
      add(map, entry.ro, fromEntry(entry));
    }
  }
  return map;
}

function buildRu() {
  const out: { w: string; entry: Entry }[] = [];
  for (const entry of ENTRIES)
    for (const v of ruVariants(entry.ru)) {
      const w = key(v);
      if (w && !w.includes(" ")) out.push({ w, entry });
    }
  return out;
}

/** Румынское слово (можно с дефисом: «s-a», «într-un»). */
export function lookupRo(token: string): Hit[] {
  roIndex ??= buildRo();
  const k = key(token);
  if (!k) return [];
  const one = (w: string): Hit[] => {
    const extra = RO_EXTRA.get(w) ?? RO_EXTRA.get(key(w));
    const found = roIndex!.get(key(w)) ?? [];
    return extra ? [extra, ...found] : found;
  };
  const direct = one(normalize(token));
  if (direct.length) return direct.slice(0, 3);
  // «mi-e», «l-am», «într-un» — ищем части по отдельности
  return normalize(token)
    .split("-")
    .flatMap((part) => one(part).slice(0, 1))
    .slice(0, 3);
}

/** Русское слово: точное совпадение, иначе совпадение основы (без 1–3 последних букв). */
export function lookupRu(token: string): Hit[] {
  ruWords ??= buildRu();
  const raw = normalize(token);
  const k = key(token).replace(/ё/g, "е");
  if (!k) return [];
  const extra = RU_EXTRA.get(raw) ?? RU_EXTRA.get(k);
  const exact = ruWords.filter((r) => r.w === k).map((r) => fromEntry(r.entry));
  if (extra || exact.length) return uniq(extra ? [extra, ...exact] : exact);
  if (k.length < 4) return [];
  for (let cut = 1; cut <= 3; cut++) {
    const stem = k.slice(0, k.length - cut);
    if (stem.length < 3) break;
    const found = ruWords.filter((r) => r.w.startsWith(stem) && r.w.length - stem.length <= 3);
    if (found.length) return uniq(found.map((r) => fromEntry(r.entry)));
  }
  return [];
}

function uniq(hits: Hit[]): Hit[] {
  const seen = new Set<string>();
  return hits.filter((h) => !seen.has(h.id) && seen.add(h.id)).slice(0, 3);
}
