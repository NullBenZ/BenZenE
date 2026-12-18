import Link from "next/link";

export default function NotFound() {
  return (
    <main className="editorial-section">
      <h1>404 · Page not found</h1>
      <Link href="/" className="underline">
        Back to Shakti’s portfolio
      </Link>
    </main>
  );
}
