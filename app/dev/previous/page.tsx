import { notFound } from "next/navigation";
import Previous from "../../previous";
export default function Old() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Previous />;
}
