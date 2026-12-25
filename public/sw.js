// Online first. Never cache responses, personal images or admin data.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.mode !== "navigate" ||
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/admin")
  )
    return;
  event.respondWith(
    fetch(request).catch(
      () =>
        new Response(
          '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Our Memories</title><body style="background:#19121a;color:#f6ded6;text-align:center;padding:15vh 1rem;font:18px/1.6 serif"><h1>♡ Our Memories</h1><p>Reconnect to see our memories.</p><p lang="km">សូមភ្ជាប់អ៊ីនធឺណិតឡើងវិញ។</p><a style="color:inherit" href="/">Try again · ព្យាយាមម្ដងទៀត</a></body></html>',
          {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          },
        ),
    ),
  );
});
