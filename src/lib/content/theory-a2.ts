import type { TheoryCard } from "./theory";

/** Detailed theory for the A2 lessons. **bold** = highlighted grammar. */
export const THEORY_A2: Record<string, TheoryCard[]> = {
  "present-simple-continuous": [
    {
      title: "Present continuous: the form",
      body: "**am / is / are + verb-ing**",
      table: {
        head: ["", "Form"],
        rows: [["+", "**I'm working** · **she's working** · **they're working**"], ["–", "I'm **not** working · she **isn't** working"], ["?", "**Are** you working? **Is** she working?"]],
      },
    },
    {
      title: "When do we use it?",
      examples: ["Right now: **I'm cooking**, call me later.", "Around now, temporary: **I'm living** with my parents this month.", "Changing situations: Prices **are going** up.", "Annoying habits (with always): You're **always losing** your keys!"],
    },
    {
      title: "Simple or continuous?",
      table: {
        head: ["Present simple", "Present continuous"],
        rows: [["always, usually, every day", "now, at the moment, today, this week"], ["I **work** in a bank.", "**I'm working** from home today."], ["She **drinks** coffee.", "**She's drinking** tea right now."], ["It **rains** a lot here.", "Look! **It's raining**."]],
      },
    },
    {
      title: "Spelling the -ing",
      table: {
        head: ["Rule", "Example"],
        rows: [["most verbs: + ing", "play → play**ing**"], ["ends in -e: drop the e", "make → mak**ing**"], ["short verb (consonant-vowel-consonant): double", "run → ru**nn**ing, sit → si**tt**ing"], ["ends in -ie: → -ying", "lie → l**ying**"]],
      },
    },
    {
      title: "Verbs that don't like -ing",
      body: "Verbs about thoughts, feelings and possession usually stay in the simple form, even right now:",
      examples: ["know, understand, believe, remember, mean", "like, love, hate, want, need, prefer", "have (possession), own, belong, cost"],
      tip: "Some change meaning: I **think** it's good (opinion) vs **I'm thinking** about it (process). I **have** a car vs **I'm having** lunch (eating).",
    },
  ],

  articles: [
    {
      title: "a / an: one, not specific",
      body: "Use **a / an** for one thing that isn't specific, or the first time you mention it. **an** goes before a vowel SOUND.",
      examples: ["**a** car, **a** house, **a** university (sounds like “you”)", "**an** apple, **an** idea, **an** hour (the h is silent)"],
    },
    {
      title: "the: we both know which one",
      body: "Use **the** for something specific: we both know which one, it's the only one, or we mentioned it before.",
      examples: ["I saw a dog. **The** dog was huge.", "**the** sun, **the** moon, **the** internet", "Can you close **the** door?", "He's **the** best player in the team."],
    },
    {
      title: "No article: things in general",
      body: "General ideas, plurals in general and uncountable things in general don't take an article.",
      examples: ["I love **music**.", "**Dogs** are loyal.", "**Life** is short.", "**Coffee** keeps me awake."],
      tip: "Compare: I love **dogs** (all dogs) · I love **the dogs** next door (those specific dogs).",
    },
    {
      title: "Fixed expressions",
      table: {
        head: ["No article", "With the"],
        rows: [["go to bed / to work / to school", "go to the cinema / the beach / the gym"], ["at home, at work", "play the guitar / the piano"], ["have breakfast / lunch / dinner", "the UK, the USA (but Spain, France)"], ["by car, by bus", "in the morning / the evening"]],
      },
    },
    {
      title: "Jobs and descriptions",
      body: "In Spanish you say “es médica”. In English you always need **a / an** with jobs and descriptions.",
      examples: ["She's **a** doctor.", "He's **an** engineer.", "It's **a** beautiful day.", "What **a** nice surprise!"],
    },
  ],

  "was-were": [
    {
      title: "The past of to be",
      table: { head: ["Person", "+", "–"], rows: [["I / he / she / it", "**was**", "**wasn't**"], ["you / we / they", "**were**", "**weren't**"]] },
    },
    {
      title: "Questions and short answers",
      examples: ["**Was** it good? — Yes, it **was**.", "**Were** they at home? — No, they **weren't**.", "Where **were** you last night?", "How **was** your trip?"],
    },
    {
      title: "There was / there were",
      examples: ["**There was** a party next door.", "**There were** a lot of people.", "**Was there** any cake left?"],
    },
    {
      title: "I was born",
      body: "Being born uses the past of be: **I was born** in 1998 — not “I born” or “I am born”.",
      examples: ["I **was born** in Lleida.", "Where **were** you **born**?", "My son **was born** in May."],
    },
    {
      title: "Describing the past",
      examples: ["I **was** so tired yesterday.", "The food **was** delicious.", "It **wasn't** my fault.", "We **were** really lucky."],
      tip: "In a sentence, was is weak (/wəz/). In short answers it's strong: Yes, it **was**.",
    },
  ],

  "past-simple": [
    {
      title: "When do we use it?",
      body: "For **finished actions at a finished time**: yesterday, last week, in 2019, two years ago, when I was a kid…",
      examples: ["I **visited** Rome **in 2019**.", "We **met** two years **ago**.", "She **called** me **last night**."],
    },
    {
      title: "Regular verbs: -ed",
      table: {
        head: ["Rule", "Example"],
        rows: [["most verbs: + ed", "work → work**ed**"], ["ends in -e: + d", "live → live**d**"], ["consonant + y: → -ied", "study → stud**ied**"], ["short verb (consonant-vowel-consonant): double", "stop → sto**pp**ed, plan → pla**nn**ed"]],
      },
    },
    {
      title: "How to say -ed",
      table: { head: ["Sound", "Examples"], rows: [["/t/", "worked, watched, stopped, laughed"], ["/d/", "played, lived, called, cleaned"], ["/ɪd/ (extra syllable)", "want-ed, need-ed, decid-ed"]] },
      tip: "You only add a syllable after t or d. “Worked” is ONE syllable: /wɜːkt/ — never “work-ed”.",
    },
    {
      title: "The most common irregular verbs",
      table: {
        head: ["Verb", "Past", "Verb", "Past"],
        rows: [["go", "**went**", "see", "**saw**"], ["have", "**had**", "say", "**said**"], ["do", "**did**", "come", "**came**"], ["make", "**made**", "take", "**took**"], ["get", "**got**", "buy", "**bought**"], ["think", "**thought**", "eat", "**ate**"], ["give", "**gave**", "know", "**knew**"], ["leave", "**left**", "feel", "**felt**"]],
      },
    },
    {
      title: "Negatives and questions: did",
      table: { head: ["", "Form"], rows: [["–", "I **didn't go** · she **didn't like** it"], ["?", "**Did** you **see** it? — Yes, I **did**."], ["Question word", "Where **did** you **go**? What **did** she **say**?"]] },
      tip: "Did already says “past”, so the verb goes back to normal: Did you **go**? (not went) · I didn't **see** (not saw).",
    },
  ],

  "past-continuous": [
    {
      title: "The form",
      body: "**was / were + verb-ing**",
      table: { head: ["", "Form"], rows: [["+", "I / she **was working** · we / they **were working**"], ["–", "I **wasn't** working · they **weren't** working"], ["?", "**Were** you working? **Was** she working?"]] },
    },
    {
      title: "Three uses",
      examples: ["In progress at a moment: At 8 p.m. I **was having** dinner.", "The background of a story: The sun **was shining** and birds **were singing**.", "Two long actions at once: I **was cooking** while he **was cleaning**."],
    },
    {
      title: "when vs while",
      table: {
        head: ["when", "while"],
        rows: [["+ the short action (past simple)", "+ the long action (continuous)"], ["I was sleeping **when** the phone **rang**.", "**While** I **was sleeping**, the phone rang."]],
      },
    },
    {
      title: "Telling stories",
      body: "Use the past continuous to set the scene and the past simple for the events that happen.",
      examples: ["It **was raining**. I **was walking** home. Suddenly, a man **stopped** me and **asked** for directions."],
    },
    {
      title: "Not with thinking / feeling verbs",
      body: "Like the present continuous, verbs like know, want, like, understand don't use -ing.",
      examples: ["I **knew** the answer. (not I was knowing)", "She **wanted** to leave. (not was wanting)"],
    },
  ],

  "prepositions-time": [
    {
      title: "at: exact moments",
      examples: ["**at** 7 o'clock, **at** midnight, **at** lunchtime", "**at** night, **at** the weekend (UK)", "**at** Christmas, **at** the moment, **at** the end"],
    },
    {
      title: "on: days and dates",
      examples: ["**on** Monday, **on** Mondays", "**on** 14 February, **on** my birthday", "**on** Monday morning, **on** Christmas Day"],
      tip: "A day + part of the day = on: **on** Friday night (but **at** night).",
    },
    {
      title: "in: longer periods",
      examples: ["**in** May, **in** summer, **in** 2024", "**in** the morning / afternoon / evening", "**in** the 90s, **in** the 21st century"],
    },
    {
      title: "No preposition",
      body: "Before **this, next, last, every** and with **today, tomorrow, yesterday** — nothing!",
      examples: ["See you **next** week. (not on next week)", "We met **last** Friday.", "I go running **every** morning.", "What are you doing **tomorrow**?"],
    },
    {
      title: "for, during, ago, in",
      table: {
        head: ["Word", "Use", "Example"],
        rows: [["**for**", "how long", "I waited **for** two hours."], ["**during**", "inside a period", "I slept **during** the film."], ["**ago**", "how long before now", "I came here two years **ago**."], ["**in**", "after a time, in the future", "I'll be back **in** ten minutes."]],
      },
    },
  ],

  "prepositions-place": [
    {
      title: "in, on, at — the logic",
      table: {
        head: ["", "Idea", "Examples"],
        rows: [["**in**", "inside a space", "in the room, in a car, in the water, in Barcelona"], ["**on**", "on a surface or a line", "on the floor, on the wall, on the 2nd floor, on the coast"], ["**at**", "a point or a place you go to", "at the door, at the bus stop, at the station"]],
      },
    },
    {
      title: "More place words",
      table: {
        head: ["English", "Spanish"],
        rows: [["next to / beside", "al lado de"], ["between", "entre (dos cosas)"], ["opposite", "enfrente de"], ["in front of", "delante de"], ["behind", "detrás de"], ["under", "debajo de"], ["above / over", "encima de (sin tocar)"], ["near", "cerca de"]],
      },
    },
    {
      title: "Transport",
      table: { head: ["on", "in"], rows: [["on the bus / train / plane", "in a car / taxi"], ["on a bike / motorbike", "in a small boat"]] },
      tip: "To say how you travel: **by** car, **by** train, **by** bus — no article. But: **on** foot.",
    },
    {
      title: "Fixed expressions",
      examples: ["**at** home, **at** work, **at** school, **at** university", "**in** bed, **in** hospital, **in** the city centre", "**on** the left / right, **on** the corner, **on** the phone"],
    },
    {
      title: "Addresses",
      examples: ["I live **in** Gràcia. (an area or city)", "I live **on** Verdi Street. (a street)", "I live **at** 25 Verdi Street. (an exact address)"],
    },
  ],

  "countable-uncountable": [
    {
      title: "Countable or uncountable?",
      body: "Countable things can have a number: an apple, two apples. Uncountable things can't: no a / an, no plural.",
      examples: ["Countable: **a chair**, three **chairs**, **an** idea", "Uncountable: **water**, **rice**, **money**, **music**, **time**"],
    },
    {
      title: "Tricky uncountables",
      body: "These are countable in Spanish but uncountable in English. To count them, use a word like “piece”:",
      table: {
        head: ["Uncountable", "How to count it"],
        rows: [["advice", "**a piece of** advice"], ["information", "**a piece of** information"], ["news", "**a piece of** news"], ["furniture", "**a piece of** furniture"], ["bread", "**a loaf / a slice of** bread"], ["water", "**a glass / a bottle of** water"]],
      },
    },
    {
      title: "some / any",
      table: {
        head: ["", "Use", "Example"],
        rows: [["**some**", "positive sentences, offers, requests", "I have **some** time · Would you like **some** tea?"], ["**any**", "negatives and questions", "I don't have **any** money · Do you have **any** kids?"]],
      },
    },
    {
      title: "much, many, a lot of",
      table: {
        head: ["", "Countable", "Uncountable"],
        rows: [["Questions, negatives", "How **many** people?", "How **much** money?"], ["Positive (natural)", "**a lot of** people", "**a lot of** money"], ["A small amount", "**a few** friends", "**a little** sugar"]],
      },
      tip: "In positive sentences natives say a lot of: “I have a lot of work” (not “I have much work”).",
    },
    {
      title: "too much, too many, enough",
      examples: ["There are **too many** cars.", "I drink **too much** coffee.", "We don't have **enough** chairs.", "Is there **enough** food for everyone?"],
    },
  ],

  comparatives: [
    {
      title: "The rules",
      table: {
        head: ["Adjective", "Rule", "Example"],
        rows: [["short (1 syllable)", "+ er / the + est", "cheap → cheap**er** → the cheap**est**"], ["ends in -e", "+ r / + st", "nice → nic**er** → the nic**est**"], ["consonant-vowel-consonant", "double", "big → bi**gg**er → the bi**gg**est"], ["ends in -y", "-ier / -iest", "happy → happ**ier** → the happ**iest**"], ["long (2+ syllables)", "more / the most", "modern → **more** modern → **the most** modern"]],
      },
    },
    {
      title: "Irregular ones",
      table: { head: ["Adjective", "Comparative", "Superlative"], rows: [["good", "**better**", "**the best**"], ["bad", "**worse**", "**the worst**"], ["far", "**further**", "**the furthest**"], ["much / many", "**more**", "**the most**"], ["little", "**less**", "**the least**"]] },
    },
    {
      title: "than · the … in / of",
      examples: ["Madrid is **bigger than** Bilbao.", "It's **the best** pizza **in** the city.", "She's **the tallest of** the three.", "This is **the most beautiful** place I've ever seen."],
    },
    {
      title: "as … as (igual de)",
      examples: ["I'm **as tall as** my dad.", "It's **not as expensive as** I thought.", "Run **as fast as** you can!"],
    },
    {
      title: "A small or big difference",
      examples: ["**a bit** cheaper · **slightly** older", "**much** better · **a lot** more expensive · **far** easier"],
      tip: "Never “more good” or “more better”. Just: better.",
    },
  ],

  future: [
    {
      title: "going to: plans and evidence",
      body: "**am / is / are going to + verb** — for things you already decided, and for predictions you can see coming.",
      examples: ["**I'm going to** study medicine. (plan)", "We**'re not going to** buy a car.", "Look at those clouds! **It's going to** rain. (evidence)"],
    },
    {
      title: "Present continuous: arrangements",
      body: "For fixed plans with a time, a place or other people — things in your diary.",
      examples: ["**I'm meeting** Ana at 6.", "**We're flying** to Rome on Friday.", "What **are you doing** tonight?"],
    },
    {
      title: "will: decisions now, promises, opinions",
      body: "**will + verb** (I'll, you'll · negative **won't**).",
      examples: ["**I'll** have the pasta, please. (decision now)", "**I'll** call you tonight, I promise.", "**I'll** help you with that! (offer)", "I think it **will** be sunny. (opinion)", "**I won't** tell anyone."],
    },
    {
      title: "Which future?",
      table: {
        head: ["Situation", "Use", "Example"],
        rows: [["You decide now", "will", "I'll help you!"], ["You decided before", "going to", "I'm going to paint my room."], ["Arranged, in the diary", "present continuous", "I'm seeing the dentist at 5."], ["Opinion / guess", "will", "I think you'll love it."], ["You can see it coming", "going to", "Watch out! You're going to fall!"]],
      },
    },
    {
      title: "Timetables: present simple",
      examples: ["The train **leaves** at 7:15.", "The film **starts** at 9.", "What time **does** the shop **open** tomorrow?"],
      tip: "won't (will not) sounds /wəʊnt/ — different from want /wɒnt/.",
    },
  ],

  obligation: [
    {
      title: "have to: rules and obligations",
      table: { head: ["", "Form"], rows: [["+", "I **have to** work · she **has to** work"], ["–", "I **don't have to** · she **doesn't have to**"], ["?", "**Do** you **have to**…? **Does** she **have to**…?"]] },
      examples: ["I **have to** wear a uniform at work.", "**Do** we **have to** book a table?"],
    },
    {
      title: "must / mustn't",
      body: "**must** = strong obligation, often what the speaker feels is necessary, or written rules. **mustn't** = it's prohibited.",
      examples: ["I **must** call my mum. (I feel it's important)", "Passengers **must** wear a seatbelt. (rule)", "You **mustn't** use your phone in the exam."],
    },
    {
      title: "mustn't ≠ don't have to",
      table: { head: ["mustn't", "don't have to"], rows: [["it's prohibited ✗", "it's not necessary"], ["You **mustn't** park here.", "You **don't have to** pay, it's free."], ["(no puedes)", "(no hace falta)"]] },
    },
    {
      title: "should: advice",
      examples: ["You **should** see a doctor.", "You **shouldn't** eat so late.", "**Should** I call her?", "I think you **should** take the job."],
      tip: "ought to = should, a bit more formal: You ought to rest.",
    },
    {
      title: "In the past: had to",
      body: "must has no past form. Use **had to** / **didn't have to**.",
      examples: ["I **had to** work last Sunday.", "We **didn't have to** wait.", "**Did** you **have to** pay?"],
    },
  ],
};
