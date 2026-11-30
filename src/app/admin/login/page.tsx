import Link from "next/link";
import { ArrowRight, ArrowLeft, Lock } from "lucide-react";
import { rows } from "@/lib/data";
import { login } from "../actions";
import PasswordField from "../PasswordField";

export const metadata = { title: "Sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const [profile] = await rows("SELECT name, image FROM Profile LIMIT 1");
  const first = String(profile?.name || "").split(" ")[0];

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-12 relative overflow-hidden">
      {/* floating glass shapes */}
      <div aria-hidden="true" className="adm-orb adm-glass hidden md:block absolute left-[12%] top-[16%] w-40 h-40 !rounded-[3rem] rotate-12 opacity-70" />
      <div aria-hidden="true" className="adm-orb adm-glass hidden md:block absolute right-[10%] bottom-[14%] w-56 h-56 !rounded-full opacity-60" style={{ ["--d" as any]: "-4s" }} />
      <div aria-hidden="true" className="adm-orb adm-glass hidden lg:block absolute right-[22%] top-[10%] w-20 h-20 !rounded-3xl -rotate-12 opacity-80" style={{ ["--d" as any]: "-2s" }} />

      <div className="w-full max-w-md relative">
        <div className="adm-glass adm-in p-8 md:p-10">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 bg-gradient-to-b from-[#4b46d9] to-[#1e2570] ring-1 ring-white/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile?.image || "/profile.webp"} alt="" className="absolute inset-0 w-full h-full object-cover object-bottom" />
            </div>
            <div>
              <p className="adm-mono text-xs adm-dim">~/portfolio/admin</p>
              <h1 className="pf-display font-extrabold text-3xl leading-tight">{first ? `${first}'s control room` : "Control room"}</h1>
            </div>
          </div>

          <p className="adm-dim mt-6 leading-relaxed">Private area. Enter the admin password to edit your site.</p>

          <form action={login} className="mt-7 space-y-4">
            <PasswordField />
            {error && (
              <p role="alert" className="text-sm font-medium rounded-2xl px-4 py-3 border border-[color:var(--a-rose)]/30 bg-[color:var(--a-rose)]/10 text-[color:var(--a-rose)]">
                Wrong password. Try again.
              </p>
            )}
            <button type="submit" className="adm-btn adm-btn-primary w-full !py-4 !text-base">
              <Lock size={17} /> Unlock <ArrowRight size={18} />
            </button>
          </form>
        </div>

        <Link href="/" className="adm-mono text-sm adm-dim hover:text-white transition-colors inline-flex items-center gap-2 mt-7 ml-2">
          <ArrowLeft size={15} /> back to site
        </Link>
      </div>
    </main>
  );
}
