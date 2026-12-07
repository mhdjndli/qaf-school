"use client";

import { useState } from "react";
import { Field, inputCls } from "@/components/InquiryForm";
import { CAMP_MAX_AGE, CAMP_MIN_AGE, campFit, type ChildGender } from "@/lib/camp";

const SOURCES = [
  "Google Search",
  "Word of Mouth",
  "Instagram",
  "Other",
] as const;

type FormState = {
  parentFirstName: string;
  parentLastName: string;
  email: string;
  phone: string;
  childFirstName: string;
  childLastName: string;
  childDob: string;
  childGender: ChildGender | "";
  source: (typeof SOURCES)[number] | "";
  notes: string;
};

const INITIAL: FormState = {
  parentFirstName: "",
  parentLastName: "",
  email: "",
  phone: "",
  childFirstName: "",
  childLastName: "",
  childDob: "",
  childGender: "",
  source: "",
  notes: "",
};

export default function CampApplicationForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">(
    "idle",
  );
  const [errorMsg, setErrorMsg] = useState("");

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const fit = campFit(form.childDob, form.childGender);
  const fitNotes: string[] = [];
  if (fit.girl) fitNotes.push("Sunday Camp is currently for boys only.");
  if (fit.tooYoung || fit.tooOld) {
    fitNotes.push(
      `Sunday Camp is for ages ${CAMP_MIN_AGE} to ${CAMP_MAX_AGE}, and your child is ${fit.age}.`,
    );
  }
  if (fitNotes.length) {
    fitNotes.push(
      "You can still send this application and we’ll get back to you, but we may not be able to offer a place.",
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/camp-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: form.source || "Other" }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(
          typeof data?.error === "string"
            ? data.error
            : "Something went wrong. Please try again.",
        );
        setStatus("error");
        return;
      }
      setStatus("done");
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="bg-green/10 border border-green rounded-lg p-8 text-center">
        <div className="text-4xl mb-3">&#10003;</div>
        <h3 className="font-heading text-2xl font-bold mb-2 text-green">
          Application received
        </h3>
        <p className="text-text-light">
          Thank you! We&rsquo;ll review it and email you at{" "}
          <strong className="text-text">{form.email}</strong> within two
          business days. Once your child is approved, that email has a secure
          link to set up the $190 monthly payment.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="bg-warm-white rounded-lg p-6 md:p-8 border border-card-line space-y-6"
    >
      <fieldset className="space-y-4">
        <legend className="font-heading text-lg font-bold text-orange-dark">
          Parent / Guardian
        </legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="First name *">
            <input
              type="text"
              required
              autoComplete="given-name"
              value={form.parentFirstName}
              onChange={(e) => update("parentFirstName", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Last name *">
            <input
              type="text"
              required
              autoComplete="family-name"
              value={form.parentLastName}
              onChange={(e) => update("parentLastName", e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Email *">
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Phone number *">
            <input
              type="tel"
              required
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-heading text-lg font-bold text-orange-dark">
          Child
        </legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="First name *">
            <input
              type="text"
              required
              value={form.childFirstName}
              onChange={(e) => update("childFirstName", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Last name *">
            <input
              type="text"
              required
              value={form.childLastName}
              onChange={(e) => update("childLastName", e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Date of birth *">
            <input
              type="date"
              required
              value={form.childDob}
              onChange={(e) => update("childDob", e.target.value)}
              className={inputCls}
            />
          </Field>
          <div>
            <span className="block text-sm font-semibold text-text mb-1.5">
              Boy or girl? *
            </span>
            <div className="flex gap-6 pt-3">
              {(["boy", "girl"] as const).map((g) => (
                <label key={g} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="childGender"
                    value={g}
                    required
                    checked={form.childGender === g}
                    onChange={() => update("childGender", g)}
                    className="accent-orange"
                  />
                  {g === "boy" ? "Boy" : "Girl"}
                </label>
              ))}
            </div>
          </div>
        </div>
        {fitNotes.length > 0 && (
          <div
            role="status"
            className="bg-orange/10 border border-orange/40 rounded-lg px-4 py-3 text-sm text-text leading-relaxed"
          >
            {fitNotes.join(" ")}
          </div>
        )}
      </fieldset>

      <Field label="How did you hear about us? *">
        <select
          required
          value={form.source}
          onChange={(e) => update("source", e.target.value as FormState["source"])}
          className={`${inputCls} bg-white`}
        >
          <option value="">Select one</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Notes (optional)">
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => update("notes", e.target.value)}
          placeholder="Siblings applying too, Quran level, anything we should know"
          className={`${inputCls} resize-y`}
        />
      </Field>

      {status === "error" && <p className="text-red text-sm">{errorMsg}</p>}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full bg-orange text-white py-3.5 rounded-lg font-semibold text-lg hover:bg-orange-dark transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
      >
        {status === "submitting" ? "Sending..." : "Send Application →"}
      </button>
      <p className="text-center text-text-light text-xs">
        Nothing is charged now. You only pay once we approve your application.
      </p>
    </form>
  );
}
