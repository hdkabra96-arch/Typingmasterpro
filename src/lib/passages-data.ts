import { LanguageCode } from "./types";

export interface Passage {
  id: string;
  language: LanguageCode;
  difficulty: "standard" | "beginner" | "tech";
  title: string;
  text: string;
}

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "EN" },
  { code: "es", label: "Español", flag: "ES" },
  { code: "fr", label: "Français", flag: "FR" },
  { code: "de", label: "Deutsch", flag: "DE" },
  { code: "pt", label: "Português", flag: "PT" },
  { code: "it", label: "Italiano", flag: "IT" },
  { code: "nl", label: "Nederlands", flag: "NL" },
];

export const PASSAGES: Passage[] = [
  // --- 20 Diverse Original English Passages ---
  {
    id: "en-1",
    language: "en",
    difficulty: "standard",
    title: "The Craft of Calm Speed",
    text: "Great typists rarely rush their keystrokes. Instead, they focus on steady rhythm, relaxed shoulders, and clean hand placement across the home row. When accuracy comes first, your fingers learn the true distance between every letter and symbol without hesitation. Over just a few weeks of calm daily practice, your speed climbs effortlessly while typos fade into the background. Clear thinking flows straight from mind to screen, turning writing, coding, and communication into something light, natural, and surprisingly enjoyable every single day.",
  },
  {
    id: "en-2",
    language: "en",
    difficulty: "standard",
    title: "Morning Focus",
    text: "Early morning light poured across the wooden desk as Maya opened her notebook and brewed a cup of warm tea. The street outside was still quiet, interrupted only by distant footsteps and the soft hum of a passing bicycle. She took a slow breath, placed both hands lightly on the keyboard, and began outlining the next chapter of her project. Small habits practiced with patience always outlast sudden bursts of energy. One clear paragraph at a time, big ambitions turn into real, finished work that speaks for itself.",
  },
  {
    id: "en-3",
    language: "en",
    difficulty: "standard",
    title: "How Muscle Memory Works",
    text: "Learning to touch type is similar to learning a musical instrument. In the beginning, every single note asks for deliberate thought and careful eye contact. With repetition, however, the brain moves those motions into procedural memory, freeing your conscious mind to think about ideas, melody, and meaning rather than finger coordinates. That is why short, consistent sessions of ten to fifteen minutes beat marathon drills. Rest locks the patterns in place, so tomorrow always starts a little smoother and faster than today.",
  },
  {
    id: "en-4",
    language: "en",
    difficulty: "tech",
    title: "Modern Web Architecture",
    text: "Reliable software begins with simple, readable building blocks that teams can understand at a glance. Clean interfaces reduce cognitive load, predictable state flows prevent subtle bugs, and fast feedback loops keep momentum high throughout every sprint. When engineers write thoughtful tests alongside small, focused pull requests, shipping improvements becomes calm and repeatable instead of stressful. Over time, craft compounds quietly: pages load faster, designs feel cohesive, and users trust every click without even thinking about the complexity underneath.",
  },
  {
    id: "en-5",
    language: "en",
    difficulty: "beginner",
    title: "Simple Warm-Up",
    text: "keep your hands light on the keys and look straight at the screen. take your time with each word and press space with your thumb. good form always beats rushing. if you make a slip, fix it calmly and keep your smooth pace going from word to word. steady practice each day builds trust in your fingers and makes typing feel easy and fun.",
  },
  {
    id: "en-6",
    language: "en",
    difficulty: "standard",
    title: "The Old Bookshop",
    text: "Tucked between a bakery and a flower stall, the corner bookshop smelled faintly of cedar shelves and aged paper. Narrow ladders leaned beside towering stacks of history, travel essays, and handwritten maps from distant harbors. Regular visitors rarely hurried down the aisles; they liked discovering unexpected stories resting behind unfamiliar spines. On rainy afternoons, the brass bell above the door chimed gently as readers shook off their umbrellas and settled near the window with a quiet novel and a warm mug of coffee.",
  },
  {
    id: "en-7",
    language: "en",
    difficulty: "standard",
    title: "Why Deep Work Matters",
    text: "Modern workspaces overflow with pings, pop-ups, and urgent little alerts that fracture attention every few minutes. Yet the projects we feel proudest of almost always demand long stretches of uninterrupted thought. Closing extra tabs, silencing your phone, and setting a clear goal for the next forty minutes can double both the quality and enjoyment of your output. Focus is not a fixed talent reserved for a lucky few; it is a quiet muscle that grows stronger every single time you protect an hour of calm thinking.",
  },
  {
    id: "en-8",
    language: "en",
    difficulty: "standard",
    title: "Night Sky Over the Hills",
    text: "Miles beyond the glow of city streetlamps, the hillside turns completely still after dusk. As your eyes adjust to the darkness, hundreds of faint stars appear between the brighter constellations overhead. A cool breeze carries the scent of pine needles through the grass while crickets keep a steady rhythm along the ridge. People have navigated oceans, measured seasons, and imagined countless legends beneath this very same sky. Looking up for just five minutes restores perspective better than almost anything else.",
  },
  {
    id: "en-9",
    language: "en",
    difficulty: "tech",
    title: "Designing Clear Interfaces",
    text: "Thoughtful design rarely shouts for attention; instead, it removes tiny points of friction until a tool feels obvious on the first visit. Generous spacing guides the eye naturally from headline to action, legible typography keeps reading effortless on every screen size, and subtle contrast separates primary controls from supporting details. Good designers listen carefully to where real people pause or hesitate, then simplify those moments until every button, label, and transition earns its place on the page.",
  },
  {
    id: "en-10",
    language: "en",
    difficulty: "standard",
    title: "The Value of Curiosity",
    text: "Curious people tend to ask simple questions that others skip past. They wonder why a bridge curves a certain way, how a chef balances spice and citrus, or what makes a short story linger in memory years later. That habit of noticing keeps everyday life vibrant and turns ordinary commutes into quiet adventures. You do not need to memorize every answer to benefit from curiosity; simply staying open, observant, and eager to learn keeps your mind sharp at any age.",
  },
  {
    id: "en-11",
    language: "en",
    difficulty: "standard",
    title: "Lessons From Long Trails",
    text: "Hiking up a steep mountain trail teaches patience faster than any textbook. If you stare continuously at the distant summit, every switchback feels endless and heavy. When you instead focus on the next ten steps, steady breathing, and the sound of gravel under your boots, progress happens almost quietly. Halfway up, the trees open to reveal a wide valley silvered by sunlight and moving cloud shadows. Taking time to pause, drink water, and look back makes the entire climb worthwhile.",
  },
  {
    id: "en-12",
    language: "en",
    difficulty: "standard",
    title: "The Art of Clear Writing",
    text: "Strong writing is built from honest words arranged in a clean order. Complex ideas do not require tangled sentences or oversized vocabulary; in fact, the sharpest thinkers usually explain difficult concepts in plain, direct language. Reading your draft aloud quickly reveals clunky phrases, repeated words, and missing transitions that silent skimming hides. Cutting unnecessary filler lets your real point shine through, helping busy readers understand what you mean on the very first pass.",
  },
  {
    id: "en-13",
    language: "en",
    difficulty: "standard",
    title: "Coastal Train Journey",
    text: "The morning train hugged the edge of the cliffs, curving gently beside foaming blue coves and small fishing villages. Sunlight flickered across the wooden table as passengers sipped espresso, folded newspapers, and watched seagulls drift lazily alongside the carriage windows. There is a rare peace in moving swiftly through a landscape without having to steer. Every station offered a brief postcard view: painted shutters, terracotta rooftops, and orchards stretching up toward the misty hills behind the shore.",
  },
  {
    id: "en-14",
    language: "en",
    difficulty: "tech",
    title: "Open Source Collaboration",
    text: "Millions of useful libraries, editors, and utilities exist because strangers across continents decided to share their work openly. A student in one time zone files a clear bug report, a maintainer refines the reproduction steps, and a developer thousands of miles away submits a neat fix before morning. Clear documentation, kind code reviews, and patient mentoring turn small repositories into lasting communities that power schools, startups, and scientific research around the globe.",
  },
  {
    id: "en-15",
    language: "en",
    difficulty: "standard",
    title: "Small Daily Momentum",
    text: "Big resolutions often collapse because they ask for dramatic change overnight. A far smarter approach starts with a habit so small that you never feel tempted to skip it: ten minutes of reading, a brisk walk after lunch, one clean typing drill before checking email. Those modest actions seem almost trivial on a single Tuesday, yet stacked across months they transform confidence, stamina, and skill. Consistency quietly outperforms intensity every single time.",
  },
  {
    id: "en-16",
    language: "en",
    difficulty: "standard",
    title: "Sound of a Kitchen",
    text: "Every lively kitchen has its own comforting soundtrack. Herbs meet the wooden cutting board in a brisk tap, garlic sizzles softly in warm olive oil, and a heavy ceramic pot simmers steadily on the back burner. Good cooking relies less on rare ingredients and more on timing, attention, and tasting as you go. Sharing a freshly prepared meal around a crowded table turns an ordinary weeknight into a memory everyone carries home with them.",
  },
  {
    id: "en-17",
    language: "en",
    difficulty: "standard",
    title: "Building Better Maps",
    text: "Early cartographers drew coastlines from compass bearings, star sightings, and careful notes kept by sailors crossing uncharted waters. Whenever a voyage returned with new measurements, mapmakers refined every bay and peninsula by hand using fine brass pens. Today, satellites orbit overhead updating roads and weather patterns in real time, yet the core purpose of a map remains unchanged: to help travelers picture where they stand and choose the clearest route forward.",
  },
  {
    id: "en-18",
    language: "en",
    difficulty: "standard",
    title: "Quiet Libraries",
    text: "Public libraries remain some of the most welcoming rooms ever built. Anyone can step inside from the noise of the street, pick a comfortable chair, and explore centuries of science, poetry, photography, and local history without spending a cent. Children discover their first favorite adventures near colorful low shelves while students prepare quietly for exams beside tall arched windows. A well-kept library proves that shared knowledge makes an entire neighborhood brighter and stronger.",
  },
  {
    id: "en-19",
    language: "en",
    difficulty: "standard",
    title: "The Rhythm of Seasons",
    text: "Changing seasons give structure and surprise to the calendar year. Crisp spring rain wakes green buds along bare branches, bright summer evenings stretch long after dinner, autumn paints quiet sidewalks in gold and copper, and winter invites warm scarves, slower mornings, and hearty soup. Paying attention to subtle shifts in temperature, light, and birdsong grounds us in the present moment and reminds us that every chapter naturally makes room for the next.",
  },
  {
    id: "en-20",
    language: "en",
    difficulty: "tech",
    title: "Practicing Problem Solving",
    text: "When faced with a stubborn technical challenge, rushing straight to random fixes usually doubles the time spent debugging. Calm engineers pause first to reproduce the issue reliably, read the exact error message, and isolate the smallest possible cause. Testing one clear hypothesis at a time turns guesswork into steady discovery. Once the solution clicks into place, writing down what caused the bug helps the entire team recognize the pattern effortlessly next time.",
  },

  // --- Multilingual Passages ---
  {
    id: "es-1",
    language: "es",
    difficulty: "standard",
    title: "Ritmo y claridad",
    text: "Escribir con los diez dedos transforma por completo la forma en que trabajas y estudias cada dia. Al principio conviene avanzar con calma, cuidando la postura de la espalda y manteniendo las munecas relajadas. Cuando priorizas la precision sobre la prisa, tu memoria muscular aprende la ubicacion exacta de cada tecla sin necesidad de bajar la mirada.",
  },
  {
    id: "es-2",
    language: "es",
    difficulty: "standard",
    title: "Mañana tranquila",
    text: "La luz suave de la mañana iluminaba la mesa de madera mientras sonaba musica tranquila de fondo. Con diez minutos de practica constante cada dia, tus dedos encuentran el ritmo natural del teclado y tus ideas fluyen directamente hacia la pantalla con claridad y confianza.",
  },
  {
    id: "fr-1",
    language: "fr",
    difficulty: "standard",
    title: "La fluidité au clavier",
    text: "Apprendre la dactylographie repose sur la régularité plutôt que sur la force. Placez doucement vos doigts sur la rangée de base, gardez les épaules détendues et laissez vos yeux suivre le texte à l'écran. Chaque frappe précise renforce votre mémoire musculaire et vous permet de gagner en vitesse sans stress.",
  },
  {
    id: "fr-2",
    language: "fr",
    difficulty: "standard",
    title: "L'habitude quotidienne",
    text: "Dix minutes par jour suffisent pour ressentir un confort durable dans votre travail quotidien. En privilégiant la précision avant la vitesse, les fautes disparaissent peu à peu et le clavier devient un outil naturel qui accompagne chacune de vos idées.",
  },
  {
    id: "de-1",
    language: "de",
    difficulty: "standard",
    title: "Ruhig und sicher tippen",
    text: "Schnelles Schreiben beginnt nicht mit Hektik, sondern mit einem ruhigen und gleichmäßigen Rhythmus. Wer seine Finger entspannt auf der Grundreihe hält und die Genauigkeit in den Mittelpunkt stellt, merkt schnell, wie die Fehlerquote sinkt und das Tempo steigt.",
  },
  {
    id: "de-2",
    language: "de",
    difficulty: "standard",
    title: "Kleine Schritte",
    text: "Kurze tägliche Übungen über zehn Minuten bringen mehr als seltene lange Einheiten. Mit Geduld entsteht ein sicheres Gefühl für jede Taste, sodass Gedanken mühelos und ohne Unterbrechung auf dem Bildschirm erscheinen.",
  },
  {
    id: "pt-1",
    language: "pt",
    difficulty: "standard",
    title: "Constância gera velocidade",
    text: "Digitar bem é uma habilidade que acompanha você em todos os projetos digitais. Em vez de olhar para baixo em busca de cada letra, confie na posição inicial dos dedos e mantenha um ritmo constante do começo ao fim.",
  },
  {
    id: "pt-2",
    language: "pt",
    difficulty: "standard",
    title: "Foco na precisão",
    text: "Com paciência e prática diária de poucos minutos, a precisão se torna automática e a velocidade cresce de maneira leve, natural e duradoura. Mantenha os ombros relaxados e aproveite cada sessão de treino.",
  },
  {
    id: "it-1",
    language: "it",
    difficulty: "standard",
    title: "Precisione e ritmo",
    text: "Scrivere velocemente alla tastiera nasce dalla costanza e dalla cura della postura. Appoggia leggermente le dita sulla riga centrale, rilassa le spalle e segui le parole sullo schermo senza fretta.",
  },
  {
    id: "it-2",
    language: "it",
    difficulty: "standard",
    title: "Dieci minuti al giorno",
    text: "Quando la precisione diventa un'abitudine, la velocità cresce da sola e il lavoro quotidiano risulta molto più leggero e piacevole. Allenati con calma e nota i progressi settimana dopo settimana.",
  },
  {
    id: "nl-1",
    language: "nl",
    difficulty: "standard",
    title: "Rustig leren blindtypen",
    text: "Goed leren typen begint met ontspannen handen en een rustig tempo. Houd je vingers op de basisrij en focus eerst op foutloos werken voordat je sneller gaat.",
  },
  {
    id: "nl-2",
    language: "nl",
    difficulty: "standard",
    title: "Dagelijkse routine",
    text: "Door elke dag tien minuten te oefenen bouw je blijvend spiergeheugen op en vloeien je gedachten moeiteloos naar het scherm zonder naar beneden te kijken.",
  },
];

