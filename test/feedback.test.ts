// The "how's it going?" link hug init shows once an agent is ready.
import { test } from "node:test";
import assert from "node:assert/strict";
import { makeEnv, call, withGitHub, signIn, repo } from "./helpers.ts";
import { configureSite, HOSTED_FEEDBACK_URL } from "../src/site.ts";
import * as site from "../src/site.ts";

test("/v1/repos carries githug.ai's feedback link for hug init", async (t) => {
  const gh = withGitHub(t);
  const env = makeEnv();
  const ana = gh.addUser({ login: "ana", id: 101, installations: [{ id: 7, account: { login: "ana", id: 101, type: "User" }, repos: [repo("ana/api", "admin")] }] });
  const s = await signIn(env, ana);
  const r = (await (await call(env, "GET", "/v1/repos", { headers: s.bearer })).json()) as any;
  assert.equal(r.feedback_url, HOSTED_FEEDBACK_URL);
});

test("self-hosted shows no feedback link unless GITHUG_FEEDBACK_URL sets one", () => {
  try {
    configureSite({ GITHUG_MODE: "self-hosted" }, "https://githug.acme.dev");
    assert.equal(site.FEEDBACK_URL, "");
    configureSite({ GITHUG_MODE: "self-hosted", GITHUG_FEEDBACK_URL: "https://acme.dev/help" }, "https://githug.acme.dev");
    assert.equal(site.FEEDBACK_URL, "https://acme.dev/help");
    configureSite({ GITHUG_FEEDBACK_URL: "" });
    assert.equal(site.FEEDBACK_URL, "", "githug.ai can turn it off too");
  } finally {
    configureSite({});
  }
});
