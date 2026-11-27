"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";
import SuccessModal from "./SuccessModal";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string>("");
  const [formDataState, setFormDataState] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^(0|84)(3|5|7|8|9)([0-9]{8})$/;

  const isEmailValid = emailRegex.test(formDataState.email);
  const isPhoneValid = phoneRegex.test(formDataState.phone.replace(/\s/g, ""));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("idle");
    setErrorDetail("");

    if (!isEmailValid) {
      setStatus("error");
      setErrorDetail("Email không hợp lệ.");
      return;
    }

    if (!isPhoneValid) {
      setStatus("error");
      setErrorDetail("Số điện thoại không hợp lệ.");
      return;
    }

    if (isSubmitting) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      interests: [
        formData.get("development") ? SITE.contact.development : null,
        formData.get("uiux") ? SITE.contact.uiUxDesign : null,
        formData.get("branding") ? SITE.contact.branding : null,
        formData.get("marketing") ? SITE.contact.marketing : null,
      ].filter(Boolean),
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
    };

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          detail?: string;
        };
        throw new Error(
          data.error || data.detail || `Submit failed (${res.status})`,
        );
      }

      setStatus("success");
      form.reset();
    } catch (error) {
      setStatus("error");
      const msg = error instanceof Error ? error.message : "Loi khong xac dinh";
      setErrorDetail(msg);
      console.error("Contact form submit failed:", msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <SuccessModal 
        isOpen={status === "success"} 
        onClose={() => setStatus("idle")}
        title="Đăng ký thành công"
        message="Thông tin của bạn đã được chuyển đến bộ phận tiếp nhận. Chúng tôi sẽ liên hệ lại sớm nhất."
      />
      <form onSubmit={handleSubmit} className="contactv4-form">
      <div className="contactv4-field-block">
        <label className="contactv4-label">{SITE.contact.tellUsAbout}</label>
        <div className="contactv4-chip-row">
          {[
            { name: "development", label: SITE.contact.development },
            { name: "uiux", label: SITE.contact.uiUxDesign },
            { name: "branding", label: SITE.contact.branding },
            { name: "marketing", label: SITE.contact.marketing },
          ].map((opt) => (
            <label key={opt.name} className="contactv4-chip">
              <input
                type="checkbox"
                name={opt.name}
                className="contactv4-chip-input"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="contactv4-field-block">
        <label htmlFor="name" className="contactv4-label">
          {SITE.contact.yourName}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="contactv4-input"
          value={formDataState.name}
          onChange={(e) => setFormDataState({...formDataState, name: e.target.value})}
        />
      </div>

      <div className="contactv4-field-block">
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="phone" className="contactv4-label !mb-0">
            {SITE.contact.phone}
          </label>
          {formDataState.phone && (
            <span className={`text-[10px] font-bold uppercase tracking-wider ${isPhoneValid ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isPhoneValid ? 'Hợp lệ' : 'Sai định dạng'}
            </span>
          )}
        </div>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          className={`contactv4-input transition-all ${formDataState.phone ? (isPhoneValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-rose-200 focus:border-rose-500') : ''}`}
          value={formDataState.phone}
          onChange={(e) => setFormDataState({...formDataState, phone: e.target.value})}
        />
      </div>

      <div className="contactv4-field-block">
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="email" className="contactv4-label !mb-0">
            {SITE.contact.email}
          </label>
          {formDataState.email && (
            <span className={`text-[10px] font-bold uppercase tracking-wider ${isEmailValid ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isEmailValid ? 'Hợp lệ' : 'Sai định dạng'}
            </span>
          )}
        </div>
        <input
          id="email"
          name="email"
          type="email"
          required
          className={`contactv4-input transition-all ${formDataState.email ? (isEmailValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-rose-200 focus:border-rose-500') : ''}`}
          value={formDataState.email}
          onChange={(e) => setFormDataState({...formDataState, email: e.target.value})}
        />
      </div>

      <div className="contactv4-field-block">
        <label htmlFor="message" className="contactv4-label">
          {SITE.contact.message}
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className="contactv4-textarea"
          value={formDataState.message}
          onChange={(e) => setFormDataState({...formDataState, message: e.target.value})}
        />
      </div>

      {status === "error" && (
        <div className="contactv4-alert contactv4-alert-error">
          {SITE.contact.error}
          {errorDetail ? ` (${errorDetail})` : ""}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="contactv4-submit"
      >
        {isSubmitting ? "Đang gửi thông tin..." : SITE.contact.submit}
      </button>
    </form>
    </>
  );
}
