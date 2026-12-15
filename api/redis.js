export function createCache(env = process.env, request = fetch) {
  let retry = 0;
  return async (...args) => {
    const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } =
      env;
    if (!url || !token || Date.now() < retry) return;
    retry = Date.now() + 15000;
    try {
      const response = await request(url, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(args),
        signal: AbortSignal.timeout(3000),
      });
      const body = await response.json();
      if (!response.ok || body.error) throw Error();
      return body.result;
    } catch {
      retry = Date.now() + 3600000;
    }
  };
}
