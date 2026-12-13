/** Keep this function self-contained. Offline files embed it without the application runtime. */
export function activateGuest(root: HTMLElement) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const opener = root.querySelector("button[data-open]")!;
  const details = root.querySelector<HTMLElement>("[data-details]")!;
  const audio = root.querySelector("audio");
  opener.addEventListener(
    "click",
    () => {
      root.classList.add("ic-open");
      details.hidden = false;
      details.focus({ preventScroll: true });
      audio?.play().catch(() => {
        /* Playback controls remain available. */
      });
    },
    options,
  );

  const timer = root.querySelector<HTMLElement>("[data-time]");
  let interval = 0;
  if (timer) {
    const dates = timer.dataset
      .time!.split(",")
      .map((value) => Date.parse(value));
    const tick = () => {
      const now = Date.now();
      const next = dates.find((date) => date > now);
      if (!next) {
        timer.hidden = true;
        window.clearInterval(interval);
        return;
      }
      const seconds = Math.ceil((next - now) / 1000);
      const values = [
        seconds / 86400,
        (seconds / 3600) % 24,
        (seconds / 60) % 60,
        seconds % 60,
      ];
      timer.querySelectorAll("b").forEach((node, i) => {
        node.textContent = Math.floor(values[i]).toString().padStart(2, "0");
      });
    };
    interval = window.setInterval(tick, 1000);
    tick();
  }

  const form = root.querySelector("form");
  if (form) {
    const choices = form.querySelector("fieldset")!;
    const first = choices.querySelector(
      "input[type=checkbox]",
    ) as HTMLInputElement;
    const person = form.querySelector<HTMLInputElement>("[name=person]")!;
    const validate = () => {
      choices.disabled =
        form.querySelector<HTMLInputElement>("[name=attending]:checked")
          ?.value === "no";
      choices.hidden = choices.disabled;
      const data = new FormData(form);
      person.setCustomValidity(
        person.value.trim() ? "" : person.dataset.error!,
      );
      first.setCustomValidity(
        !choices.disabled && !data.has("event") ? choices.dataset.error! : "",
      );
    };
    form.addEventListener("input", validate, options);
    validate();
    form.addEventListener(
      "submit",
      (e) => {
        e.preventDefault();
        validate();
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const via = (e.submitter as HTMLButtonElement).value;
        const subject = form.dataset.title!.replace(/[\r\n]/g, " ");
        const attendance = form.querySelector<HTMLInputElement>(
          "[name=attending]:checked",
        )!.parentElement!.textContent;
        const lines = [subject, person.value.trim(), attendance];
        if (!choices.disabled)
          lines.push(
            choices.dataset.label + ": " + data.get("count"),
            ...data.getAll("event").map(String),
          );
        const body = encodeURIComponent(lines.join("\n"));
        if (via === "whatsapp") {
          window.open(
            "https://wa.me/" + form.dataset.phone + "?text=" + body,
            "_blank",
            "noopener,noreferrer",
          );
        } else {
          location.href =
            "mailto:" +
            form.dataset.email +
            "?subject=" +
            encodeURIComponent("RSVP · " + subject) +
            "&body=" +
            body;
        }
      },
      options,
    );
  }
  return () => {
    window.clearInterval(interval);
    controller.abort();
    audio?.pause();
  };
}
