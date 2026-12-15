export function allowed(origin) {
  return (
    !origin ||
    (process.env.WEB_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
      .split(",")
      .includes(origin)
  );
}
