import "./public.css";

export type LegalSection = [title: string, ...paragraphs: string[]];

/** Terms and privacy share one layout: a contents rail on wide screens, one column on phones. */
export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: LegalSection[] }) {
  const id = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className="pb pb-inapp pb-legal">
      <header><h1>{title}</h1><p>Draft, not yet checked by a lawyer. Last updated {updated}.</p></header>
      <nav aria-label="Contents">{sections.map(([head]) => <a key={head} href={`#${id(head)}`}>{head}</a>)}</nav>
      <div className="pb-section">
        {sections.map(([head, ...text]) => <section key={head} id={id(head)} className="pb-card"><h2>{head}</h2>{text.map((p) => <p key={p}>{p}</p>)}</section>)}
      </div>
    </div>
  );
}
