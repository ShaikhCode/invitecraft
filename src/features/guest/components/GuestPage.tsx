import type { Invite } from "@/domain/invitation";
import { guestCopy } from "@/features/guest/guestCopy";
import { contactOptions } from "@/domain/contact";
import { calendarEntry } from "@/features/guest/services/calendar";
import { cardImage } from "@/rendering/card";
import "@/features/guest/recipient.css";
function dateTime({ date, time }: Invite["events"][number]) {
  return /^\d{4}-\d\d-\d\d$/.test(date) && /^\d\d:\d\d$/.test(time)
    ? date + "T" + time
    : "";
}

export function GuestPage({ i, qr }: { i: Invite; qr: string }) {
  const t = guestCopy[i.language];
  const { phone, canText, canEmail } = contactOptions(i);
  const times = i.events.map(dateTime).filter(Boolean).sort();
  const title = i.title || i.occasion;
  return (
    <article
      className="ic-guest"
      data-scene={i.opening}
      dir={t.lang === "ur" ? "rtl" : "ltr"}
      lang={t.lang}
    >
      <header>
        <div className="ic-panel" aria-hidden="true" />
        <div className="ic-panel" aria-hidden="true" />
        {i.opening === "Confetti" &&
          Array.from({ length: 36 }, (_, n) => (
            <i
              key={n}
              style={{
                left: ((n * 37) % 100) + "%",
                animationDelay: (n % 10) / 25 + "s",
              }}
            />
          ))}
        <div className="ic-face">
          <span>{i.occasion}</span>
          <h1 dir="auto">{title}</h1>
          <p dir="auto">{i.guest}</p>
          <button type="button" data-open>
            {i.opening === "Envelope" && <span aria-hidden="true">✤</span>}
            {t.open}
          </button>
        </div>
      </header>
      <main hidden tabIndex={-1} data-details>
        <div className="ic-stationery">
          {/* Inline SVG image also works when saved to disk. */}
          <img
            width="500"
            height="700"
            alt={[i.occasion, title, i.subtitle, i.guest]
              .filter(Boolean)
              .join(" · ")}
            src={cardImage(i)}
          />
        </div>
        <section>
          {i.music && (
            <audio
              aria-label={t.music}
              controls
              loop
              src={i.music}
              preload="none"
            />
          )}
          {i.message && <blockquote dir="auto">{i.message}</blockquote>}
          {times.length > 0 && (
            <div data-time={times.join(",")}>
              {t.countdown.map((unit) => (
                <span key={unit}>
                  <b />
                  {unit}
                </span>
              ))}
            </div>
          )}
          <h2>{t.schedule}</h2>
          {times.length > 0 && <small>{t.local}</small>}
          {i.events.map((e, n) => {
            const start = dateTime(e);
            const name = e.name || title;
            return (
              <div className="ic-event" key={n}>
                <h3 dir="auto">{name}</h3>
                <time dateTime={start}>
                  {start && Number.isFinite(Date.parse(start))
                    ? new Date(start).toLocaleString(t.lang, {
                        dateStyle: "full",
                        timeStyle: "short",
                      })
                    : [e.date, e.time].filter(Boolean).join(" · ")}
                </time>
                <p dir="auto">{e.venue}</p>
                {e.dress && (
                  <p>
                    {t.dress} · <bdi>{e.dress}</bdi>
                  </p>
                )}
                <div className="ic-actions">
                  {e.venue && (
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={
                        "https://www.google.com/maps/dir/?api=1&destination=" +
                        encodeURIComponent(e.venue)
                      }
                    >
                      {t.map} ↗
                    </a>
                  )}
                  {start && (
                    <a
                      download={"event-" + (n + 1) + ".ics"}
                      href={
                        "data:text/calendar;charset=utf-8," +
                        encodeURIComponent(
                          calendarEntry(
                            [title, e.name].filter(Boolean).join(" · "),
                            start,
                            e.venue,
                            e.dress,
                          ),
                        )
                      }
                    >
                      {t.calendar} ↓
                    </a>
                  )}
                </div>
              </div>
            );
          })}
          {(canText || canEmail) && (
            <form data-title={title} data-phone={phone} data-email={i.email}>
              <h2>{t.reply}</h2>
              <label>
                {t.name}
                <input
                  name="person"
                  type="text"
                  autoComplete="name"
                  required
                  data-error={t.name}
                  defaultValue={i.guest}
                  maxLength={120}
                />
              </label>
              <div className="ic-actions">
                <label>
                  <input
                    type="radio"
                    name="attending"
                    value="yes"
                    defaultChecked
                  />
                  {t.yes}
                </label>
                <label>
                  <input type="radio" name="attending" value="no" />
                  {t.no}
                </label>
              </div>
              <fieldset data-label={t.guests} data-error={t.events}>
                <label>
                  {t.guests}
                  <input
                    type="number"
                    name="count"
                    min="1"
                    max="99"
                    defaultValue="1"
                    required
                  />
                </label>
                <p>{t.events}</p>
                {i.events.map((e, n) => (
                  <label key={n}>
                    <input
                      type="checkbox"
                      name="event"
                      defaultChecked
                      value={e.name || title}
                    />
                    {e.name || title}
                  </label>
                ))}
              </fieldset>
              <p>{t.send}</p>
              <div className="ic-actions">
                {canText && (
                  <button type="submit" value="whatsapp">
                    WhatsApp ↗
                  </button>
                )}
                {canEmail && (
                  <button type="submit" value="email">
                    Email ↗
                  </button>
                )}
              </div>
            </form>
          )}
          {qr && (
            <details>
              <summary>
                {t.pass} · {i.guest}
              </summary>
              <a href={qr} download="guest-pass.png">
                <img src={qr} width={240} height={240} alt={t.pass} />
                {t.pass} ↓
              </a>
              <small>{t.notice}</small>
            </details>
          )}
        </section>
      </main>
    </article>
  );
}
