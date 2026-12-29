import SignOutButton from "./SignOutButton";
import { createClient } from "@/lib/supabase/server";

const Account = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <main>
      <h1>My account page</h1>
      <h3>Account email: {data.user?.email}</h3>
      <SignOutButton />
    </main>
  );
};

export default Account;
