import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEFAULT_LANGUAGE, EDITION_COOKIE, isLanguageSegment, langHref } from "@/lib/language";

/** Reopens the edition last used (the Navbar records it); a first visit gets the default one. */
export default async function RootPage() {
  const last = (await cookies()).get(EDITION_COOKIE)?.value;
  redirect(langHref(isLanguageSegment(last) ? last : DEFAULT_LANGUAGE));
}