const RECENT_KEY = "typing-master-pro-recent-passages";

function getRecentIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecentId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const prev = getRecentIds().filter((x) => x !== id);
    const next = [id, ...prev].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function pickPassage(
  language: LanguageCode,
  excludeId?: string
): Passage {
  const matching = PASSAGES.filter((p) => p.language === language);
  const pool = matching.length > 0 ? matching : PASSAGES.filter((p) => p.language === "en");

  const recent = getRecentIds();
  const avoidSet = new Set<string>(recent);
  if (excludeId) avoidSet.add(excludeId);

  // Prefer passages not seen in the last 8 refreshes/selections
  let candidates = pool.filter((p) => !avoidSet.has(p.id));
  if (candidates.length === 0) {
    // Fall back to simply excluding the immediately preceding passage
    candidates = excludeId && pool.length > 1 ? pool.filter((p) => p.id !== excludeId) : pool;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  saveRecentId(chosen.id);
  return chosen;
}

export function repeatPassageToLength(text: string, minChars: number): string {
  let result = text;
  while (result.length < minChars) {
    result = `${result} ${text}`;
  }
  return result;
}

/**
 * Builds a multi-paragraph typing passage from DISTINCT passages in the same language
 * so users never see the same paragraph repeating back-to-back on 1/2/5 minute tests.
 */
export function buildNonRepeatingText(
  language: LanguageCode,
  firstPassage: Passage,
  minChars: number
): string {
  const sameLang = PASSAGES.filter((p) => p.language === language && p.id !== firstPassage.id);
  const enExtras =
    language === "en"
      ? []
      : PASSAGES.filter((p) => p.language === "en" && p.id !== firstPassage.id);

  // Deterministic-feeling shuffle per call using Fisher-Yates
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const pool = [...shuffle(sameLang), ...shuffle(enExtras)];
  const parts: string[] = [firstPassage.text];
  let total = firstPassage.text.length;
  let idx = 0;

  while (total < minChars && pool.length > 0) {
    const next = pool[idx % pool.length];
    parts.push(next.text);
    total += next.text.length + 1;
    idx += 1;
  }

  return parts.join(" ");
}
