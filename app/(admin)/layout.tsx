import { signOut } from "@/app/auth/actions";
import { Avatar } from "@/components/bits";
import { Nav } from "@/components/nav";
import { Tooltips } from "@/components/tooltips";
import { requireAdmin } from "@/lib/dal";
import { fullName } from "@/lib/format";

import "./admin.css";

// The shell: a slim top bar (who is signed in, sign out) over the same admin
// pages the public site's /admin used to carry. It calls requireAdmin() to
// show who is signed in, but it is NOT the gate — layouts do not re-run on
// client navigation. Each page below calls requireAdmin() itself, every data
// function calls assertAdmin(), and proxy.ts checks before any of them.
export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const admin = await requireAdmin();
  return (
    <div className="ad-root ad-app">
      <header className="ad-topbar">
        <div className="ad-topbar__inner">
          <div className="ad-brand">
            <span className="ad-brand__mark" aria-hidden="true">ha</span>
            <span>Humor Admin</span>
            <span className="ad-badge">staff only</span>
          </div>
          <div className="ad-whoami">
            <Avatar first={admin.first_name} last={admin.last_name} path={admin.avatar_path} />
            <div className="ad-whoami__text">
              <div className="ad-whoami__name">{fullName(admin.first_name, admin.last_name)}</div>
              <div className="ad-whoami__email">{admin.email}</div>
            </div>
            <form action={signOut}>
              <button className="ad-btn ad-btn--sm">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <div className="ad-main">
        <Nav />
        {children}
      </div>
      <Tooltips />
    </div>
  );
}
