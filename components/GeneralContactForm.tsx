"use client";

import { useState } from "react";
import SuccessModal from "./SuccessModal";

export default function GeneralContactForm() {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string>("");
  const [formDataState, setFormDataState] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    topic: ""
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^(0|84)(3|5|7|8|9)([0-9]{8})$/;

  const isEmailValid = emailRegex.test(formDataState.email);
  const isPhoneValid = formDataState.phone === "" || phoneRegex.test(formDataState.phone.replace(/\s/g, ""));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("idle");
    setErrorDetail("");

    if (!isEmailValid) {
      setStatus("error");
      setErrorDetail("Email không hợp lệ.");
      return;
    }

    if (formDataState.phone !== "" && !isPhoneValid) {
      setStatus("error");
      setErrorDetail("Số điện thoại không hợp lệ.");
      return;
    }

    if (isSubmitting) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      topic: String(formData.get("topic") ?? "").trim(),
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
    };

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/general-contact", {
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
      console.error("General contact submit failed:", msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <SuccessModal 
        isOpen={status === "success"} 
        onClose={() => setStatus("idle")}
        title="Gửi thông tin thành công"
        message="Chúng tôi đã nhận được thông tin liên hệ của bạn và sẽ phản hồi trong thời gian sớm nhất."
      />
      <form onSubmit={handleSubmit} className="contactus-form">
        <div className="contactus-field-block">
          <label htmlFor="topic" className="contactus-label">
            Mục đích liên hệ *
          </label>
          <select 
            id="topic" 
            name="topic" 
            required 
            className="contactus-input"
            value={formDataState.topic}
            onChange={(e) => setFormDataState({...formDataState, topic: e.target.value})}
          >
            <option value="">Chọn nội dung</option>
            <option value="Hợp tác">Hợp tác</option>
            <option value="Góp ý dịch vụ">Góp ý dịch vụ</option>
            <option value="Hỗ trợ thông tin">Hỗ trợ thông tin</option>
            <option value="Khác">Khác</option>
          </select>
        </div>

        <div className="contactus-field-block">
          <label htmlFor="name" className="contactus-label">
            Họ và tên *
          </label>
           <input
            id="name"
            name="name"
            type="text"
            required
            className="contactus-input"
            value={formDataState.name}
            onChange={(e) => setFormDataState({...formDataState, name: e.target.value})}
          />
        </div>

        <div className="contactus-field-block">
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="email" className="contactus-label !mb-0">
              Email *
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
            className={`contactus-input transition-all ${formDataState.email ? (isEmailValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-rose-200 focus:border-rose-500') : ''}`}
            value={formDataState.email}
            onChange={(e) => setFormDataState({...formDataState, email: e.target.value})}
          />
        </div>

        <div className="contactus-field-block">
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="phone" className="contactus-label !mb-0">
              Số điện thoại (không bắt buộc)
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
            className={`contactus-input transition-all ${formDataState.phone ? (isPhoneValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-rose-200 focus:border-rose-500') : ''}`} 
            value={formDataState.phone}
            onChange={(e) => setFormDataState({...formDataState, phone: e.target.value})}
          />
        </div>

        <div className="contactus-field-block">
          <label htmlFor="message" className="contactus-label">
            Nội dung liên hệ *
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            className="contactus-textarea"
            value={formDataState.message}
            onChange={(e) => setFormDataState({...formDataState, message: e.target.value})}
          />
        </div>

        {status === "error" && (
          <div className="contactus-alert contactus-alert-error">
            Gửi thông tin chưa thành công. Quý khách vui lòng thử lại hoặc liên hệ
            qua hotline.
            {errorDetail ? ` (${errorDetail})` : ""}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="contactus-submit"
        >
          {isSubmitting ? "Đang gửi..." : "Gửi thông tin liên hệ"}
        </button>
      </form>
    </>
  );
}
