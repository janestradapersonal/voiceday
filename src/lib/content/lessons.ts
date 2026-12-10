import { MORE_LESSONS } from "./lessons-more";
import { FR_A1 } from "./lessons-fr-a1";
import { FR_B } from "./lessons-fr-b";

/**
 * Lessons: short grammar + vocabulary "episodes" with Pip.
 * Each one: a tiny scene → the trick → quick exercises → 3 words → your turn (speak or type).
 * In scene lines and examples, **bold** marks the grammar being taught.
 */

export type Exercise =
  | { type: "choose"; prompt: string; options: string[]; answer: number; why: string }
  | { type: "gap"; sentence: string; options: string[]; answer: number; why: string }
  | { type: "build"; prompt: string; answer: string; extra: string[]; why: string }
  | { type: "fix"; sentence: string; wrong: number; fixed: string; why: string };

export type Level = "A1" | "A2" | "B1" | "B2";
export type Task = { prompt: string; example: string };

export type Lesson = {
  id: string;
  title: string;
  topic: string; // the grammar point, short
  emoji: string;
  level: Level;
  color: "sun" | "grape" | "leaf" | "coral" | "sky";
  categories: string[]; // mistake categories this lesson helps with
  scene: { place: string; lines: { who: string; text: string }[] };
  rule: { title: string; points: string[]; trap: string };
  exercises: Exercise[];
  words: { term: string; meaning: string; example: string }[];
  write: Task; // final practice 1: write a sentence with the grammar
  speak: Task; // final practice 2: say it out loud
};

