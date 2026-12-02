import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid h-full place-items-center p-6 text-center">
      <div className="glass rounded-3xl px-8 py-10">
        <p className="text-lg font-medium text-white">That chat doesn&apos;t exist.</p>
        <Link href="/" className="mt-4 inline-block text-sm text-sky-200 hover:text-white">
          Start a new chat
        </Link>
      </div>
    </main>
  );
}
