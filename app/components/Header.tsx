import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-[#e2e5dc] bg-[#fffefa]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Kanpur <span className="text-[#647a56]">Daily</span>
        </Link>
        <p className="text-sm text-[#667066]">Local prices &amp; weather</p>
      </div>
    </header>
  );
}