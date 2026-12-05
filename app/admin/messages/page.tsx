import type { Metadata } from "next";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { deleteMessageAction, toggleMessageReadAction } from "@/app/actions/admin";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Messages | Admin | DevNotes",
  description: "Messages sent through the contact form.",
};

export default async function AdminMessagesPage() {
  await requireRole(["ADMIN"], "/admin/messages");
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, subject: true, message: true, isRead: true, createdAt: true },
  });

  return (
    <div>
      <PageHeader title="Contact Messages" subtitle="Messages sent from the contact page." />
      {messages.length === 0 ? (
        <EmptyState message="No messages yet." />
      ) : (
        <ul className="flex flex-col gap-3">
          {messages.map((message) => (
            <li key={message.id} className={`rounded-xl border bg-white p-4 ${message.isRead ? "border-slate-200" : "border-cyan-400"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-slate-900">
                  {message.subject} {!message.isRead && <span className="ml-2 rounded bg-cyan-100 px-1.5 py-0.5 text-[10px] text-cyan-800">NEW</span>}
                </p>
                <p className="text-xs text-slate-500">{formatDate(message.createdAt)}</p>
              </div>
              <p className="text-xs text-slate-500">
                {message.name} · {message.email}
              </p>
              <p className="mt-2 text-sm whitespace-pre-line text-slate-700">{message.message}</p>
              <div className="mt-2 flex gap-4">
                <form action={toggleMessageReadAction}>
                  <input type="hidden" name="messageId" value={message.id} />
                  <button type="submit" className="text-xs font-semibold text-slate-700 hover:underline">
                    Mark as {message.isRead ? "unread" : "read"}
                  </button>
                </form>
                <form action={deleteMessageAction}>
                  <input type="hidden" name="messageId" value={message.id} />
                  <ConfirmSubmit label="Delete" message="Delete this message?" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
