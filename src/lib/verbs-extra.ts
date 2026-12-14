import type { Verb } from "./verbs";

// Расширение списка глаголов. Регулярные модели на -ez и -esc собираются помощниками,
// остальные формы записаны полностью.

type Six = [string, string, string, string, string, string];

const v = (inf: string, ru: string, forms: string, imp3: string, participle: string, conj3: string): Verb => ({
  inf, ru, prezent: forms.split(" ") as Six, imp3, participle, conj3,
});

/** I группа с суффиксом -ez: lucra → lucrez, lucrează, să lucreze */
const ez = (stem: string, ru: string): Verb => ({
  inf: stem + "a",
  ru,
  prezent: [stem + "ez", stem + "ezi", stem + "ează", stem + "ăm", stem + "ați", stem + "ează"],
  imp3: stem + "a",
  participle: stem + "at",
  conj3: stem + "eze",
});

/** IV группа с суффиксом -esc: vorbi → vorbesc, vorbește, să vorbească */
const esc = (stem: string, ru: string): Verb => ({
  inf: stem + "i",
  ru,
  prezent: [stem + "esc", stem + "ești", stem + "ește", stem + "im", stem + "iți", stem + "esc"],
  imp3: stem + "ea",
  participle: stem + "it",
  conj3: stem + "ească",
});

/** IV группа на -ui: locui → locuiesc, locuia, să locuiască */
const uiesc = (stem: string, ru: string): Verb => ({
  inf: stem + "i",
  ru,
  prezent: [stem + "iesc", stem + "iești", stem + "iește", stem + "im", stem + "iți", stem + "iesc"],
  imp3: stem + "ia",
  participle: stem + "it",
  conj3: stem + "iască",
});

