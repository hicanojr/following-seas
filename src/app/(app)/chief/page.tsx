import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChiefChat, type UiMessage } from "@/components/chief/ChiefChat";
import { EmptyState, PageHeader } from "@/components/EmptyState";
import { isChiefConfigured } from "@/lib/chief/client";
import { latestConversationId, loadConversation } from "@/lib/chief/history";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Chief" };

export default function ChiefPage() {
  return (
    <>
      <PageHeader title="Chief" subtitle="Ask what is new, run searches, and keep your tracker current." />
      <Suspense fallback={<p className="text-sm text-muted">Loading your conversation...</p>}>
        <ChiefContent />
      </Suspense>
    </>
  );
}

async function ChiefContent() {
  const supabase = await createClient();
  if (!supabase) {
    return (
      <EmptyState heading="Not connected yet" line="The chart room is not wired up yet." upcoming={[]}>
        <p>Supabase is not configured on this server, so the Chief has nothing to work with yet.</p>
      </EmptyState>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return (
      <EmptyState heading="Signed out" line="Welcome back aboard." upcoming={[]}>
        <p>
          <Link href="/login?next=/chief" className="-my-2.5 inline-block py-2.5 font-semibold text-accent underline underline-offset-4">
            Sign in
          </Link>{" "}
          to talk with your Chief.
        </p>
      </EmptyState>
    );
  }

  let conversationId: string | null = null;
  let messages: UiMessage[] = [];
  try {
    conversationId = await latestConversationId(supabase);
    if (conversationId) {
      messages = (await loadConversation(supabase, conversationId)).map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        jobs: m.jobs,
        drafts: m.drafts,
      }));
    }
  } catch (err) {
    // History is a convenience; the chat still works without it.
    console.error("could not load chief history", err);
  }

  return (
    <ChiefChat
      configured={isChiefConfigured()}
      initialConversationId={conversationId}
      initialMessages={messages}
    />
  );
}
