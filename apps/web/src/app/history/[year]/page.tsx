import { HISTORY } from "@/lib/mock-data";
import { YearDetail } from "./view";

export function generateStaticParams() {
  return HISTORY.map((h) => ({ year: String(h.year) }));
}

export default async function Page({ params }: PageProps<"/history/[year]">) {
  const { year } = await params;
  return <YearDetail year={Number(year)} />;
}
