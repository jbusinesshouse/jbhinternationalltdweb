"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, EmptyState, PageHeader } from "@/components/ui/PageElements";
import { apiRequest } from "@/lib/api";
import { notificationHref } from "@/lib/notificationRoutes";
import { formatDate } from "@/lib/utils";

export function NotificationsList() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await apiRequest<{ notifications: any[] }>("/notifications", { auth: true });
      setItems(res.notifications ?? []);
    } catch {
      setItems([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    try {
      await apiRequest(`/notifications/${id}/read`, { method: "PATCH", auth: true });
    } catch {
      void load();
    }
  };

  return (
    <div>
      <PageHeader title="নোটিফিকেশন" />
      {loading ? (
        <p className="text-muted">লোড হচ্ছে...</p>
      ) : items.length === 0 ? (
        <EmptyState title="কোনো নোটিফিকেশন নেই" description="নতুন অর্ডার বা মেসেজ এলে এখানে দেখা যাবে।" />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className={!item.is_read ? "border-primary bg-primary-soft" : ""}
            >
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm text-muted whitespace-pre-line">
                    {item.message}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    {formatDate(item.created_at)}
                  </p>
                </div>
                {!item.is_read && (
                  <button
                    type="button"
                    onClick={() => markRead(item.id)}
                    className="text-xs text-primary-strong hover:underline"
                  >
                    পড়া হয়েছে
                  </button>
                )}
              </div>
              {(() => {
                const link = notificationHref(item);
                return link ? (
                  <Link
                    href={link.href}
                    onClick={() => !item.is_read && markRead(item.id)}
                    className="mt-3 inline-block text-sm text-primary-strong hover:underline"
                  >
                    {link.label}
                  </Link>
                ) : null;
              })()}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
