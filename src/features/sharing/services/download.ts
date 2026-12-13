export function download(data: Blob | string, ext: string) {
  const url = URL.createObjectURL(
    typeof data === "string"
      ? new Blob([data], {
          type:
            (
              {
                html: "text/html",
                json: "application/json",
                csv: "text/csv",
              } as Record<string, string>
            )[ext] + ";charset=utf-8",
        })
      : data,
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "invitecraft." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