const CORE_LESSONS: Lesson[] = [
  {
    id: "present-simple-continuous",
    title: "Coffee with Pip",
    topic: "I work vs I'm working",
    emoji: "☕",
    level: "A2",
    color: "sun",
    categories: ["verb_agreement", "verb_forms"],
    scene: {
      place: "A busy café, Friday morning",
      lines: [
        { who: "Pip", text: "Hi Sam! What **are** you **doing** here?" },
        { who: "Sam", text: "**I'm waiting** for my sister. She **works** near here." },
        { who: "Pip", text: "Nice! **Do** you **come** here often?" },
        { who: "Sam", text: "Yes, I **come** every Friday. But today **I'm drinking** tea, not coffee!" },
      ],
    },
    rule: {
      title: "Always vs right now",
      points: ["Routines and facts → I **work**, she **works**", "Happening now or these days → **I'm working**, **she's working**", "Feelings and thoughts (know, like, want, understand) → no -ing"],
      trap: "Spanish uses one tense for both (trabajo). English doesn't: “I'm working now”, not “I work now”.",
    },
    exercises: [
      { type: "gap", sentence: "Look! It ___ outside.", options: ["rains", "is raining"], answer: 1, why: "“Look!” means right now → is raining." },
      { type: "gap", sentence: "My brother ___ in a bank.", options: ["work", "works", "working"], answer: 1, why: "He / she / it + -s for routines and facts." },
      { type: "choose", prompt: "Which one is correct?", options: ["I'm not understanding this word.", "I don't understand this word."], answer: 1, why: "“Understand” is a thinking verb: no -ing." },
      { type: "build", prompt: "Ask Pip what's happening now", answer: "What are you doing right now?", extra: ["do"], why: "Now → are you doing." },
      { type: "fix", sentence: "She don't drink coffee in the evening.", wrong: 1, fixed: "She doesn't drink coffee in the evening.", why: "He / she / it → doesn't." },
      { type: "gap", sentence: "We usually ___ dinner at nine.", options: ["have", "are having"], answer: 0, why: "“Usually” = routine → present simple." },
    ],
    words: [
      { term: "to grab a coffee", meaning: "to have a quick coffee", example: "Let's grab a coffee after class." },
      { term: "a regular", meaning: "someone who often goes to the same place", example: "I'm a regular at this café." },
      { term: "these days", meaning: "in this period of my life", example: "These days I'm working from home." },
    ],
    write: { prompt: "Write about your mornings: one routine and one thing that's different this week.", example: "I usually have breakfast at 8, but this week I'm getting up at 6." },
    speak: { prompt: "Tell Pip one thing you do every week and one thing you're doing these days.", example: "I play padel every Sunday, and these days I'm learning English." },
  },
  {
    id: "past-simple",
    title: "A crazy weekend",
    topic: "Past simple: went, had, did",
    emoji: "🎉",
    level: "A2",
    color: "coral",
    categories: ["past_tense"],
    scene: {
      place: "Monday morning, back at work",
      lines: [
        { who: "Pip", text: "How **was** your weekend, Lia?" },
        { who: "Lia", text: "Amazing! I **went** to a concert on Saturday." },
        { who: "Pip", text: "Cool! Who **did** you **go** with?" },
        { who: "Lia", text: "With my cousins. We **didn't get** home until 3 a.m.!" },
      ],
    },
    rule: {
      title: "Finished past",
      points: ["Regular verbs → + -ed: work → **worked**, play → **played**", "Irregular verbs → learn them: go → **went**, have → **had**, see → **saw**", "Questions and negatives → **did / didn't** + normal verb"],
      trap: "After did / didn't the verb goes back to normal: “Did you go?”, never “Did you went?”.",
    },
    exercises: [
      { type: "gap", sentence: "Yesterday I ___ my keys at work.", options: ["forget", "forgot", "forgotten"], answer: 1, why: "Yesterday → past simple: forget → forgot." },
      { type: "choose", prompt: "Which one is correct?", options: ["Did you see the match?", "Did you saw the match?"], answer: 0, why: "After “did”, use the normal verb: see." },
      { type: "gap", sentence: "We ___ a great time in Lisbon.", options: ["had", "have", "haved"], answer: 0, why: "Have → had (irregular)." },
      { type: "build", prompt: "Ask about last night", answer: "What did you do last night?", extra: ["done"], why: "did + normal verb: did you do." },
      { type: "fix", sentence: "I didn't went to class on Monday.", wrong: 2, fixed: "I didn't go to class on Monday.", why: "didn't + normal verb → go." },
      { type: "gap", sentence: "She ___ me last week.", options: ["calls", "called", "did called"], answer: 1, why: "Last week → called." },
    ],
    words: [
      { term: "to get home", meaning: "to arrive at your house", example: "I got home really late." },
      { term: "to stay up", meaning: "to not go to bed", example: "We stayed up talking all night." },
      { term: "exhausted", meaning: "very, very tired", example: "I was exhausted on Sunday." },
    ],
    write: { prompt: "Write 2 things you did yesterday evening.", example: "Yesterday I cooked pasta and I called my sister." },
    speak: { prompt: "What did you do last weekend? Say two things.", example: "I went to the beach and I watched a film with my friends." },
  },
  {
    id: "articles",
    title: "My new flat",
    topic: "a, the or nothing?",
    emoji: "🏠",
    level: "A2",
    color: "leaf",
    categories: ["articles"],
    scene: {
      place: "Moving day, boxes everywhere",
      lines: [
        { who: "Pip", text: "So you found **a** flat, Nora?" },
        { who: "Nora", text: "Yes! It's **a** small flat near **the** station." },
        { who: "Pip", text: "Does it have **a** balcony?" },
        { who: "Nora", text: "Yes, and **the** balcony is my favourite place. I love plants!" },
      ],
    },
    rule: {
      title: "a, the or nothing?",
      points: ["**a / an** → one thing, the first time you mention it: a flat, an idea", "**the** → a specific thing you both know: the station, the balcony", "**nothing** → things in general: I love plants. Life is short."],
      trap: "Spanish says “la vida”, “los perros”. English says “Life is beautiful”, “I love dogs”: no the for general ideas. And jobs need a: “She's a teacher”.",
    },
    exercises: [
      { type: "choose", prompt: "Which one is correct?", options: ["The life is beautiful.", "Life is beautiful."], answer: 1, why: "Life in general → no article." },
      { type: "gap", sentence: "She's ___ engineer.", options: ["a", "an", "—"], answer: 1, why: "Jobs need a / an, and an goes before a vowel sound." },
      { type: "gap", sentence: "Can you close ___ door, please?", options: ["a", "the"], answer: 1, why: "We both know which door → the." },
      { type: "fix", sentence: "My sister is teacher in Madrid.", wrong: 3, fixed: "My sister is a teacher in Madrid.", why: "Jobs need a / an: a teacher." },
      { type: "gap", sentence: "I don't like ___ horror films.", options: ["the", "—"], answer: 1, why: "Horror films in general → no article." },
      { type: "build", prompt: "Describe your street", answer: "There is a bakery near my house.", extra: ["an"], why: "First time you mention it → a bakery." },
    ],
    words: [
      { term: "a flat", meaning: "an apartment (British English)", example: "I share a flat with two friends." },
      { term: "the rent", meaning: "money you pay every month to live somewhere", example: "The rent is really high here." },
      { term: "a flatmate", meaning: "a person you share a flat with", example: "My flatmate cooks amazing pasta." },
    ],
    write: { prompt: "Write one thing you love in general and one specific thing in your room.", example: "I love books. The book on my desk is about Japan." },
    speak: { prompt: "Describe your home in two sentences.", example: "I live in a small flat near the beach. The kitchen is my favourite room." },
  },
  {
    id: "prepositions-time",
    title: "Planning a trip",
    topic: "in, on, at (time)",
    emoji: "✈️",
    level: "A2",
    color: "sky",
    categories: ["prepositions"],
    scene: {
      place: "Packing the night before",
      lines: [
        { who: "Pip", text: "When are you leaving, Max?" },
        { who: "Max", text: "**On** Friday, **at** six **in** the morning!" },
        { who: "Pip", text: "Wow, early! Where are you staying?" },
        { who: "Max", text: "At a hostel in Rome. We arrive **in** the afternoon." },
      ],
    },
    rule: {
      title: "Small, medium, big",
      points: ["**at** → an exact moment: at 6, at night, at the weekend", "**on** → days and dates: on Friday, on 3 May", "**in** → longer periods: in July, in 2025, in the morning"],
      trap: "Spanish “en” can be in, on or at. Learn them as chunks: at night, on Monday, in summer.",
    },
    exercises: [
      { type: "gap", sentence: "My birthday is ___ March.", options: ["in", "on", "at"], answer: 0, why: "Months → in." },
      { type: "gap", sentence: "See you ___ Monday!", options: ["in", "on", "at"], answer: 1, why: "Days → on." },
      { type: "gap", sentence: "I can't sleep ___ night.", options: ["in", "on", "at"], answer: 2, why: "Fixed chunk: at night." },
      { type: "choose", prompt: "Which one is correct?", options: ["We met in 2019.", "We met on 2019."], answer: 0, why: "Years → in." },
      { type: "fix", sentence: "The meeting is in 10:30.", wrong: 3, fixed: "The meeting is at 10:30.", why: "Clock times → at." },
      { type: "build", prompt: "Say when you study", answer: "I study in the morning.", extra: ["at"], why: "Parts of the day → in the morning." },
    ],
    words: [
      { term: "to book", meaning: "to reserve", example: "I booked a hostel online." },
      { term: "a layover", meaning: "a stop between two flights", example: "We have a two-hour layover in Paris." },
      { term: "to pack", meaning: "to put your things in a suitcase", example: "I always pack the night before." },
    ],
    write: { prompt: "Write when you usually do sport or see friends, with in, on and at.", example: "I play padel on Tuesdays at 7 in the evening." },
    speak: { prompt: "When is your next trip or holiday? Use in, on and at.", example: "I'm going to Paris in April, on the 12th, at 8 in the morning." },
  },
  {
    id: "present-perfect",
    title: "Have you ever…?",
    topic: "Present perfect vs past",
    emoji: "🌍",
    level: "B1",
    color: "grape",
    categories: ["past_tense", "verb_forms"],
    scene: {
      place: "A party, talking to someone new",
      lines: [
        { who: "Pip", text: "**Have** you ever **tried** sushi, Ana?" },
        { who: "Ana", text: "Yes, **I've tried** it a few times. I **ate** it in Tokyo last year!" },
        { who: "Pip", text: "No way! **Have** you **been** to Japan?" },
        { who: "Ana", text: "Yes, twice. But **I've** never **seen** Mount Fuji." },
      ],
    },
    rule: {
      title: "Experience vs a finished time",
      points: ["**have / has + past participle** → life experience, no time: I've been to Japan", "**past simple** → a specific finished time: I went there last year", "ever, never, already, yet, just → love the present perfect"],
      trap: "If you say WHEN (yesterday, in 2020, last year), use the past simple: “I saw it yesterday”, not “I've seen it yesterday”.",
    },
    exercises: [
      { type: "choose", prompt: "Which one is correct?", options: ["I've seen that film yesterday.", "I saw that film yesterday."], answer: 1, why: "“Yesterday” is a finished time → past simple." },
      { type: "gap", sentence: "___ you ever been to London?", options: ["Did", "Have", "Has"], answer: 1, why: "Experience question → Have you ever…?" },
      { type: "gap", sentence: "She has never ___ a horse.", options: ["ride", "rode", "ridden"], answer: 2, why: "has + past participle: ride → ridden." },
      { type: "gap", sentence: "Oh no, I ___ my keys! Can you help me look?", options: ["have lost", "lose"], answer: 0, why: "Past action, result now → present perfect." },
      { type: "build", prompt: "Ask Pip about experiences", answer: "Have you ever been to Japan?", extra: ["did"], why: "Have you ever + past participle." },
      { type: "fix", sentence: "I have went to Italy three times.", wrong: 2, fixed: "I have been to Italy three times.", why: "have + past participle: go → been / gone." },
    ],
    words: [
      { term: "No way!", meaning: "I can't believe it! (surprise)", example: "No way! You met Rosalía?" },
      { term: "a bucket list", meaning: "things you want to do in your life", example: "Seeing the Northern Lights is on my bucket list." },
      { term: "twice", meaning: "two times", example: "I've been to Paris twice." },
    ],
    write: { prompt: "Write 2 places you've been to and 1 you haven't.", example: "I've been to Rome and London, but I haven't been to Paris." },
    speak: { prompt: "Tell Pip something you've never done but want to do.", example: "I've never been to New York, but it's on my bucket list." },
  },
  {
    id: "future",
    title: "Weekend plans",
    topic: "will, going to, I'm meeting",
    emoji: "📅",
    level: "A2",
    color: "sun",
    categories: ["verb_forms"],
    scene: {
      place: "Friday afternoon",
      lines: [
        { who: "Pip", text: "What **are** you **doing** this weekend, Leo?" },
        { who: "Leo", text: "**I'm meeting** Marta on Saturday. **We're going to** cook paella." },
        { who: "Pip", text: "Yum! Do you know how to make it?" },
        { who: "Leo", text: "Not really… I think **it'll be** a disaster! **I'll** send you a photo." },
      ],
    },
    rule: {
      title: "Three futures",
      points: ["**I'm meeting…** → a plan with a time and place", "**I'm going to…** → something you already decided", "**I'll…** → a decision right now, a promise or a guess: I'll help you! I think it'll rain."],
      trap: "Don't use will for plans you already made: “I'm seeing my friends tonight”, not “I will see my friends tonight”.",
    },
    exercises: [
      { type: "choose", prompt: "The phone is ringing. You say:", options: ["I'll get it!", "I get it!"], answer: 0, why: "A decision at this moment → will." },
      { type: "gap", sentence: "We ___ to the cinema tonight — I bought the tickets.", options: ["are going", "will go"], answer: 0, why: "A plan already made → are going." },
      { type: "gap", sentence: "I think Spain ___ win the match.", options: ["will", "is"], answer: 0, why: "A guess about the future → will." },
      { type: "build", prompt: "Say your plan for tonight", answer: "I'm going to study tonight.", extra: ["will"], why: "Already decided → going to." },
      { type: "fix", sentence: "Tomorrow I will to call my mum.", wrong: 3, fixed: "Tomorrow I will call my mum.", why: "will + verb, no to." },
      { type: "gap", sentence: "Look at those clouds! It ___ rain.", options: ["is going to", "will to"], answer: 0, why: "You can see it coming → going to." },
    ],
    words: [
      { term: "to hang out", meaning: "to spend relaxed time with friends", example: "We hung out at the park." },
      { term: "to cancel", meaning: "to decide something won't happen", example: "They cancelled the concert." },
      { term: "to look forward to", meaning: "to be excited about something in the future", example: "I'm looking forward to the weekend." },
    ],
    write: { prompt: "Write one plan and one prediction for next year.", example: "I'm going to move to a new flat. I think it'll be a great year." },
    speak: { prompt: "What are you doing this weekend?", example: "I'm meeting my friends on Saturday and I'm going to play padel." },
  },
  {
    id: "comparatives",
    title: "Choosing a phone",
    topic: "bigger, more expensive, the best",
    emoji: "📱",
    level: "A2",
    color: "sky",
    categories: ["word_choice", "other"],
    scene: {
      place: "In a phone shop",
      lines: [
        { who: "Pip", text: "Which phone do you like, Kai?" },
        { who: "Kai", text: "This one is **cheaper**, but that one is **faster**." },
        { who: "Pip", text: "And the camera?" },
        { who: "Kai", text: "The blue one has **the best** camera. It's **more expensive than** the others." },
      ],
    },
    rule: {
      title: "Compare like a native",
      points: ["Short words → **-er / the -est**: cheap → cheaper → the cheapest", "Long words → **more / the most**: expensive → more expensive", "Irregular → good → **better** → **the best**; bad → **worse** → **the worst**"],
      trap: "Use than, not that or of: “bigger than my phone”. And never “more bigger”.",
    },
    exercises: [
      { type: "choose", prompt: "Which one is correct?", options: ["My phone is more big than yours.", "My phone is bigger than yours."], answer: 1, why: "Short word → bigger. Never more big." },
      { type: "gap", sentence: "This is ___ film I've ever seen!", options: ["the worst", "the baddest", "worse"], answer: 0, why: "bad → worse → the worst." },
      { type: "gap", sentence: "Madrid is bigger ___ Valencia.", options: ["that", "than", "of"], answer: 1, why: "Comparisons use than." },
      { type: "gap", sentence: "English is ___ than I thought.", options: ["easier", "more easy"], answer: 0, why: "Words ending in -y → -ier: easy → easier." },
      { type: "build", prompt: "Compare two seasons", answer: "Summer is better than winter.", extra: ["more"], why: "good → better than." },
      { type: "fix", sentence: "She is the most tall in her family.", wrong: 3, fixed: "She is the tallest in her family.", why: "Short word → the tallest." },
    ],
    words: [
      { term: "a bargain", meaning: "something good and cheap", example: "Only 20 euros? What a bargain!" },
      { term: "worth it", meaning: "good enough for what you pay", example: "It's expensive, but it's worth it." },
      { term: "a rip-off", meaning: "much too expensive", example: "Ten euros for a coffee? What a rip-off!" },
    ],
    write: { prompt: "Write about the best and the worst food for you.", example: "Pizza is the best food. Broccoli is worse than spinach!" },
    speak: { prompt: "Compare two cities, two foods or two phones.", example: "Barcelona is bigger than Girona, but Girona is quieter." },
  },
  {
    id: "countable-uncountable",
    title: "Cooking dinner",
    topic: "much, many, some, any",
    emoji: "🍝",
    level: "A2",
    color: "coral",
    categories: ["plurals"],
    scene: {
      place: "The kitchen, guests arrive at 8",
      lines: [
        { who: "Pip", text: "What do we need for the pasta, Eva?" },
        { who: "Eva", text: "**Some** tomatoes, **a little** cheese and **some** bread." },
        { who: "Pip", text: "How **many** eggs?" },
        { who: "Eva", text: "Two. And we don't have **much** time — they arrive at 8!" },
      ],
    },
    rule: {
      title: "Can you count it?",
      points: ["Countable → **many / a few**: many eggs, a few tomatoes", "Uncountable → **much / a little**, no plural: water, money, advice", "**some** in positive sentences, **any** in questions and negatives"],
      trap: "These are uncountable in English: information, advice, news, furniture, homework. So “some advice”, never “advices”.",
    },
    exercises: [
      { type: "choose", prompt: "Which one is correct?", options: ["Can you give me some advices?", "Can you give me some advice?"], answer: 1, why: "Advice is uncountable: no -s." },
      { type: "gap", sentence: "How ___ money do you have?", options: ["many", "much"], answer: 1, why: "Money is uncountable → much." },
      { type: "gap", sentence: "There aren't ___ eggs in the fridge.", options: ["some", "any"], answer: 1, why: "Negative → any." },
      { type: "gap", sentence: "I have ___ friends in London.", options: ["a few", "a little"], answer: 0, why: "Friends are countable → a few." },
      { type: "fix", sentence: "I need more informations about the course.", wrong: 3, fixed: "I need more information about the course.", why: "Information is uncountable: no -s." },
      { type: "build", prompt: "Ask about the fridge", answer: "Is there any milk in the fridge?", extra: ["many"], why: "Question → any; milk is uncountable." },
    ],
    words: [
      { term: "a pinch of salt", meaning: "a very small amount of salt", example: "Add a pinch of salt." },
      { term: "leftovers", meaning: "food left after a meal", example: "We had leftovers for lunch." },
      { term: "to run out of", meaning: "to have no more of something", example: "We've run out of milk." },
    ],
    write: { prompt: "Write your shopping list as one sentence.", example: "I need some bread, a few apples and a little cheese." },
    speak: { prompt: "What's in your fridge right now? Use some, any or a lot of.", example: "There's some cheese and a lot of yogurt, but there isn't any milk." },
  },
  {
    id: "gerund-infinitive",
    title: "The job interview",
    topic: "enjoy doing vs want to do",
    emoji: "💼",
    level: "B1",
    color: "grape",
    categories: ["verb_forms"],
    scene: {
      place: "A job interview (Pip is the boss!)",
      lines: [
        { who: "Pip", text: "So, Rita, why do you want **to work** here?" },
        { who: "Rita", text: "I enjoy **working** with people, and I'd like **to learn** more about marketing." },
        { who: "Pip", text: "And in your free time?" },
        { who: "Rita", text: "I love **running**, and I'm thinking of **learning** Japanese!" },
      ],
    },
    rule: {
      title: "-ing or to?",
      points: ["enjoy, finish, avoid, mind + **-ing**: I enjoy cooking", "want, need, decide, hope, would like + **to**: I want to travel", "After a preposition, always **-ing**: good at drawing, thinking of moving"],
      trap: "“Interested in”, “good at”, “thinking of” + -ing: “I'm interested in learning”, not “interested to learn”.",
    },
    exercises: [
      { type: "gap", sentence: "I enjoy ___ new people.", options: ["meeting", "to meet"], answer: 0, why: "enjoy + -ing." },
      { type: "gap", sentence: "She decided ___ her job.", options: ["leaving", "to leave"], answer: 1, why: "decide + to." },
      { type: "choose", prompt: "Which one is correct?", options: ["I'm good at cooking.", "I'm good at cook."], answer: 0, why: "After a preposition (at) → -ing." },
      { type: "gap", sentence: "Would you like ___ a coffee?", options: ["having", "to have"], answer: 1, why: "would like + to." },
      { type: "fix", sentence: "I'm thinking to move to London.", wrong: 2, fixed: "I'm thinking of moving to London.", why: "thinking of + -ing." },
      { type: "build", prompt: "Say what you love", answer: "I love listening to music.", extra: ["listen"], why: "love + -ing sounds natural here." },
    ],
    words: [
      { term: "a strength", meaning: "something you're good at", example: "My biggest strength is teamwork." },
      { term: "to apply for", meaning: "to formally ask for a job", example: "I applied for a job in Berlin." },
      { term: "a team player", meaning: "someone who works well with others", example: "I'm a real team player." },
    ],
    write: { prompt: "Write what you're good at and what you want to learn.", example: "I'm good at listening, and I want to learn to surf." },
    speak: { prompt: "What do you enjoy doing, and what do you want to do this year?", example: "I enjoy cooking, and this year I want to learn to surf." },
  },
  {
    id: "conditionals",
    title: "If I won the lottery",
    topic: "If it rains… / If I won…",
    emoji: "💰",
    level: "B1",
    color: "leaf",
    categories: ["verb_forms", "other"],
    scene: {
      place: "Daydreaming on the sofa",
      lines: [
        { who: "Pip", text: "Omar, what would you do if you **won** the lottery?" },
        { who: "Omar", text: "If I **won**, **I'd travel** around the world!" },
        { who: "Pip", text: "And if it **rains** tomorrow?" },
        { who: "Omar", text: "If it **rains**, **I'll stay** at home and watch films." },
      ],
    },
    rule: {
      title: "Real or imaginary?",
      points: ["Real future: **If + present, will…** → If it rains, I'll stay home.", "Imaginary: **If + past, would…** → If I won, I'd travel.", "Never will or would right after if."],
      trap: "Spanish says “Si tuviera…”. English: “If I had more time…”, not “If I would have more time”.",
    },
    exercises: [
      { type: "gap", sentence: "If it ___ tomorrow, we'll go to the beach.", options: ["will be sunny", "is sunny"], answer: 1, why: "If + present, will." },
      { type: "gap", sentence: "If I ___ rich, I'd buy a house by the sea.", options: ["were", "am", "will be"], answer: 0, why: "Imaginary → past (were / was) + would." },
      { type: "choose", prompt: "Which one is correct?", options: ["If I would have time, I'd help you.", "If I had time, I'd help you."], answer: 1, why: "No would after if → If I had." },
      { type: "gap", sentence: "If you heat ice, it ___.", options: ["melts", "would melt"], answer: 0, why: "Facts that are always true: if + present, present." },
      { type: "build", prompt: "Imagine you could fly", answer: "If I could fly, I would go to Japan.", extra: ["will"], why: "Imaginary → could… would." },
      { type: "fix", sentence: "If I will see her, I'll tell her.", wrong: 2, fixed: "If I see her, I'll tell her.", why: "No will after if." },
    ],
    words: [
      { term: "to quit", meaning: "to stop doing something (like a job)", example: "If I won, I'd quit my job." },
      { term: "to treat yourself", meaning: "to buy or do something nice for yourself", example: "I treated myself to a massage." },
      { term: "to daydream", meaning: "to think about nice things that aren't real", example: "I daydream about living by the sea." },
    ],
    write: { prompt: "Write what you'll do if it rains this weekend.", example: "If it rains this weekend, I'll stay at home and read." },
    speak: { prompt: "What would you do if you had a free year?", example: "If I had a free year, I'd learn Japanese and travel around Asia." },
  },
];

