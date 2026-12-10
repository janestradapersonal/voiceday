import type { TheoryCard } from "./theory";

/** Detailed theory for the French A1 lessons. **bold** = highlighted grammar. */
export const THEORY_FR_A1: Record<string, TheoryCard[]> = {
  "fr-bonjour": [
    {
      title: "Hello and goodbye",
      table: {
        head: ["French", "When", "Spanish"],
        rows: [["**Bonjour**", "all day, everyone", "hola / buenos días / buenas tardes"], ["**Bonsoir**", "from about 6 p.m.", "buenas noches (al llegar)"], ["**Salut**", "friends only", "hola / chao"], ["**Au revoir**", "goodbye, everyone", "adiós"], ["**Bonne nuit**", "before bed", "buenas noches (al irse a dormir)"], ["**À demain / À bientôt**", "see you…", "hasta mañana / hasta pronto"]],
      },
      tip: "In France you always say bonjour when you enter a shop, a lift or a doctor's waiting room. Not saying it is rude!",
    },
    {
      title: "tu or vous?",
      body: "**tu** = a friend, family, a child, someone your age in a relaxed place. **vous** = a stranger, a client, your boss, an older person — and ALWAYS for several people.",
      examples: ["**Tu** es prêt, Marc ? (friend)", "**Vous** êtes madame Martin ? (formal)", "Les enfants, **vous** venez ? (plural)"],
      tip: "Not sure? Use vous. The other person will say « On peut se tutoyer ! » if they want tu.",
    },
    {
      title: "Your name",
      table: {
        head: ["Question", "Answer"],
        rows: [["Comment **tu t'appelles** ? (friendly)", "**Je m'appelle** Léa."], ["Comment **vous vous appelez** ? (formal)", "**Je m'appelle** Hugo Martin."], ["Tu t'appelles comment ? (very spoken)", "Moi, c'est Léa."]],
      },
    },
    {
      title: "How are you?",
      examples: ["**Ça va ?** — **Ça va bien**, merci. Et toi ?", "**Comment allez-vous ?** — **Très bien**, merci. Et vous ?", "**Ça va ?** — Bof… pas terrible. (meh, not great)"],
      tip: "Bises: friends greet with 1 to 4 kisses on the cheeks depending on the region. Colleagues usually shake hands.",
    },
    {
      title: "Polite words",
      table: {
        head: ["French", "Meaning"],
        rows: [["s'il **te** plaît / s'il **vous** plaît", "please (tu / vous)"], ["merci (beaucoup)", "thank you (very much)"], ["de rien / je vous en prie", "you're welcome"], ["pardon / excusez-moi", "sorry / excuse me"], ["enchanté(e)", "nice to meet you"]],
      },
    },
  ],

  "fr-sons": [
    {
      title: "Silent letters",
      body: "Most final consonants are **not pronounced**: peti(t), Pari(s), gran(d), vou(s), ils parl(ent). Exceptions: often **c, r, f, l** are pronounced (think CaReFuL): sac, bonjour, neuf, avril.",
      examples: ["le**s** chat**s** = “le cha”", "ils mange**nt** = “il manj”", "un éléphan**t** = “un elefan”"],
    },
    {
      title: "The vowels Spanish doesn't have",
      table: {
        head: ["Letters", "Sound", "Examples"],
        rows: [["**u**", "lips like a kiss + say “i”", "tu, rue, salut"], ["**ou**", "Spanish u", "vous, nous, rouge"], ["**eu / œu**", "lips round + say “e”", "deux, peu, sœur"], ["**oi**", "“ua”", "moi, trois, voiture"], ["**au / eau**", "“o”", "eau, beau, chaud"], ["**ai / è / ê**", "open “e”", "mais, père, fête"], ["**é / -er / -ez**", "closed “e”", "été, parler, vous parlez"]],
      },
    },
    {
      title: "Nasal sounds",
      body: "When a vowel + **n / m** ends a syllable, you don't say the n: the sound goes through your nose.",
      table: { head: ["Letters", "Examples"], rows: [["**an / en / am / em**", "France, enfant, temps"], ["**on / om**", "bon, nom, maison"], ["**in / ain / ein / un**", "vin, pain, plein, un"]] },
      tip: "Compare: bon (nasal) vs bonne (the n is pronounced because an e follows).",
    },
    {
      title: "Linking: la liaison",
      body: "A silent final consonant is pronounced when the next word starts with a vowel. **s / x → z**, **t / d → t**, **n → n**.",
      examples: ["les‿amis = “le-za-mi”", "vous‿êtes = “vou-zet”", "un‿ami = “un-na-mi”", "c'est‿important = “sé-tim-por-tan”"],
    },
    {
      title: "Other letters",
      table: {
        head: ["Letter", "Rule", "Example"],
        rows: [["**h**", "always silent", "l'hôtel = “lotel”"], ["**r**", "in the throat, like a soft Spanish j", "rouge, Paris"], ["**j / ge / gi**", "like the s in “measure”", "je, rouge, girafe"], ["**ch**", "“sh”", "chat, chocolat"], ["**gn**", "Spanish ñ", "montagne, champagne"], ["**ç**", "s", "ça, français"], ["**qu**", "k", "qui, quatre"]],
      },
    },
  ],

  "fr-etre": [
    {
      title: "être = ser AND estar",
      table: {
        head: ["Person", "être", "Example"],
        rows: [["je", "**suis**", "Je suis étudiant."], ["tu", "**es**", "Tu es fatigué ?"], ["il / elle / on", "**est**", "Elle est à Paris."], ["nous", "**sommes**", "Nous sommes amis."], ["vous", "**êtes**", "Vous êtes français ?"], ["ils / elles", "**sont**", "Ils sont en retard."]],
      },
      tip: "**on** = we (very common in speaking) and uses the il form: On est contents !",
    },
    {
      title: "Negative: ne … pas",
      body: "Put **ne** before the verb and **pas** after. ne → **n'** before a vowel.",
      examples: ["Je **ne** suis **pas** malade.", "Elle **n'**est **pas** là.", "Nous **ne** sommes **pas** pressés."],
      tip: "In spoken French, people often drop ne: « Je suis pas fatigué ». Write it with ne!",
    },
    {
      title: "Nationalities",
      body: "Nationalities are adjectives: **no capital letter** and they agree.",
      table: {
        head: ["Masculine", "Feminine"],
        rows: [["espagnol", "espagnol**e**"], ["français", "français**e**"], ["italien", "italien**ne**"], ["anglais", "anglais**e**"], ["belge, suisse", "belge, suisse (no change)"]],
      },
    },
    {
      title: "Jobs: no article",
      examples: ["Je suis **médecin**. (not un médecin)", "Elle est **professeure**.", "Il est **ingénieur**."],
      tip: "But with an adjective you need c'est + article: **C'est un** très bon médecin.",
    },
    {
      title: "C'est or il est?",
      table: {
        head: ["c'est + …", "il / elle est + …"],
        rows: [["a noun with article: **C'est un** ami.", "an adjective: **Il est** sympa."], ["a name: **C'est** Marie.", "a job / nationality: **Elle est** avocate."], ["a reaction: **C'est** génial !", ""]],
      },
    },
  ],

  "fr-articles": [
    {
      title: "Masculine or feminine",
      body: "Every French noun is masculine or feminine. Some endings help:",
      table: {
        head: ["Usually masculine", "Usually feminine"],
        rows: [["-age: le fromage, le voyage", "-tion / -sion: la nation, la télévision"], ["-ment: le moment", "-té: la liberté, la santé"], ["-eau: le bureau, le gâteau", "-ette: la baguette, la fourchette"], ["-isme: le tourisme", "-ure: la voiture, la culture"]],
      },
      tip: "Exceptions exist (la plage, l'eau is feminine!). Learn each noun with its article.",
    },
    {
      title: "The articles",
      table: {
        head: ["", "Masculine", "Feminine", "Plural"],
        rows: [["a / some", "**un** livre", "**une** table", "**des** livres"], ["the", "**le** livre", "**la** table", "**les** livres"], ["the + vowel / h", "**l'**ami", "**l'**école", "**les** amis"]],
      },
    },
    {
      title: "Different from Spanish",
      table: {
        head: ["French", "Spanish"],
        rows: [["**la** voiture", "el coche"], ["**le** lait", "la leche"], ["**la** mer", "el mar"], ["**le** nez", "la nariz"], ["**la** fleur", "la flor ✓"], ["**le** sang", "la sangre"]],
      },
    },
    {
      title: "Plurals",
      body: "Add **-s** (silent). Listen to the article to hear the plural: le / les, un / des.",
      table: {
        head: ["Ending", "Plural", "Example"],
        rows: [["most nouns", "+s", "un ami → des ami**s**"], ["-eau, -eu", "+x", "un gâteau → des gâteau**x**"], ["-al", "-aux", "un journal → des journ**aux**"], ["-s, -x, -z", "no change", "un bus → des bus"]],
      },
    },
    {
      title: "When French uses the article",
      body: "French uses le / la / les for general ideas and likes, like Spanish:",
      examples: ["J'aime **le** chocolat. (Me gusta el chocolate)", "**La** vie est belle.", "**Les** chats sont indépendants."],
    },
  ],

  "fr-avoir": [
    {
      title: "avoir = tener / haber",
      table: {
        head: ["Person", "avoir", "Negative"],
        rows: [["j'", "**ai**", "je **n'ai pas**"], ["tu", "**as**", "tu n'as pas"], ["il / elle / on", "**a**", "il n'a pas"], ["nous", "**avons**", "nous n'avons pas"], ["vous", "**avez**", "vous n'avez pas"], ["ils / elles", "**ont**", "ils n'ont pas"]],
      },
      tip: "Don't mix them up: ils **ont** (“on”, with z liaison: ils‿ont) vs ils **sont** (“son”).",
    },
    {
      title: "Expressions with avoir",
      table: {
        head: ["French", "Spanish"],
        rows: [["avoir 20 **ans**", "tener 20 años"], ["avoir faim / soif", "tener hambre / sed"], ["avoir chaud / froid", "tener calor / frío"], ["avoir peur (de)", "tener miedo"], ["avoir raison / tort", "tener razón / no tener razón"], ["avoir besoin de", "necesitar"], ["avoir envie de", "tener ganas de"], ["avoir mal à la tête", "doler la cabeza"]],
      },
    },
    {
      title: "il y a = hay",
      examples: ["**Il y a** un problème.", "**Il y a** beaucoup de touristes.", "**Il n'y a pas de** métro ici.", "**Est-ce qu'il y a** une pharmacie ?"],
      tip: "il y a + time = ago: Je suis arrivé **il y a** deux jours (hace dos días).",
    },
    {
      title: "Negative: pas de",
      body: "After a negative, **un / une / des / du / de la → de (d')**.",
      examples: ["J'ai **un** frère → Je n'ai **pas de** frère.", "Il y a **des** chaises → Il n'y a **pas de** chaises.", "J'ai **de l'**argent → Je n'ai **pas d'**argent."],
      tip: "Exception: with être it doesn't change: Ce n'est **pas un** problème.",
    },
  ],

  "fr-er": [
    {
      title: "The -er pattern",
      table: {
        head: ["Person", "parler", "aimer"],
        rows: [["je / j'", "parl**e**", "aim**e**"], ["tu", "parl**es**", "aim**es**"], ["il / elle / on", "parl**e**", "aim**e**"], ["nous", "parl**ons**", "aim**ons**"], ["vous", "parl**ez**", "aim**ez**"], ["ils / elles", "parl**ent**", "aim**ent**"]],
      },
      tip: "Good news: je, tu, il and ils forms all SOUND the same (“parl”). Only nous and vous sound different.",
    },
    {
      title: "Common -er verbs",
      table: {
        head: ["Verb", "Meaning", "Verb", "Meaning"],
        rows: [["travailler", "to work", "manger", "to eat"], ["habiter", "to live", "regarder", "to watch"], ["écouter", "to listen", "chercher", "to look for"], ["aimer / adorer", "to like / love", "détester", "to hate"], ["jouer", "to play", "acheter", "to buy"], ["commencer", "to start", "rester", "to stay"]],
      },
    },
    {
      title: "Small spelling changes",
      examples: ["manger → nous mang**e**ons (keeps the soft g)", "commencer → nous commen**ç**ons (keeps the s sound)", "acheter → j'ach**è**te, nous achetons", "appeler → j'appe**ll**e, nous appelons"],
    },
    {
      title: "One present for two Spanish tenses",
      body: "French has no “estoy + -ando” in daily use. The present covers both. To stress “right now” use **être en train de** + infinitive.",
      examples: ["Je **mange**. (como / estoy comiendo)", "Je **suis en train de** manger. (estoy comiendo justo ahora)"],
    },
    {
      title: "Likes + infinitive",
      examples: ["J'aime **danser**.", "Je déteste **attendre**.", "Tu aimes **cuisiner** ?", "Je n'aime pas **courir**."],
    },
  ],

  "fr-questions": [
    {
      title: "Three levels",
      table: {
        head: ["Style", "Example", "Where"],
        rows: [["Intonation", "Tu viens ?", "speaking, friends"], ["**Est-ce que**", "**Est-ce que** tu viens ?", "everywhere, safe"], ["Inversion", "**Viens-tu** ?", "writing, formal"]],
      },
    },
    {
      title: "Question words",
      table: {
        head: ["French", "Meaning", "Example"],
        rows: [["**qui**", "who", "Qui est-ce ?"], ["**que / qu'est-ce que / quoi**", "what", "Qu'est-ce que tu veux ? · Tu veux quoi ?"], ["**où**", "where", "Où est la gare ?"], ["**quand**", "when", "Quand est-ce que tu pars ?"], ["**comment**", "how", "Comment ça va ?"], ["**pourquoi**", "why", "Pourquoi tu ris ?"], ["**combien (de)**", "how much / many", "Combien ça coûte ?"], ["**quel / quelle**", "which / what", "Quelle heure est-il ?"]],
      },
    },
    {
      title: "Answering why",
      examples: ["**Pourquoi** tu apprends le français ? — **Parce que** j'adore Paris.", "**Parce qu'**il fait beau. (que → qu' before a vowel)"],
    },
    {
      title: "Quel agrees",
      table: { head: ["", "Singular", "Plural"], rows: [["Masculine", "**quel** livre ?", "**quels** livres ?"], ["Feminine", "**quelle** ville ?", "**quelles** villes ?"]] },
      tip: "All four sound the same: “kel”. Quel âge as-tu ? = How old are you?",
    },
    {
      title: "Yes to a negative question: si!",
      body: "To say YES to a negative question, French uses **si**, not oui.",
      examples: ["Tu n'aimes pas le café ? — **Si**, j'adore !", "Tu ne viens pas ? — **Si**, j'arrive !"],
    },
  ],

  "fr-possessifs": [
    {
      title: "The full table",
      table: {
        head: ["Owner", "Masc.", "Fem.", "Plural"],
        rows: [["je", "**mon**", "**ma**", "**mes**"], ["tu", "**ton**", "**ta**", "**tes**"], ["il / elle", "**son**", "**sa**", "**ses**"], ["nous", "**notre**", "**notre**", "**nos**"], ["vous", "**votre**", "**votre**", "**vos**"], ["ils / elles", "**leur**", "**leur**", "**leurs**"]],
      },
    },
    {
      title: "Agrees with the thing",
      body: "**son / sa / ses** can mean his OR her. What matters is the gender of the THING.",
      examples: ["Paul et **sa** voiture (voiture is fem.)", "Marie et **son** vélo (vélo is masc.)", "Léa et **ses** enfants"],
    },
    {
      title: "mon before a vowel",
      body: "To make it easy to say, a feminine word starting with a vowel or silent h uses **mon / ton / son**.",
      examples: ["**mon** amie (not ma amie)", "**ton** école", "**son** histoire"],
    },
    {
      title: "The family",
      table: {
        head: ["French", "Spanish"],
        rows: [["le père / la mère", "padre / madre"], ["le frère / la sœur", "hermano / hermana"], ["le fils / la fille", "hijo / hija"], ["le grand-père / la grand-mère", "abuelo / abuela"], ["l'oncle / la tante", "tío / tía"], ["le cousin / la cousine", "primo / prima"], ["le copain / la copine", "novio / novia (or friend)"]],
      },
    },
    {
      title: "Whose is it?",
      examples: ["C'est **à qui** ? — C'est **à moi** ! (It's mine)", "Le livre **de** Paul = Paul's book", "C'est la voiture **de** mes parents."],
      tip: "French has no 's. Use de: la maison **de** Julie.",
    },
  ],

  "fr-aller": [
    {
      title: "aller, faire, venir",
      table: {
        head: ["", "aller", "faire", "venir"],
        rows: [["je", "**vais**", "**fais**", "**viens**"], ["tu", "**vas**", "**fais**", "**viens**"], ["il / elle", "**va**", "**fait**", "**vient**"], ["nous", "**allons**", "**faisons**", "**venons**"], ["vous", "**allez**", "**faites**", "**venez**"], ["ils / elles", "**vont**", "**font**", "**viennent**"]],
      },
    },
    {
      title: "à and de join the article",
      table: {
        head: ["", "+ le", "+ la", "+ l'", "+ les"],
        rows: [["à", "**au** parc", "à la plage", "à l'école", "**aux** États-Unis"], ["de", "**du** parc", "de la plage", "de l'école", "**des** États-Unis"]],
      },
    },
    {
      title: "Countries and cities",
      table: {
        head: ["", "Example"],
        rows: [["cities: **à**", "Je vais **à** Paris, **à** Madrid."], ["feminine countries (-e): **en**", "**en** France, **en** Espagne, **en** Italie"], ["masculine countries: **au**", "**au** Portugal, **au** Japon, **au** Canada"], ["plural countries: **aux**", "**aux** États-Unis"]],
      },
    },
    {
      title: "faire = hacer (and more)",
      examples: ["**faire du** sport / **du** vélo / **de la** natation", "**faire** les courses (shopping) · **faire** la cuisine", "Il **fait** beau / froid / chaud. (weather!)", "Qu'est-ce que tu **fais** dans la vie ? (What's your job?)"],
    },
    {
      title: "Going somewhere: chez",
      examples: ["Je vais **chez** Marie. (a casa de Marie)", "Je vais **chez** le médecin.", "Je rentre **chez moi**. (a mi casa)"],
    },
  ],

  "fr-nombres": [
    {
      title: "0–20",
      table: {
        head: ["", "", "", ""],
        rows: [["0 zéro", "1 un", "2 deux", "3 trois"], ["4 quatre", "5 cinq", "6 six", "7 sept"], ["8 huit", "9 neuf", "10 dix", "11 onze"], ["12 douze", "13 treize", "14 quatorze", "15 quinze"], ["16 seize", "17 dix-sept", "18 dix-huit", "19 dix-neuf"]],
      },
    },
    {
      title: "20–100",
      table: {
        head: ["Number", "French", "Logic"],
        rows: [["20, 30, 40", "vingt, trente, quarante", ""], ["50, 60", "cinquante, soixante", ""], ["21, 31…", "vingt-**et**-un", "“and one”"], ["70", "**soixante-dix**", "60 + 10"], ["77", "soixante-dix-sept", "60 + 17"], ["80", "**quatre-vingts**", "4 × 20"], ["90", "**quatre-vingt-dix**", "4 × 20 + 10"], ["100", "cent", ""]],
      },
    },
    {
      title: "Telling the time",
      table: {
        head: ["Time", "French"],
        rows: [["7:00", "Il est **sept heures**."], ["7:15", "sept heures **et quart**"], ["7:30", "sept heures **et demie**"], ["7:45", "**huit heures moins le quart**"], ["7:50", "huit heures **moins dix**"], ["12:00", "**midi** / **minuit**"], ["19:00", "dix-neuf heures (official) / sept heures du soir"]],
      },
    },
    {
      title: "Days, months, dates",
      examples: ["**lundi**, mardi, mercredi, jeudi, vendredi, samedi, dimanche", "janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre", "C'est **le** 14 juillet. (dates: le + number)", "**le premier** mai (1st = premier)"],
      tip: "No capital letters for days and months.",
    },
    {
      title: "Talking about time",
      table: {
        head: ["French", "Meaning"],
        rows: [["**lundi**", "this / next Monday"], ["**le lundi**", "every Monday"], ["**à** 8 heures", "at 8"], ["**en** mai, **en** 2025, **en** été", "in May, in 2025, in summer"], ["**au** printemps", "in spring"]],
      },
    },
  ],

  "fr-adjectifs": [
    {
      title: "Agreement",
      table: {
        head: ["", "Masc.", "Fem.", "Masc. pl.", "Fem. pl."],
        rows: [["regular", "grand", "grand**e**", "grand**s**", "grand**es**"], ["ends in -e", "rouge", "rouge", "rouge**s**", "rouge**s**"], ["-eux", "heureux", "heureu**se**", "heureux", "heureu**ses**"], ["-if", "sportif", "sporti**ve**", "sportif**s**", "sporti**ves**"], ["-ien", "italien", "italien**ne**", "italien**s**", "italien**nes**"]],
      },
      tip: "Adding -e often makes the final consonant heard: grand (“gran”) → grande (“grand”).",
    },
    {
      title: "Irregular ones",
      table: {
        head: ["Masculine", "Feminine", "Before a vowel (m.)"],
        rows: [["beau", "**belle**", "un **bel** homme"], ["nouveau", "**nouvelle**", "un **nouvel** ami"], ["vieux", "**vieille**", "un **vieil** hôtel"], ["blanc", "**blanche**", ""], ["long", "**longue**", ""], ["gentil", "**gentille**", ""]],
      },
    },
    {
      title: "Position: usually after",
      examples: ["un livre **intéressant**", "une voiture **rouge** (colours always after)", "un restaurant **italien** (nationality after)", "une fille **sympa**"],
    },
    {
      title: "BAGS go before",
      table: {
        head: ["B · Beauty", "A · Age", "G · Good / bad", "S · Size"],
        rows: [["beau, joli", "jeune, vieux, nouveau", "bon, mauvais, meilleur", "grand, petit, gros"]],
      },
      examples: ["une **jolie** maison", "un **vieux** monsieur", "un **bon** film", "un **petit** problème"],
    },
    {
      title: "Plural adjective before: des → de",
      body: "In writing, when a plural adjective comes before the noun, **des** becomes **de**.",
      examples: ["des maisons → **de** belles maisons", "des amis → **de** bons amis"],
    },
  ],

  "fr-partitif": [
    {
      title: "Partitive articles",
      body: "For an amount you don't count (some bread, some water), French needs an article where Spanish often has none.",
      table: {
        head: ["", "Article", "Example"],
        rows: [["masculine", "**du**", "du pain, du fromage"], ["feminine", "**de la**", "de la salade, de la musique"], ["vowel", "**de l'**", "de l'eau, de l'argent"], ["plural", "**des**", "des fraises, des pâtes"]],
      },
    },
    {
      title: "Which article?",
      table: {
        head: ["Meaning", "Article", "Example"],
        rows: [["a whole one", "un / une", "J'achète **un** gâteau."], ["some (part)", "du / de la", "Je mange **du** gâteau."], ["in general / likes", "le / la / les", "J'adore **le** gâteau."]],
      },
    },
    {
      title: "Negative → de",
      examples: ["Je bois **du** café → Je ne bois **pas de** café.", "Il a **de la** chance → Il n'a **pas de** chance.", "On a **des** enfants → On n'a **pas d'**enfants."],
    },
    {
      title: "Quantities + de",
      table: {
        head: ["Quantity", "Example"],
        rows: [["beaucoup de", "beaucoup **de** travail"], ["un peu de", "un peu **de** sucre"], ["trop de", "trop **de** monde"], ["assez de", "assez **d'**argent"], ["un kilo de", "un kilo **de** pommes"], ["une bouteille de", "une bouteille **d'**eau"], ["un verre / une tasse de", "un verre **de** vin"]],
      },
    },
    {
      title: "Shopping phrases",
      examples: ["**Je voudrais** une baguette, s'il vous plaît.", "**Ça fait combien ?** (How much is it?)", "**Et avec ceci ?** (Anything else?)", "**C'est tout**, merci. (That's all)"],
    },
  ],
};
