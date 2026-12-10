/**
 * Curated French library (Spanish translations). Used for the daily words and the
 * mistake checks when AI is not configured or fails, for learners of French.
 */
import type { DailyExpression, DailyMistake, DailyWord } from "../types";

type W = Omit<DailyWord, "translationLanguage">;
type E = Omit<DailyExpression, "translationLanguage">;

export const WORDS_FR: W[] = [
  { term: "fatigué(e)", level: "A1", partOfSpeech: "adjective", meaning: "Needing rest or sleep.", translation: "cansado/a", example: "Je suis très fatigué ce soir.", exampleTranslation: "Estoy muy cansado esta noche.", pronunciation: "/fa.ti.ɡe/ · fa-ti-GUÉ", category: "feelings" },
  { term: "le petit-déjeuner", level: "A1", partOfSpeech: "noun", meaning: "The first meal of the day.", translation: "el desayuno", example: "Je prends le petit-déjeuner à sept heures.", exampleTranslation: "Desayuno a las siete.", pronunciation: "/pə.ti de.ʒœ.ne/ · pe-TI dé-jeu-NÉ", category: "food" },
  { term: "demain", level: "A1", partOfSpeech: "adverb", meaning: "The day after today.", translation: "mañana", example: "Demain, je vais à la plage.", exampleTranslation: "Mañana voy a la playa.", pronunciation: "/də.mɛ̃/ · de-MAN (nasal)", category: "time" },
  { term: "un(e) ami(e)", level: "A1", partOfSpeech: "noun", meaning: "A person you like and know well.", translation: "un amigo / una amiga", example: "J'ai dîné avec une amie.", exampleTranslation: "He cenado con una amiga.", pronunciation: "/a.mi/ · a-MI", category: "people" },
  { term: "occupé(e)", level: "A2", partOfSpeech: "adjective", meaning: "Having a lot to do.", translation: "ocupado/a", example: "Aujourd'hui, j'étais très occupé au travail.", exampleTranslation: "Hoy he estado muy ocupado en el trabajo.", pronunciation: "/ɔ.ky.pe/ · o-ku-PÉ", category: "daily life" },
  { term: "le temps", level: "A2", partOfSpeech: "noun", meaning: "Time — and also the weather.", translation: "el tiempo", example: "Quel temps fait-il ? Je n'ai pas le temps.", exampleTranslation: "¿Qué tiempo hace? No tengo tiempo.", pronunciation: "/tɑ̃/ · TAN (nasal)", category: "daily life" },
  { term: "se reposer", level: "A2", partOfSpeech: "verb", meaning: "To rest, to relax.", translation: "descansar", example: "Ce week-end, je vais me reposer.", exampleTranslation: "Este fin de semana voy a descansar.", pronunciation: "/sə ʁə.po.ze/ · se re-po-ZÉ", category: "daily life" },
  { term: "ennuyeux / ennuyeuse", level: "A2", partOfSpeech: "adjective", meaning: "Not interesting.", translation: "aburrido/a (que aburre)", example: "La réunion était super ennuyeuse.", exampleTranslation: "La reunión fue súper aburrida.", pronunciation: "/ɑ̃.nɥi.jø/ · an-nui-YEU", category: "feelings" },
  { term: "réussir", level: "B1", partOfSpeech: "verb", meaning: "To succeed, to pass (an exam).", translation: "conseguir / aprobar", example: "J'ai réussi mon examen !", exampleTranslation: "¡He aprobado mi examen!", pronunciation: "/ʁe.y.siʁ/ · ré-u-SIR", category: "goals" },
  { term: "épuisé(e)", level: "B1", partOfSpeech: "adjective", meaning: "Extremely tired.", translation: "agotado/a", example: "Après le voyage, j'étais épuisé.", exampleTranslation: "Después del viaje estaba agotado.", pronunciation: "/e.pɥi.ze/ · é-pui-ZÉ", category: "feelings" },
  { term: "le boulot", level: "B1", partOfSpeech: "noun (informal)", meaning: "Work, job (spoken French).", translation: "el curro", example: "J'ai trop de boulot cette semaine.", exampleTranslation: "Tengo demasiado curro esta semana.", pronunciation: "/bu.lo/ · bu-LO", category: "work" },
  { term: "reconnaissant(e)", level: "B1", partOfSpeech: "adjective", meaning: "Thankful.", translation: "agradecido/a", example: "Je suis reconnaissant pour ton aide.", exampleTranslation: "Te estoy agradecido por tu ayuda.", pronunciation: "/ʁə.kɔ.nɛ.sɑ̃/ · re-co-nè-SAN", category: "feelings" },
  { term: "débordé(e)", level: "B2", partOfSpeech: "adjective", meaning: "Overwhelmed with work.", translation: "desbordado/a, agobiado/a", example: "Je suis complètement débordé en ce moment.", exampleTranslation: "Estoy completamente desbordado en este momento.", pronunciation: "/de.bɔʁ.de/ · dé-bor-DÉ", category: "work" },
];

