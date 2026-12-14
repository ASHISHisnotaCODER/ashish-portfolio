import { useState } from "react";
import { Send, Copy } from "lucide-react";
import { profile } from "./data/content";
import "./contact.css";

function draft(form: HTMLFormElement) {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const subject = value("subject");
  const body = [
    value("message"),
    "",
    value("name"),
    value("email"),
    value("phone"),
  ]
    .join("\r\n")
    .trimEnd();
  return { subject, body };
}

export function Contact() {
  const [status, report] = useState("");
  const [count, setCount] = useState(0);
  return (
    <section
      id="contact"
      className="block-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-shell">
        <h2 id="contact-heading">
          Contact <span>Me</span>
        </h2>
        <form
          className="message-form"
          onInput={() => report("")}
          onSubmit={(e) => {
            e.preventDefault();
            const { subject, body } = draft(e.currentTarget);
            report(
              "Send the draft in your email app. If it didn’t open, copy the message below.",
            );
            window.location.href =
              "mailto:" +
              profile.email +
              "?subject=" +
              encodeURIComponent(subject) +
              "&body=" +
              encodeURIComponent(body);
          }}
        >
          <label>
            <input
              name="name"
              autoComplete="name"
              required
              pattern=".*\S.*"
              maxLength={90}
              placeholder=" "
            />
            <span>Full name</span>
          </label>
          <label>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={160}
              placeholder=" "
            />
            <span>Email address</span>
          </label>
          <label>
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              maxLength={32}
              placeholder=" "
            />
            <span>Mobile number (optional)</span>
          </label>
          <label>
            <input
              name="subject"
              required
              pattern=".*\S.*"
              maxLength={120}
              placeholder=" "
            />
            <span>Email subject</span>
          </label>
          <label className="message-box">
            <textarea
              name="message"
              required
              maxLength={1200}
              placeholder=" "
              onChange={(e) => {
                setCount(e.target.value.length);
                e.target.setCustomValidity(
                  e.target.value.trim() ? "" : "Please enter a message.",
                );
              }}
            />
            <span>Your message</span>
            <small aria-hidden>{count} / 1200</small>
          </label>
          <div className="send-row">
            <button className="draft" type="submit">
              Open email draft <Send size={18} />
            </button>
            <button
              type="button"
              className="copy-note"
              onClick={async (e) => {
                const form = e.currentTarget.form!;
                if (!form.reportValidity()) return;
                const { subject, body } = draft(form);
                try {
                  await navigator.clipboard.writeText(
                    [profile.email, subject, body].join("\n\n"),
                  );
                  report(
                    "Copied the address, subject and message for your email app.",
                  );
                } catch {
                  report(
                    "Clipboard unavailable. Select and copy the text from the fields.",
                  );
                }
              }}
            >
              <Copy size={16} /> Copy message
            </button>
          </div>
          <p className="draft-status" role="status">
            {status}
          </p>
        </form>
        <a className="direct-email" href={"mailto:" + profile.email}>
          {profile.email}
        </a>
      </div>
    </section>
  );
}
