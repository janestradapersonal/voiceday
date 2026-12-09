import type { TheoryCard } from "./theory";

/** Detailed theory for the B1 and B2 lessons. **bold** = highlighted grammar. */
export const THEORY_B: Record<string, TheoryCard[]> = {
  "present-perfect": [
    {
      title: "The form",
      body: "**have / has + past participle**",
      table: { head: ["", "Form"], rows: [["+", "**I've seen** it · **she's seen** it"], ["–", "I **haven't** seen it · she **hasn't** seen it"], ["?", "**Have** you seen it? **Has** she seen it?"]] },
    },
    {
      title: "Common past participles",
      body: "Regular verbs: same as the past (worked, played). Irregular ones you need to learn:",
      table: {
        head: ["Verb", "Participle", "Verb", "Participle"],
        rows: [["be", "**been**", "eat", "**eaten**"], ["go", "**gone / been**", "write", "**written**"], ["do", "**done**", "take", "**taken**"], ["see", "**seen**", "speak", "**spoken**"], ["make", "**made**", "buy", "**bought**"], ["have", "**had**", "forget", "**forgotten**"]],
      },
    },
    {
      title: "Three uses",
      examples: ["Life experience (no time): **I've been** to Japan twice.", "Past action, result now: **I've lost** my keys! (I can't get in)", "Unfinished time: **I've drunk** three coffees today."],
    },
    {
      title: "just, already, yet, ever, never",
      table: {
        head: ["Word", "Meaning", "Example"],
        rows: [["**just**", "a moment ago", "I've **just** arrived."], ["**already**", "sooner than expected", "I've **already** eaten."], ["**yet**", "until now (– and ?, at the end)", "Have you finished **yet**? · I haven't finished **yet**."], ["**ever**", "at any time in your life", "Have you **ever** been to Cuba?"], ["**never**", "not at any time", "I've **never** seen snow."]],
      },
    },
    {
      title: "Present perfect or past simple?",
      table: {
        head: ["Present perfect", "Past simple"],
        rows: [["no time / connected to now", "a finished time is mentioned"], ["I've lost my keys.", "I lost my keys **yesterday**."], ["Have you ever been to Japan?", "**When** did you go to Japan?"]],
      },
      tip: "been vs gone: She's **been** to Paris (she went and came back) · She's **gone** to Paris (she's there now).",
    },
  ],

  "for-since": [
    {
      title: "Started in the past, still true",
      body: "For situations that began in the past and continue now, English uses the present perfect — Spanish uses the present.",
      examples: ["**I've lived** here for five years. (Vivo aquí desde hace cinco años)", "**She's worked** at the bank since 2020.", "**We've known** each other for ages."],
    },
    {
      title: "for or since?",
      table: { head: ["for + a period", "since + a starting point"], rows: [["for ten minutes", "since 9 o'clock"], ["for three years", "since 2021"], ["for a long time", "since Monday"], ["for ages", "since I was a child"]] },
    },
    {
      title: "How long…?",
      examples: ["**How long have** you **lived** here?", "**How long has** she **had** that car?", "**How long have** you **known** Marc?"],
    },
    {
      title: "For activities: have been + -ing",
      body: "To stress a continuous activity, use the present perfect continuous: **have / has been + verb-ing**.",
      examples: ["**I've been waiting** for twenty minutes!", "How long **have you been learning** English?", "**It's been raining** all day."],
      tip: "With thinking / feeling verbs use the simple form: I've **known** her for years (not I've been knowing).",
    },
    {
      title: "ago vs for",
      table: {
        head: ["ago → past simple", "for → present perfect"],
        rows: [["I moved here five years **ago**.", "I've lived here **for** five years."], ["(finished action)", "(still true now)"]],
      },
    },
  ],

  "used-to": [
    {
      title: "The form",
      table: { head: ["", "Form"], rows: [["+", "I **used to** play football."], ["–", "I **didn't use to** like coffee."], ["?", "**Did** you **use to** live here?"]] },
      tip: "With did and didn't, it's use to (no d) — just like did + go.",
    },
    {
      title: "Past habits and past states",
      examples: ["Habit: I **used to** go to the beach every summer.", "State: We **used to** live in a tiny flat.", "Something that changed: He **used to** be shy, but now he's very confident."],
    },
    {
      title: "used to or past simple?",
      body: "**used to** = repeated or for a long time (and not anymore). **Past simple** = one time, or a specific number of times.",
      examples: ["I **used to** go to Ibiza every summer.", "I **went** to Ibiza in 2015.", "I **went** there three times."],
    },
    {
      title: "would for memories",
      body: "In stories about the past, natives also use **would** for repeated actions (not for states).",
      examples: ["Every Sunday my grandma **would** make paella.", "We **would** play in the street until dinner."],
    },
    {
      title: "Careful: be used to = estar acostumbrado",
      body: "**be used to + -ing** = estar acostumbrado. **get used to + -ing** = acostumbrarse. Totally different from used to!",
      examples: ["I**'m used to** getting up early. (estoy acostumbrado)", "I'm **getting used to** living alone. (me estoy acostumbrando)"],
    },
  ],

  "gerund-infinitive": [
    {
      title: "Verbs + -ing",
      table: {
        head: ["Verb", "Example"],
        rows: [["enjoy", "I enjoy **reading**."], ["finish", "Have you finished **eating**?"], ["avoid", "I avoid **driving** at night."], ["mind", "Do you mind **waiting**?"], ["suggest", "She suggested **going** out."], ["keep", "He keeps **calling** me."], ["can't stand", "I can't stand **waiting**."]],
      },
    },
    {
      title: "Verbs + to",
      table: {
        head: ["Verb", "Example"],
        rows: [["want / need", "I want **to travel**."], ["decide", "We decided **to stay**."], ["hope", "I hope **to see** you soon."], ["plan", "They plan **to move**."], ["learn", "I'm learning **to drive**."], ["promise", "He promised **to help**."], ["would like", "I'd like **to order**."]],
      },
    },
    {
      title: "After a preposition: always -ing",
      examples: ["I'm interested **in learning** Japanese.", "She's good **at drawing**.", "I'm tired **of waiting**.", "Thanks **for coming**!", "I'm looking forward **to seeing** you. (to is a preposition here!)"],
    },
    {
      title: "-ing as the subject",
      body: "When an action is the subject of the sentence, use -ing (Spanish uses the infinitive).",
      examples: ["**Swimming** is good for you. (Nadar es…)", "**Learning** English takes time.", "**Living** abroad changed my life."],
    },
    {
      title: "Same verb, different meaning",
      table: {
        head: ["+ -ing", "+ to"],
        rows: [["stop **smoking** = quit", "stop **to smoke** = pause in order to smoke"], ["remember **calling** = I have the memory", "remember **to call** = don't forget"], ["try **adding** salt = experiment", "try **to sleep** = make an effort"]],
      },
    },
  ],

  conditionals: [
    {
      title: "Zero conditional: facts",
      body: "**If + present, present** — things that are always true.",
      examples: ["If you **heat** ice, it **melts**.", "If I **drink** coffee late, I **can't** sleep."],
    },
    {
      title: "First conditional: real future",
      body: "**If + present, will + verb** — a real possibility in the future.",
      examples: ["If it **rains**, **I'll stay** at home.", "If you **study**, you**'ll pass**.", "**Unless** you hurry, you'll miss the bus. (unless = if not)"],
    },
    {
      title: "Second conditional: imaginary",
      body: "**If + past, would + verb** — imaginary or very unlikely situations now or in the future.",
      examples: ["If I **won** the lottery, **I'd travel**.", "If I **had** more time, **I'd learn** the piano.", "If I **were** you, **I'd** call her. (advice)"],
      tip: "With be, “If I were” is the classic form (If I was is also common in speaking).",
    },
    {
      title: "Compare them",
      table: {
        head: ["Type", "Form", "Example"],
        rows: [["Zero", "If + present, present", "If you press here, it opens."], ["First", "If + present, will", "If I see her, I'll tell her."], ["Second", "If + past, would", "If I saw a ghost, I'd scream."]],
      },
    },
    {
      title: "if vs when",
      body: "**when** = you're sure it will happen. **if** = maybe.",
      examples: ["**When** I get home, I'll call you. (I'll definitely get home)", "**If** I see Marc, I'll tell him. (maybe I'll see him)"],
      tip: "Put a comma when if comes first: If it rains, we'll stay. · We'll stay if it rains.",
    },
  ],

  "phrasal-verbs": [
    {
      title: "What is a phrasal verb?",
      body: "A verb + a small word (up, out, off, on…) that together make a NEW meaning — often impossible to guess.",
      examples: ["look **after** = cuidar", "look **for** = buscar", "look **up** = buscar (en un diccionario)", "look **forward to** = tener ganas de"],
    },
    {
      title: "Everyday phrasal verbs",
      table: {
        head: ["Phrasal verb", "Meaning"],
        rows: [["get up / wake up", "levantarse / despertarse"], ["turn on / turn off", "encender / apagar"], ["put on / take off", "ponerse / quitarse (ropa)"], ["pick up", "recoger"], ["give up", "rendirse, dejar de"], ["find out", "descubrir, enterarse"], ["run out of", "quedarse sin"], ["go out", "salir"], ["come back", "volver"], ["figure out", "entender, resolver"]],
      },
    },
    {
      title: "Separable ones",
      body: "Many can split. With a noun, both orders work. With a pronoun (it, them, her…) it MUST go in the middle.",
      examples: ["Turn off **the TV**. / Turn **the TV** off.", "Turn **it** off. (not turn off it)", "Put **your coat** on. / Put **it** on."],
    },
    {
      title: "Inseparable ones",
      body: "Some never split: the object always goes after the small word.",
      examples: ["Look after **the kids**. → Look after **them**.", "Get on **the bus**.", "I ran into **an old friend**. (me encontré)"],
    },
    {
      title: "Three-word phrasal verbs",
      examples: ["I'm looking **forward to** the trip.", "We've run **out of** milk.", "I get **on with** my boss. (me llevo bien)", "Let's catch **up with** Ana."],
      tip: "Learn them in sentences, not in lists. Your brain remembers stories, not tables.",
    },
  ],

  "relative-clauses": [
    {
      title: "Relative words",
      table: {
        head: ["Word", "For", "Example"],
        rows: [["**who**", "people", "the man **who** lives next door"], ["**which**", "things / animals", "the phone **which** I bought"], ["**that**", "people or things", "the film **that** won the Oscar"], ["**where**", "places", "the bar **where** we met"], ["**whose**", "possession", "the girl **whose** dad is a pilot"], ["**when**", "time", "the day **when** we met"]],
      },
    },
    {
      title: "You can drop it (sometimes)",
      body: "If the relative word is the OBJECT (another subject follows), you can leave it out. If it's the SUBJECT, you can't.",
      examples: ["The film (**that**) **I** saw was great. (object → optional)", "The man **who lives** here is a chef. (subject → needed)"],
    },
    {
      title: "where or which?",
      examples: ["the house **where** I grew up", "= the house **which** I grew up **in**", "the hotel **where** we stayed"],
    },
    {
      title: "Extra information: with commas",
      body: "When the clause adds extra info (not to identify), use commas, and never **that**.",
      examples: ["My brother, **who** lives in Paris, is a chef.", "Barcelona, **which** is on the coast, gets lots of tourists."],
    },
    {
      title: "what = lo que",
      body: "Spanish “lo que” is **what** in English.",
      examples: ["**What** I need is a holiday. (Lo que necesito…)", "I don't understand **what** you mean.", "Tell me **what** happened."],
      tip: "Never “that what” or “the what”.",
    },
  ],

  passive: [
    {
      title: "Why use the passive?",
      body: "When the action or the thing is more important than who does it — or we don't know who did it.",
      examples: ["My car **was stolen**. (we don't know who)", "English **is spoken** here. (the person isn't important)", "The museum **was built** in 1920."],
    },
    {
      title: "The form: be + past participle",
      table: {
        head: ["Tense", "Passive", "Example"],
        rows: [["Present", "am / is / are + pp", "It **is made** in Italy."], ["Past", "was / were + pp", "It **was made** in 1990."], ["Present perfect", "has / have been + pp", "It **has been sold**."], ["Future", "will be + pp", "It **will be finished** soon."], ["With can / must", "can be + pp", "It **can be recycled**."]],
      },
    },
    {
      title: "Who did it? by…",
      examples: ["Guernica **was painted by** Picasso.", "The song **was written by** a teenager.", "The decision **was made by** the boss."],
    },
    {
      title: "Active → passive",
      table: {
        head: ["Active", "Passive"],
        rows: [["Picasso **painted** Guernica.", "Guernica **was painted** by Picasso."], ["They **clean** the room every day.", "The room **is cleaned** every day."], ["Someone **has taken** my pen!", "My pen **has been taken**!"]],
      },
    },
    {
      title: "Passives you use every day",
      examples: ["I **was born** in 1995.", "It's **made of** wood.", "I **got** robbed! (got = more informal)", "**I had my hair cut**. (someone did it for me)"],
      tip: "Spanish “se” → English passive: Se vende piso → Flat **for sale** / The flat **is being sold**.",
    },
  ],

  "reported-speech": [
    {
      title: "say or tell?",
      table: {
        head: ["say", "tell"],
        rows: [["say + (that)…", "tell + PERSON + (that)…"], ["She **said** (that) she was tired.", "She **told me** (that) she was tired."], ["He **said** hello.", "He **told** a joke / the truth / a lie."]],
      },
    },
    {
      title: "One step back in time",
      table: {
        head: ["Direct", "Reported"],
        rows: [["“I **am** tired.”", "She said she **was** tired."], ["“I**'m working**.”", "He said he **was working**."], ["“I **saw** it.”", "She said she **had seen** it."], ["“I**'ve finished**.”", "He said he **had finished**."], ["“I **will** call.”", "She said she **would** call."], ["“I **can** come.”", "He said he **could** come."], ["“I **must** go.”", "She said she **had to** go."]],
      },
    },
    {
      title: "People, places and times change too",
      table: { head: ["Direct", "Reported"], rows: [["I / my", "he, she / his, her"], ["today", "that day"], ["tomorrow", "the next day"], ["yesterday", "the day before"], ["here", "there"]] },
    },
    {
      title: "Reported questions",
      body: "Use **asked** + **if / whether** (yes/no questions) or the question word — and normal order, no do!",
      examples: ["“Are you hungry?” → She **asked if I was** hungry.", "“Where do you live?” → He **asked where I lived**. (not where did I live)"],
    },
    {
      title: "Orders and requests",
      body: "**told / asked + person + (not) to + verb**",
      examples: ["“Sit down.” → She **told me to sit** down.", "“Please don't call.” → He **asked me not to call**."],
      tip: "If it's still true now, you don't have to move back: He said he **lives** in Madrid.",
    },
  ],

  "third-conditional": [
    {
      title: "The form",
      body: "**If + had + past participle, would have + past participle**",
      examples: ["If I **had studied**, I **would have passed**.", "If we **had left** earlier, we **wouldn't have missed** the train."],
      tip: "In speaking: I'd have = /aɪdəv/, would've = /wʊdəv/. Natives say it fast!",
    },
    {
      title: "Imagining the opposite past",
      body: "It talks about something that DIDN'T happen, and its imaginary result.",
      examples: ["If I had studied, I would have passed. → I **didn't** study, so I **didn't** pass.", "If she hadn't called, I wouldn't have known. → She **called**, so I **knew**."],
    },
    {
      title: "Questions",
      examples: ["What **would** you **have done** if you **had lost** your passport?", "**Would** you **have come** if I had invited you?"],
    },
    {
      title: "Mixed: past → present",
      body: "A past situation with a result NOW: **If + had + pp, would + verb**.",
      examples: ["If I **had studied** medicine, I **would be** a doctor now.", "If I **hadn't met** you, I **wouldn't be** so happy."],
    },
    {
      title: "Regrets: wish and should have",
      table: {
        head: ["Structure", "Use", "Example"],
        rows: [["wish + past", "you want the present to be different", "I wish I **had** more time."], ["wish + past perfect", "regret about the past", "I wish I **had studied** more."], ["should have + pp", "a mistake in the past", "I **should have** left earlier."]],
      },
    },
  ],

  deduction: [
    {
      title: "How sure are you?",
      table: {
        head: ["Modal", "How sure", "Example"],
        rows: [["**must**", "95% yes", "She must be tired."], ["**might / may / could**", "maybe (30–60%)", "It might rain."], ["**can't**", "95% no", "That can't be Pau."]],
      },
    },
    {
      title: "Right now: + be + -ing",
      examples: ["She's not answering. She **must be sleeping**.", "They **might be working** late.", "He **can't be driving** — his car is here."],
    },
    {
      title: "About the past: + have + pp",
      examples: ["The streets are wet. It **must have rained**.", "I can't find my keys. I **might have left** them at work.", "She **can't have seen** me — she didn't say hello."],
    },
    {
      title: "Asking: could it be…?",
      examples: ["**Could** it **be** a mistake?", "Who **could** that **be** at this time?"],
      tip: "may not = maybe not (puede que no) · can't = I'm sure it's not. They're different!",
    },
    {
      title: "Say it like a native",
      body: "In speaking, “have” almost disappears:",
      examples: ["must have → /mʌstəv/ (“must've”)", "might have → /maɪtəv/ (“might've”)", "can't have → /kɑːntəv/"],
    },
  ],
};