export const EXPRESSIONS_FR: E[] = [
  { term: "ça va ?", level: "A1", meaning: "How are you? / Is it OK?", translation: "¿qué tal? / ¿va bien?", example: "Salut Marie, ça va ?", exampleTranslation: "Hola Marie, ¿qué tal?", pronunciation: "/sa va/ · sa VA", category: "conversation" },
  { term: "il fait beau", level: "A1", meaning: "The weather is nice.", translation: "hace buen tiempo", example: "Il fait beau, on va au parc ?", exampleTranslation: "Hace buen tiempo, ¿vamos al parque?", pronunciation: "/il fɛ bo/ · il fè BO", category: "daily life" },
  { term: "avoir envie de", level: "A2", meaning: "To feel like (doing) something.", translation: "tener ganas de", example: "J'ai envie de manger une pizza.", exampleTranslation: "Tengo ganas de comer una pizza.", pronunciation: "/a.vwaʁ ɑ̃.vi də/ · a-VUAR an-VI de", category: "feelings" },
  { term: "faire la grasse matinée", level: "A2", meaning: "To sleep in late.", translation: "quedarse durmiendo hasta tarde", example: "Dimanche, j'ai fait la grasse matinée.", exampleTranslation: "El domingo me quedé durmiendo hasta tarde.", pronunciation: "/ɡʁas ma.ti.ne/ · GRASS ma-ti-NÉ", category: "daily life" },
  { term: "ce n'est pas grave", level: "A2", meaning: "It doesn't matter; no problem.", translation: "no pasa nada", example: "J'ai oublié le pain. — Ce n'est pas grave !", exampleTranslation: "He olvidado el pan. —¡No pasa nada!", pronunciation: "/sə nɛ pa ɡʁav/ · se nè pa GRAV", category: "conversation" },
  { term: "avoir du mal à", level: "B1", meaning: "To find it hard to.", translation: "costarle a uno", example: "J'ai du mal à me lever le matin.", exampleTranslation: "Me cuesta levantarme por la mañana.", pronunciation: "/a.vwaʁ dy mal a/ · a-VUAR du MAL a", category: "daily life" },
  { term: "en avoir marre", level: "B1", meaning: "To be fed up.", translation: "estar harto/a", example: "J'en ai marre de la pluie !", exampleTranslation: "¡Estoy harto de la lluvia!", pronunciation: "/ɑ̃.n‿a.vwaʁ maʁ/ · an-na-VUAR MAR", category: "feelings" },
  { term: "se rendre compte", level: "B2", meaning: "To realise.", translation: "darse cuenta", example: "Je me suis rendu compte que j'avais oublié mes clés.", exampleTranslation: "Me di cuenta de que había olvidado las llaves.", pronunciation: "/sə ʁɑ̃dʁ kɔ̃t/ · se RANDR CONT", category: "conversation" },
];

export const MISTAKES_FR: DailyMistake[] = [
  { title: "J'ai 25 ans (not je suis)", incorrect: "Je suis 25 ans.", correct: "J'ai 25 ans.", explanation: "Like in Spanish, age uses avoir: j'ai 25 ans.", example: "Ma sœur a trente ans.", exampleTranslation: "Mi hermana tiene treinta años.", category: "verb_forms" },
  { title: "Je suis allé (not j'ai allé)", incorrect: "Hier, j'ai allé au cinéma.", correct: "Hier, je suis allé au cinéma.", explanation: "Movement verbs (aller, venir, partir, arriver…) use être in the passé composé.", example: "Elle est partie à huit heures.", exampleTranslation: "Se fue a las ocho.", category: "past_tense" },
  { title: "Au (not à le)", incorrect: "Je vais à le parc.", correct: "Je vais au parc.", explanation: "à + le always becomes au, and de + le becomes du.", example: "Je reviens du marché.", exampleTranslation: "Vuelvo del mercado.", category: "prepositions" },
  { title: "Je ne mange pas de viande", incorrect: "Je ne mange pas de la viande.", correct: "Je ne mange pas de viande.", explanation: "After a negative, du / de la / des become de.", example: "Il n'a pas d'enfants.", exampleTranslation: "No tiene hijos.", category: "articles" },
  { title: "Le lait (masculine!)", incorrect: "La lait est froide.", correct: "Le lait est froid.", explanation: "Many genders differ from Spanish: le lait, la voiture, la mer, le nez.", example: "J'achète du lait et une voiture… en jouet !", exampleTranslation: "Compro leche y un coche… ¡de juguete!", category: "articles" },
  { title: "Je mange (not je suis mangeant)", incorrect: "Je suis mangeant.", correct: "Je mange. / Je suis en train de manger.", explanation: "French uses the simple present for “estoy comiendo”, or être en train de + infinitive.", example: "Je travaille, je te rappelle !", exampleTranslation: "Estoy trabajando, ¡te llamo luego!", category: "verb_forms" },
  { title: "Si j'avais (not si j'aurais)", incorrect: "Si j'aurais le temps, je viendrais.", correct: "Si j'avais le temps, je viendrais.", explanation: "After si use the imparfait, never the conditional.", example: "Si j'étais riche, je voyagerais.", exampleTranslation: "Si fuera rico, viajaría.", category: "verb_forms" },
  { title: "Son amie / sa voiture", incorrect: "Marie aime sa père.", correct: "Marie aime son père.", explanation: "son / sa agrees with the thing owned, not with the owner.", example: "Paul adore sa grand-mère.", exampleTranslation: "Paul adora a su abuela.", category: "pronouns" },
];
