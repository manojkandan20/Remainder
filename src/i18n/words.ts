// What people type in each language. `toEnglish` rewrites only dates, repeats and units, so the
// one parser in lib/parse.ts can read every language and the item's own name stays untouched.
import type { Kind } from '../lib/model.ts';
import type { Lang } from './index.ts';

type Words = {
  day: string; week: string; month: string; year: string;
  months: string[];
  /** Sunday first. */
  days: string[];
  phrases: [string, string][];
  kinds: Partial<Record<Kind, string>>;
  /** [days it keeps, words] */
  shelf: [number, string][];
};

const WORDS: Partial<Record<Lang, Words>> = {
  es: {
    day: 'd[ií]as?', week: 'semanas?', month: 'mes(?:es)?', year: 'años?',
    months: ['ene(?:ro)?', 'feb(?:rero)?', 'mar(?:zo)?', 'abr(?:il)?', 'may(?:o)?', 'jun(?:io)?', 'jul(?:io)?', 'ago(?:sto)?', 'sep(?:t|tiembre)?', 'oct(?:ubre)?', 'nov(?:iembre)?', 'dic(?:iembre)?'],
    days: ['domingo', 'lunes', 'martes', 'mi[eé]rcoles', 'jueves', 'viernes', 's[aá]bado'],
    phrases: [
      ['pasado mañana', 'day after tomorrow'], ['mañana', 'tomorrow'], ['hoy', 'today'], ['(?:cada|todos los) d[ií]as?|diario', 'daily'], ['cada semana|semanal(?:mente)?', 'weekly'],
      ['cada mes|todos los meses|al mes|mensual(?:mente)?', 'monthly'], ['cada año|todos los años|al año|anual(?:mente)?', 'yearly'], ['trimestral', 'quarterly'],
      ['(?:la )?(?:pr[oó]xima semana|semana que viene)', 'next week'], ['(?:el )?(?:pr[oó]ximo mes|mes que viene)', 'next month'], ['cada(?= )', 'every'],
      ['(?:vence |caduca |termina )?(?:en|dentro de)(?= \\d)', 'in'], ['(?:vence |caduca |termina )?(?:el d[ií]a|el|d[ií]a)(?= \\d)', 'on'], ['(?:vence|caduca|termina)(?= \\d)', ''],
    ],
    kinds: {
      trial: 'prueba', warranty: 'garant[ií]a', bill: 'factura|recibo|alquiler|renta|hipoteca|luz|electricidad|gas|internet|pr[eé]stamo|impuestos?', medicine: 'medicinas?|medicamentos?|pastillas?|jarabe|vitaminas?',
      document: 'pasaporte|visado|visa|seguro|licencia|carn[eé]t?|dni|contrato|permiso', birthday: 'cumpleaños|aniversario', subscription: 'suscripci[oó]n|gimnasio', home: 'limpiar|cambiar|lavar|regar|filtro|revisi[oó]n',
    },
    shelf: [[2, 'pescado|pollo|carne|gambas'], [3, 'sobras|ensalada|espinacas|fresas'], [4, 'leche|nata|champiñones'], [5, 'pan|pl[aá]tanos?|zumo|jugo'], [7, 'yogur(?:es)?|tomates?|uvas|pepinos?|verduras?|frutas?'], [14, 'queso|zanahorias?|manzanas?|naranjas?'], [21, 'huevos?'], [30, 'mantequilla']],
  },
  pt: {
    day: 'dias?', week: 'semanas?', month: 'm[eê]s|meses', year: 'anos?',
    months: ['jan(?:eiro)?', 'fev(?:ereiro)?', 'mar(?:ço)?', 'abr(?:il)?', 'mai(?:o)?', 'jun(?:ho)?', 'jul(?:ho)?', 'ago(?:sto)?', 'set(?:embro)?', 'out(?:ubro)?', 'nov(?:embro)?', 'dez(?:embro)?'],
    days: ['domingo', 'segunda(?:-feira)?', 'terça(?:-feira)?', 'quarta(?:-feira)?', 'quinta(?:-feira)?', 'sexta(?:-feira)?', 's[aá]bado'],
    phrases: [
      ['depois de amanhã', 'day after tomorrow'], ['amanhã', 'tomorrow'], ['hoje', 'today'], ['tod[oa]s? (?:os )?dias?|di[aá]rio', 'daily'], ['toda semana|semanal(?:mente)?', 'weekly'],
      ['todo m[eê]s|por m[eê]s|ao m[eê]s|mensal(?:mente)?', 'monthly'], ['todo ano|por ano|ao ano|anual(?:mente)?', 'yearly'], ['trimestral', 'quarterly'],
      ['(?:na )?(?:pr[oó]xima semana|semana que vem)', 'next week'], ['(?:no )?(?:pr[oó]ximo m[eê]s|m[eê]s que vem)', 'next month'], ['a cada(?= )|cada(?= )', 'every'],
      ['(?:vence |termina )?(?:em|daqui a)(?= \\d)', 'in'], ['(?:vence |termina )?(?:no dia|dia|em)(?= \\d)', 'on'], ['(?:vence|termina)(?= \\d)', ''],
    ],
    kinds: {
      trial: 'teste|avaliação', warranty: 'garantia', bill: 'conta|fatura|boleto|aluguel|condom[ií]nio|luz|energia|g[aá]s|internet|empr[eé]stimo|ipva|iptu|imposto', medicine: 'rem[eé]dios?|medicamentos?|comprimidos?|xarope|vitaminas?',
      document: 'passaporte|visto|seguro|cnh|carteira|contrato|licença|rg', birthday: 'anivers[aá]rio', subscription: 'assinatura|academia|globoplay', home: 'limpar|trocar|lavar|regar|filtro|revisão',
    },
    shelf: [[2, 'peixe|frango|carne|camarão'], [3, 'sobras|salada|espinafre|morangos?'], [4, 'leite|creme de leite|cogumelos?'], [5, 'pão|bananas?|suco'], [7, 'iogurtes?|tomates?|uvas|pepinos?|verduras?|frutas?'], [14, 'queijo|cenouras?|maçãs?|laranjas?'], [21, 'ovos?'], [30, 'manteiga']],
  },
  fr: {
    day: 'jours?|j', week: 'semaines?', month: 'mois', year: 'ans?|années?',
    months: ['janv(?:ier)?', 'f[eé]v(?:rier)?', 'mars', 'avr(?:il)?', 'mai', 'juin', 'juil(?:let)?', 'ao[uû]t', 'sept(?:embre)?', 'oct(?:obre)?', 'nov(?:embre)?', 'd[eé]c(?:embre)?'],
    days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    phrases: [
      ['après-demain', 'day after tomorrow'], ['demain', 'tomorrow'], ['aujourd[’\']hui', 'today'], ['tous les jours|chaque jour|quotidien', 'daily'], ['toutes les semaines|chaque semaine|par semaine|hebdomadaire', 'weekly'],
      ['tous les mois|chaque mois|par mois|mensuel(?:lement)?', 'monthly'], ['tous les ans|chaque année|par an|annuel(?:lement)?', 'yearly'], ['trimestriel', 'quarterly'],
      ['(?:la )?semaine prochaine', 'next week'], ['(?:le )?mois prochain', 'next month'], ['tous les(?= )|toutes les(?= )|chaque(?= )', 'every'],
      ['(?:expire |finit )?dans(?= \\d)', 'in'], ['(?:expire |finit )?le(?= \\d)', 'on'], ['1er', '1'], ['expire(?= \\d)', ''],
    ],
    kinds: {
      trial: 'essai', warranty: 'garantie', bill: 'facture|loyer|électricité|gaz|internet|prêt|crédit|impôts?', medicine: 'médicaments?|comprimés?|sirop|vitamines?|pilules?',
      document: 'passeport|visa|assurance|permis|contrat|carte d[’\']identité', birthday: 'anniversaire', subscription: 'abonnement|salle de sport', home: 'nettoyer|changer|laver|arroser|filtre|entretien|révision',
    },
    shelf: [[2, 'poisson|poulet|viande|crevettes'], [3, 'restes|salade|épinards|fraises'], [4, 'lait|crème|champignons'], [5, 'pain|bananes?|jus'], [7, 'yaourts?|tomates?|raisins?|concombres?|légumes?|fruits?'], [14, 'fromage|carottes?|pommes?|oranges?'], [21, 'œufs?|oeufs?'], [30, 'beurre']],
  },
  de: {
    day: 'tag(?:en?)?', week: 'wochen?', month: 'monat(?:en?)?', year: 'jahr(?:en?)?',
    months: ['jan(?:uar)?', 'feb(?:ruar)?', 'm[aä]rz', 'apr(?:il)?', 'mai', 'juni?', 'juli?', 'aug(?:ust)?', 'sept?(?:ember)?', 'okt(?:ober)?', 'nov(?:ember)?', 'dez(?:ember)?'],
    days: ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag|sonnabend'],
    phrases: [
      ['übermorgen', 'day after tomorrow'], ['morgen', 'tomorrow'], ['heute', 'today'], ['jeden tag|täglich', 'daily'], ['jede woche|wöchentlich|pro woche', 'weekly'],
      ['jeden monat|monatlich|pro monat|im monat', 'monthly'], ['jedes jahr|jährlich|pro jahr|im jahr', 'yearly'], ['vierteljährlich', 'quarterly'],
      ['nächste woche', 'next week'], ['nächsten monat', 'next month'], ['alle(?= \\d)|jeden(?= )', 'every'],
      ['(?:läuft |endet )?in(?= \\d)', 'in'], ['(?:läuft |endet )?(?:bis zum|bis|am)(?= \\d)', 'on'],
    ],
    kinds: {
      trial: 'probeabo|testphase|probemonat', warranty: 'garantie|gewährleistung', bill: 'rechnung|\\p{L}*rechnung|miete|strom|gas|internet|kredit|steuer|rundfunkbeitrag', medicine: 'medikamente?|tabletten?|hustensaft|vitamine?|salbe',
      document: 'reisepass|personalausweis|ausweis|visum|\\p{L}*versicherung|führerschein|vertrag|tüv', birthday: 'geburtstag|hochzeitstag|jahrestag', subscription: 'abo|abonnement|fitnessstudio|mitgliedschaft', home: 'putzen|wechseln|waschen|gießen|filter|wartung|reinigen',
    },
    shelf: [[2, 'fisch|hähnchen|fleisch|hackfleisch|garnelen'], [3, 'reste|salat|spinat|erdbeeren'], [4, 'milch|sahne|champignons|pilze'], [5, 'brot|brötchen|bananen?|saft'], [7, 'joghurt|quark|tomaten?|trauben|gurken?|gemüse|obst'], [14, 'käse|karotten?|möhren?|äpfel|orangen?'], [21, 'eier'], [30, 'butter']],
  },
  hi: {
    day: 'दिन(?:ों)?', week: 'हफ़्ते|हफ्ते|हफ़्ता|हफ्ता|सप्ताह', month: 'महीने|महीना|महीनों|माह', year: 'साल(?:ों)?|वर्ष',
    months: ['जनवरी', 'फ़रवरी|फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर|सितम्बर', 'अक्टूबर|अक्तूबर', 'नवंबर|नवम्बर', 'दिसंबर|दिसम्बर'],
    days: ['रविवार|इतवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार|गुरूवार', 'शुक्रवार', 'शनिवार'],
    phrases: [
      ['परसों', 'day after tomorrow'], ['कल', 'tomorrow'], ['आज', 'today'], ['हर दिन|रोज़|रोज', 'daily'], ['हर (?:हफ़्ते|हफ्ते|सप्ताह)', 'weekly'],
      ['हर (?:महीने|माह)|मासिक', 'monthly'], ['हर (?:साल|वर्ष)|सालाना|वार्षिक', 'yearly'],
      ['अगले (?:हफ़्ते|हफ्ते|सप्ताह)', 'next week'], ['अगले महीने', 'next month'], ['हर(?= )', 'every'],
    ],
    kinds: {
      trial: 'ट्रायल', warranty: 'वारंटी|गारंटी', bill: 'बिल|किराया|बिजली|गैस|इंटरनेट|लोन|कर्ज|फ़ीस|फीस|किस्त|रिचार्ज', medicine: 'दवा|दवाई|दवाइयाँ|गोली|गोलियाँ|सिरप',
      document: 'पासपोर्ट|वीज़ा|वीजा|बीमा|लाइसेंस|प्रमाणपत्र|पॉलिसी', birthday: 'जन्मदिन|सालगिरह', subscription: 'सब्सक्रिप्शन|जिम', home: 'सफ़ाई|सफाई|साफ|बदलना|बदलें|सर्विस|फ़िल्टर|फिल्टर',
    },
    shelf: [[2, 'मछली|चिकन|मटन|मांस|कीमा'], [3, 'पालक|धनिया|सलाद|दाल|बचा खाना'], [4, 'दूध|मलाई|मशरूम'], [5, 'ब्रेड|केल[ाे]|पनीर|जूस'], [7, 'दही|टमाटर|अंगूर|खीरा|सब्ज़ी|सब्जी|फल|आम'], [14, 'चीज़|गाजर|सेब|संतर[ाे]'], [21, 'अंड[ाे]'], [30, 'मक्खन']],
  },
  id: {
    day: 'hari', week: 'minggu|pekan', month: 'bulan', year: 'tahun',
    months: ['jan(?:uari)?', 'feb(?:ruari)?', 'mar(?:et)?', 'apr(?:il)?', 'mei', 'jun(?:i)?', 'jul(?:i)?', 'agu(?:stus)?', 'sep(?:tember)?', 'okt(?:ober)?', 'nov(?:ember)?', 'des(?:ember)?'],
    days: ['hari minggu|ahad', 'senin', 'selasa', 'rabu', 'kamis', 'jumat|jum[’\']at', 'sabtu'],
    phrases: [
      ['lusa', 'day after tomorrow'], ['besok', 'tomorrow'], ['hari ini', 'today'], ['(?:tiap|setiap) hari(?! minggu)|harian', 'daily'], ['(?:tiap|setiap) minggu|per minggu|mingguan', 'weekly'],
      ['(?:tiap|setiap) bulan|per bulan|sebulan|bulanan', 'monthly'], ['(?:tiap|setiap) tahun|per tahun|setahun|tahunan', 'yearly'],
      ['minggu depan', 'next week'], ['bulan depan', 'next month'], ['tahun depan', 'next year'], ['(?:tiap|setiap)(?= )', 'every'],
      ['dalam(?= \\d)', 'in'], ['(?:tanggal|tgl)(?= \\d)', 'on'], ['(?<=\\d (?:days|weeks|months|years) )lagi', ''],
    ],
    kinds: {
      trial: 'uji coba|percobaan', warranty: 'garansi', bill: 'tagihan|sewa|kontrakan|kos|listrik|pdam|gas|internet|cicilan|pajak|pulsa|bpjs', medicine: 'obat|pil|sirup|vitamin',
      document: 'paspor|visa|asuransi|sim|stnk|ktp|kontrak|surat', birthday: 'ulang tahun|hari jadi', subscription: 'langganan|vidio', home: 'bersihkan|ganti|cuci|siram|filter|servis',
    },
    shelf: [[2, 'ikan|ayam|daging|udang'], [3, 'sisa makanan|bayam|kangkung|selada|stroberi'], [4, 'susu|krim|jamur|tempe'], [5, 'roti|pisang|tahu|jus'], [7, 'yogurt|tomat|anggur|timun|sayur(?:an)?|buah'], [14, 'keju|wortel|apel|jeruk'], [21, 'telur|telor'], [30, 'mentega']],
  },
};

