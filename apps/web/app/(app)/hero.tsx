/** The tinted block at the top of a screen. Put the light part of the headline in <span className="lt">. */
export function Hero({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return <header className="hero-x"><h1>{title}</h1>{children}</header>;
}
