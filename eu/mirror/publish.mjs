// One study, one account and one knot. Never copy another repository's DID.
// Only advance main from the frozen 0.3 snapshot or verify the current release.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const name = "inventing-europa";
const handle = "morphyxmino.bsky.social";
const owner = "did:plc:yivyyp54vddf7qf2lpsikhe4";
const pds = "https://chalciporus.us-west.host.bsky.network";
const knot = "https://knot1.tangled.sh";
const audience = "did:web:knot1.tangled.sh";
const collection = "org.tangled.repo.declaration";
const did = "did:plc:v77uq65lchj2lrklqzfmanhb";
const parent = "e6cf9de9662226369c353dfa96470311d06de62f";
const directory = process.argv[2];
const password = process.env.MIRROR_PASSWORD;
delete process.env.MIRROR_PASSWORD;
assert(password && directory, "Missing package or mirror account credential");

async function rpc(host, method, { token, body, params } = {}) {
  const url = new URL("/xrpc/" + method, host);
  if (params) url.search = new URLSearchParams(params);
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(url, {
    redirect: "error",
    method: body ? "POST" : "GET",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const code = /^[a-zA-Z]{2,48}$/.test(data?.error || "")
      ? data.error
      : "RequestFailed";
    throw new Error(method + " returned " + response.status + " " + code);
  }
  return data;
}

const target = { repo: owner, collection, rkey: name };
const existing = await rpc(pds, "com.atproto.repo.getRecord", {
  params: target,
});
assert.equal(existing.value.repo, did);
const session = await rpc(pds, "com.atproto.server.createSession", {
  body: { identifier: handle, password },
});
assert.equal(session.did, owner);
assert(session.accessJwt);
const service = async (lxm) => {
  const auth = await rpc(pds, "com.atproto.server.getServiceAuth", {
    token: session.accessJwt,
    params: { aud: audience, lxm },
  });
  assert(auth.token);
  return auth.token;
};

console.log("Repository identity", did);
const manifest = await rpc(knot, "com.atproto.repo.getRecord", {
  params: { repo: did, collection: "org.tangled.repo.manifest", rkey: "self" },
});
assert.equal(manifest.value.declaration.owner, owner);
assert.equal(manifest.value.declaration.name, name);
// Use short-lived receivePack authorization at the knot. No key files,
// persisted Git credentials, redirects or tokens in URLs or command arguments.
const remote = knot + "/" + did;
function git(args, extra = {}) {
  const result = spawnSync(
    "git",
    ["-c", "http.followRedirects=false", ...args],
    {
      cwd: directory,
      encoding: "utf8",
      timeout: 120000,
      env: { PATH: process.env.PATH, GIT_TERMINAL_PROMPT: "0", ...extra },
    },
  );
  if (result.status !== 0) {
    if (!extra.GIT_CONFIG_COUNT) console.error(result.stderr?.slice(-500));
    throw new Error("Git " + args[0] + " failed with status " + result.status);
  }
  return result;
}
const refs = git(["ls-remote", remote], { GIT_TRACE_PACKET: "1" });
const format = refs.stderr.match(/object-format=(sha1|sha256)\b/)?.[1];
assert(format, "No Git object format advertised");
git(["init", "-q", "-b", "main", "--object-format=" + format]);
git(["add", "-A"]);
git(["fetch", remote, "refs/heads/main"]);
const oldTree = git(["rev-parse", "FETCH_HEAD^{tree}"]).stdout;
if (git(["write-tree"]).stdout !== oldTree) {
  assert.equal(
    git(["rev-parse", "FETCH_HEAD"]).stdout.trim(),
    parent,
    "Unexpected Tangled main. Refusing to replace another release.",
  );
  // Advance the branch pointer only. The index holds the verified archive.
  git(["update-ref", "refs/heads/main", parent]);
  git([
    "-c",
    "user.name=Europa Atlas mirror",
    "-c",
    "user.email=mirror@morphyxmino.bsky.social",
    "commit",
    "-qm",
    "Inventing Europa, working draft 0.4 for independent review\n\nSource package SHA-256 " +
      process.env.PACKAGE_SHA256,
  ]);
  const head = git(["rev-parse", "HEAD"]).stdout.trim();
  for (let attempt = 1; attempt <= 3; attempt++) {
    const token = await service("org.tangled.git.receivePack");
    const basic = Buffer.from("x-tangled-token:" + token).toString("base64");
    try {
      git(["push", remote, "HEAD:refs/heads/main"], {
        GIT_CONFIG_COUNT: "1",
        GIT_CONFIG_KEY_0: "http.extraHeader",
        GIT_CONFIG_VALUE_0: "Authorization: Basic " + basic,
      });
      break;
    } catch (err) {
      if (attempt === 3) throw err;
      await delay(15000 * attempt);
    }
  }
  assert.equal(
    git(["ls-remote", remote, "refs/heads/main"]).stdout.split("\t")[0],
    head,
  );
  console.log("Published", head);
}
console.log("Verified https://tangled.org/" + handle + "/" + name);
