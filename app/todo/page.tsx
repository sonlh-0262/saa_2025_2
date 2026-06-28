import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/**
 * /todo — minimal authenticated placeholder page.
 *
 * Proxy already guards this route (unauthenticated → /login).
 * The null guard here is a defensive layer in case proxy is bypassed.
 *
 * Full /todo feature set is out of scope for this task (see plan.md).
 */
export default async function TodoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defensive guard — proxy should have already redirected.
  if (!user) {
    redirect("/login");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#00101A",
        color: "#ffffff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
        fontFamily: "Montserrat, sans-serif",
      }}
    >
      <h1 style={{ fontSize: "32px", fontWeight: 700, margin: 0 }}>
        Đăng nhập thành công
      </h1>
      <p style={{ fontSize: "18px", margin: 0, opacity: 0.7 }}>
        {user.email}
      </p>
      <p style={{ fontSize: "14px", margin: 0, opacity: 0.5 }}>
        Trang /todo — đang phát triển
      </p>
    </main>
  );
}
