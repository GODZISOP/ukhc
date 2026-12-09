"use client";

import { useState, type FormEvent } from "react";
import type { SiteSettings } from "@/lib/store";

const INQUIRY_TOPICS = [
  "Amazon FBA Wholesale",
  "Bulk Product Catalog",
  "Brand Partnership",
] as const;

export function ContactSection({ settings }: { settings?: SiteSettings }) {
  const companyName = settings?.companyName ?? "UKHE Global LLC";
  const contactEmail = settings?.email ?? "info@ukhegloballlc.com";
  const contactPhone = settings?.phone ?? "+966 50 9592864";
  const telHref = `tel:${contactPhone.replace(/[^\d+]/g, "")}`;
  const aboutText =
    settings?.aboutText ??
    "UKHE Global LLC is a wholesale distribution and Amazon FBA management partner connecting verified brands and boutique retailers across the US, UK, and GCC markets.";
  const [topic, setTopic] =
    useState<(typeof INQUIRY_TOPICS)[number]>("Amazon FBA Wholesale");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    try {
      await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
    } catch {
      // Fallback gracefully to confirmation UI
    }
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-label="Contact Us"
      className="relative z-20 w-full bg-[#DFDFDB] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1140px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 border-t border-[#151513]/12 pt-14 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          {/* Left Column: Direct Info & Email */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#54544E]">
                09 / Contact
              </span>
              <h2 className="mt-3 font-serif text-[2.4rem] italic font-normal leading-[1.02] tracking-[-0.02em] text-[#151513] sm:text-[3.2rem] md:text-[3.6rem]">
                Let&apos;s build your
                <br />
                wholesale channel.
              </h2>
              <p className="mt-4 max-w-[380px] text-[13.5px] leading-[1.6] text-[#54544E]">
                Reach out for wholesale catalog pricing, Amazon FBA brand
                management, or distributor partnerships.
              </p>
            </div>

            <div className="mt-10 space-y-5 border-t border-[#151513]/12 pt-8">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#54544E]">
                    Direct Email
                  </span>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-1 inline-block text-[16px] font-semibold tracking-[-0.02em] text-[#151513] underline decoration-[#151513]/30 underline-offset-4 transition-opacity hover:opacity-75 sm:text-[17px]"
                  >
                    {contactEmail}
                  </a>
                </div>

                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#54544E]">
                    Phone / WhatsApp
                  </span>
                  <a
                    href={telHref}
                    className="mt-1 inline-block text-[16px] font-semibold tracking-[-0.02em] text-[#151513] underline decoration-[#151513]/30 underline-offset-4 transition-opacity hover:opacity-75 sm:text-[17px]"
                  >
                    {contactPhone}
                  </a>
                </div>
              </div>

              <div className="rounded-2xl border border-[#151513]/10 bg-[#EAEAE6]/80 p-4 text-[12.5px] leading-[1.6] text-[#4A4A44]">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#151513]">
                  About {companyName}
                </span>
                <p className="mt-1.5">{aboutText}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Inquiry Card */}
          <div className="rounded-[26px] border border-[#151513]/10 bg-[#EAEAE6] p-6 shadow-[0_18px_42px_rgba(21,21,19,0.06)] sm:p-9">
            {submitted ? (
              <div className="flex min-h-[340px] flex-col items-start justify-center">
                <span className="rounded-full bg-[#2F5220]/12 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#2F5220]">
                  Inquiry Received
                </span>
                <h3 className="mt-4 font-serif text-[2rem] italic font-normal text-[#151513]">
                  Thank you, {name}.
                </h3>
                <p className="mt-2 max-w-[380px] text-[13.5px] leading-[1.6] text-[#54544E]">
                  Our wholesale team at{" "}
                  <strong className="font-medium text-[#151513]">
                    info@ukhegloballlc.com
                  </strong>{" "}
                  will reply regarding{" "}
                  <strong className="font-medium text-[#151513]">
                    {topic}
                  </strong>{" "}
                  within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage("");
                  }}
                  className="mt-6 rounded-full border border-[#151513]/20 px-5 py-2 text-[12px] font-medium text-[#151513] transition-colors hover:bg-[#151513] hover:text-[#F5F5F2]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#54544E]">
                    Inquiry Topic
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {INQUIRY_TOPICS.map((item) => {
                      const active = topic === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTopic(item)}
                          className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "bg-[#151513] text-[#F5F5F2]"
                              : "border border-[#151513]/14 bg-[#DFDFDB] text-[#3A3A36] hover:border-[#151513]/30"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[11px] font-medium text-[#3A3A36]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-xl border border-[#151513]/14 bg-[#F5F5F2] px-4 py-2.5 text-[13px] text-[#151513] outline-none transition-colors placeholder:text-[#54544E]/60 focus:border-[#151513]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[11px] font-medium text-[#3A3A36]">
                      Work Email
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-1.5 w-full rounded-xl border border-[#151513]/14 bg-[#F5F5F2] px-4 py-2.5 text-[13px] text-[#151513] outline-none transition-colors placeholder:text-[#54544E]/60 focus:border-[#151513]"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[11px] font-medium text-[#3A3A36]">
                    Message / Wholesale Requirements
                  </span>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your Amazon store, target MOQs, or brands..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#151513]/14 bg-[#F5F5F2] px-4 py-2.5 text-[13px] text-[#151513] outline-none transition-colors placeholder:text-[#54544E]/60 focus:border-[#151513]"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#151513] px-6 py-3 text-[12.5px] font-medium text-[#F5F5F2] transition-opacity hover:opacity-85"
                  >
                    Send Inquiry <span aria-hidden="true">→</span>
                  </button>

                  <a
                    href="mailto:info@ukhegloballlc.com"
                    className="text-[11.5px] font-medium text-[#54544E] underline underline-offset-4 hover:text-[#151513]"
                  >
                    Or email info@ukhegloballlc.com
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
