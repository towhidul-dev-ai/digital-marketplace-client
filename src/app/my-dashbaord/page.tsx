
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const MyDashboardPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/signin");
  }

  const role = session.user.role;

  if (role === "admin") {
    redirect("/dashboard/admin");
  }

  if (role === "seller") {
    redirect("/dashboard/seller");
  }

  if (role === "buyer") {
    redirect("/dashboard/buyer");
  }

  redirect("/");
};

export default MyDashboardPage;
