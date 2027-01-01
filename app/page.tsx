import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { signInWithGoogle } from "./actions";
import { buttonClass } from "./styles";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Remotion Movie Maker</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SignIn searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SignIn({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  if (await getCurrentUser()) redirect("/videos");

  const { error } = await searchParams;

  return (
    <>
      {error && (
        <p role="alert" className="text-red-600">
          {error === "email_not_allowed"
            ? "This Google account is not allowed to sign in."
            : "Sign-in failed. Please try again."}
        </p>
      )}
      <form action={signInWithGoogle}>
        <button className={buttonClass}>Sign in with Google</button>
      </form>
    </>
  );
}
