# The journal's voice

Shared by /add-recipe and /add-sheet. The readme's « CONTENT FUNDAMENTALS » and CLAUDE.md's
« Content & brand rules » and « Translating » are the authority; this is the working summary, with
what a new recipe or sheet most often gets wrong.

## French — the reference

- **Tutoiement** everywhere the site speaks to the reader (« Fais revenir », « Tu y es presque »);
  a knowing, adventurous tone, concrete and sensory, never gimmicky.
- **The explorer speaks as « je » in three places only**: the story (`story.text`), the handwritten
  captions (the dish's sketch, the postcard), the encyclopedia's `note`. Elsewhere the journal is impersonal or addresses
  « tu ».
- **The story** (3–4 sentences): one morning, one street, one person, one detail that makes the dish
  — the street's real name, the hour, a sound or a smell; the dish's lineage in a clause. Signed
  `place` in the local spelling with month and year (« Hà Nội, mars 2026 »); dates stay in the
  journal's past (2024–2026). Invented but plausible: no real person named, nothing a local would
  find false (the right market, the right season, the right way of serving).
- **The lead** (`lead`, under the title): one sentence that says what the dish is and why it's worth
  it. **The subtitle** (card): a few words, lowercase after the first.
- **Steps** in the imperative, tutoiement, one action per sentence, the cues a cook watches for
  (« jusqu'à ce que l'oignon noircisse par endroits »), times in figures (« 10 min »), the oven
  as « [[oven:180]] » so the fan-oven reader gets 160.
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

- First person in the story, the informal “you” elsewhere, sentence case, **US spelling**, curly
  quotes “ ” and ’, no space before `: ; ? !`, never an emoji, numbers with a point (“1.5 kg”).
- Not a calque: say it as an English-speaking traveler would write it. Keep the facts, the street,
  the hour, the detail.
- Dish names: English's name when it has one (Hummus, Shakshuka, Mrouzia tagine), otherwise the
  original in Latin letters with its diacritics. Ingredients in English (“chile” for the pepper,
  “chili” for the Texan dish); the French culinary terms English uses stay French (julienne,
  brunoise, bouquet garni). Places in their English form (Vietnam, Hanoi, Fez); the story's
  signature keeps the local spelling (“Hà Nội, March 2026”).
- The site's words stay consistent: « fiche » “entry”, « déclinaison » “variation”, « Où le
  trouver » “Where to find it”, « Ton carnet » “Your journal”, « Je cuisine » “Let’s cook”.
- `rewrites` and « [[ref|…]] » marks are per language: an English alternative's `from` is the
  English words of the English step's mark.

## Never

- A comment in an ingredient's name (« gîte de bœuf à trancher fin » breaks the basket).
- A word on a stamp beyond the country, the region and the code; a date on a stamp.
- A real shop, brand or person; a price in euros on a card (cost is a facet, entered, never shown).
- A sentence French has and English hasn't (`content.test.ts` fails).
