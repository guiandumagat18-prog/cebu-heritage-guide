export const prerender = false;

const emailPattern =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const allowedTopics = new Set([
  "Landmark visit",
  "Sinulog Festival",
  "Gabii sa Kabilin",
  "Travel directions",
  "Visitor feedback",
]);

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function createEmailHtml({ name, email, topic, message }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New Cebu Heritage Guide inquiry</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f7f2e8;font-family:Arial,Helvetica,sans-serif;color:#263631;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background-color:#fffdf8;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;background-color:#123d37;color:#ffffff;">
          <p style="margin:0 0 8px;color:#e0a52b;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Cebu City Heritage Guide</p>
          <h1 style="margin:0;font-size:24px;line-height:1.3;">New visitor inquiry</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <p style="margin:0 0 20px;font-size:16px;line-height:1.6;">You received a new message through the visitor inquiry form.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;line-height:1.6;">
            <tr><td style="padding:10px 0;color:#52645d;width:110px;">Name</td><td style="padding:10px 0;font-weight:bold;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding:10px 0;color:#52645d;border-top:1px solid #e8e3d8;">Email</td><td style="padding:10px 0;border-top:1px solid #e8e3d8;"><a href="mailto:${escapeHtml(email)}" style="color:#123d37;">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding:10px 0;color:#52645d;border-top:1px solid #e8e3d8;">Topic</td><td style="padding:10px 0;border-top:1px solid #e8e3d8;">${escapeHtml(topic)}</td></tr>
          </table>
          <h2 style="margin:24px 0 10px;font-size:16px;color:#123d37;">Message</h2>
          <div style="padding:18px;background-color:#f7f2e8;border-left:4px solid #e0a52b;border-radius:8px;font-size:15px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(message)}</div>
          <p style="margin:24px 0 0;font-size:13px;color:#52645d;">Reply to this email to respond directly to ${escapeHtml(name)}.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;background-color:#123d37;color:#d9e4df;font-size:12px;">Cebu City Heritage &amp; Festival Guide</td>
      </tr>
    </table>
  </body>
</html>`;
}

function encodeMimePart(value) {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/.{1,76}/g, "$&\r\n")
    .trim();
}

function createRawEmail({ from, to, replyTo, subject, text, html }) {
  const boundary = `cebu_guide_${crypto.randomUUID()}`;
  const encodedSubject = Buffer.from(subject, "utf8").toString("base64");
  const mimeMessage = [
    `From: Cebu City Heritage Guide <${from}>`,
    `To: ${to}`,
    `Reply-To: ${replyTo}`,
    `Subject: =?UTF-8?B?${encodedSubject}?=`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    encodeMimePart(text),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    encodeMimePart(html),
    `--${boundary}--`,
    "",
  ].join("\r\n");

  return Buffer.from(mimeMessage, "utf8").toString("base64url");
}

export async function POST({ request }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please submit a valid form." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Please submit a valid form." }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const topic = String(body.topic || "").trim();
  const message = String(body.message || "").trim();
  const website = String(body.website || "").trim();

  if (website) {
    return Response.json({ ok: true });
  }

  if (!name || !email || !topic || !message) {
    return Response.json(
      { error: "Please complete all fields." },
      { status: 400 },
    );
  }

  if (
    name.length > 80 ||
    email.length > 254 ||
    !emailPattern.test(email) ||
    !allowedTopics.has(topic) ||
    message.length < 10 ||
    message.length > 3000
  ) {
    return Response.json(
      { error: "Please check your submitted information." },
      { status: 400 },
    );
  }

  const astroEnv = import.meta.env || {};
  const config = {
    clientId: astroEnv.GMAIL_CLIENT_ID || process.env.GMAIL_CLIENT_ID,
    clientSecret: astroEnv.GMAIL_CLIENT_SECRET || process.env.GMAIL_CLIENT_SECRET,
    refreshToken: astroEnv.GMAIL_REFRESH_TOKEN || process.env.GMAIL_REFRESH_TOKEN,
    from: astroEnv.GMAIL_USER || process.env.GMAIL_USER,
    to: astroEnv.GMAIL_TO_EMAIL || process.env.GMAIL_TO_EMAIL,
  };
  const missing = [
    !config.clientId && "GMAIL_CLIENT_ID",
    !config.clientSecret && "GMAIL_CLIENT_SECRET",
    !config.refreshToken && "GMAIL_REFRESH_TOKEN",
    !config.from && "GMAIL_USER",
    !config.to && "GMAIL_TO_EMAIL",
  ].filter(Boolean);
  const invalidAddresses = [
    config.from && !emailPattern.test(config.from) && "GMAIL_USER",
    config.to && !emailPattern.test(config.to) && "GMAIL_TO_EMAIL",
  ].filter(Boolean);

  if (missing.length || invalidAddresses.length) {
    const invalid = [...missing, ...invalidAddresses];
    console.error("Gmail delivery is not configured.", invalid);
    return Response.json(
      { error: `Email configuration needs attention: ${invalid.join(", ")}.` },
      { status: 503 },
    );
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        refresh_token: config.refreshToken,
        grant_type: "refresh_token",
      }),
    });

    if (!tokenResponse.ok) {
      console.error("Gmail OAuth token request failed.", {
        statusCode: tokenResponse.status,
      });
      return Response.json(
        { error: "Gmail authentication failed. Check your OAuth settings and refresh token." },
        { status: 502 },
      );
    }

    const token = await tokenResponse.json();
    if (!token.access_token) {
      console.error("Gmail OAuth response did not contain an access token.");
      return Response.json(
        { error: "Gmail authentication failed. Check your OAuth settings and refresh token." },
        { status: 502 },
      );
    }

    const text = [
      "Cebu City Heritage Guide — New visitor inquiry",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Topic: ${topic}`,
      "",
      "Message:",
      message,
    ].join("\n");
    const raw = createRawEmail({
      from: config.from,
      to: config.to,
      replyTo: email,
      subject: `[Cebu Heritage Guide] ${topic}`,
      text,
      html: createEmailHtml({ name, email, topic, message }),
    });
    const gmailResponse = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw }),
      },
    );

    if (!gmailResponse.ok) {
      console.error("Gmail rejected the message.", {
        statusCode: gmailResponse.status,
      });
      return Response.json(
        { error: "Gmail could not send the message. Check the Gmail API and OAuth send permissions." },
        { status: 502 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Gmail delivery request failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "Unable to contact Gmail. Please try again later." },
      { status: 502 },
    );
  }
}
