# The journal's voice

Shared by /add-recipe and /add-sheet. The readme's « CONTENT FUNDAMENTALS » and CLAUDE.md's
« Content & brand rules » and « Translating » are the authority; this is the working summary, with
what a new recipe or sheet most often gets wrong.

## French — the reference

- **The infinitive** everywhere the content tells the cook what to do (ADR 0015): « Faire
  revenir l'oignon », « L'égoutter », never « Fais revenir », never « tu / ton / ta / tes / te »
  in a recipe or a sheet — steps, tip, notes, comments, fallbacks, a gesture, « Le piège », care,
  previews. A knowing, adventurous tone, concrete and sensory, never gimmicky. The interface
  keeps the reader's voice (« Ton carnet », « Je cuisine »): that's not the content's to write.
- **No first person, ever** (ADR 0014): never « je / j' / mon / ma / mes / moi / nous » for the
  journal. It reports, impersonally, or says what to do in the infinitive.
- **The story** (`story.text`, 4–6 sentences) reports the dish's facts: its history and origin, its
  recognition (UNESCO, a national inventory, a protected designation…), how it is usually eaten,
  what it is today, any other notable fact the research found. Every fact verified (research.md
  « The story's facts »), sourced in the record's « Faits du récit », never on the page; a legend
  is said to be one (« selon un récit répandu »). Concrete words still: a name, a date, a place, a
  gesture — never a vague superlative. Signed `place`: the place alone, in its local spelling,
  **no date** (« Hà Nội », « Mercado Central, Belo Horizonte »).
- **The place** (`place`): a real place tied to the dish — a market, a street, a town known for it
  —, otherwise its region; its `note` says what the place is to the dish, impersonally, checked
  like the story.
- **Captions**, handwritten: the dish's sketch says what is drawn (« pães de queijo et
  cafezinho »); the postcard's says the place and the date of the picture (« le Mercado Central,
  vers 1930 »). Impersonal, lowercase.
- **An encyclopedia `note`**: a factual remark worth a note, checked, impersonal — or none. No
  signature, no purchase record (market, date, price).
- **The lead** (`lead`, under the title): one sentence that says what the dish is and why it's worth
  it. **The subtitle** (card): a few words, lowercase after the first.
- **Steps** in the infinitive, **one action a line** (ADR 0015): a step with one gesture is a
  sentence (a string); with several, an array of lines — one gesture a line, about 100
  characters at most, **five lines at most**, otherwise two steps (two ids in the structure, the
  timer and the uses on the right one). Merge two tiny gestures into one line before cutting a
  step. Times in figures (« 10 min »), the oven as « [[oven:180]] » so the fan-oven reader gets 160.
  - **A cue** — what the cook sees, hears or smells to stop — stays in its action's sentence,
    after a comma, marked `((jusqu'à …))`: « Faire dorer l'ail, 3 min, ((jusqu'à ce qu'il soit
    blond et croustillant)). » The page draws it in italics behind an eye.
  - **An option** is a line of its own: « Ou le faire hacher gros par le boucher. »
  - **A line that only holds with an optional** is wrapped whole: « {{garlic|Parsemer d'ail
    frit.}} » — removed, the line goes, and its dot with it.
- **Fallbacks** of a recipe's utensil open on « À défaut, … » (they have no label); a sheet's
  `fallback`, `substitute` and the previews' answers sit under the label « À défaut »: never
  repeat it, start on the infinitive (« Prendre un panier vapeur… »).
- **Ingredient lines**: the name is the foodstuff only; the gesture or use goes in `prep`
  (« à trancher fin »), the buying criterion in `note` (« bien mûre »). Quantities as dictated:
  « 2 citrons verts », « 1 bâton de cannelle »; a unit only measures (`g`, `ml`, `tbsp`, `bunch`…).
- **Typography**: « guillemets » with non-breaking spaces inside, apostrophe ’ or ' as the files
  already do, sentence case, no Title Case, CAPITALS only on stamps and small labels, no emoji,
  numbers with a comma decimal (« 1,5 kg »).
- **Names**: the dish's title is French's name for it when French has one (Houmous), otherwise its
  own in Latin letters with its diacritics (Phở bò, Bibimbap); its own name and script go to
  `DISH_NAMES`. Countries and cities in French (Viêt Nam, Hanoï); the stamp prints them in the
  place's language and script (`stampPrint`).

## English — a translation in the same voice

- No first person (“I”, “my”, “we”) and, in the content, **no “you”**: the bare imperative (“Drain
  it”, “Toast the rice, 8 to 10 min, ((until nutty brown))”), the same lines, cues and options as
  the French; « À défaut » is “Failing that”. Sentence case, **US spelling**,
  curly quotes “ ” and ’, no space before `: ; ? !`, never an emoji, numbers with a point (“1.5 kg”).
- Not a calque: say it as an English-language food writer would. Keep every fact, date and name.
- Dish names: English's name when it has one (Hummus, Shakshuka, Mrouzia tagine), otherwise the
  original in Latin letters with its diacritics. Ingredients in English (“chile” for the pepper,
  “chili” for the Texan dish); the French culinary terms English uses stay French (julienne,
  brunoise, bouquet garni). Places in their English form (Vietnam, Hanoi, Fez); the story's
  signature keeps the local spelling, with no date (“Hà Nội”).
- The site's words stay consistent: « fiche » “entry”, « déclinaison » “variation”, « Où le
  trouver » “Where to find it”, « Ton carnet » “Your journal”, « Je cuisine » “Let’s cook”.
- `rewrites` and « [[ref|…]] » marks are per language: an English alternative's `from` is the
  English words of the English step's mark.

## Never

- A comment in an ingredient's name (« gîte de bœuf à trancher fin » breaks the basket).
- A word on a stamp beyond the country, the region and the code; a date on a stamp.
- A shop, brand or person invented and presented as real; a real one cited without a source in the
  record; a price in euros on a card (cost is a facet, entered, never shown).
- An invented provenance: a market where something was bought, a date, a price paid, a « where I
  learned it ».
- A sentence French has and English hasn't (`content.test.ts` fails).
