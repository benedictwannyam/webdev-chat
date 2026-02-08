import Link from "next/link";

export default function LandingFooter() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <div className="text-xs text-zinc-500">
          (c) {new Date().getFullYear()} WEBDEV-CHAT - Built for web developers
        </div>
        <div className="flex gap-3 text-xs">
          <Link href="/about-us" className="text-zinc-400 hover:text-zinc-200">
            About
          </Link>
          <Link href="/contact-centre" className="text-zinc-400 hover:text-zinc-200">
            Contact
          </Link>
          <Link href="/login" className="text-zinc-400 hover:text-zinc-200">
            Login
          </Link>
          <Link href="/register" className="text-zinc-400 hover:text-zinc-200">
            Register
          </Link>
          <Link href="/admin/login" className="text-zinc-400 hover:text-zinc-200">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