/** The course, in teaching order: from absolute basics (A1) to B2. */
const COURSE_ORDER = [
  // A1
  "to-be", "present-simple", "possessives", "there-is", "can", "questions", "this-that", "frequency",
  // A2
  "present-simple-continuous", "articles", "was-were", "past-simple", "past-continuous", "prepositions-time", "prepositions-place",
  "countable-uncountable", "comparatives", "future", "obligation",
  // B1
  "present-perfect", "for-since", "used-to", "gerund-infinitive", "conditionals", "phrasal-verbs", "relative-clauses", "passive",
  // B2
  "reported-speech", "third-conditional", "deduction",
];
const ALL = [...CORE_LESSONS, ...MORE_LESSONS];
export const LESSONS: Lesson[] = COURSE_ORDER.map((id) => {
  const l = ALL.find((x) => x.id === id);
  if (!l) throw new Error(`Missing lesson ${id}`);
  return l;
});

export const LEVELS: { level: Level; name: string; blurb: string }[] = [
  { level: "A1", name: "Beginner", blurb: "The building blocks: to be, routines, questions" },
  { level: "A2", name: "Elementary", blurb: "Talk about the past, plans and everyday life" },
  { level: "B1", name: "Intermediate", blurb: "Experiences, habits and sounding natural" },
  { level: "B2", name: "Upper-intermediate", blurb: "Stories, regrets and guesses like a native" },
];

