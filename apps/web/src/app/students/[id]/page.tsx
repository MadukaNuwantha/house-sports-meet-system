import { OUR_STUDENTS } from "@/lib/mock-data";
import { StudentProfile } from "./view";

export function generateStaticParams() {
  return OUR_STUDENTS.map((s) => ({ id: s.id }));
}

export default async function Page({ params }: PageProps<"/students/[id]">) {
  const { id } = await params;
  return <StudentProfile id={id} />;
}
