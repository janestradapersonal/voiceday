import type { TheoryCard } from "./theory";

/** Detailed theory for the A1 lessons. **bold** = highlighted grammar. */
export const THEORY_A1: Record<string, TheoryCard[]> = {
  "to-be": [
    {
      title: "One verb for ser and estar",
      body: "In English, **to be** means both ser and estar. One verb for who you are, where you are and how you feel.",
      examples: ["I **am** a teacher. (ser)", "I **am** at home. (estar)", "She **is** tired. (estar)", "They **are** from Peru. (ser)"],
    },
    {
      title: "The full verb",
      table: {
        head: ["Person", "Full form", "Short form"],
        rows: [["I", "I am", "**I'm**"], ["you", "you are", "**you're**"], ["he / she / it", "she is", "**she's**"], ["we", "we are", "**we're**"], ["they", "they are", "**they're**"]],
      },
      tip: "When they speak, natives almost always use the short form: I'm, you're, she's. Practise saying them as one word.",
    },
    {
      title: "Negative: add not",
      body: "Put **not** after the verb. Short forms: **isn't**, **aren't**. But I am not = **I'm not** (never “I amn't”).",
      table: { head: ["Full", "Short"], rows: [["I am not", "**I'm not**"], ["he is not", "**he isn't** / he's not"], ["we are not", "**we aren't** / we're not"]] },
      examples: ["**I'm not** hungry.", "It **isn't** expensive.", "They **aren't** here."],
    },
    {
      title: "Questions and short answers",
      body: "Swap the subject and the verb. To answer, use a short answer: yes / no + subject + verb.",
      examples: ["**Are you** ready? — Yes, **I am**. / No, **I'm not**.", "**Is he** Spanish? — Yes, **he is**.", "Where **are they**? — In the park."],
      tip: "In a short “yes” answer, don't use the short form: “Yes, I am” — not “Yes, I'm”.",
    },
    {
      title: "When Spanish uses tener",
      body: "Some things are tener in Spanish but **be** in English:",
      table: {
        head: ["Spanish", "English"],
        rows: [["tener 25 años", "**be** 25 (years old)"], ["tener hambre / sed", "**be** hungry / thirsty"], ["tener frío / calor", "**be** cold / hot"], ["tener miedo", "**be** scared"], ["tener razón", "**be** right"], ["tener prisa", "**be** in a hurry"]],
      },
    },
    {
      title: "It is: weather, time, distance",
      body: "An English sentence always needs a subject. For the weather, the time and distances, use **it**.",
      examples: ["**It's** cold today. (Hace frío)", "**It's** three o'clock. (Son las tres)", "**It's** far from here. (Está lejos)", "**It's** my birthday!"],
    },
  ],

  "present-simple": [
    {
      title: "When do we use it?",
      body: "For things that are **always or usually true**: routines, habits, facts and how things are in general.",
      examples: ["I **work** in an office. (job)", "She **plays** tennis on Saturdays. (habit)", "Water **boils** at 100 degrees. (fact)", "My parents **live** in Girona. (situation)"],
    },
    {
      title: "The -s for he / she / it",
      table: { head: ["Person", "Verb"], rows: [["I / you / we / they", "work"], ["he / she / it", "work**s**"]] },
      tip: "Only he / she / it changes. Forgetting the -s is the most common learner mistake — listen for that little sound!",
    },
    {
      title: "Spelling of the -s",
      table: {
        head: ["Verb ends in…", "Add", "Example"],
        rows: [["most verbs", "-s", "play → play**s**"], ["-s, -sh, -ch, -x, -o", "-es", "watch → watch**es**, go → go**es**"], ["consonant + y", "-ies", "study → stud**ies**"], ["vowel + y", "-s", "buy → buy**s**"], ["have", "irregular", "have → **has**"]],
      },
    },
    {
      title: "Negative: don't / doesn't",
      body: "Use **don't** or **doesn't** + the normal verb. The -s moves to does, so the main verb loses it.",
      table: { head: ["Person", "Negative"], rows: [["I / you / we / they", "I **don't like** it"], ["he / she / it", "she **doesn't like** it"]] },
      examples: ["I **don't eat** meat.", "He **doesn't work** on Fridays."],
    },
    {
      title: "Questions with do / does",
      body: "The formula: (question word) + **do / does** + person + verb.",
      examples: ["**Do** you **live** here? — Yes, I **do**.", "**Does** he **speak** English? — No, he **doesn't**.", "Where **do** they **work**?", "What time **does** the film **start**?"],
    },
    {
      title: "How to say the -s",
      body: "The -s has three sounds. The third one adds an extra syllable:",
      table: { head: ["Sound", "Examples"], rows: [["/s/", "works, stops, likes"], ["/z/", "plays, lives, goes"], ["/ɪz/ (extra syllable)", "watch-es, us-es, dan-ces"]] },
    },
  ],

  possessives: [
    {
      title: "Possessive adjectives",
      table: {
        head: ["Subject", "Possessive", "Example"],
        rows: [["I", "**my**", "my phone"], ["you", "**your**", "your car"], ["he", "**his**", "his mum"], ["she", "**her**", "her dad"], ["it", "**its**", "its tail"], ["we", "**our**", "our flat"], ["they", "**their**", "their kids"]],
      },
      tip: "They never change for plural: my friend, my friends (Spanish: mi / mis).",
    },
    {
      title: "His or her? Look at the owner",
      body: "In Spanish, “su” works for everyone. In English it depends on **who owns it**, not on the thing.",
      examples: ["Pau and **his** sister.", "Marta and **her** brother.", "The kids and **their** dog.", "Laia loves **her** job."],
    },
    {
      title: "The 's: Ana's car",
      body: "For people and animals, add **'s** to the owner. The owner goes first — the opposite of Spanish!",
      examples: ["**Ana's** car (el coche de Ana)", "**my brother's** girlfriend", "**the dog's** bed"],
      tip: "Plural owners ending in -s just add ': my **parents'** house. Irregular plurals add 's: the **children's** toys.",
    },
    {
      title: "Mine, yours, hers…",
      body: "To avoid repeating the noun, use possessive pronouns: **mine, yours, his, hers, ours, theirs**.",
      examples: ["Is this your bag? — Yes, it's **mine**.", "That's not my coffee, it's **yours**.", "Whose keys are these? — They're **hers**."],
    },
    {
      title: "its vs it's · whose",
      table: { head: ["Word", "Meaning"], rows: [["**its**", "of it: The dog wags its tail."], ["**it's**", "it is / it has: It's raining."], ["**whose**", "asks for the owner: Whose phone is this?"]] },
    },
  ],

  "there-is": [
    {
      title: "There is = hay (one thing)",
      body: "Use **there is** (there's) + a / an + a singular noun, or + an uncountable noun.",
      examples: ["**There's** a pharmacy near here.", "**There is** a problem with my phone.", "**There's** some milk in the fridge."],
    },
    {
      title: "There are = hay (more than one)",
      examples: ["**There are** two bedrooms in my flat.", "**There are** a lot of tourists in summer.", "**There are** some good restaurants here."],
    },
    {
      title: "Negatives and questions",
      table: {
        head: ["", "Singular", "Plural"],
        rows: [["+", "There's a park.", "There are some parks."], ["–", "There **isn't** a park.", "There **aren't any** parks."], ["?", "**Is there** a park?", "**Are there any** parks?"]],
      },
      tip: "Short answers: Yes, there is. / No, there isn't. · Yes, there are. / No, there aren't.",
    },
    {
      title: "There is vs it is",
      body: "**There is** says that something exists (it's new information). **It is** describes something we already know about.",
      examples: ["**There's** a new café on my street. **It's** really nice.", "**There's** a dog in the garden. **It's** black."],
    },
    {
      title: "In the past: there was / there were",
      examples: ["**There was** a concert last night.", "**There were** a lot of people.", "**Was there** any food left? — No, there **wasn't**."],
      tip: "How many…? questions: How many people **are there** in your family?",
    },
  ],

  can: [
    {
      title: "Can = poder / saber hacer",
      body: "Use **can** for abilities (things you know how to do) and for possibility.",
      examples: ["I **can** swim. (sé nadar)", "She **can't** drive.", "**Can** you cook?", "You **can** see the sea from here."],
    },
    {
      title: "The form never changes",
      table: { head: ["", "Form"], rows: [["+", "I / she / they **can** play"], ["–", "I / she / they **can't** (cannot) play"], ["?", "**Can** you / he play?"]] },
      tip: "No -s, no to, no do: She can swim ✓ · She cans swim ✗ · She can to swim ✗ · Do you can…? ✗",
    },
    {
      title: "Permission and requests",
      examples: ["**Can** I open the window? (pedir permiso)", "**Can** you help me? (pedir un favor)", "**Could** you help me, please? (más educado)", "You **can't** park here. (no está permitido)"],
    },
    {
      title: "Past: could / couldn't",
      body: "The past of can is **could** (podía, sabía) and **couldn't**.",
      examples: ["When I was five, I **could** swim.", "I **couldn't** sleep last night.", "**Could** you see the stage?"],
    },
    {
      title: "Say it right: can vs can't",
      body: "In a sentence, **can** is weak and short (/kən/). **Can't** is strong and long (/kɑːnt/). The stress tells you which one it is!",
      examples: ["I can **swim**. (weak can)", "I **can't** swim. (strong can't)"],
    },
  ],

  questions: [
    {
      title: "The magic formula",
      body: "Most questions follow: **question word + auxiliary + subject + verb**.",
      table: { head: ["Question word", "Auxiliary", "Subject", "Verb"], rows: [["Where", "do", "you", "live?"], ["What", "does", "she", "do?"], ["When", "did", "they", "arrive?"], ["Why", "are", "you", "laughing?"]] },
    },
    {
      title: "Question words",
      table: {
        head: ["Word", "Asks about", "Example"],
        rows: [["What", "things", "What do you want?"], ["Who", "people", "Who is that?"], ["Where", "places", "Where do you work?"], ["When", "time", "When is the party?"], ["Why", "reasons", "Why are you sad?"], ["How", "the way", "How do you go to work?"], ["Which", "a choice", "Which one do you prefer?"], ["Whose", "the owner", "Whose bag is this?"]],
      },
    },
    {
      title: "How + adjective",
      examples: ["**How old** are you?", "**How much** is it?", "**How many** brothers do you have?", "**How often** do you go out?", "**How long** does it take?", "**How far** is the beach?"],
    },
    {
      title: "With be and can: just swap",
      body: "Be, can and other auxiliaries never need do. Just put them before the subject.",
      examples: ["You **are** tired. → **Are you** tired?", "She **can** swim. → **Can she** swim?", "Where **is** the station?"],
    },
    {
      title: "Subject questions: no do!",
      body: "When **who** or **what** is the subject (the one doing the action), don't use do / does / did:",
      examples: ["**Who lives** here? (not Who does live)", "**What happened**?", "**Who called** you?"],
      tip: "Compare: Who **did you call**? (you called someone) · Who **called you**? (someone called you)",
    },
  ],

  "this-that": [
    {
      title: "Near or far?",
      table: { head: ["", "Near (here)", "Far (there)"], rows: [["One", "**this** book", "**that** book"], ["Many", "**these** books", "**those** books"]] },
    },
    {
      title: "Without a noun",
      body: "They can also stand alone, as pronouns.",
      examples: ["**This** is my friend Ana.", "What's **that**?", "**These** are delicious!", "Are **those** yours?"],
    },
    {
      title: "Time: this week, that day",
      body: "**this** = the present or near time. **that** = the past or a moment in a story.",
      examples: ["**this** morning, **this** week, **this** year", "I was so tired **that** day.", "**these** days = nowadays"],
    },
    {
      title: "Phone calls and introductions",
      examples: ["Hi, **this is** Jan. (al teléfono)", "**This is** my sister, Laia. (presentar)", "Is **that** Marta? (al teléfono: ¿eres Marta?)"],
    },
    {
      title: "Quick reactions with that",
      body: "Natives use **that's** + adjective all the time to react:",
      examples: ["**That's** great!", "**That's** a pity.", "**That's** right.", "**That's** so funny!"],
      tip: "The th sound: put your tongue between your teeth. This (short i) · these (long ee).",
    },
  ],

  frequency: [
    {
      title: "From always to never",
      table: { head: ["Adverb", "How often"], rows: [["**always**", "100%"], ["**usually**", "90%"], ["**often**", "70%"], ["**sometimes**", "50%"], ["**rarely / hardly ever**", "10%"], ["**never**", "0%"]] },
    },
    {
      title: "Before the main verb",
      examples: ["I **always** get up early.", "She **never** eats meat.", "We **often** go to the beach.", "They **don't usually** call me."],
    },
    {
      title: "After the verb to be",
      examples: ["I'm **always** tired on Mondays.", "They're **never** late.", "It's **usually** sunny here."],
    },
    {
      title: "Sometimes can move",
      body: "**Sometimes** can also go at the start or at the end of the sentence.",
      examples: ["**Sometimes** I work from home.", "I work from home **sometimes**."],
    },
    {
      title: "Longer expressions go at the end",
      examples: ["every day / every week", "once a week · twice a month · three times a year", "on Mondays · at the weekend"],
      tip: "Never use never with not: “I never go” ✓ — “I don't never go” ✗.",
    },
  ],
};
