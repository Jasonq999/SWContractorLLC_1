import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { useLanguage } from "../i18n/language";
import {
  checkMembership,
  getDashboardClient,
  readSharedDrafts,
  writeSharedDraft,
  type ProjectDraft,
} from "../lib/projectDrafts";
import ProjectDashboard from "./ProjectDashboard";

type Access =
  | { state: "checking" }
  | { state: "signed-out" }
  | { state: "denied" }
  | { state: "error" }
  | { state: "ready"; userId: string; drafts: ProjectDraft[] };

const configured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

export default function Admin() {
  const { t } = useLanguage();
  const [access, setAccess] = useState<Access>({ state: "checking" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!configured) return;

    let active = true;
    let revision = 0;
    let checkedUserId: string | null = null;
    const client = getDashboardClient();

    function checkSession(session: Session | null) {
      const id = session?.user.id;
      if (id && id === checkedUserId) return;

      const current = ++revision;
      checkedUserId = id ?? null;
      if (!id) {
        setAccess({ state: "signed-out" });
        return;
      }
      setAccess({ state: "checking" });

      // Defer database calls until the Auth callback has returned.
      window.setTimeout(async () => {
        if (!active || current !== revision) return;
        try {
          const permitted = await checkMembership(id);
          const drafts = permitted ? await readSharedDrafts() : [];
          if (active && current === revision) {
            setAccess(permitted
              ? { state: "ready", userId: id, drafts }
              : { state: "denied" });
          }
        } catch {
          if (active && current === revision) setAccess({ state: "error" });
        }
      }, 0);
    }

    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT") {
        checkSession(session);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const { error } = await getDashboardClient().auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error) setMessage("Could not sign in. Check your email and password and try again.");
    } catch {
      setMessage("Could not sign in. Check your email and password and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setMessage("");
    try {
      const { error } = await getDashboardClient().auth.signOut({ scope: "local" });
      if (error) setMessage("Could not sign out. Try again.");
    } catch {
      setMessage("Could not sign out. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!configured && import.meta.env.DEV) return <ProjectDashboard />;

  return (
    <>
      <section className="container admin-access" aria-label={t("Dashboard access")}>
        {access.state !== "ready" && <h1>{t("Project Dashboard")}</h1>}
        {!configured ? (
          <p>{t("The project dashboard is not configured.")}</p>
        ) : access.state === "signed-out" ? (
          <form className="dashboard-editor" onSubmit={signIn}>
            <label>
              {t("Email (required)")}
              <input name="email" type="email" autoComplete="username" required />
            </label>
            <label>
              {t("Password")}
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            <button className="btn" disabled={busy}>{t("Sign In")}</button>
          </form>
        ) : access.state === "checking" ? (
          <p role="status">{t("Checking dashboard access…")}</p>
        ) : (
          <>
            {access.state === "denied" && <p>{t("This account does not have dashboard access.")}</p>}
            {access.state === "error" && <p>{t("Could not load drafts. Refresh the page to try again.")}</p>}
            <button className="btn" type="button" disabled={busy} onClick={signOut}>
              {t("Sign Out")}
            </button>
          </>
        )}
        {message && <p role="status">{t(message)}</p>}
      </section>
      {access.state === "ready" && (
        <ProjectDashboard
          key={access.userId}
          sharedDrafts={access.drafts}
          onSaveSharedDraft={writeSharedDraft}
        />
      )}
    </>
  );
}
