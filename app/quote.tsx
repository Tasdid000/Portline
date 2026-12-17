"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Copy, Download, Mail, X } from "lucide-react";
import { company, services, previewOnly } from "./company";

type Props = { onClose: () => void; service?: string; contact: boolean };

export default function Quote({ onClose, service, contact }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState(contact ? "contact" : "form");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      node.close();
      document.documentElement.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    dialog.current
      ?.querySelector<HTMLElement>("h2")
      ?.focus({ preventScroll: true });
  }, [view]);

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied("Copied");
    } catch {
      setCopied("Select the text to copy it manually.");
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    if (["from", "to", "cargo", "name", "email"].some((k) => !field(k))) {
      setError("Please fill in each field.");
      return;
    }
    setError("");
    setCopied("");
    setDraft(
      [
        "Freight quote request",
        "",
        "Service: " + field("service"),
        "Pickup: " + field("from"),
        "Delivery: " + field("to"),
        "Cargo: " + field("cargo"),
        "",
        "Name: " + field("name"),
        "Email: " + field("email"),
      ].join("\n"),
    );
    setView("review");
  }
  return (
    <dialog
      className="dialog"
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet">
        <button
          className="round close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X />
        </button>
        <h2 id="dialog-title" tabIndex={-1}>
          {view === "contact"
            ? "Contact us"
            : view === "review"
              ? "Your request"
              : "Get a quote"}
        </h2>
        {view === "contact" && (
          <>
            <p>
              For a new shipment, include your route, cargo weight and preferred
              pickup date.
            </p>
            <div className="contactEmail">
              <Mail size={20} />
              {previewOnly ? (
                company.email
              ) : (
                <a href={"mailto:" + company.email}>{company.email}</a>
              )}
            </div>
            {previewOnly && (
              <p className="note">
                This sample inbox is inactive. You can prepare a quote request
                and save it to your device.
              </p>
            )}
            <button className="button" onClick={() => setView("form")}>
              Prepare a request
            </button>
          </>
        )}
        <form hidden={view !== "form"} onSubmit={submit}>
          <p>Tell us what you need to move and where it’s going.</p>
          <label>
            Service
            <span className="select">
              <select
                name="service"
                defaultValue={service ?? "Multiple services"}
              >
                {services.map((s) => (
                  <option key={s.name}>{s.name}</option>
                ))}
                <option>Multiple services</option>
              </select>
              <ChevronDown size={17} />
            </span>
          </label>
          <div className="pair">
            <label>
              Pickup
              <input
                name="from"
                placeholder="City or port"
                maxLength={90}
                required
              />
            </label>
            <label>
              Delivery
              <input
                name="to"
                placeholder="City or port"
                maxLength={90}
                required
              />
            </label>
          </div>
          <label>
            Cargo details
            <textarea
              placeholder="Cargo type, weight and preferred date"
              name="cargo"
              maxLength={500}
              required
              rows={3}
            />
          </label>
          <div className="pair">
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={120}
                required
              />
            </label>
          </div>
          {error && <p role="alert">{error}</p>}
          {previewOnly && (
            <p className="note">
              Preview only. You can copy or download your request. Nothing will
              be sent.
            </p>
          )}
          <button className="button" type="submit">
            Review request
          </button>
        </form>
        {view === "review" && (
          <>
            <p>
              {previewOnly
                ? "Save a copy of your draft. Sending is disabled while this site uses a sample inbox."
                : "Review the details, then send with your email app."}
            </p>
            <pre>{draft}</pre>
            <div className="draftButtons">
              {!previewOnly && (
                <a
                  className="button"
                  href={
                    "mailto:" +
                    company.email +
                    "?subject=Freight%20quote%20request&body=" +
                    encodeURIComponent(draft)
                  }
                >
                  Open email
                </a>
              )}
              <button
                className={"button " + (previewOnly ? "" : "ghost")}
                onClick={() => copy(draft)}
              >
                {copied === "Copied" ? <Check size={17} /> : <Copy size={17} />}
                {copied === "Copied" ? "Copied" : "Copy"}
              </button>
              <a
                className="button ghost"
                download="freight-request.txt"
                href={
                  "data:text/plain;charset=utf-8," + encodeURIComponent(draft)
                }
              >
                <Download size={17} />
                Download
              </a>
            </div>
            <p role="status" className="note">
              {copied && copied !== "Copied" && copied}
            </p>
            <button className="edit" onClick={() => setView("form")}>
              Edit details
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
