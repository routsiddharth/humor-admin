import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { signOut } from "@/app/auth/actions";
import { GoogleButton } from "@/components/google-button";
import { getAdmin } from "@/lib/dal";
import { safeNext } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in · Humor Admin" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const error = typeof params.error === "string" ? params.error : null;

  if (await getAdmin()) redirect(next);

  // Signed in, but not on the staff list: say so plainly instead of looping
  // them through Google again with the same account.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="login">
      <div className="login__card">
        <div className="brand brand--lg">
          <span className="brand__mark" aria-hidden="true">ha</span>
          <span>Humor Admin</span>
        </div>

        {user ? (
          <>
            <h1 className="login__title">This account isn&rsquo;t on the staff list</h1>
            <p className="login__copy">
              You&rsquo;re signed in as <strong>{user.email}</strong>. Ask an existing admin to add you,
              then sign in again.
            </p>
            <form action={signOut}>
              <button className="btn btn--wide">Use a different account</button>
            </form>
          </>
        ) : (
          <>
            <h1 className="login__title">Staff sign-in</h1>
            <p className="login__copy">Use your Google account.</p>
            <GoogleButton next={next} />
          </>
        )}
        {error ? <p className="form-error">{error}</p> : null}
      </div>
    </main>
  );
}
