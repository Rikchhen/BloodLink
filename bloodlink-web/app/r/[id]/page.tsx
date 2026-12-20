import type { Metadata } from "next";
import { PublicRequestView } from "@/features/share";
import { fetchPublicRequestForMetadata } from "@/shared/api/public-request";

/**
 * Per-request link preview, so a link pasted into WhatsApp or Facebook shows
 * "O+ blood needed at Bir Hospital" instead of a bare URL. Still no names or
 * contact details — only what a stranger needs to decide whether to help.
 */
export async function generateMetadata({
  params,
}: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const request = await fetchPublicRequestForMetadata(id);

  if (!request) {
    return {
      title: "Blood request",
      description: "Someone may need blood. Open to see whether you can help.",
    };
  }

  const title = `${request.bloodGroup} blood needed at ${request.hospitalName}`;
  const description = `A patient at ${request.hospitalName} needs ${request.bloodGroup} blood (${request.condition}). If you can donate, or know someone who can, please help.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
    // A shared link is for people, not search engines, and it points at a
    // real medical situation. Keep it out of the index.
    robots: { index: false, follow: false },
  };
}

export default async function PublicRequestPage({ params }: PageProps<"/r/[id]">) {
  const { id } = await params;
  return <PublicRequestView id={id} />;
}
