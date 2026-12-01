"use client";

// Shared engine for the Homeowner Quiz and the Pro form (brief §4/§5): one question per
// screen, large tap buttons, a progress bar, a Back button, no dropdowns, contact details
// last, answers kept in sessionStorage so a refresh doesn't lose progress. The steps are
// recomputed from the answers on every render, so branching is just "which steps exist".

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import FileUploadField, { type UploadSpec } from "@/components/forms/FileUploadField";
import { EMAIL_RE, ZIP_RE, formatPhone, isValidPhone } from "@/lib/form-validation";
import type { Option } from "@/lib/forms/quiz";
import { trackFormStart, trackFormStep, type ScoredForm } from "@/lib/tracking";

export type Answers = Record<string, string | string[] | undefined>;

export interface FieldDef {
  name: string;
  type: "single" | "multi" | "text" | "email" | "tel" | "zip" | "textarea" | "check" | "upload";
  /** Visible label. Single-field choice screens use the step title instead. */
  label?: string;
  options?: readonly Option[];
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  /** multi: picking this value clears the others (e.g. "No, just this"). */
  exclusive?: string;
  /** check: the sentence next to the box. */
  checkLabel?: string;
  upload?: UploadSpec;
}

export interface StepDef {
  id: string;
  title: string;
  helper?: string;
  fields: FieldDef[];
  /** Replaces the Next/Submit label on this step. */
  nextLabel?: string;
  /** Optional extra action under the buttons, e.g. "Skip". */
  secondary?: { label: string; onClick: (answers: Answers) => void };
}

export interface StepFormProps {
  form: ScoredForm;
  /** sessionStorage key; also tells this form's saved progress apart from another's. */
  storageKey: string;
  steps: (answers: Answers) => StepDef[];
  initial: Answers;
  /** Start on this step when there's no saved progress (e.g. role preselected → skip Q1). */
  startAt?: string;
  /**
   * Runs before leaving a step. Return new answers to merge (e.g. the ZIP check result),
   * an error to show, or { stop: true } when it navigated somewhere else.
   */
  beforeNext?: (stepId: string, answers: Answers) => Promise<{ answers?: Answers; error?: string; stop?: boolean } | void>;
  /** Submits on the last step. Resolve to an error message, or null after navigating away. */
  onSubmit: (answers: Answers, meta: { hp: string; elapsedMs: number }) => Promise<string | null>;
  submitLabel: string;
  footer?: ReactNode;
}

interface Saved {
  answers: Answers;
  stepId: string;
  origin: string;
}

const HONEYPOT = "company_website";

function fieldError(f: FieldDef, v: Answers[string]): string | null {
  const empty = Array.isArray(v) ? v.length === 0 : !String(v ?? "").trim();
  if (f.type === "check") return f.required && v !== "yes" ? "Please confirm to continue." : null;
  if (empty) {
    if (!f.required) return null;
    if (f.type === "single") return "Please choose an option.";
    if (f.type === "multi") return "Please choose at least one.";
    return "This field is required.";
  }
  const s = String(v).trim();
  if (f.type === "email" && !EMAIL_RE.test(s)) return "Please enter a valid email address.";
  if (f.type === "tel" && !isValidPhone(s)) return "Please enter a valid 10-digit phone number.";
  if (f.type === "zip" && !ZIP_RE.test(s)) return "Please enter a 5-digit ZIP code.";
  return null;
}

