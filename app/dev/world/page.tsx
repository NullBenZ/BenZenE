import { notFound } from "next/navigation";
import Journey from "../../../components/world/Journey";
import Debug from "../../../components/world/Debug";
export default function Lab() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <Journey>
      <Debug />
    </Journey>
  );
}