/** French course: starts from the very basics (sounds, greetings) up to B1. */
export const FRENCH_LESSONS: Lesson[] = [...FR_A1, ...FR_B];

/** The course for the language you're learning. */
export const courseFor = (lang: string | null | undefined): Lesson[] => (lang === "fr" ? FRENCH_LESSONS : LESSONS);
export const levelsFor = (lessons: Lesson[]) => LEVELS.filter((l) => lessons.some((x) => x.level === l.level));
export const langOfLesson = (id: string) => (id.startsWith("fr-") ? "fr" : "en");

export const getLesson = (id: string) => LESSONS.find((l) => l.id === id) ?? FRENCH_LESSONS.find((l) => l.id === id) ?? null;

/** Stars from mistakes on the first try. */
export const starsFor = (wrong: number) => (wrong === 0 ? 3 : wrong <= 2 ? 2 : 1);

/** A lesson is passed with 2 or 3 stars (at most 2 mistakes). */
export const PASS_STARS = 2;
export const isPassed = (stars: Map<string, number>, id: string) => (stars.get(id) ?? 0) >= PASS_STARS;

/** Strict levels: a level opens only when EVERY lesson of all the levels before it is passed. */
export function lockedLevels(lessons: Lesson[], stars: Map<string, number>): Set<Level> {
  const locked = new Set<Level>();
  let open = true;
  for (const { level } of levelsFor(lessons)) {
    if (!open) locked.add(level);
    if (!lessons.filter((l) => l.level === level).every((l) => isPassed(stars, l.id))) open = false;
  }
  return locked;
}

export const isLessonLocked = (lesson: Lesson, stars: Map<string, number>) => lockedLevels(courseFor(langOfLesson(lesson.id)), stars).has(lesson.level);

/** The lesson to do next: the first one not passed yet (preferring your weak spot), only inside open levels. */
export function pickNextLesson(lessons: Lesson[], stars: Map<string, number>, focusCategory?: string | null): Lesson {
  const locked = lockedLevels(lessons, stars);
  const open = lessons.filter((l) => !locked.has(l.level));
  const notPassed = open.filter((l) => !isPassed(stars, l.id));
  return (
    (focusCategory && notPassed.find((l) => l.categories.includes(focusCategory))) ||
    notPassed[0] ||
    (focusCategory && open.find((l) => l.categories.includes(focusCategory) && (stars.get(l.id) ?? 0) < 3)) ||
    open.find((l) => (stars.get(l.id) ?? 0) < 3) ||
    open[0]
  );
}