export const VERBS_EXTRA: Verb[] = [
  // -ez
  ez("complet", "заполнять, дополнять"),
  ez("corect", "исправлять"),
  ez("deranj", "беспокоить, мешать"),
  ez("fum", "курить"),
  ez("organiz", "организовывать"),
  ez("păstr", "хранить, сохранять"),
  ez("pict", "рисовать красками"),
  ez("salv", "спасать; сохранять (файл)"),
  ez("semn", "подписывать"),
  ez("cont", "иметь значение; рассчитывать (на)"),
  ez("aranj", "устраивать, раскладывать"),
  ez("angaj", "нанимать"),
  ez("dator", "быть должным"),
  ez("vis", "мечтать; видеть сон"),
  { inf: "urma", ru: "следовать, идти за", prezent: ["urmez", "urmezi", "urmează", "urmăm", "urmați", "urmează"], imp3: "urma", participle: "urmat", conj3: "urmeze" },
  { inf: "închiria", ru: "снимать, сдавать в аренду", prezent: ["închiriez", "închiriezi", "închiriază", "închiriem", "închiriați", "închiriază"], imp3: "închiria", participle: "închiriat", conj3: "închirieze" },

  // -esc
  esc("greș", "ошибаться"),
  esc("încălz", "греть, разогревать"),
  esc("întâln", "встречать"),
  esc("lips", "отсутствовать, не хватать"),
  esc("opr", "останавливать"),
  esc("povest", "рассказывать"),
  esc("trez", "будить"),
  esc("părăs", "покидать"),
  esc("sos", "прибывать"),
  esc("urmăr", "следить; смотреть (сериал)"),
  esc("zâmb", "улыбаться"),
  esc("stabil", "устанавливать"),
  esc("economis", "экономить, копить"),
  esc("tuș", "кашлять"),
  esc("lov", "ударять"),
  esc("porn", "запускать; отправляться"),
  esc("obos", "уставать"),
  esc("sărbător", "праздновать"),
  esc("serv", "обслуживать, угощать"),
  uiesc("cheltu", "тратить"),
  uiesc("înlocu", "заменять"),

  // I группа
  v("accepta", "принимать, соглашаться", "accept accepți acceptă acceptăm acceptați acceptă", "accepta", "acceptat", "accepte"),
  v("anunța", "объявлять, сообщать", "anunț anunți anunță anunțăm anunțați anunță", "anunța", "anunțat", "anunțe"),
  v("apăsa", "нажимать", "apăs apeși apasă apăsăm apăsați apasă", "apăsa", "apăsat", "apese"),
  v("arunca", "бросать, выбрасывать", "arunc arunci aruncă aruncăm aruncați aruncă", "arunca", "aruncat", "arunce"),
  v("comanda", "заказывать", "comand comanzi comandă comandăm comandați comandă", "comanda", "comandat", "comande"),
  v("compara", "сравнивать", "compar compari compară comparăm comparați compară", "compara", "comparat", "compare"),
  v("continua", "продолжать", "continui continui continuă continuăm continuați continuă", "continua", "continuat", "continue"),
  v("curăța", "чистить, убирать", "curăț cureți curăță curățăm curățați curăță", "curăța", "curățat", "curețe"),
  v("fura", "красть", "fur furi fură furăm furați fură", "fura", "furat", "fure"),
  v("înota", "плавать", "înot înoți înoată înotăm înotați înoată", "înota", "înotat", "înoate"),
  v("invita", "приглашать", "invit inviți invită invităm invitați invită", "invita", "invitat", "invite"),
  v("lăsa", "оставлять; позволять", "las lași lasă lăsăm lăsați lasă", "lăsa", "lăsat", "lase"),
  v("mișca", "двигать", "mișc miști mișcă mișcăm mișcați mișcă", "mișca", "mișcat", "miște"),
  v("muta", "переносить, переставлять", "mut muți mută mutăm mutați mută", "muta", "mutat", "mute"),
  v("număra", "считать (числа)", "număr numeri numără numărăm numărați numără", "număra", "numărat", "numere"),
  v("observa", "замечать", "observ observi observă observăm observați observă", "observa", "observat", "observe"),
  v("prefera", "предпочитать", "prefer preferi preferă preferăm preferați preferă", "prefera", "preferat", "prefere"),
  v("rezolva", "решать (задачу)", "rezolv rezolvi rezolvă rezolvăm rezolvați rezolvă", "rezolva", "rezolvat", "rezolve"),
  v("striga", "кричать", "strig strigi strigă strigăm strigați strigă", "striga", "strigat", "strige"),
  v("zbura", "летать", "zbor zbori zboară zburăm zburați zboară", "zbura", "zburat", "zboare"),
  v("tăia", "резать", "tai tai taie tăiem tăiați taie", "tăia", "tăiat", "taie"),
  v("gusta", "пробовать на вкус", "gust guști gustă gustăm gustați gustă", "gusta", "gustat", "guste"),
  v("ierta", "прощать", "iert ierți iartă iertăm iertați iartă", "ierta", "iertat", "ierte"),
  v("însemna", "значить", "însemn însemni înseamnă însemnăm însemnați înseamnă", "însemna", "însemnat", "însemne"),
  v("refuza", "отказывать(ся)", "refuz refuzi refuză refuzăm refuzați refuză", "refuza", "refuzat", "refuze"),
  v("repeta", "повторять", "repet repeți repetă repetăm repetați repetă", "repeta", "repetat", "repete"),
  v("ruga", "просить", "rog rogi roagă rugăm rugați roagă", "ruga", "rugat", "roage"),
  v("spera", "надеяться", "sper speri speră sperăm sperați speră", "spera", "sperat", "spere"),
  v("umbla", "ходить, бродить", "umblu umbli umblă umblăm umblați umblă", "umbla", "umblat", "umble"),
  v("merita", "заслуживать; стоить (того)", "merit meriți merită merităm meritați merită", "merita", "meritat", "merite"),
  v("verifica", "проверять", "verific verifici verifică verificăm verificați verifică", "verifica", "verificat", "verifice"),
  v("adăuga", "добавлять", "adaug adaugi adaugă adăugăm adăugați adaugă", "adăuga", "adăugat", "adauge"),
  v("îmbrăca", "одевать", "îmbrac îmbraci îmbracă îmbrăcăm îmbrăcați îmbracă", "îmbrăca", "îmbrăcat", "îmbrace"),
  v("lega", "связывать, привязывать", "leg legi leagă legăm legați leagă", "lega", "legat", "lege"),
  v("măsura", "измерять", "măsor măsori măsoară măsurăm măsurați măsoară", "măsura", "măsurat", "măsoare"),
  v("preda", "преподавать; сдавать", "predau predai predă predăm predați predau", "preda", "predat", "predea"),
  v("respira", "дышать", "respir respiri respiră respirăm respirați respiră", "respira", "respirat", "respire"),
  v("vindeca", "лечить, вылечивать", "vindec vindeci vindecă vindecăm vindecați vindecă", "vindeca", "vindecat", "vindece"),
  v("descărca", "скачивать; разгружать", "descarc descarci descarcă descărcăm descărcați descarcă", "descărca", "descărcat", "descarce"),
  v("încărca", "загружать; заряжать", "încarc încarci încarcă încărcăm încărcați încarcă", "încărca", "încărcat", "încarce"),
  v("căuta", "искать", "caut cauți caută căutăm căutați caută", "căuta", "căutat", "caute"),

  // II группа
  v("apărea", "появляться", "apar apari apare apărem apăreți apar", "apărea", "apărut", "apară"),
  v("dispărea", "исчезать", "dispar dispari dispare dispărem dispăreți dispar", "dispărea", "dispărut", "dispară"),
  v("părea", "казаться", "par pari pare părem păreți par", "părea", "părut", "pară"),

  // III группа
  v("aprinde", "зажигать, включать (свет)", "aprind aprinzi aprinde aprindem aprindeți aprind", "aprindea", "aprins", "aprindă"),
  v("stinge", "гасить, выключать (свет)", "sting stingi stinge stingem stingeți sting", "stingea", "stins", "stingă"),
  v("atinge", "касаться; достигать", "ating atingi atinge atingem atingeți ating", "atingea", "atins", "atingă"),
  v("crește", "расти; растить", "cresc crești crește creștem creșteți cresc", "creștea", "crescut", "crească"),
  v("decide", "решать (принимать решение)", "decid decizi decide decidem decideți decid", "decidea", "decis", "decidă"),
  v("descrie", "описывать", "descriu descrii descrie descriem descrieți descriu", "descria", "descris", "descrie"),
  v("întoarce", "поворачивать; возвращать", "întorc întorci întoarce întoarcem întoarceți întorc", "întorcea", "întors", "întoarcă"),
  v("petrece", "проводить (время); праздновать", "petrec petreci petrece petrecem petreceți petrec", "petrecea", "petrecut", "petreacă"),
  v("prinde", "ловить", "prind prinzi prinde prindem prindeți prind", "prindea", "prins", "prindă"),
  v("promite", "обещать", "promit promiți promite promitem promiteți promit", "promitea", "promis", "promită"),
  v("permite", "позволять", "permit permiți permite permitem permiteți permit", "permitea", "permis", "permită"),
  v("propune", "предлагать (идею)", "propun propui propune propunem propuneți propun", "propunea", "propus", "propună"),
  v("rupe", "рвать, ломать", "rup rupi rupe rupem rupeți rup", "rupea", "rupt", "rupă"),
  v("scoate", "вынимать, доставать", "scot scoți scoate scoatem scoateți scot", "scotea", "scos", "scoată"),
  v("strânge", "собирать; сжимать", "strâng strângi strânge strângem strângeți strâng", "strângea", "strâns", "strângă"),
  v("traduce", "переводить", "traduc traduci traduce traducem traduceți traduc", "traducea", "tradus", "traducă"),
  v("produce", "производить", "produc produci produce producem produceți produc", "producea", "produs", "producă"),
  v("trece", "проходить, переходить", "trec treci trece trecem treceți trec", "trecea", "trecut", "treacă"),
  v("trage", "тянуть", "trag tragi trage tragem trageți trag", "trăgea", "tras", "tragă"),
  v("împinge", "толкать", "împing împingi împinge împingem împingeți împing", "împingea", "împins", "împingă"),
  v("învinge", "побеждать", "înving învingi învinge învingem învingeți înving", "învingea", "învins", "învingă"),
  v("umple", "наполнять", "umplu umpli umple umplem umpleți umplu", "umplea", "umplut", "umple"),
  v("coace", "печь (выпекать)", "coc coci coace coacem coaceți coc", "cocea", "copt", "coacă"),
  v("fierbe", "варить, кипятить", "fierb fierbi fierbe fierbem fierbeți fierb", "fierbea", "fiert", "fiarbă"),
  v("șterge", "вытирать; удалять", "șterg ștergi șterge ștergem ștergeți șterg", "ștergea", "șters", "șteargă"),
  v("recunoaște", "узнавать; признавать", "recunosc recunoști recunoaște recunoaștem recunoașteți recunosc", "recunoștea", "recunoscut", "recunoască"),

  v("obține", "получать, добиваться", "obțin obții obține obținem obțineți obțin", "obținea", "obținut", "obțină"),

  // IV группа без суффикса
  v("descoperi", "открывать, обнаруживать", "descopăr descoperi descoperă descoperim descoperiți descoperă", "descoperea", "descoperit", "descopere"),
  v("acoperi", "покрывать, накрывать", "acopăr acoperi acoperă acoperim acoperiți acoperă", "acoperea", "acoperit", "acopere"),
  v("oferi", "предлагать; дарить", "ofer oferi oferă oferim oferiți oferă", "oferea", "oferit", "ofere"),
  v("suferi", "страдать", "sufăr suferi suferă suferim suferiți suferă", "suferea", "suferit", "sufere"),
  v("sprijini", "поддерживать", "sprijin sprijini sprijină sprijinim sprijiniți sprijină", "sprijinea", "sprijinit", "sprijine"),
  v("minți", "врать", "mint minți minte mințim mințiți mint", "mințea", "mințit", "mintă"),
  v("mirosi", "нюхать; пахнуть", "miros miroși miroase mirosim mirosiți miros", "mirosea", "mirosit", "miroasă"),
  v("împărți", "делить", "împart împarți împarte împărțim împărțiți împart", "împărțea", "împărțit", "împartă"),
  v("reveni", "возвращаться", "revin revii revine revenim reveniți revin", "revenea", "revenit", "revină"),
];
