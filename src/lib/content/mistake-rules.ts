/**
 * Mistake TYPES. Every correction gets one rule, so "he play" and "she sing" are the same
 * mistake (third_person_s) counted twice — not two different mistakes. Used by My mistakes.
 */
export type MistakeRule = { id: string; label: string; wrong: string; right: string };

export const RULES_EN: MistakeRule[] = [
  { id: "third_person_s", label: "Missing -s with he / she / it", wrong: "he play", right: "he plays" },
  { id: "his_her", label: "His / her (possessives)", wrong: "my sister and his friend", right: "my sister and her friend" },
  { id: "past_simple_irregular", label: "Irregular past verbs", wrong: "I goed", right: "I went" },
  { id: "past_simple_missing", label: "Present instead of past", wrong: "yesterday I go", right: "yesterday I went" },
  { id: "present_continuous", label: "Simple vs continuous (-ing)", wrong: "I am work every day", right: "I work every day" },
  { id: "present_perfect", label: "Present perfect (have + past participle)", wrong: "I live here since 2020", right: "I have lived here since 2020" },
  { id: "future_forms", label: "Future (will / going to)", wrong: "tomorrow I go to visit", right: "tomorrow I'm going to visit" },
  { id: "do_does_questions", label: "Questions and negatives with do / does / did", wrong: "you like it?", right: "do you like it?" },
  { id: "to_be", label: "Verb to be (am / is / are)", wrong: "I have 20 years", right: "I am 20" },
  { id: "missing_subject", label: "Missing subject (it / there)", wrong: "is raining", right: "it is raining" },
  { id: "there_is_are", label: "There is / there are", wrong: "there is many people", right: "there are many people" },
  { id: "articles_a_an", label: "a / an", wrong: "a apple", right: "an apple" },
  { id: "articles_the", label: "the / no article", wrong: "the life is hard", right: "life is hard" },
  { id: "plural_s", label: "Plural -s", wrong: "two book", right: "two books" },
  { id: "uncountable", label: "Uncountable nouns", wrong: "informations", right: "information" },
  { id: "much_many", label: "much / many / a lot of", wrong: "many money", right: "a lot of money" },
  { id: "prep_time", label: "Prepositions of time (in / on / at)", wrong: "in Monday", right: "on Monday" },
  { id: "prep_place", label: "Prepositions of place (in / on / at / to)", wrong: "I went at home", right: "I went home" },
  { id: "prep_verb", label: "Verb + preposition", wrong: "depend of", right: "depend on" },
  { id: "infinitive_gerund", label: "to + verb or verb-ing", wrong: "I enjoy to swim", right: "I enjoy swimming" },
  { id: "modal_verbs", label: "Modals (can / must / should + verb)", wrong: "I can to go", right: "I can go" },
  { id: "comparatives", label: "Comparatives & superlatives", wrong: "more big", right: "bigger" },
  { id: "adjective_order", label: "Adjective before the noun", wrong: "a car red", right: "a red car" },
  { id: "word_order", label: "Word order", wrong: "I like very much football", right: "I like football very much" },
  { id: "question_order", label: "Question word order", wrong: "where you live?", right: "where do you live?" },
  { id: "pronoun_object", label: "Pronouns (I / me, he / him…)", wrong: "she called I", right: "she called me" },
  { id: "make_do", label: "make vs do", wrong: "do a mistake", right: "make a mistake" },
  { id: "false_friends", label: "False friends (Spanish-looking words)", wrong: "actually (= now)", right: "currently" },
  { id: "word_choice", label: "Wrong word", wrong: "I learned him English", right: "I taught him English" },
  { id: "spelling_form", label: "Wrong form of the word", wrong: "I am boring (= bored)", right: "I am bored" },
  { id: "naturalness", label: "Correct, but not natural", wrong: "before having dinner", right: "before dinner" },
];

export const RULES_FR: MistakeRule[] = [
  { id: "fr_gender", label: "Masculin / féminin (le / la, un / une)", wrong: "le maison", right: "la maison" },
  { id: "fr_agreement_adj", label: "Accord de l'adjectif", wrong: "une voiture noir", right: "une voiture noire" },
  { id: "fr_verb_conjugation", label: "Conjugaison au présent", wrong: "nous mange", right: "nous mangeons" },
  { id: "fr_passe_compose_aux", label: "Passé composé : avoir ou être", wrong: "j'ai allé", right: "je suis allé" },
  { id: "fr_participle", label: "Participe passé", wrong: "j'ai prendu", right: "j'ai pris" },
  { id: "fr_participle_agreement", label: "Accord du participe (avec être)", wrong: "elle est allé", right: "elle est allée" },
  { id: "fr_imparfait", label: "Imparfait vs passé composé", wrong: "quand j'ai été petit", right: "quand j'étais petit" },
  { id: "fr_future", label: "Futur (aller + infinitif / futur simple)", wrong: "demain je vais à visiter", right: "demain je vais visiter" },
  { id: "fr_negation", label: "Négation (ne … pas)", wrong: "je pas aime", right: "je n'aime pas" },
  { id: "fr_articles", label: "Articles (le / un / du / de)", wrong: "je mange le pain chaque jour", right: "je mange du pain" },
  { id: "fr_partitive_de", label: "de après une négation ou quantité", wrong: "je n'ai pas du pain", right: "je n'ai pas de pain" },
  { id: "fr_contraction", label: "à le → au, de le → du", wrong: "je vais à le cinéma", right: "je vais au cinéma" },
  { id: "fr_elision", label: "Élision (je → j', le → l')", wrong: "je ai", right: "j'ai" },
  { id: "fr_prepositions", label: "Prépositions (à / en / dans / chez)", wrong: "je vais en Paris", right: "je vais à Paris" },
  { id: "fr_pronouns", label: "Pronoms (le / lui / y / en)", wrong: "je parle à lui", right: "je lui parle" },
  { id: "fr_possessives", label: "Possessifs (mon / ma / mes)", wrong: "ma ami", right: "mon amie" },
  { id: "fr_questions", label: "Questions", wrong: "où tu habites ?", right: "où est-ce que tu habites ?" },
  { id: "fr_word_order", label: "Ordre des mots", wrong: "une rouge voiture", right: "une voiture rouge" },
  { id: "fr_false_friends", label: "Faux amis / mot espagnol", wrong: "je suis embarrassée (= enceinte)", right: "je suis enceinte" },
  { id: "fr_word_choice", label: "Mauvais mot", wrong: "j'ai 20 ans de âge", right: "j'ai 20 ans" },
  { id: "fr_naturalness", label: "Correct, mais pas naturel", wrong: "je suis en train de manger maintenant", right: "je mange" },
];

export const ALL_RULES = [...RULES_EN, ...RULES_FR];
export const RULE_IDS = [...ALL_RULES.map((r) => r.id), "other"];
export const ruleFor = (id: string | null | undefined) => ALL_RULES.find((r) => r.id === id);
export const rulesFor = (lang: string | null | undefined) => (lang === "fr" ? RULES_FR : RULES_EN);
