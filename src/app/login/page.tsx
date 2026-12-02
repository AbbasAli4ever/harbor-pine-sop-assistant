import { LoginForm } from "./login-form";
import { Logo } from "@/components/logo";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  return (
    <main className="flex h-full items-center justify-center overflow-y-auto p-4">
      <div className="w-full max-w-[400px] rise-in">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo className="h-12 w-12" />
          <h1 className="mt-5 text-[28px] font-semibold tracking-tight text-white">Harbor &amp; Pine</h1>
          <p className="mt-1.5 text-[15px] text-ink-soft">SOP assistant for the guest team</p>
        </div>
        <LoginForm confirmError={sp.error === "confirm"} />
        <p className="mt-6 text-center text-xs text-ink-faint">Answers come only from the company SOPs.</p>
      </div>
    </main>
  );
}
