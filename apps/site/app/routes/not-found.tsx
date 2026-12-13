import { Link } from "@atlas-gourmand/ui";
import { hrefOf, LANGS, type Lang } from "@atlas-gourmand/site";
import type { Route } from "./+types/not-found";
import { titled, type PageHandle } from "../page";
import { notFoundWords } from "../words.server";
import s from "../page.module.css";

/*
 * The page a static host answers any unknown address with — one page, since it serves a single
 * one: the message in each language, each with its home's link. It ships no script: served at an
 * address it wasn't rendered for, it couldn't hydrate, and it needs none.
 */

export const handle: PageHandle = { scripts: false };

/** Each language's message: the page speaks both, whatever its address. */
export function loader() {
  return { messages: notFoundWords() };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: titled(LANGS.map((lang) => loaderData.messages[lang].title).join(" · ")) },
  { name: "robots", content: "noindex" },
];

export default function NotFound({ loaderData }: Route.ComponentProps) {
  return (
    <main id="contenu" className={s.page}>
      {LANGS.map((lang, i) => (
        <Message key={lang} lang={lang} first={i === 0} words={loaderData.messages[lang]} />
      ))}
    </main>
  );
}

/** One language's message: the first is the page's heading, the other a heading under it. */
function Message({
  lang,
  first,
  words,
}: {
  lang: Lang;
  first: boolean;
  words: { title: string; text: string; home: string };
}) {
  const Heading = first ? "h1" : "h2";
  return (
    <section lang={lang} className={first ? undefined : s.other}>
      <Heading className={s.title}>{words.title}</Heading>
      <p className={s.lead}>{words.text}</p>
      <Link className={s.home} href={hrefOf({ screen: "home" }, lang)} hrefLang={lang}>
        {words.home}
      </Link>
    </section>
  );
}
