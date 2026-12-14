import { VERBS_EXTRA } from "./verbs-extra";
export type Verb = {
  inf: string; // без частицы «a»
  ru: string;
  prezent: [string, string, string, string, string, string];
  /** 3 л. ед.ч. имперфекта: остальные формы = основа + m / i / — / m / ți / u */
  imp3: string;
  participle: string;
  /** 3 л. конъюнктива (без «să») */
  conj3: string;
  /** Полная форма конъюнктива, если она нерегулярна (a fi) */
  conjFull?: [string, string, string, string, string, string];
};

export const PERSONS = [
  { ro: ["eu"], ru: "я" },
  { ro: ["tu"], ru: "ты" },
  { ro: ["el", "ea"], ru: "он / она" },
  { ro: ["noi"], ru: "мы" },
  { ro: ["voi"], ru: "вы" },
  { ro: ["ei", "ele"], ru: "они" },
] as const;

const VERBS_CORE: Verb[] = [
  { inf: "fi", ru: "быть", prezent: ["sunt", "ești", "este", "suntem", "sunteți", "sunt"], imp3: "era", participle: "fost", conj3: "fie", conjFull: ["fiu", "fii", "fie", "fim", "fiți", "fie"] },
  { inf: "avea", ru: "иметь", prezent: ["am", "ai", "are", "avem", "aveți", "au"], imp3: "avea", participle: "avut", conj3: "aibă" },
  { inf: "face", ru: "делать", prezent: ["fac", "faci", "face", "facem", "faceți", "fac"], imp3: "făcea", participle: "făcut", conj3: "facă" },
  { inf: "merge", ru: "идти", prezent: ["merg", "mergi", "merge", "mergem", "mergeți", "merg"], imp3: "mergea", participle: "mers", conj3: "meargă" },
  { inf: "vorbi", ru: "говорить", prezent: ["vorbesc", "vorbești", "vorbește", "vorbim", "vorbiți", "vorbesc"], imp3: "vorbea", participle: "vorbit", conj3: "vorbească" },
  { inf: "citi", ru: "читать", prezent: ["citesc", "citești", "citește", "citim", "citiți", "citesc"], imp3: "citea", participle: "citit", conj3: "citească" },
  { inf: "scrie", ru: "писать", prezent: ["scriu", "scrii", "scrie", "scriem", "scrieți", "scriu"], imp3: "scria", participle: "scris", conj3: "scrie" },
  { inf: "mânca", ru: "есть, кушать", prezent: ["mănânc", "mănânci", "mănâncă", "mâncăm", "mâncați", "mănâncă"], imp3: "mânca", participle: "mâncat", conj3: "mănânce" },
  { inf: "bea", ru: "пить", prezent: ["beau", "bei", "bea", "bem", "beți", "beau"], imp3: "bea", participle: "băut", conj3: "bea" },
  { inf: "vrea", ru: "хотеть", prezent: ["vreau", "vrei", "vrea", "vrem", "vreți", "vor"], imp3: "voia", participle: "vrut", conj3: "vrea" },
  { inf: "putea", ru: "мочь", prezent: ["pot", "poți", "poate", "putem", "puteți", "pot"], imp3: "putea", participle: "putut", conj3: "poată" },
  { inf: "ști", ru: "знать", prezent: ["știu", "știi", "știe", "știm", "știți", "știu"], imp3: "știa", participle: "știut", conj3: "știe" },
  { inf: "lucra", ru: "работать", prezent: ["lucrez", "lucrezi", "lucrează", "lucrăm", "lucrați", "lucrează"], imp3: "lucra", participle: "lucrat", conj3: "lucreze" },
  { inf: "învăța", ru: "учить(ся)", prezent: ["învăț", "înveți", "învață", "învățăm", "învățați", "învață"], imp3: "învăța", participle: "învățat", conj3: "învețe" },
  { inf: "lua", ru: "брать", prezent: ["iau", "iei", "ia", "luăm", "luați", "iau"], imp3: "lua", participle: "luat", conj3: "ia" },
  { inf: "da", ru: "давать", prezent: ["dau", "dai", "dă", "dăm", "dați", "dau"], imp3: "dădea", participle: "dat", conj3: "dea" },
  { inf: "sta", ru: "стоять, находиться", prezent: ["stau", "stai", "stă", "stăm", "stați", "stau"], imp3: "stătea", participle: "stat", conj3: "stea" },
  { inf: "veni", ru: "приходить", prezent: ["vin", "vii", "vine", "venim", "veniți", "vin"], imp3: "venea", participle: "venit", conj3: "vină" },
  { inf: "vedea", ru: "видеть", prezent: ["văd", "vezi", "vede", "vedem", "vedeți", "văd"], imp3: "vedea", participle: "văzut", conj3: "vadă" },
  { inf: "spune", ru: "сказать", prezent: ["spun", "spui", "spune", "spunem", "spuneți", "spun"], imp3: "spunea", participle: "spus", conj3: "spună" },
  { inf: "înțelege", ru: "понимать", prezent: ["înțeleg", "înțelegi", "înțelege", "înțelegem", "înțelegeți", "înțeleg"], imp3: "înțelegea", participle: "înțeles", conj3: "înțeleagă" },
  { inf: "cumpăra", ru: "покупать", prezent: ["cumpăr", "cumperi", "cumpără", "cumpărăm", "cumpărați", "cumpără"], imp3: "cumpăra", participle: "cumpărat", conj3: "cumpere" },
  { inf: "iubi", ru: "любить", prezent: ["iubesc", "iubești", "iubește", "iubim", "iubiți", "iubesc"], imp3: "iubea", participle: "iubit", conj3: "iubească" },
  { inf: "dormi", ru: "спать", prezent: ["dorm", "dormi", "doarme", "dormim", "dormiți", "dorm"], imp3: "dormea", participle: "dormit", conj3: "doarmă" },
  { inf: "pleca", ru: "уходить, уезжать", prezent: ["plec", "pleci", "pleacă", "plecăm", "plecați", "pleacă"], imp3: "pleca", participle: "plecat", conj3: "plece" },
  { inf: "găti", ru: "готовить", prezent: ["gătesc", "gătești", "gătește", "gătim", "gătiți", "gătesc"], imp3: "gătea", participle: "gătit", conj3: "gătească" },
  { inf: "locui", ru: "жить (проживать)", prezent: ["locuiesc", "locuiești", "locuiește", "locuim", "locuiți", "locuiesc"], imp3: "locuia", participle: "locuit", conj3: "locuiască" },
  { inf: "plăcea", ru: "нравиться", prezent: ["plac", "placi", "place", "plăcem", "plăceți", "plac"], imp3: "plăcea", participle: "plăcut", conj3: "placă" },
  { inf: "cânta", ru: "петь", prezent: ["cânt", "cânți", "cântă", "cântăm", "cântați", "cântă"], imp3: "cânta", participle: "cântat", conj3: "cânte" },
  { inf: "deschide", ru: "открывать", prezent: ["deschid", "deschizi", "deschide", "deschidem", "deschideți", "deschid"], imp3: "deschidea", participle: "deschis", conj3: "deschidă" },
  { inf: "aștepta", ru: "ждать", prezent: ["aștept", "aștepți", "așteaptă", "așteptăm", "așteptați", "așteaptă"], imp3: "aștepta", participle: "așteptat", conj3: "aștepte" },
  { inf: "călători", ru: "путешествовать", prezent: ["călătoresc", "călătorești", "călătorește", "călătorim", "călătoriți", "călătoresc"], imp3: "călătorea", participle: "călătorit", conj3: "călătorească" },
  { inf: "ajuta", ru: "помогать", prezent: ["ajut", "ajuți", "ajută", "ajutăm", "ajutați", "ajută"], imp3: "ajuta", participle: "ajutat", conj3: "ajute" },
  { inf: "juca", ru: "играть", prezent: ["joc", "joci", "joacă", "jucăm", "jucați", "joacă"], imp3: "juca", participle: "jucat", conj3: "joace" },
  { inf: "ieși", ru: "выходить", prezent: ["ies", "ieși", "iese", "ieșim", "ieșiți", "ies"], imp3: "ieșea", participle: "ieșit", conj3: "iasă" },
  { inf: "intra", ru: "входить", prezent: ["intru", "intri", "intră", "intrăm", "intrați", "intră"], imp3: "intra", participle: "intrat", conj3: "intre" },
  { inf: "pune", ru: "класть, ставить", prezent: ["pun", "pui", "pune", "punem", "puneți", "pun"], imp3: "punea", participle: "pus", conj3: "pună" },
  { inf: "crede", ru: "верить, думать", prezent: ["cred", "crezi", "crede", "credem", "credeți", "cred"], imp3: "credea", participle: "crezut", conj3: "creadă" },
  { inf: "cere", ru: "просить, требовать", prezent: ["cer", "ceri", "cere", "cerem", "cereți", "cer"], imp3: "cerea", participle: "cerut", conj3: "ceară" },
  { inf: "trimite", ru: "отправлять", prezent: ["trimit", "trimiți", "trimite", "trimitem", "trimiteți", "trimit"], imp3: "trimitea", participle: "trimis", conj3: "trimită" },
  { inf: "răspunde", ru: "отвечать", prezent: ["răspund", "răspunzi", "răspunde", "răspundem", "răspundeți", "răspund"], imp3: "răspundea", participle: "răspuns", conj3: "răspundă" },
  { inf: "întreba", ru: "спрашивать", prezent: ["întreb", "întrebi", "întreabă", "întrebăm", "întrebați", "întreabă"], imp3: "întreba", participle: "întrebat", conj3: "întrebe" },
  { inf: "uita", ru: "забывать", prezent: ["uit", "uiți", "uită", "uităm", "uitați", "uită"], imp3: "uita", participle: "uitat", conj3: "uite" },
  { inf: "găsi", ru: "находить", prezent: ["găsesc", "găsești", "găsește", "găsim", "găsiți", "găsesc"], imp3: "găsea", participle: "găsit", conj3: "găsească" },
  { inf: "plăti", ru: "платить", prezent: ["plătesc", "plătești", "plătește", "plătim", "plătiți", "plătesc"], imp3: "plătea", participle: "plătit", conj3: "plătească" },
  { inf: "închide", ru: "закрывать", prezent: ["închid", "închizi", "închide", "închidem", "închideți", "închid"], imp3: "închidea", participle: "închis", conj3: "închidă" },
  { inf: "alerga", ru: "бегать", prezent: ["alerg", "alergi", "aleargă", "alergăm", "alergați", "aleargă"], imp3: "alerga", participle: "alergat", conj3: "alerge" },
  { inf: "asculta", ru: "слушать", prezent: ["ascult", "asculți", "ascultă", "ascultăm", "ascultați", "ascultă"], imp3: "asculta", participle: "ascultat", conj3: "asculte" },
  { inf: "privi", ru: "смотреть", prezent: ["privesc", "privești", "privește", "privim", "priviți", "privesc"], imp3: "privea", participle: "privit", conj3: "privească" },
  { inf: "cunoaște", ru: "знать (быть знакомым)", prezent: ["cunosc", "cunoști", "cunoaște", "cunoaștem", "cunoașteți", "cunosc"], imp3: "cunoștea", participle: "cunoscut", conj3: "cunoască" },
  { inf: "rămâne", ru: "оставаться", prezent: ["rămân", "rămâi", "rămâne", "rămânem", "rămâneți", "rămân"], imp3: "rămânea", participle: "rămas", conj3: "rămână" },
  { inf: "ține", ru: "держать", prezent: ["țin", "ții", "ține", "ținem", "țineți", "țin"], imp3: "ținea", participle: "ținut", conj3: "țină" },
  { inf: "duce", ru: "нести, вести", prezent: ["duc", "duci", "duce", "ducem", "duceți", "duc"], imp3: "ducea", participle: "dus", conj3: "ducă" },
  { inf: "aduce", ru: "приносить", prezent: ["aduc", "aduci", "aduce", "aducem", "aduceți", "aduc"], imp3: "aducea", participle: "adus", conj3: "aducă" },
  { inf: "începe", ru: "начинать", prezent: ["încep", "începi", "începe", "începem", "începeți", "încep"], imp3: "începea", participle: "început", conj3: "înceapă" },
  { inf: "termina", ru: "заканчивать", prezent: ["termin", "termini", "termină", "terminăm", "terminați", "termină"], imp3: "termina", participle: "terminat", conj3: "termine" },
  { inf: "gândi", ru: "думать", prezent: ["gândesc", "gândești", "gândește", "gândim", "gândiți", "gândesc"], imp3: "gândea", participle: "gândit", conj3: "gândească" },
  { inf: "simți", ru: "чувствовать", prezent: ["simt", "simți", "simte", "simțim", "simțiți", "simt"], imp3: "simțea", participle: "simțit", conj3: "simtă" },
  { inf: "auzi", ru: "слышать", prezent: ["aud", "auzi", "aude", "auzim", "auziți", "aud"], imp3: "auzea", participle: "auzit", conj3: "audă" },
  { inf: "coborî", ru: "спускаться, выходить (из транспорта)", prezent: ["cobor", "cobori", "coboară", "coborâm", "coborâți", "coboară"], imp3: "cobora", participle: "coborât", conj3: "coboare" },
  { inf: "urca", ru: "подниматься", prezent: ["urc", "urci", "urcă", "urcăm", "urcați", "urcă"], imp3: "urca", participle: "urcat", conj3: "urce" },
  { inf: "conduce", ru: "водить, руководить", prezent: ["conduc", "conduci", "conduce", "conducem", "conduceți", "conduc"], imp3: "conducea", participle: "condus", conj3: "conducă" },
  { inf: "spăla", ru: "мыть, стирать", prezent: ["spăl", "speli", "spală", "spălăm", "spălați", "spală"], imp3: "spăla", participle: "spălat", conj3: "spele" },
  { inf: "vinde", ru: "продавать", prezent: ["vând", "vinzi", "vinde", "vindem", "vindeți", "vând"], imp3: "vindea", participle: "vândut", conj3: "vândă" },
  { inf: "zice", ru: "говорить, сказать", prezent: ["zic", "zici", "zice", "zicem", "ziceți", "zic"], imp3: "zicea", participle: "zis", conj3: "zică" },
  { inf: "vizita", ru: "посещать", prezent: ["vizitez", "vizitezi", "vizitează", "vizităm", "vizitați", "vizitează"], imp3: "vizita", participle: "vizitat", conj3: "viziteze" },
  { inf: "studia", ru: "изучать", prezent: ["studiez", "studiezi", "studiază", "studiem", "studiați", "studiază"], imp3: "studia", participle: "studiat", conj3: "studieze" },
  { inf: "suna", ru: "звонить, звучать", prezent: ["sun", "suni", "sună", "sunăm", "sunați", "sună"], imp3: "suna", participle: "sunat", conj3: "sune" },
  { inf: "dori", ru: "желать", prezent: ["doresc", "dorești", "dorește", "dorim", "doriți", "doresc"], imp3: "dorea", participle: "dorit", conj3: "dorească" },
  { inf: "deveni", ru: "становиться", prezent: ["devin", "devii", "devine", "devenim", "deveniți", "devin"], imp3: "devenea", participle: "devenit", conj3: "devină" },
  { inf: "primi", ru: "получать", prezent: ["primesc", "primești", "primește", "primim", "primiți", "primesc"], imp3: "primea", participle: "primit", conj3: "primească" },
  { inf: "pierde", ru: "терять", prezent: ["pierd", "pierzi", "pierde", "pierdem", "pierdeți", "pierd"], imp3: "pierdea", participle: "pierdut", conj3: "piardă" },
  { inf: "câștiga", ru: "выигрывать, зарабатывать", prezent: ["câștig", "câștigi", "câștigă", "câștigăm", "câștigați", "câștigă"], imp3: "câștiga", participle: "câștigat", conj3: "câștige" },
  { inf: "arăta", ru: "показывать, выглядеть", prezent: ["arăt", "arăți", "arată", "arătăm", "arătați", "arată"], imp3: "arăta", participle: "arătat", conj3: "arate" },
  { inf: "chema", ru: "звать", prezent: ["chem", "chemi", "cheamă", "chemăm", "chemați", "cheamă"], imp3: "chema", participle: "chemat", conj3: "cheme" },
  { inf: "purta", ru: "носить (одежду)", prezent: ["port", "porți", "poartă", "purtăm", "purtați", "poartă"], imp3: "purta", participle: "purtat", conj3: "poarte" },
  { inf: "schimba", ru: "менять", prezent: ["schimb", "schimbi", "schimbă", "schimbăm", "schimbați", "schimbă"], imp3: "schimba", participle: "schimbat", conj3: "schimbe" },
  { inf: "încerca", ru: "пытаться, пробовать", prezent: ["încerc", "încerci", "încearcă", "încercăm", "încercați", "încearcă"], imp3: "încerca", participle: "încercat", conj3: "încerce" },
  { inf: "ajunge", ru: "прибывать, доходить", prezent: ["ajung", "ajungi", "ajunge", "ajungem", "ajungeți", "ajung"], imp3: "ajungea", participle: "ajuns", conj3: "ajungă" },
  { inf: "alege", ru: "выбирать", prezent: ["aleg", "alegi", "alege", "alegem", "alegeți", "aleg"], imp3: "alegea", participle: "ales", conj3: "aleagă" },
  { inf: "râde", ru: "смеяться", prezent: ["râd", "râzi", "râde", "râdem", "râdeți", "râd"], imp3: "râdea", participle: "râs", conj3: "râdă" },
  { inf: "plânge", ru: "плакать", prezent: ["plâng", "plângi", "plânge", "plângem", "plângeți", "plâng"], imp3: "plângea", participle: "plâns", conj3: "plângă" },
  { inf: "fugi", ru: "бежать", prezent: ["fug", "fugi", "fuge", "fugim", "fugiți", "fug"], imp3: "fugea", participle: "fugit", conj3: "fugă" },
  { inf: "sări", ru: "прыгать", prezent: ["sar", "sari", "sare", "sărim", "săriți", "sar"], imp3: "sărea", participle: "sărit", conj3: "sară" },
  { inf: "muri", ru: "умирать", prezent: ["mor", "mori", "moare", "murim", "muriți", "mor"], imp3: "murea", participle: "murit", conj3: "moară" },
  { inf: "construi", ru: "строить", prezent: ["construiesc", "construiești", "construiește", "construim", "construiți", "construiesc"], imp3: "construia", participle: "construit", conj3: "construiască" },
  { inf: "repara", ru: "чинить", prezent: ["repar", "repari", "repară", "reparăm", "reparați", "repară"], imp3: "repara", participle: "reparat", conj3: "repare" },
  { inf: "desena", ru: "рисовать", prezent: ["desenez", "desenezi", "desenează", "desenăm", "desenați", "desenează"], imp3: "desena", participle: "desenat", conj3: "deseneze" },
  { inf: "dansa", ru: "танцевать", prezent: ["dansez", "dansezi", "dansează", "dansăm", "dansați", "dansează"], imp3: "dansa", participle: "dansat", conj3: "danseze" },
  { inf: "explica", ru: "объяснять", prezent: ["explic", "explici", "explică", "explicăm", "explicați", "explică"], imp3: "explica", participle: "explicat", conj3: "explice" },
  { inf: "pregăti", ru: "подготавливать", prezent: ["pregătesc", "pregătești", "pregătește", "pregătim", "pregătiți", "pregătesc"], imp3: "pregătea", participle: "pregătit", conj3: "pregătească" },
  { inf: "folosi", ru: "использовать", prezent: ["folosesc", "folosești", "folosește", "folosim", "folosiți", "folosesc"], imp3: "folosea", participle: "folosit", conj3: "folosească" },
  { inf: "hotărî", ru: "решать", prezent: ["hotărăsc", "hotărăști", "hotărăște", "hotărâm", "hotărâți", "hotărăsc"], imp3: "hotăra", participle: "hotărât", conj3: "hotărască" },
  { inf: "urî", ru: "ненавидеть", prezent: ["urăsc", "urăști", "urăște", "urâm", "urâți", "urăsc"], imp3: "ura", participle: "urât", conj3: "urască" },
  { inf: "trăi", ru: "жить (существовать)", prezent: ["trăiesc", "trăiești", "trăiește", "trăim", "trăiți", "trăiesc"], imp3: "trăia", participle: "trăit", conj3: "trăiască" },
  { inf: "mulțumi", ru: "благодарить", prezent: ["mulțumesc", "mulțumești", "mulțumește", "mulțumim", "mulțumiți", "mulțumesc"], imp3: "mulțumea", participle: "mulțumit", conj3: "mulțumească" },
  { inf: "împrumuta", ru: "одалживать, занимать", prezent: ["împrumut", "împrumuți", "împrumută", "împrumutăm", "împrumutați", "împrumută"], imp3: "împrumuta", participle: "împrumutat", conj3: "împrumute" },
  { inf: "bate", ru: "бить, стучать", prezent: ["bat", "bați", "bate", "batem", "bateți", "bat"], imp3: "bătea", participle: "bătut", conj3: "bată" },
  { inf: "cădea", ru: "падать", prezent: ["cad", "cazi", "cade", "cădem", "cădeți", "cad"], imp3: "cădea", participle: "căzut", conj3: "cadă" },
  { inf: "tăcea", ru: "молчать", prezent: ["tac", "taci", "tace", "tăcem", "tăceți", "tac"], imp3: "tăcea", participle: "tăcut", conj3: "tacă" },
];