// JavaScript's \b only knows English letters, so word edges are spelled out.
const word = (body: string) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${body})(?![\\p{L}\\p{M}])`, 'giu');
const EN_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const EN_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const PART_PM = 'दोपहर|शाम|रात|de la tarde|de la noche|da tarde|da noite|du soir|de l[’\']après-midi|abends|nachmittags|sore|malam';
const PART_AM = 'सुबह|de la mañana|da manhã|du matin|morgens|vormittags|pagi|siang';
const CLOCK: Partial<Record<Lang, [string, string]>> = {
  es: ['a las? ', ''], pt: ['(?:às? )?', 'h'], fr: ['(?:à )?', 'h'], de: ['(?:um )?', ' ?uhr'], hi: ['', ' ?बजे'], id: ['(?:jam|pukul) ', ''],
};

/** Rewrites "à 16h30", "um 16 Uhr", "शाम 5 बजे" as "at 16:30". Runs first, before numbers are read as anything else. */
export function timeWords(input: string, lang: Lang): string {
  const c = CLOCK[lang];
  if (!c) return input;
  const s = input.normalize('NFC').replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));
  const parts = `${PART_PM}|${PART_AM}`;
  // "16h30" keeps its minutes after the h; everywhere else the unit word comes last.
  const clock = c[1] === 'h' ? '(\\d{1,2}) ?h ?(\\d{2})?' : `(\\d{1,2})(?:[:.](\\d{2}))?${c[1]}`;
  return s.replace(new RegExp(`(?<![\\p{L}\\p{M}\\d.:/])(?:(${parts}) )?${c[0]}${clock}(?: (${parts}))?(?: को)?(?![\\p{L}\\p{M}\\d])`, 'giu'), (whole, before, h, m, after) => {
    const pm = new RegExp(`^(?:${PART_PM})$`, 'iu').test(before ?? after ?? '');
    const am = new RegExp(`^(?:${PART_AM})$`, 'iu').test(before ?? after ?? '');
    let hour = Number(h);
    if (hour > 23 || Number(m ?? 0) > 59) return whole;
    // "रात 12 बजे" is midnight, "siang 1" is 1 in the afternoon.
    if (/^(?:रात|malam|de la noche|da noite)$/iu.test(before ?? after ?? '') && hour === 12) hour = 0;
    else if ((pm && hour < 12) || (/^siang$/i.test(after ?? '') && hour < 6)) hour += 12;
    else if (am && hour === 12 && !/^siang$/i.test(after ?? '')) hour = 0;
    return `at ${hour}:${m ?? '00'}`;
  });
}

export function toEnglish(input: string, lang: Lang): string {
  // Devanagari digits, and French-style spaces inside numbers, become plain digits.
  let s = input.normalize('NFC').replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966)).replace(/(\d)[\u00a0\u202f](?=\d{3})/g, '$1');
  const w = WORDS[lang];
  if (!w) return s;
  // "14. März" and "am 1. monatlich": the dot is only an ordinal mark.
  if (lang === 'de') s = s.replace(/(?<![\d.])(\d{1,2})\.(?=\s|$)/g, '$1');

  // Months count only next to a number, because "mar" or "mai" can be ordinary words.
  w.months.forEach((m, i) => {
    s = s.replace(new RegExp(`(\\d{1,2})(?:er)?\\s+(?:de\\s+)?(?:${m})\\.?(?![\\p{L}\\p{M}])(?:\\s+(?:de\\s+)?(\\d{4}))?`, 'giu'), (_, d, y) => `${d} ${EN_MONTHS[i]}${y ? ` ${y}` : ''}`)
      .replace(new RegExp(`(?<![\\p{L}\\p{M}])(?:${m})\\.?\\s+(?:de\\s+)?(\\d{4})(?!\\d)`, 'giu'), (_, y) => `${EN_MONTHS[i]} ${y}`);
  });
  (['day', 'week', 'month', 'year'] as const).forEach((u) => {
    s = s.replace(new RegExp(`(\\d+)\\s*(?:${w[u]})(?![\\p{L}\\p{M}])`, 'giu'), `$1 ${u}s`);
  });
  if (lang === 'hi') {
    s = s.replace(/(\d+ (?:days|weeks|months|years)) (?:में|बाद|के अंदर|तक)(?![\p{L}\p{M}])/gu, '$1')
      .replace(/(\d{1,2} (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?: \d{4})?) (?:को|तक)(?![\p{L}\p{M}])/gu, '$1')
      .replace(/(?<!\d)(\d{1,2}) (?:तारीख )?(?:को|तक)(?![\p{L}\p{M}])/gu, 'on $1');
  }
  for (const [body, english] of w.phrases) s = s.replace(word(body), english);
  w.days.forEach((d, i) => { s = s.replace(word(`(?:el |le |am |na |no )?(?:${d})(?: को)?`), EN_DAYS[i]); });
  return s;
}

const kindCache = new Map<Lang, { kinds: [Kind, RegExp][]; shelf: [RegExp, number][] }>();
export function localKind(name: string, lang: Lang): { kind: Kind; shelf?: number } | null {
  const w = WORDS[lang];
  if (!w) return null;
  let c = kindCache.get(lang);
  if (!c) {
    const plain = (body: string) => new RegExp(word(body).source, 'iu'); // no "g": .test() must not remember a position
    c = { kinds: (Object.entries(w.kinds) as [Kind, string][]).map(([k, b]) => [k, plain(b)]), shelf: w.shelf.map(([n, b]) => [plain(b), n]) };
    kindCache.set(lang, c);
  }
  for (const [kind, re] of c.kinds) if (re.test(name)) return { kind };
  for (const [re, days] of c.shelf) if (re.test(name)) return { kind: 'food', shelf: days };
  return null;
}
