import { Skeleton } from "@fusio/ui";

export function Pending({ error, retry }: { error?: string; retry: () => void }) {
  if (!error) return <Skeleton />;
  return <div className="col"><div className="alert al-err" role="alert"><div><b>Could not load</b>{error}</div></div><button type="button" className="btn btn-primary" onClick={retry}>Try again</button></div>;
}