export const VERBS: Verb[] = [...VERBS_CORE, ...VERBS_EXTRA];

export type TenseId = "prezent" | "perfect" | "imperfect" | "viitor" | "viitorPop" | "conjunctiv" | "conditional";

export const TENSES: { id: TenseId; ro: string; ru: string; example: string }[] = [
  { id: "prezent", ro: "Prezent", ru: "настоящее", example: "eu merg" },
  { id: "perfect", ro: "Perfect compus", ru: "прошедшее", example: "eu am mers" },
  { id: "imperfect", ro: "Imperfect", ru: "незаверш. прошедшее", example: "eu mergeam" },
  { id: "viitor", ro: "Viitor I", ru: "будущее (литер.)", example: "eu voi merge" },
  { id: "viitorPop", ro: "Viitor popular", ru: "будущее (разг.)", example: "eu o să merg" },
  { id: "conjunctiv", ro: "Conjunctiv", ru: "сослагательное «să»", example: "eu să merg" },
  { id: "conditional", ro: "Condițional", ru: "условное «бы»", example: "eu aș merge" },
];

const PERFECT_AUX = ["am", "ai", "a", "am", "ați", "au"];
const FUTURE_AUX = ["voi", "vei", "va", "vom", "veți", "vor"];
const COND_AUX = ["aș", "ai", "ar", "am", "ați", "ar"];
const IMP_ENDINGS = ["m", "i", "", "m", "ți", "u"];

function conjForm(v: Verb, p: number): string {
  if (v.conjFull) return v.conjFull[p];
  return p === 2 || p === 5 ? v.conj3 : v.prezent[p];
}

export function conjugate(v: Verb, tense: TenseId, p: number): string {
  switch (tense) {
    case "prezent":
      return v.prezent[p];
    case "perfect":
      return `${PERFECT_AUX[p]} ${v.participle}`;
    case "imperfect":
      return v.imp3 + IMP_ENDINGS[p];
    case "viitor":
      return `${FUTURE_AUX[p]} ${v.inf}`;
    case "viitorPop":
      return `o să ${conjForm(v, p)}`;
    case "conjunctiv":
      return `să ${conjForm(v, p)}`;
    case "conditional":
      return `${COND_AUX[p]} ${v.inf}`;
  }
}

/** Допустимые ответы: форма сама по себе и с местоимением. */
export function acceptedForms(v: Verb, tense: TenseId, p: number): string[] {
  const f = conjugate(v, tense, p);
  return [f, ...PERSONS[p].ro.map((pr) => `${pr} ${f}`)];
}
