
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  RefreshCw,
  Trash2,
  Eye,
  X,
  MessageSquare,
} from "lucide-react";

import { usePortfolio } from "../../context/usePortfolio";

import {
  getContactMessages,
  markContactMessageAsRead,
  deleteContactMessage,
} from "../../services/contact.service";

import type { ContactMessage } from "../../services/contact.service";

function AdminMessages() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessage | null>(null);

  async function loadMessages() {
    try {
      setLoading(true);
      setError("");

      const data = await getContactMessages();
      setMessages(data);
    } catch {
      setError(
        isFa
          ? "دریافت پیام‌ها با خطا مواجه شد."
          : "Failed to load messages."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchMessages() {
      try {
        const data = await getContactMessages();

        if (!cancelled) {
          setMessages(data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            isFa
              ? "دریافت پیام‌ها با خطا مواجه شد."
              : "Failed to load messages."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchMessages();

    return () => {
      cancelled = true;
    };
  }, [isFa]);

  async function handleRead(message: ContactMessage) {
  if (!Number.isInteger(message.id) || message.id <= 0) {
    setError(
      isFa ? "شناسه پیام نامعتبر است." : "Invalid message ID."
    );
    return;
  }

  try {
    setError("");

      if (!message.isRead) {
        await markContactMessageAsRead(message.id);

        setMessages((previous) =>
          previous.map((item) =>
            item.id === message.id
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      setSelectedMessage({
        ...message,
        isRead: true,
      });
    } catch {
      setError(
        isFa
          ? "به‌روزرسانی وضعیت پیام انجام نشد."
          : "Could not update message status."
      );
    }
  }

  async function handleDelete(id: number) {
    if (!Number.isInteger(id) || id <= 0) {
  setError(
    isFa ? "شناسه پیام نامعتبر است." : "Invalid message ID."
  );
  return;
}
    const confirmed = window.confirm(
      isFa
        ? "آیا از حذف این پیام مطمئن هستید؟"
        : "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteContactMessage(id);

      setMessages((previous) =>
        previous.filter((message) => message.id !== id)
      );

      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }
    } catch {
      setError(
        isFa
          ? "حذف پیام با خطا مواجه شد."
          : "Could not delete message."
      );
    }
  }

  const unreadCount = messages.filter(
    (message) => !message.isRead
  ).length;

  return (
    <main
      className="portfolio dark-theme"
      dir={isFa ? "rtl" : "ltr"}
    >
      <section className="contact-section">
        <div className="section-heading">
          <span>CONTACT MANAGEMENT</span>

          <h2>
            {isFa ? "مدیریت پیام‌ها" : "Manage Messages"}
          </h2>

          <div className="heading-line" />
        </div>
        <div className="admin-back-wrapper">
          <button
            type="button"
            className="admin-back-button"
            onClick={() => navigate("/admin")}
          >
            {isFa ? "بازگشت به پنل مدیریت" : "Back to Dashboard"}
          </button>
        </div>

        <div className="admin-project-toolbar">
          <div>
            <Mail size={25} />

            <span>
              {isFa
                ? `${messages.length} پیام - ${unreadCount} خوانده‌نشده`
                : `${messages.length} messages - ${unreadCount} unread`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void loadMessages()}
          >
            <RefreshCw size={17} />
            {isFa ? "بروزرسانی" : "Refresh"}
          </button>
        </div>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        {selectedMessage && (
          <div className="admin-project-form">
            <div className="admin-project-form-heading">
              <h3>
                {isFa ? "جزئیات پیام" : "Message Details"}
              </h3>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-message-details">
              <p>
                <strong>{isFa ? "نام:" : "Name:"}</strong>{" "}
                {selectedMessage.name}
              </p>

              <p>
                <strong>{isFa ? "ایمیل:" : "Email:"}</strong>{" "}
                <a href={`mailto:${selectedMessage.email}`}>
                  {selectedMessage.email}
                </a>
              </p>

              <p>
                <strong>{isFa ? "موضوع:" : "Subject:"}</strong>{" "}
                {selectedMessage.subject ||
                  (isFa ? "بدون موضوع" : "No subject")}
              </p>

              <p>
                <strong>{isFa ? "تاریخ:" : "Date:"}</strong>{" "}
                {new Date(selectedMessage.createdAt).toLocaleString(
                  isFa ? "fa-IR" : "en-US"
                )}
              </p>

              <div className="admin-message-content">
                <strong>
                  {isFa ? "متن پیام:" : "Message:"}
                </strong>

                <p>{selectedMessage.message}</p>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <p className="admin-project-message">
            {isFa
              ? "در حال دریافت پیام‌ها..."
              : "Loading messages..."}
          </p>
        ) : messages.length === 0 ? (
          <div className="admin-project-empty">
            <MessageSquare size={42} />

            <h3>
              {isFa
                ? "هنوز پیامی دریافت نشده است"
                : "No messages yet"}
            </h3>

            <p>
              {isFa
                ? "پیام‌های ارسال‌شده از فرم تماس در این قسمت نمایش داده می‌شوند."
                : "Messages sent through the contact form will appear here."}
            </p>
          </div>
        ) : (
          <div className="admin-project-list">
            {messages.map((message) => (
              <article
                className="admin-project-item"
                key={message.id}
              >
                <div>
                  <h3>
                    {message.name}
                    {!message.isRead && (
                      <span className="admin-message-unread">
                        {isFa ? "جدید" : "New"}
                      </span>
                    )}
                  </h3>

                  <p>{message.email}</p>

                  <p>
                    {message.subject ||
                      (isFa ? "بدون موضوع" : "No subject")}
                  </p>

                  <span>
                    {new Date(message.createdAt).toLocaleDateString(
                      isFa ? "fa-IR" : "en-US"
                    )}
                  </span>
                </div>

                <div className="admin-project-actions">
                  <button
                    type="button"
                    onClick={() => void handleRead(message)}
                    aria-label="View message"
                    title={isFa ? "مشاهده پیام" : "View message"}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(message.id)}
                    aria-label="Delete message"
                    title={isFa ? "حذف پیام" : "Delete message"}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminMessages;
