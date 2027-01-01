import Link from "next/link";
import { signOut } from "../actions";

export default function VideosLayout({ children }: LayoutProps<"/videos">) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-4">
        <Link href="/videos" className="font-bold">
          Remotion Movie Maker
        </Link>
        <form action={signOut}>
          <button className="cursor-pointer underline">Sign out</button>
        </form>
      </header>
      <main className="flex flex-col gap-6">{children}</main>
    </div>
  );
}
