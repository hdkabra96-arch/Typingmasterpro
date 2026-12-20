import { LanguageCode } from "./types";

export const GAME_WORDS: Record<LanguageCode, string[]> = {
  en: [
    "amber", "focus", "spark", "swift", "craft", "rhythm", "calm", "keys", "speed", "glide",
    "typed", "pulse", "skill", "brain", "flow", "mind", "laser", "orbit", "solar", "flame",
    "bright", "sharp", "clear", "clean", "track", "score", "boost", "level", "badge", "crown",
    "sprint", "drift", "flash", "shift", "space", "enter", "mouse", "cloud", "frame", "pixel",
    "anchor", "golden", "typing", "studio", "lesson", "streak", "master", "smooth", "finger",
    "meadow", "harbor", "silver", "bridge", "rocket", "planet", "horizon", "lantern", "compass",
    "harmony", "gravity", "freedom", "journey", "victory", "balance", "morning", "sunrise",
    "quantum", "crystal", "diamond", "velocity", "precision", "momentum", "keyboard", "champion",
    "marathon", "progress", "accuracy", "practice", "strategy", "sunlight", "creative", "powerful",
  ],
  es: [
    "fuego", "calma", "ritmo", "tecla", "clave", "campo", "brillo", "norte", "plaza", "mundo",
    "sello", "faro", "meta", "cielo", "viento", "nube", "barco", "foco", "camino", "logro",
    "rapido", "suave", "firme", "mente", "fuerza", "tiempo", "musica", "verano", "sombra", "oro",
    "paloma", "estela", "cuerda", "puente", "bosque", "sendero", "planeta", "destello", "memoria",
  ],
  fr: [
    "calme", "rythme", "clavier", "eclat", "plume", "flamme", "soleil", "nuage", "brise", "phare",
    "route", "force", "temps", "voyage", "monde", "cours", "score", "swift", "fleur", "pierre",
    "etoile", "verger", "lueur", "ombre", "sable", "matin", "pluie", "foret", "source", "horizon",
  ],
  de: [
    "kraft", "licht", "tempo", "taste", "fluss", "fokus", "punkt", "stern", "wolke", "anker",
    "traum", "worte", "blick", "klang", "pfad", "turm", "feuer", "sonne", "wind", "berg",
    "brücke", "schule", "wissen", "erfolg", "sicher", "schnell", "ruhig", "klar", "spitz", "glanz",
  ],
  pt: [
    "foco", "calma", "ritmo", "tecla", "chave", "brilho", "vento", "nuvem", "plano", "tempo",
    "mundo", "porto", "verde", "pedra", "farol", "norte", "trilha", "meta", "forca", "mente",
    "rapido", "suave", "claro", "forte", "vitoria", "energia", "estrela", "caminho", "memoria",
  ],
  it: [
    "ritmo", "calma", "fuoco", "luce", "vento", "tasto", "chiave", "strada", "ponte", "sole",
    "nuvola", "faro", "porto", "campo", "stella", "sogno", "scelta", "tempo", "mente", "forza",
    "veloce", "chiaro", "preciso", "viaggio", "energia", "successo", "armonia", "mattino",
  ],
  nl: [
    "tempo", "ritme", "focus", "licht", "vonk", "toets", "anker", "storm", "wind", "ster",
    "water", "brug", "toren", "paden", "wolk", "held", "doel", "rust", "snel", "vast",
    "helder", "sterk", "kader", "succes", "droom", "zomer", "morgen", "kracht", "groei",
  ],
  pl: [
    "tempo", "iskra", "klucz", "rytm", "fokus", "blask", "wiatr", "chmura", "droga", "most",
    "gwiazda", "spokoj", "sila", "czas", "swiat", "wynik", "cel", "kurs", "mapa", "okno",
  ],
  tr: [
    "odak", "hizli", "ritim", "tus", "isik", "yildiz", "bulut", "deniz", "yol", "kopru",
    "guc", "zaman", "dunya", "hedef", "basari", "sabah", "ruzgar", "golge", "bilen", "denge",
  ],
  uk: [
    "ритм", "фокус", "світло", "ключ", "шлях", "міст", "вітер", "хмара", "зірка", "сила",
    "час", "мета", "успіх", "ранок", "тиша", "вогонь", "спокій", "небо", "хвиля", "іскра",
  ],
};

