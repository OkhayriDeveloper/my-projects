
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { useSiteProfile } from "../hooks/useSiteProfile";
import { sendContactMessage } from "../services/contact.service";

function Contact() {
  const { isFa } = usePortfolio();
  const { profile } = useSiteProfile();

  const [loading, setLoading] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleContactSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setLoading(true);
      setMessageSent(false);
      setError("");

      await sendContactMessage(formData);

      setMessageSent(true);

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch {
      setError(
        isFa
          ? "ارسال پیام با خطا مواجه شد. لطفاً دوباره تلاش کنید."
          : "Failed to send your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-intro">
        <div className="section-heading">
          <span>05 / GET IN TOUCH</span>

          <h2>{isFa ? "ارتباط با من" : "Contact Me"}</h2>

          <div className="heading-line"></div>
        </div>

        <p>
          {isFa
            ? "برای همکاری، پروژه یا هرگونه سؤال با من در ارتباط باشید."
            : "Feel free to contact me for projects, collaboration or questions."}
        </p>

        {profile?.email && (
          <a
            href={`mailto:${profile.email}`}
            className="secondary-button"
          >
            <Send size={16} />
            {isFa ? "ارسال ایمیل" : "Send Email"}
          </a>
        )}
      </div>

      <div className="contact-details">
        {profile?.email && (
          <div>
            <Mail size={21} />
            <a href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
        )}

        {profile?.location && (
          <div>
            <MapPin size={21} />
            <span>{profile.location}</span>
          </div>
        )}

        {profile?.phone && (
          <div>
            <Phone size={21} />
            <a href={`tel:${profile.phone}`}>
              {profile.phone}
            </a>
          </div>
        )}
      </div>

      <form
        className="contact-form"
        onSubmit={handleContactSubmit}
      >
        <div className="contact-inputs">
          <input
            type="text"
            value={formData.name}
            onChange={(event) =>
              setFormData({
                ...formData,
                name: event.target.value,
              })
            }
            placeholder={isFa ? "نام شما" : "Your Name"}
            required
          />

          <input
            type="email"
            value={formData.email}
            onChange={(event) =>
              setFormData({
                ...formData,
                email: event.target.value,
              })
            }
            placeholder={isFa ? "ایمیل شما" : "Your Email"}
            required
          />
        </div>

        <input
          type="text"
          value={formData.subject}
          onChange={(event) =>
            setFormData({
              ...formData,
              subject: event.target.value,
            })
          }
          placeholder={isFa ? "موضوع پیام (اختیاری)" : "Subject (Optional)"}
        />

        <textarea
          value={formData.message}
          onChange={(event) =>
            setFormData({
              ...formData,
              message: event.target.value,
            })
          }
          placeholder={isFa ? "پیام شما..." : "Your Message..."}
          rows={4}
          required
        />

        <button
          type="submit"
          className="primary-button"
          disabled={loading}
        >
          {loading
            ? isFa
              ? "در حال ارسال..."
              : "Sending..."
            : isFa
              ? "ارسال پیام"
              : "Send Message"}

          <Send size={17} />
        </button>

        {messageSent && (
          <p className="form-notice">
            {isFa
              ? "پیام شما با موفقیت ارسال شد."
              : "Your message has been sent successfully."}
          </p>
        )}

        {error && (
          <p className="form-notice">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

export default Contact;