export default function StepForm({ form, storageKey, steps, initial, startAt, beforeNext, onSubmit, submitLabel, footer }: StepFormProps) {
  const uid = useId();
  const origin = JSON.stringify(initial);
  const [answers, setAnswers] = useState<Answers>(initial);
  const [stepId, setStepId] = useState<string>(startAt ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [hp, setHp] = useState("");
  const startedAt = useRef(0);
  const started = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const restored = useRef(false);

  // Restore saved progress (same form, opened from the same preselect).
  useEffect(() => {
    startedAt.current = Date.now();
    try {
      const raw = sessionStorage.getItem(storageKey);
      const saved = raw ? (JSON.parse(raw) as Saved) : null;
      if (saved && saved.origin === origin) {
        setAnswers(saved.answers);
        setStepId(saved.stepId);
        started.current = true;
      }
    } catch {
      // Storage blocked: the form still works, it just won't survive a refresh.
    }
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = steps(answers);
  const index = Math.max(0, list.findIndex((s) => s.id === stepId));
  const step = list[index];
  const isLast = index === list.length - 1;

  useEffect(() => {
    if (!restored.current) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ answers, stepId: step.id, origin } satisfies Saved));
    } catch {
      /* ignore */
    }
  }, [answers, step.id, storageKey, origin]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    if (started.current) trackFormStep(form, index + 1, step.id);
  }, [step.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function set(name: string, value: Answers[string]) {
    if (!started.current) {
      started.current = true;
      trackFormStart(form);
    }
    setAnswers((a) => ({ ...a, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
    setFormError("");
  }

  function validate(a: Answers): boolean {
    const errs: Record<string, string> = {};
    for (const f of step.fields) {
      const err = fieldError(f, a[f.name]);
      if (err) errs[f.name] = err;
    }
    setErrors(errs);
    const first = step.fields.find((f) => errs[f.name]);
    if (first) document.getElementById(`${uid}-${first.name}`)?.focus();
    return !first;
  }

  async function advance(a: Answers) {
    if (busy || uploading || !validate(a)) return;
    setBusy(true);
    try {
      let next = a;
      if (beforeNext) {
        const r = await beforeNext(step.id, a);
        if (r?.stop) return; // navigated away; keep busy so nothing else fires
        if (r?.error) {
          setFormError(r.error);
          setBusy(false);
          return;
        }
        if (r?.answers) {
          next = { ...a, ...r.answers };
          setAnswers(next);
        }
      }
      const nextList = steps(next);
      const at = nextList.findIndex((s) => s.id === step.id);
      if (at === nextList.length - 1) {
        const err = await onSubmit(next, { hp, elapsedMs: Date.now() - startedAt.current });
        if (err) {
          setFormError(err);
          setBusy(false);
        }
        return; // success navigates away; keep busy
      }
      setStepId(nextList[at + 1].id);
      setBusy(false);
    } catch {
      setFormError("Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  function onFormSubmit(e: FormEvent) {
    e.preventDefault();
    void advance(answers);
  }

  // A screen with one single-choice question moves on as soon as it's tapped.
  const autoAdvance = step.fields.length === 1 && step.fields[0].type === "single";

  function renderField(f: FieldDef) {
    const id = `${uid}-${f.name}`;
    const err = errors[f.name];
    const errId = `${id}-error`;
    const label = f.label;
    const errorEl = err && (
      <p id={errId} className="efs-field-error" role="alert">
        {err}
      </p>
    );
    const value = answers[f.name];

    if (f.type === "single" || f.type === "multi") {
      const picked = Array.isArray(value) ? value : value ? [value] : [];
      const labelId = `${id}-label`;
      return (
        <div key={f.name}>
          {step.fields.length > 1 && f.label && (
            <p id={labelId} className="efs-form-label">
              {f.label}
            </p>
          )}
          {f.type === "multi" && <p className="efs-visit-hint">Choose all that apply.</p>}
          <div
            role={f.type === "single" ? "radiogroup" : "group"}
            aria-labelledby={step.fields.length > 1 && f.label ? labelId : `${uid}-title`}
            aria-describedby={err ? errId : undefined}
            className="efs-tap-list"
          >
            {f.options!.map((o, i) => {
              const checked = picked.includes(o.value);
              return (
                <label key={o.value} className="efs-tap">
                  <input
                    id={i === 0 ? id : undefined}
                    type={f.type === "single" ? "radio" : "checkbox"}
                    name={f.name}
                    value={o.value}
                    checked={checked}
                    onChange={() => {
                      if (f.type === "single") {
                        set(f.name, o.value);
                        if (autoAdvance) void advance({ ...answers, [f.name]: o.value });
                        return;
                      }
                      let next = checked ? picked.filter((p) => p !== o.value) : [...picked, o.value];
                      if (f.exclusive) next = o.value === f.exclusive && !checked ? [f.exclusive] : next.filter((p) => p !== f.exclusive || o.value === f.exclusive);
                      set(f.name, next);
                    }}
                  />
                  <span>{o.label}</span>
                </label>
              );
            })}
          </div>
          {errorEl}
        </div>
      );
    }

    if (f.type === "check") {
      return (
        <div key={f.name}>
          <label className="efs-check">
            <input id={id} type="checkbox" checked={value === "yes"} onChange={(e) => set(f.name, e.target.checked ? "yes" : undefined)} aria-describedby={err ? errId : undefined} />
            <span>{f.checkLabel}</span>
          </label>
          {errorEl}
        </div>
      );
    }

    if (f.type === "upload") {
      return (
        <div key={f.name}>
          <p className="efs-form-label">
            {f.label} <span style={{ fontWeight: 400 }}>(optional)</span>
          </p>
          <FileUploadField
            id={id}
            spec={f.upload!}
            value={Array.isArray(value) ? value : []}
            onChange={(paths) => set(f.name, paths)}
            onBusyChange={(b) => setUploading((n) => Math.max(0, n + (b ? 1 : -1)))}
          />
          {errorEl}
        </div>
      );
    }

    const common = {
      id,
      name: f.name,
      value: String(value ?? ""),
      placeholder: f.placeholder,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? errId : undefined,
      "aria-required": f.required || undefined,
    };
    return (
      <div key={f.name}>
        <label htmlFor={id} className="efs-form-label">
          {label ?? step.title}
          {!f.required && <span style={{ fontWeight: 400 }}> (optional)</span>}
        </label>
        {f.type === "textarea" ? (
          <textarea {...common} rows={3} maxLength={2000} style={{ resize: "vertical" }} onChange={(e) => set(f.name, e.target.value)} />
        ) : (
          <input
            {...common}
            type={f.type === "zip" ? "text" : f.type}
            inputMode={f.type === "zip" ? "numeric" : f.type === "tel" ? "tel" : undefined}
            maxLength={f.type === "zip" ? 5 : 200}
            autoComplete={f.autoComplete ?? (f.type === "email" ? "email" : f.type === "tel" ? "tel" : f.type === "zip" ? "postal-code" : undefined)}
            onChange={(e) => {
              const raw = e.target.value;
              set(f.name, f.type === "tel" ? formatPhone(raw) : f.type === "zip" ? raw.replace(/\D/g, "").slice(0, 5) : raw);
            }}
          />
        )}
        {errorEl}
      </div>
    );
  }

  const pct = Math.round(((index + 1) / list.length) * 100);

  return (
    <form noValidate onSubmit={onFormSubmit} className="efs-visit-form efs-step-form">
      <div className="efs-step-progress" aria-hidden>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="sr-only" aria-live="polite">
        Question {index + 1} of {list.length}
      </p>

      <h3 id={`${uid}-title`} ref={headingRef} tabIndex={-1} className="efs-visit-title">
        {step.title}
      </h3>
      {step.helper && <p className="efs-visit-hint">{step.helper}</p>}

      <div className="efs-visit-fields" data-hide-sticky={step.fields.some((f) => ["text", "email", "tel", "textarea"].includes(f.type)) || undefined}>
        {step.fields.map(renderField)}
      </div>

      {/* Honeypot — invisible to people, irresistible to bots. */}
      <div aria-hidden style={{ position: "absolute", left: -10000, top: "auto", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Leave this field empty
          <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
        </label>
      </div>

      {formError && (
        <p className="efs-field-error" role="alert" style={{ marginTop: 18, textAlign: "center" }}>
          {formError}
        </p>
      )}

      <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
        {index > 0 && (
          <button
            type="button"
            className="efs-btn efs-btn--secondary"
            style={{ padding: "14px 20px", background: "var(--white)" }}
            disabled={busy}
            onClick={() => {
              setErrors({});
              setFormError("");
              setStepId(list[index - 1].id);
            }}
          >
            <ChevronLeft size={16} aria-hidden /> Back
          </button>
        )}
        {(!autoAdvance || isLast) && (
          <button type="submit" className="efs-btn efs-btn--primary" style={{ flex: 1 }} disabled={busy || uploading > 0}>
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden /> {isLast ? "Sending…" : "One moment…"}
              </>
            ) : uploading > 0 ? (
              "Uploading…"
            ) : (
              <>
                {step.nextLabel ?? (isLast ? submitLabel : "Next")} {!isLast && !step.nextLabel && <ChevronRight size={16} aria-hidden />}
              </>
            )}
          </button>
        )}
      </div>
      {step.secondary && (
        <button type="button" className="efs-step-secondary" disabled={busy} onClick={() => step.secondary!.onClick(answers)}>
          {step.secondary.label}
        </button>
      )}
      {footer}
    </form>
  );
}

/** Clears a form's saved progress (after a successful submit). */
export function clearSavedProgress(storageKey: string): void {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    /* ignore */
  }
}
