const {
  tokenUrl,
  declareUrl,
  clientId,
  custId,
  declareHeaders,
  accessTokenTtlMs
} = require("./config");

async function parseResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return JSON.parse(text);
  }

  return text;
}

async function refreshAccessToken(refreshToken, dryRun = false) {
  if (dryRun) {
    return {
      accessToken: "dry-run-access-token",
      idToken: "dry-run-id-token",
      tokenType: "Bearer",
      refreshToken,
      expiresAt: new Date(Date.now() + accessTokenTtlMs).toISOString(),
      raw: { dryRun: true }
    };
  }

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId
  });

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded"
    },
    body
  });

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new Error(`Token refresh failed: ${response.status} ${JSON.stringify(payload)}`);
  }

  if (!payload.access_token) {
    throw new Error("Token refresh response did not include access_token");
  }

  return {
    accessToken: payload.access_token,
    idToken: payload.id_token || null,
    tokenType: payload.token_type || "Bearer",
    refreshToken: payload.refresh_token || refreshToken,
    expiresAt: new Date(
      Date.now() + (Number(payload.expires_in) || accessTokenTtlMs / 1000) * 1000
    ).toISOString(),
    raw: payload
  };
}

async function declareDevolve(authToken, tokenType = "Bearer", dryRun = false) {
  if (dryRun) {
    return {
      ok: true,
      status: 200,
      payload: { dryRun: true, custId }
    };
  }

  const body = new URLSearchParams({
    custId
  });

  const response = await fetch(declareUrl, {
    method: "POST",
    headers: {
      ...declareHeaders,
      Authorization: `${tokenType} ${authToken}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body
  });

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new Error(`declare_devolve failed: ${response.status} ${JSON.stringify(payload)}`);
  }

  return {
    ok: true,
    status: response.status,
    payload
  };
}

module.exports = {
  refreshAccessToken,
  declareDevolve
};