export const RACE_SNIPPETS: Record<LanguageCode, string[]> = {
  en: [
    "Steady rhythm always beats frantic speed. Keep your eyes on the screen, let every keystroke land cleanly, and watch your pace climb smoothly across the finish line.",
    "Small habits practiced with calm focus compound faster than anyone expects. Anchor your index fingers on F and J, trust the layout, and glide through every single word.",
    "Great typing feels effortless because accuracy comes first. When typos vanish, momentum builds naturally and your hands move smoothly from thought straight to screen.",
    "Morning light poured across the desk as the race began. Calm shoulders and relaxed wrists keep your fingers nimble through every turn, sentence, and punctuation mark.",
    "Curious learners improve fastest because they pay attention to subtle patterns. Spot your tricky letter pairs, slow down just a touch, and sprint cleanly through the rest.",
    "Consistent practice beats marathon drills every week. Ten calm minutes at high accuracy locks muscle memory into place so tomorrow starts faster than yesterday.",
    "The train curved past blue coves and sunlit cliffs while passengers read quietly. Keep your own steady cadence from the opening word straight through to the checkered flag.",
    "Clean software and clear writing share the exact same secret: remove tiny points of friction, focus on what matters most, and stay calm under the ticking clock.",
    "Looking up at the wide night sky reminds us how much can be achieved with patience. Step by step, word by word, steady motion carries you first across the line.",
    "A well-kept library welcomes every reader with quiet focus and endless curiosity. Anchor both hands lightly on the home row and enjoy the sprint ahead.",
  ],
  es: [
    "El ritmo constante siempre supera a la prisa. Mantén la mirada en la pantalla, cuida cada pulsación y avanza con fluidez hacia la línea de meta.",
  ],
  fr: [
    "Un rythme régulier bat toujours la précipitation. Gardez les yeux sur l'écran, soignez chaque frappe et filez droit vers la ligne d'arrivée.",
  ],
  de: [
    "Ein ruhiger Rhythmus schlägt jede Hektik. Halte den Blick auf dem Bildschirm, triff jede Taste sauber und gleite souverän bis ins Ziel.",
  ],
  pt: [
    "O ritmo constante sempre vence a pressa. Mantenha os olhos na tela, acerte cada tecla com calma e cruze a linha de chegada com velocidade.",
  ],
  it: [
    "Un ritmo costante batte sempre la fretta. Tieni lo sguardo sullo schermo, cura ogni battuta e taglia il traguardo con precisione.",
  ],
  nl: [
    "Een rustig ritme wint het altijd van haast. Houd je ogen op het scherm, typ elke toets zuiver en glijd soepel naar de finish.",
  ],
  pl: [
    "Równy rytm zawsze wygrywa z pośpiechem. Patrz na ekran, trafiaj czysto w każdy klawisz i pewnie przekrocz linię mety.",
  ],
  tr: [
    "Dengeli ritim her zaman aceleyi yener. Gözlerini ekrandan ayırma, her tuşa temiz bas ve bitiş çizgisine güvenle ulaş.",
  ],
  uk: [
    "Рівний ритм завжди перемагає поспіх. Тримай погляд на екрані, точно натискай кожну клавішу і впевнено фінішуй.",
  ],
};

export function pickRandomWord(lang: LanguageCode, avoidStarts: Set<string>, minLen = 3, maxLen = 10): string {
  const pool = (GAME_WORDS[lang] ?? GAME_WORDS.en).filter(
    (w) => w.length >= minLen && w.length <= maxLen
  );
  const candidates = pool.filter((w) => !avoidStarts.has(w[0].toLowerCase()));
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}
