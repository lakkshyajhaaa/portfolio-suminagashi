import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[100dvh] flex-col items-start justify-center gap-8 px-6 py-24 md:px-32">
      <h1 className="font-sans text-[3rem] md:text-[6rem] tracking-[-0.05em] font-bold leading-[0.8] whitespace-nowrap">
        NOT FOUND.
      </h1>
      <div className="plate flex flex-col items-start gap-6 p-6">
        <p>There is no page at this address.</p>
        <Link href="/#work" className="plate-button">
          VIEW WORK ↘
        </Link>
      </div>
    </main>
  );
}
