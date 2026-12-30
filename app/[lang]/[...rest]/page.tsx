import { notFound } from "next/navigation";

// This page never renders content, so skip the instant-navigation check.
export const instant = false;

// Unknown addresses show the "not found" page in the visitor's language.
export default function UnknownPage() {
  notFound();
}
