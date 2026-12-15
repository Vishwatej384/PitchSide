export function allowed(origin) {
  const deployed = process.env.RENDER_EXTERNAL_URL;
  return (
    !origin ||
    [
      deployed,
      ...(
        process.env.WEB_ORIGIN ||
        (deployed
          ? ""
          : "http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:3001,http://localhost:3001")
      ).split(","),
    ].includes(origin)
  );
}
