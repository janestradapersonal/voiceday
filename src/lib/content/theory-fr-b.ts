import type { TheoryCard } from "./theory";

/** Detailed theory for the French A2 and B1 lessons. **bold** = highlighted grammar. */
export const THEORY_FR_B: Record<string, TheoryCard[]> = {
  "fr-irreguliers": [
    {
      title: "pouvoir, vouloir, devoir",
      table: {
        head: ["", "pouvoir", "vouloir", "devoir"],
        rows: [["je", "**peux**", "**veux**", "**dois**"], ["tu", "peux", "veux", "dois"], ["il / elle", "**peut**", "**veut**", "**doit**"], ["nous", "pouvons", "voulons", "devons"], ["vous", "pouvez", "voulez", "devez"], ["ils / elles", "**peuvent**", "**veulent**", "**doivent**"]],
      },
    },
    {
      title: "+ infinitive",
      examples: ["Je **peux** t'aider. (puedo ayudarte)", "Tu **veux** sortir ?", "On **doit** partir à 8 heures.", "Vous **pouvez** répéter, s'il vous plaît ?"],
      tip: "devoir = tener que / deber. Je dois travailler = Tengo que trabajar.",
    },
    {
      title: "prendre and its family",
      table: { head: ["Person", "prendre"], rows: [["je / tu", "**prends**"], ["il / elle", "**prend**"], ["nous", "**prenons**"], ["vous", "**prenez**"], ["ils / elles", "**prennent**"]] },
      examples: ["**apprendre** = to learn: J'apprends le français.", "**comprendre** = to understand: Tu comprends ?", "prendre le bus / un café / une douche / une photo"],
    },
    {
      title: "-ir verbs like finir",
      table: { head: ["Person", "finir"], rows: [["je / tu", "fin**is**"], ["il", "fin**it**"], ["nous", "fin**issons**"], ["vous", "fin**issez**"], ["ils", "fin**issent**"]] },
      examples: ["choisir (to choose), réussir (to succeed), grandir (to grow up)"],
    },
    {
      title: "More essential irregulars",
      table: {
        head: ["Verb", "je", "nous", "ils"],
        rows: [["savoir (know facts)", "sais", "savons", "savent"], ["connaître (know people/places)", "connais", "connaissons", "connaissent"], ["dire (say)", "dis", "disons", "disent"], ["mettre (put)", "mets", "mettons", "mettent"], ["sortir (go out)", "sors", "sortons", "sortent"], ["dormir (sleep)", "dors", "dormons", "dorment"]],
      },
    },
  ],

  "fr-futur-proche": [
    {
      title: "Form",
      table: {
        head: ["Person", "aller", "+ infinitive"],
        rows: [["je", "vais", "manger"], ["tu", "vas", "partir"], ["il / elle / on", "va", "pleuvoir"], ["nous", "allons", "voyager"], ["vous", "allez", "voir"], ["ils / elles", "vont", "venir"]],
      },
    },
    {
      title: "When to use it",
      examples: ["Plans: **Je vais commencer** un cours de yoga.", "Something about to happen: Attention, **tu vas tomber** !", "Near future: **On va manger** dans dix minutes."],
      tip: "In everyday French it's the most common way to talk about the future.",
    },
    {
      title: "Negative and pronouns",
      examples: ["Je **ne vais pas** sortir ce soir.", "Je vais **le** faire demain. (pronoun before the infinitive)", "Tu vas **te** coucher tôt ?"],
    },
    {
      title: "Future time words",
      table: {
        head: ["French", "Meaning"],
        rows: [["tout à l'heure", "later today"], ["ce soir / demain matin", "tonight / tomorrow morning"], ["après-demain", "the day after tomorrow"], ["la semaine / l'année prochaine", "next week / year"], ["dans deux jours", "in two days"], ["bientôt", "soon"]],
      },
    },
  ],

  "fr-pc-avoir": [
    {
      title: "The form",
      table: {
        head: ["Person", "avoir", "participle"],
        rows: [["j'", "ai", "mangé"], ["tu", "as", "fini"], ["il / elle", "a", "vendu"], ["nous", "avons", "vu"], ["vous", "avez", "fait"], ["ils / elles", "ont", "pris"]],
      },
      tip: "It covers Spanish “comí” AND “he comido”: J'ai mangé.",
    },
    {
      title: "Regular participles",
      table: { head: ["Infinitive", "Participle", "Example"], rows: [["-er", "**-é**", "parler → parl**é**"], ["-ir", "**-i**", "finir → fin**i**"], ["-re", "**-u**", "attendre → attend**u**"]] },
    },
    {
      title: "Irregular participles",
      table: {
        head: ["Verb", "Participle", "Verb", "Participle"],
        rows: [["faire", "**fait**", "être", "**été**"], ["avoir", "**eu**", "voir", "**vu**"], ["prendre", "**pris**", "mettre", "**mis**"], ["dire", "**dit**", "écrire", "**écrit**"], ["lire", "**lu**", "boire", "**bu**"], ["pouvoir", "**pu**", "vouloir", "**voulu**"], ["savoir", "**su**", "ouvrir", "**ouvert**"]],
      },
    },
    {
      title: "Negative and questions",
      examples: ["Je **n'ai pas** compris.", "Tu **as vu** le match ?", "Est-ce que vous **avez** déjà **mangé** ?", "Je n'ai **jamais** vu la mer. (never)"],
    },
    {
      title: "Past time words",
      examples: ["**hier**, **avant-hier** (the day before yesterday)", "**la semaine dernière**, **l'année dernière**", "**il y a** deux jours (two days ago)", "**déjà** (already), **pas encore** (not yet)"],
    },
  ],

  "fr-pc-etre": [
    {
      title: "Verbs with être",
      body: "About 16 verbs of movement / change of state use être. Remember them as a house: you're **born**, you **arrive**, **enter**, **go up**, **stay**, **fall**, **go down**, **go out**, **leave**, **die**…",
      table: {
        head: ["Verb", "Participle", "Verb", "Participle"],
        rows: [["aller", "allé", "venir", "**venu**"], ["arriver", "arrivé", "partir", "parti"], ["entrer", "entré", "sortir", "sorti"], ["monter", "monté", "descendre", "descendu"], ["naître", "**né**", "mourir", "**mort**"], ["rester", "resté", "tomber", "tombé"], ["rentrer / retourner", "rentré", "devenir / revenir", "devenu"]],
      },
    },
    {
      title: "Agreement like an adjective",
      table: {
        head: ["Subject", "Example"],
        rows: [["il", "Il est part**i**."], ["elle", "Elle est part**ie**."], ["ils", "Ils sont part**is**."], ["elles", "Elles sont part**ies**."], ["je (a woman)", "Je suis part**ie**."], ["nous (mixed)", "Nous sommes part**is**."]],
      },
    },
    {
      title: "Reflexive verbs too",
      examples: ["Je **me suis** levé(e) tôt.", "Elle **s'est** couchée tard.", "Nous **nous sommes** amusés."],
    },
    {
      title: "Spanish trap",
      table: { head: ["✗", "✓"], rows: [["J'ai allé à Rome.", "Je **suis allé** à Rome."], ["Elle a venu.", "Elle **est venue**."], ["J'ai né en 1995.", "Je **suis né(e)** en 1995."]] },
    },
  ],

  "fr-pronominaux": [
    {
      title: "Reflexive pronouns",
      table: {
        head: ["Person", "Pronoun", "se laver"],
        rows: [["je", "**me / m'**", "je me lave"], ["tu", "**te / t'**", "tu te laves"], ["il / elle / on", "**se / s'**", "il se lave"], ["nous", "**nous**", "nous nous lavons"], ["vous", "**vous**", "vous vous lavez"], ["ils / elles", "**se / s'**", "ils se lavent"]],
      },
    },
    {
      title: "Daily routine verbs",
      table: {
        head: ["French", "Spanish"],
        rows: [["se réveiller", "despertarse"], ["se lever", "levantarse"], ["se doucher", "ducharse"], ["s'habiller", "vestirse"], ["se brosser les dents", "cepillarse los dientes"], ["se maquiller / se raser", "maquillarse / afeitarse"], ["se coucher", "acostarse"], ["s'endormir", "dormirse"]],
      },
    },
    {
      title: "Other common ones",
      examples: ["s'appeler (llamarse) · se promener (pasear)", "s'amuser (divertirse) · s'ennuyer (aburrirse)", "se dépêcher (darse prisa) · se reposer (descansar)", "s'entendre bien avec (llevarse bien con)"],
    },
    {
      title: "Negative, past, orders",
      examples: ["Je **ne me** lève **pas** tôt le dimanche.", "Elle **s'est** réveillée à 6 heures. (être!)", "Dépêche-**toi** ! · Asseyez-**vous**. (orders: pronoun after)", "Ne **te** dépêche pas."],
    },
  ],

  "fr-imparfait": [
    {
      title: "How to build it",
      body: "Take the **nous** form of the present, remove **-ons**, add the endings.",
      table: {
        head: ["Person", "Ending", "parler (nous parlons)", "finir (nous finissons)"],
        rows: [["je", "-ais", "parl**ais**", "finiss**ais**"], ["tu", "-ais", "parl**ais**", "finiss**ais**"], ["il / elle", "-ait", "parl**ait**", "finiss**ait**"], ["nous", "-ions", "parl**ions**", "finiss**ions**"], ["vous", "-iez", "parl**iez**", "finiss**iez**"], ["ils / elles", "-aient", "parl**aient**", "finiss**aient**"]],
      },
    },
    {
      title: "Only être is irregular",
      examples: ["j'**étais**, tu étais, il était, nous étions, vous étiez, ils étaient", "avoir → j'**avais** · faire → je **faisais** · aller → j'**allais**"],
    },
    {
      title: "Uses",
      examples: ["Habits: Le dimanche, on **allait** chez ma grand-mère.", "Descriptions: La maison **était** grande. Il **faisait** froid.", "Feelings / states: J'**avais** peur. J'**étais** fatigué.", "Ongoing action: Je **dormais** quand…"],
    },
    {
      title: "Signal words",
      examples: ["avant (before) · autrefois (in the old days)", "quand j'étais petit(e) · à cette époque", "tous les jours · le samedi · souvent · toujours"],
      tip: "Polite trick: « Je **voulais** vous demander… » sounds softer than « je veux ».",
    },
  ],

  "fr-pc-imparfait": [
    {
      title: "The big difference",
      table: {
        head: ["Imparfait", "Passé composé"],
        rows: [["background, description", "events, actions"], ["what was going on", "what happened"], ["habits", "one time / a number of times"], ["Il **pleuvait**.", "Il **a plu** toute la journée."], ["Je **lisais**…", "…quand tu **es arrivé**."]],
      },
    },
    {
      title: "Use your Spanish",
      table: {
        head: ["Spanish", "French"],
        rows: [["llovía / estaba lloviendo", "il pleuvait (imparfait)"], ["llovió / ha llovido", "il a plu (passé composé)"], ["era / estaba", "c'était / j'étais"], ["fue / estuvo", "ça a été / j'ai été"]],
      },
      tip: "If Spanish uses -aba / -ía → imparfait. If Spanish uses the indefinido or “he + -ado” → passé composé.",
    },
    {
      title: "Story signals",
      table: { head: ["→ Imparfait", "→ Passé composé"], rows: [["pendant que (while)", "soudain (suddenly)"], ["d'habitude (usually)", "tout à coup (all of a sudden)"], ["tous les jours", "un jour, ce jour-là"], ["à cette époque", "hier, à 8 heures"]] },
    },
    {
      title: "Example story",
      examples: ["C'**était** un samedi. Il **faisait** beau et je **me promenais**.", "Tout à coup, j'**ai vu** un vieil ami. Il **a crié** mon nom.", "On **a pris** un café et on **a parlé** pendant deux heures."],
    },
  ],

  "fr-pronoms": [
    {
      title: "Direct object: le, la, les",
      body: "Replace a thing or person that comes right after the verb (no à).",
      examples: ["Je vois **Marie** → Je **la** vois.", "Tu as **le billet** ? → Tu **l'**as ?", "Il aime **ses chats** → Il **les** aime.", "Elle **me / te / nous / vous** regarde."],
    },
    {
      title: "Indirect: lui, leur",
      body: "Replace **à + person**: parler à, téléphoner à, donner à, dire à, demander à.",
      examples: ["Je parle **à Paul** → Je **lui** parle.", "J'écris **à mes parents** → Je **leur** écris.", "Tu **me** donnes ton numéro ?"],
      tip: "lui is both him AND her (to him / to her).",
    },
    {
      title: "y and en",
      table: {
        head: ["Pronoun", "Replaces", "Example"],
        rows: [["**y**", "à + place / thing", "Tu vas **à Paris** ? → J'**y** vais."], ["**y**", "à + idea", "Tu penses **à ton examen** ? → J'**y** pense."], ["**en**", "du / de la / des + noun", "Tu veux **du thé** ? → J'**en** veux."], ["**en**", "a quantity", "Tu as **deux frères** ? → J'**en** ai deux."], ["**en**", "de + place", "Tu viens **de Lyon** ? → J'**en** viens."]],
      },
    },
    {
      title: "Where do they go?",
      table: {
        head: ["Tense", "Position", "Example"],
        rows: [["present", "before the verb", "Je **le** vois."], ["negative", "ne + pronoun + verb + pas", "Je **ne le** vois **pas**."], ["passé composé", "before avoir / être", "Je **l'**ai vu."], ["+ infinitive", "before the infinitive", "Je vais **le** voir."], ["positive order", "after, with a dash", "Regarde-**le** ! Donne-**moi** ça."]],
      },
    },
    {
      title: "Agreement in the past",
      body: "With avoir, the participle agrees with a direct pronoun placed BEFORE it.",
      examples: ["Les clés ? Je **les** ai trouvé**es**.", "Ta sœur ? Je **l'**ai vu**e** hier."],
    },
  ],

  "fr-comparatifs": [
    {
      title: "Comparing adjectives",
      table: {
        head: ["", "Form", "Example"],
        rows: [["+", "**plus** … **que**", "Il est **plus** grand **que** moi."], ["−", "**moins** … **que**", "C'est **moins** cher **que** Paris."], ["=", "**aussi** … **que**", "Elle est **aussi** drôle **que** sa mère."]],
      },
      tip: "After que, use moi, toi, lui, elle, nous, vous, eux: plus grand que **moi** (not que je).",
    },
    {
      title: "Comparing nouns and verbs",
      examples: ["**plus de** / **moins de** / **autant de** + noun: J'ai **plus de** travail **que** toi.", "verb + **plus / moins / autant**: Il travaille **plus que** moi.", "Il mange **autant que** son frère."],
    },
    {
      title: "Superlative",
      examples: ["**le plus** / **la plus** / **les plus** + adjective: C'est **la plus** belle plage.", "After the noun: la ville **la plus** chère **de** France", "**le moins** cher · **le mieux** (the best way) · **le plus** (the most)"],
      tip: "“de” after a superlative: le plus grand **de** l'équipe (not dans).",
    },
    {
      title: "Irregular forms",
      table: {
        head: ["", "Comparative", "Superlative"],
        rows: [["bon (adj.)", "**meilleur(e)**", "le / la **meilleur(e)**"], ["bien (adv.)", "**mieux**", "le **mieux**"], ["mauvais", "**pire** / plus mauvais", "le **pire**"]],
      },
      examples: ["Ce gâteau est **meilleur**. (adjective)", "Tu chantes **mieux** que moi. (adverb)"],
    },
  ],

  "fr-futur": [
    {
      title: "Regular future",
      table: {
        head: ["Person", "Ending", "parler", "prendre"],
        rows: [["je", "-ai", "parler**ai**", "prendr**ai**"], ["tu", "-as", "parler**as**", "prendr**as**"], ["il / elle", "-a", "parler**a**", "prendr**a**"], ["nous", "-ons", "parler**ons**", "prendr**ons**"], ["vous", "-ez", "parler**ez**", "prendr**ez**"], ["ils / elles", "-ont", "parler**ont**", "prendr**ont**"]],
      },
      tip: "The endings are the present of avoir: ai, as, a, (av)ons, (av)ez, ont.",
    },
    {
      title: "Irregular stems",
      table: {
        head: ["Verb", "Stem", "Verb", "Stem"],
        rows: [["être", "**ser-**", "avoir", "**aur-**"], ["aller", "**ir-**", "faire", "**fer-**"], ["pouvoir", "**pourr-**", "vouloir", "**voudr-**"], ["devoir", "**devr-**", "savoir", "**saur-**"], ["venir", "**viendr-**", "voir", "**verr-**"], ["envoyer", "**enverr-**", "il faut", "**il faudra**"]],
      },
    },
    {
      title: "futur simple or aller + infinitive?",
      table: {
        head: ["aller + infinitive", "futur simple"],
        rows: [["near, planned, spoken", "further, predictions, promises, written"], ["Je **vais partir** dans 5 minutes.", "Un jour, je **partirai** en Asie."], ["", "Je te **rappellerai**, promis."]],
      },
    },
    {
      title: "Quand + future",
      body: "When it's about the future, French uses the future after **quand**, **dès que** (as soon as), **lorsque**.",
      examples: ["**Quand je serai** à Paris, je t'appellerai. (Cuando esté…)", "**Dès que** tu **arriveras**, on mangera.", "But with si: **Si** tu **viens**, on ira au cinéma. (si + present)"],
    },
  ],

  "fr-conditionnel": [
    {
      title: "Form: future stem + imparfait endings",
      table: {
        head: ["Person", "aimer", "être", "avoir"],
        rows: [["je", "aimer**ais**", "ser**ais**", "aur**ais**"], ["tu", "aimer**ais**", "ser**ais**", "aur**ais**"], ["il / elle", "aimer**ait**", "ser**ait**", "aur**ait**"], ["nous", "aimer**ions**", "ser**ions**", "aur**ions**"], ["vous", "aimer**iez**", "ser**iez**", "aur**iez**"], ["ils / elles", "aimer**aient**", "ser**aient**", "aur**aient**"]],
      },
    },
    {
      title: "Uses",
      examples: ["Politeness: **Je voudrais** un café. **Pourriez-vous** m'aider ?", "Wishes: **J'aimerais** vivre à la mer.", "Advice: **Tu devrais** dormir. **Il faudrait** partir.", "Imaginary: Avec plus d'argent, **je voyagerais**."],
    },
    {
      title: "Si + imparfait → conditionnel",
      table: {
        head: ["Type", "Form", "Example"],
        rows: [["Real", "si + présent → futur", "Si tu viens, on **ira** au cinéma."], ["Imaginary", "si + imparfait → conditionnel", "Si j'**étais** riche, j'**achèterais** une île."], ["Advice", "Si j'étais toi, …", "Si j'étais toi, je l'**appellerais**."]],
      },
      tip: "Spanish “si tuviera… compraría” = « si j'avais… j'achèterais ». Never conditionnel after si!",
    },
    {
      title: "Past conditional (bonus)",
      body: "**aurais / serais + participle** = would have…",
      examples: ["J'**aurais aimé** venir. (Me habría gustado venir)", "Si tu m'avais appelé, je **serais venu**."],
    },
  ],

  "fr-relatifs": [
    {
      title: "qui or que?",
      table: {
        head: ["Pronoun", "Role", "Example"],
        rows: [["**qui**", "subject → a verb follows", "Le garçon **qui parle** est mon frère."], ["**que / qu'**", "object → a subject follows", "Le garçon **que tu vois** est mon frère."]],
      },
      tip: "qui never becomes qu'. que becomes qu' before a vowel: le film **qu'il** regarde.",
    },
    {
      title: "où = where AND when",
      examples: ["La ville **où** j'habite. (place)", "Le jour **où** je t'ai rencontré. (time — Spanish “en que”)", "L'année **où** je suis né."],
    },
    {
      title: "dont = of which / whose / about which",
      body: "Use **dont** with verbs and expressions that take **de**: parler de, avoir besoin de, avoir peur de, être fier de.",
      examples: ["Le livre **dont** je parle. (parler de)", "C'est l'outil **dont** j'ai besoin. (avoir besoin de)", "Une amie **dont** le père est pilote. (whose)"],
    },
    {
      title: "ce qui / ce que = lo que",
      examples: ["**Ce qui** m'intéresse, c'est l'histoire. (subject)", "**Ce que** je veux, c'est dormir. (object)", "Dis-moi **ce que** tu penses.", "Je ne sais pas **ce qui** se passe."],
    },
    {
      title: "After a preposition: lequel",
      body: "With prepositions use **qui** for people and **lequel / laquelle** for things.",
      examples: ["La personne **avec qui** je travaille.", "La table **sur laquelle** il y a mes clés.", "Le projet **auquel** je pense. (à + lequel)"],
    },
  ],

  "fr-subjonctif": [
    {
      title: "How to form it",
      body: "Take **ils** present, remove **-ent**, add **-e, -es, -e, -ions, -iez, -ent**.",
      table: {
        head: ["Person", "parler (ils parlent)", "finir (ils finissent)", "prendre (ils prennent)"],
        rows: [["que je", "parl**e**", "finiss**e**", "prenn**e**"], ["que tu", "parl**es**", "finiss**es**", "prenn**es**"], ["qu'il", "parl**e**", "finiss**e**", "prenn**e**"], ["que nous", "parl**ions**", "finiss**ions**", "pren**ions**"], ["que vous", "parl**iez**", "finiss**iez**", "pren**iez**"], ["qu'ils", "parl**ent**", "finiss**ent**", "prenn**ent**"]],
      },
    },
    {
      title: "Irregular ones",
      table: {
        head: ["Verb", "que je", "que nous"],
        rows: [["être", "**sois**", "soyons"], ["avoir", "**aie**", "ayons"], ["aller", "**aille**", "allions"], ["faire", "**fasse**", "fassions"], ["pouvoir", "**puisse**", "puissions"], ["savoir", "**sache**", "sachions"], ["vouloir", "**veuille**", "voulions"]],
      },
    },
    {
      title: "When to use it",
      table: {
        head: ["Trigger", "Example"],
        rows: [["necessity: il faut que", "Il faut que tu **partes**."], ["wish: je veux / j'aimerais que", "Je veux que tu **viennes**."], ["feeling: je suis content(e) / triste que", "Je suis triste que tu **sois** malade."], ["doubt: je doute que", "Je doute qu'il **ait** raison."], ["conjunctions: pour que, bien que, avant que", "Je parle lentement **pour que** tu **comprennes**."]],
      },
    },
    {
      title: "Not after these",
      body: "**Je pense que / je crois que / je suis sûr que / espérer que** → indicative (normal tense).",
      examples: ["Je pense qu'il **est** là. (not soit)", "J'espère que tu **vas** bien.", "But negative: Je ne pense pas qu'il **soit** là."],
      tip: "Spanish uses subjunctive after “espero que”. French doesn't: J'espère que tu **viendras**.",
    },
  ],
};
