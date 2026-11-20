/**
 * A dish's — or a foodstuff's, a utensil's — name in its own language, written under the name the
 * page gives it: « 비빔밥 · bibimbap » under "Bibimbap", « Gazpacho » under « Gaspacho ».
 *
 * - `name`: the name as its language writes it, in its own script (« 비빔밥 », « حمص »,
 *   « Gazpacho », « Phở bò »);
 * - `lang`: its BCP 47 language (« ko », « ar », « es », « zh-Hans »);
 * - `romanized`: when that script isn't Latin, its scholarly romanization (« bibimbap »,
 *   « ḥummuṣ », « mápó dòufu ») — written after it, in italics.
 *
 * The same in every language of the site: it is the place's, not the reader's.
 */
export interface NativeName {
  name: string;
  lang: string;
  romanized?: string;
}

/** The romanization's language tag: the language's own subtag, written in Latin letters. */
const latin = (lang: string) => `${lang.split("-")[0]}-Latn`;

/**
 * The native name to write under `title` — none when the page already writes the name as its
 * language does (« Phở bò » under « Phở bò », "Gazpacho" under "Gazpacho").
 */
export function shownNativeName(title: string, native?: NativeName): NativeName | undefined {
  if (!native) return undefined;
  const same = (a: string) => a.normalize("NFC").toLocaleLowerCase();
  return same(native.name) === same(title) ? undefined : native;
}

/**
 * The native name as inline text — each part in its language (a screen reader switches voice, the
 * page picks the script's glyphs), the romanization in italics after a middle dot. The host wraps
 * it in its own element and style. Both parts are `translate="no"`: a name is never translated —
 * not by a browser's translator, and not by the pseudo-locale's check, which skips them.
 */
export function NativeNameText({ native }: { native: NativeName }) {
  return (
    <>
      <span lang={native.lang} dir="auto" translate="no">
        {native.name}
      </span>
      {native.romanized && (
        <>
          {" · "}
          <i lang={latin(native.lang)} translate="no">
            {native.romanized}
          </i>
        </>
      )}
    </>
  );
}
