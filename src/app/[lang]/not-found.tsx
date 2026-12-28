import type { Metadata } from "next";
import MissingPage from "./MissingPage";

export const metadata: Metadata = { title: "Page introuvable" };

/** An unknown page inside an edition: the navigation stays, and so does the edition. */
export default function NotFound() {
  return <MissingPage />;
}
