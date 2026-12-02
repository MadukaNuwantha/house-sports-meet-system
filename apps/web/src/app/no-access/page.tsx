import { Suspense } from "react";
import { NoAccessView } from "./view";
export default function Page() {
  return (
    <Suspense>
      <NoAccessView />
    </Suspense>
  );
}
