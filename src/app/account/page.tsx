"use client";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const Account = () => {
  const supabase = createClient();
  const router = useRouter();

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut(); // ends the current user session
    if (error) {
      alert(error.message);
      return;
    }
    router.push("/login"); // if no errors occured, redirecting user to the /login page
  }
  return (
    <main>
      <h1>My account page</h1>
      <button onClick={handleSignOut}>Sign Out</button>
    </main>
  );
};

export default Account;
