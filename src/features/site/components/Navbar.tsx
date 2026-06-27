import { NavbarClient } from "@/features/site/components/NavbarClient";
import { getCurrentUser } from "@/lib/userSession";

export async function Navbar() {
  const currentUser = await getCurrentUser();

  return <NavbarClient currentUser={currentUser} />;
}
