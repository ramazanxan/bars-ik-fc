import { notFound } from "next/navigation";

/** Any unknown path inside a locale falls through to the branded 404. */
export default function CatchAll() {
  notFound();
}
