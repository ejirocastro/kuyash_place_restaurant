import "server-only";
import { BUSINESS } from "@/lib/data/business";
import type { EmailMessage } from "./email-sender";

/** The emails the site sends. Plain, branded HTML that reads well in every mail app, with a text version. */

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(heading: string, body: string, button?: { label: string; url: string }): string {
  const action = button
    ? `<p style="margin:28px 0"><a href="${escapeHtml(button.url)}" style="background:#d90429;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:999px;display:inline-block">${escapeHtml(button.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;color:#0a0a0a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="height:4px;background:#d90429"></td></tr>
<tr><td style="padding:32px 32px 8px"><p style="margin:0 0 4px;font-size:13px;font-weight:700;letter-spacing:.08em;color:#d90429;text-transform:uppercase">Kuyash Place</p>
<h1 style="margin:0 0 16px;font-size:24px;font-family:Georgia,serif">${escapeHtml(heading)}</h1>
<div style="font-size:15px;line-height:1.6">${body}</div>${action}</td></tr>
<tr><td style="padding:16px 32px 28px;font-size:12px;line-height:1.5;color:#6b6b6b">Questions? Call us on ${escapeHtml(BUSINESS.phones[0].display)}.</td></tr>
</table></td></tr></table></body></html>`;
}

export function passwordResetEmail(to: string, name: string, link: string, minutes: number): EmailMessage {
  const greeting = `Hi ${name},`;
  const line = `Someone asked to reset the password for your Kuyash Place account. If it was you, choose a new password with the link below. It works once and expires in ${minutes} minutes.`;
  const ignore = "If you didn't ask for this, you can ignore this email. Your password won't change.";
  return {
    to,
    subject: "Reset your Kuyash Place password",
    html: layout(
      "Reset your password",
      `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(line)}</p><p style="color:#6b6b6b;font-size:13px">${escapeHtml(ignore)}</p>`,
      { label: "Choose a new password", url: link }
    ),
    text: `${greeting}\n\n${line}\n\n${link}\n\n${ignore}`,
  };
}

export function passwordChangedEmail(to: string, name: string): EmailMessage {
  const greeting = `Hi ${name},`;
  const line = "The password for your Kuyash Place account was just changed, and you were signed out on your other devices.";
  const warn = `If this wasn't you, reset your password straight away from the sign-in screen, or call us on ${BUSINESS.phones[0].display}.`;
  return {
    to,
    subject: "Your Kuyash Place password was changed",
    html: layout("Password changed", `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(line)}</p><p>${escapeHtml(warn)}</p>`),
    text: `${greeting}\n\n${line}\n\n${warn}`,
  };
}

export function confirmEmailEmail(to: string, name: string, link: string, hours: number): EmailMessage {
  const greeting = `Hi ${name},`;
  const line = "Welcome to Kuyash Place! Please confirm this is your email address, so we can send you password resets and, if you choose, our offers.";
  const expiry = `The link works once and expires in ${hours} hours.`;
  const ignore = "If you didn't create an account with us, you can ignore this email.";
  return {
    to,
    subject: "Confirm your email for Kuyash Place",
    html: layout(
      "Confirm your email",
      `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(line)}</p><p>${escapeHtml(expiry)}</p><p style="color:#6b6b6b;font-size:13px">${escapeHtml(ignore)}</p>`,
      { label: "Confirm my email", url: link }
    ),
    text: `${greeting}\n\n${line}\n\n${link}\n\n${expiry}\n\n${ignore}`,
  };
}

export function confirmNewEmailEmail(to: string, name: string, link: string, hours: number): EmailMessage {
  const greeting = `Hi ${name},`;
  const line = "You asked to use this address for your Kuyash Place account. Open the link below to confirm it. Until you do, we'll keep using your old address.";
  const expiry = `The link works once and expires in ${hours} hours.`;
  const ignore = "If you didn't ask for this, you can ignore this email. Nothing will change.";
  return {
    to,
    subject: "Confirm your new email for Kuyash Place",
    html: layout(
      "Confirm your new email",
      `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(line)}</p><p>${escapeHtml(expiry)}</p><p style="color:#6b6b6b;font-size:13px">${escapeHtml(ignore)}</p>`,
      { label: "Confirm new email", url: link }
    ),
    text: `${greeting}\n\n${line}\n\n${link}\n\n${expiry}\n\n${ignore}`,
  };
}

/** Sent to the old address once a change is confirmed, so a stolen account doesn't change hands silently */
export function emailChangedEmail(to: string, name: string, newEmail: string): EmailMessage {
  const greeting = `Hi ${name},`;
  const line = `The email address for your Kuyash Place account was changed to ${newEmail}. We won't send account emails to this address any more.`;
  const warn = `If this wasn't you, call us straight away on ${BUSINESS.phones[0].display}.`;
  return {
    to,
    subject: "Your Kuyash Place email was changed",
    html: layout("Email address changed", `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(line)}</p><p>${escapeHtml(warn)}</p>`),
    text: `${greeting}\n\n${line}\n\n${warn}`,
  };
}
