"use client";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const SignOutButton = () => {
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
  return <button onClick={handleSignOut}>Sign Out</button>;
};

export default SignOutButton;
