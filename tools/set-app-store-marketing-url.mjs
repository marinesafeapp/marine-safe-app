#!/usr/bin/env node
/**
 * Save the Marine Safe App Store Marketing URL.
 *
 * Reads local App Store Connect credentials, finds the iOS app by bundle ID,
 * and PATCHes each version localization's marketingUrl. This saves metadata
 * only. It never creates a version and never calls a review-submission endpoint.
 *
 * Usage (from the repo root):
 *   node tools/set-app-store-marketing-url.mjs --print-bundle-id
 *   node tools/set-app-store-marketing-url.mjs --dry-run
 *   node tools/set-app-store-marketing-url.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API_ROOT = 'https://api.appstoreconnect.apple.com';
const MARKETING_URL = 'https://marinesafeapp.com.au';
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV_PATH = path.join(REPO_ROOT, 'asc', 'asc.env');
const PBXPROJ = path.join(
  REPO_ROOT,
  'ios',
  'Runner.xcodeproj',
  'project.pbxproj',
);

const EDITABLE_STATES = new Set([
  'PREPARE_FOR_SUBMISSION',
  'DEVELOPER_REJECTED',
  'REJECTED',
  'METADATA_REJECTED',
  'INVALID_BINARY',
]);

const LIVE_STATES = new Set(['READY_FOR_SALE', 'READY_FOR_DISTRIBUTION']);

const args = new Set(process.argv.slice(2));
const printBundleOnly = args.has('--print-bundle-id');
const dryRun = args.has('--dry-run');

if ([...args].some((arg) => !['--print-bundle-id', '--dry-run'].includes(arg))) {
  console.error('Usage: node tools/set-app-store-marketing-url.mjs [--print-bundle-id | --dry-run]');
  process.exit(1);
}

function fail(message, code = 1) {
  console.error(message);
  process.exit(code);
}

function parseEnvFile(text) {
  const values = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function runnerBundleIds(pbxprojText) {
  const ids = new Set();
  for (const block of pbxprojText.split('isa = XCBuildConfiguration;')) {
    const section = block.split('};')[0];
    if (!section.includes('INFOPLIST_FILE = Runner/Info.plist;')) continue;
    const match = section.match(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/);
    if (!match) continue;
    const bundleId = match[1].trim().replace(/^"|"$/g, '');
    if (!bundleId.endsWith('.RunnerTests')) ids.add(bundleId);
  }
  return [...ids];
}

function resolveBundleId(env) {
  const override = (env.ASC_BUNDLE_ID || '').trim();
  if (override && !override.startsWith('#')) return { bundleId: override, source: 'ASC_BUNDLE_ID' };

  const text = fs.readFileSync(PBXPROJ, 'utf8');
  const ids = runnerBundleIds(text);
  if (ids.length === 1) {
    return { bundleId: ids[0], source: 'ios/Runner.xcodeproj/project.pbxproj' };
  }
  if (ids.length === 0) {
    fail(`No iOS Runner bundle ID found in ${path.relative(REPO_ROOT, PBXPROJ)}. Set ASC_BUNDLE_ID in asc/asc.env.`);
  }
  fail(
    `The Xcode project has more than one iOS Runner bundle ID (${ids.join(', ')}). Set ASC_BUNDLE_ID in asc/asc.env to the bundle ID shown in App Store Connect.`,
  );
}

function loadCredentials() {
  if (!fs.existsSync(ENV_PATH)) {
    fail(`Missing ${path.relative(REPO_ROOT, ENV_PATH)}. Copy asc/asc.env.example to asc/asc.env and fill in the Key ID, Issuer ID, and .p8 path.`);
  }
  const env = parseEnvFile(fs.readFileSync(ENV_PATH, 'utf8'));
  const keyId = (env.ASC_KEY_ID || '').trim();
  const issuerId = (env.ASC_ISSUER_ID || '').trim();
  const keyPathRaw = (env.ASC_PRIVATE_KEY_PATH || '').trim();

  if (!keyId || keyId === 'YOUR_KEY_ID' || /placeholder/i.test(keyId)) {
    fail('ASC_KEY_ID is still a placeholder. Put the Key ID from App Store Connect in asc/asc.env.');
  }
  if (!/^[A-Za-z0-9]{10}$/.test(keyId)) {
    fail('ASC_KEY_ID should be the 10-character Key ID from the Team Keys row.');
  }
  if (!issuerId || issuerId === 'YOUR_ISSUER_ID' || /placeholder/i.test(issuerId)) {
    fail('ASC_ISSUER_ID is still a placeholder. Put the Issuer ID from App Store Connect in asc/asc.env.');
  }
  if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(issuerId)) {
    fail('ASC_ISSUER_ID should be the UUID shown above the Team Keys list.');
  }
  if (!keyPathRaw) {
    fail('ASC_PRIVATE_KEY_PATH is empty. Point it at the downloaded .p8 file, for example asc/AuthKey.p8.');
  }

  const keyPath = path.isAbsolute(keyPathRaw) ? keyPathRaw : path.resolve(REPO_ROOT, keyPathRaw);
  if (!fs.existsSync(keyPath)) {
    fail(`Private key not found at ${keyPath}. Download the .p8 once from App Store Connect and save it there.`);
  }
  const privateKey = fs.readFileSync(keyPath, 'utf8');
  if (!privateKey.includes('BEGIN PRIVATE KEY') || !privateKey.includes('END PRIVATE KEY')) {
    fail('The .p8 file does not look like a PKCS#8 private key. Use the AuthKey file downloaded from App Store Connect.');
  }
  if (/placeholder|YOUR_KEY/i.test(privateKey)) {
    fail('The .p8 file still contains a placeholder. Use the real file downloaded from App Store Connect.');
  }
  return { keyId, issuerId, privateKey, bundleEnv: env };
}

function signJwt({ keyId, issuerId, privateKey }) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    iss: issuerId,
    iat: now,
    exp: now + 19 * 60,
    aud: 'appstoreconnect-v1',
  })).toString('base64url');
  const unsigned = `${header}.${payload}`;
  const signer = crypto.createSign('SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = signer.sign({ key: privateKey, dsaEncoding: 'ieee-p1363' });
  return `${unsigned}.${signature.toString('base64url')}`;
}

async function api(token, url, { method = 'GET', body } = {}) {
  if (method !== 'GET' && method !== 'PATCH') {
    throw new Error(`Refusing ${method}. This script only reads metadata and PATCHes marketingUrl.`);
  }
  const full = url.startsWith('http') ? url : `${API_ROOT}${url}`;
  const pathOnly = new URL(full).pathname;
  if (method === 'PATCH' && !/^\/v1\/appStoreVersionLocalizations\/[^/]+$/.test(pathOnly)) {
    throw new Error(`Refusing to PATCH ${pathOnly}. The only write is the Marketing URL.`);
  }
  const response = await fetch(full, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }
  if (!response.ok) {
    const detail = Array.isArray(json?.errors) && json.errors.length
      ? json.errors.map((error) => [error.status || response.status, error.code, error.title, error.detail].filter(Boolean).join(' ')).join('\n')
      : `${response.status} ${response.statusText}`;
    const wrapped = new Error(detail);
    wrapped.status = response.status;
    throw wrapped;
  }
  return json ?? {};
}

async function getAll(token, url) {
  const items = [];
  let next = url;
  while (next) {
    const page = await api(token, next);
    items.push(...(page.data ?? []));
    next = page.links?.next ?? null;
  }
  return items;
}

function chooseVersions(versions) {
  const editable = versions.filter((version) => EDITABLE_STATES.has(version.attributes?.appStoreState));
  if (editable.length) return { versions: editable, mode: 'editable' };
  const live = versions.filter((version) => LIVE_STATES.has(version.attributes?.appStoreState));
  if (live.length) return { versions: live, mode: 'live' };
  return { versions: [], mode: 'none' };
}

function versionLabel(version) {
  const attrs = version.attributes ?? {};
  return `${attrs.versionString || '(no version string)'} [${attrs.appStoreState || 'unknown state'}]`;
}

async function main() {
  if (printBundleOnly) {
    const env = fs.existsSync(ENV_PATH) ? parseEnvFile(fs.readFileSync(ENV_PATH, 'utf8')) : {};
    const fromFile = resolveBundleId(env);
    console.log(`${fromFile.bundleId} (${fromFile.source})`);
    return;
  }

  const credentials = loadCredentials();
  const { bundleId, source } = resolveBundleId(credentials.bundleEnv);
  console.log(`Bundle ID: ${bundleId} (${source})`);
  console.log(`Marketing URL to save: ${MARKETING_URL}`);
  if (dryRun) console.log('Dry run: reading the listing only.');

  let token;
  try {
    token = signJwt(credentials);
  } catch (error) {
    fail(`Could not sign the API token with the .p8 file. ${error.message}`);
  }

  let apps;
  try {
    apps = await getAll(
      token,
      `/v1/apps?filter[bundleId]=${encodeURIComponent(bundleId)}&fields[apps]=name,bundleId&limit=5`,
    );
  } catch (error) {
    fail(`App Store Connect rejected the lookup.\n${error.message}`);
  }
  if (apps.length === 0) {
    fail(
      `No App Store Connect app uses bundle ID ${bundleId}. Set ASC_BUNDLE_ID in asc/asc.env to the iOS bundle ID shown under App Information, then run again.`,
      2,
    );
  }
  if (apps.length > 1) {
    const listed = apps.map((app) => `${app.id} ${app.attributes?.name || ''} ${app.attributes?.bundleId || ''}`).join('\n');
    fail(`More than one app matched ${bundleId}. Stopped without choosing one.\n${listed}`, 2);
  }

  const app = apps[0];
  console.log(`App: ${app.attributes?.name || '(unnamed)'} (${app.id})`);

  let versions;
  try {
    versions = await getAll(
      token,
      `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&fields[appStoreVersions]=versionString,appStoreState,platform,createdDate&limit=200`,
    );
  } catch (error) {
    fail(`Could not list iOS versions.\n${error.message}`);
  }
  if (versions.length === 0) {
    fail(`App ${app.id} has no iOS App Store version to edit.`, 3);
  }

  const choice = chooseVersions(versions);
  if (choice.mode === 'none') {
    const listed = versions.map((version) => versionLabel(version)).join('\n');
    fail(`No editable or live iOS version was found. Stopped without creating a version or submitting a review.\n${listed}`, 3);
  }
  if (choice.mode === 'live') {
    console.log(dryRun
      ? 'No draft version is open. Showing the Marketing URL on the version that is on the store.'
      : 'No draft version is open. Saving the Marketing URL on the version that is on the store. If Apple locks that version, this stops with the listing unchanged.');
  } else {
    console.log(dryRun
      ? 'Showing the Marketing URL on the editable iOS version.'
      : 'Saving the Marketing URL on the editable iOS version. The version stays unsubmitted.');
  }

  let changed = 0;
  for (const version of choice.versions) {
    console.log(`Version ${versionLabel(version)}`);
    let localizations;
    try {
      localizations = await getAll(
        token,
        `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?fields[appStoreVersionLocalizations]=locale,marketingUrl&limit=200`,
      );
    } catch (error) {
      fail(`Could not read localizations for ${versionLabel(version)}.\n${error.message}`);
    }
    if (localizations.length === 0) {
      console.log('  No localizations on this version.');
      continue;
    }

    for (const localization of localizations) {
      const locale = localization.attributes?.locale || '(unknown locale)';
      const previous = localization.attributes?.marketingUrl || '(empty)';
      console.log(`  ${locale}: ${previous}`);
      if (previous === MARKETING_URL) {
        console.log(`  ${locale}: already ${MARKETING_URL}`);
        continue;
      }
      if (dryRun) continue;

      try {
        const saved = await api(token, `/v1/appStoreVersionLocalizations/${localization.id}`, {
          method: 'PATCH',
          body: {
            data: {
              type: 'appStoreVersionLocalizations',
              id: localization.id,
              attributes: { marketingUrl: MARKETING_URL },
            },
          },
        });
        const now = saved.data?.attributes?.marketingUrl;
        if (now !== MARKETING_URL) {
          fail(`Apple saved a different Marketing URL for ${locale}: ${now || '(empty)'}`);
        }
        console.log(`  ${locale}: ${previous} -> ${now}`);
        changed += 1;
      } catch (error) {
        fail(`Could not save the Marketing URL for ${locale} on ${versionLabel(version)}. The version was left unsubmitted.\n${error.message}`, 3);
      }
    }
  }

  if (dryRun) {
    console.log('Dry run finished. No Marketing URL was changed.');
    return;
  }
  console.log(changed === 0
    ? `Marketing URL is already ${MARKETING_URL}. Nothing was submitted.`
    : `Saved Marketing URL ${MARKETING_URL} on ${changed} localization${changed === 1 ? '' : 's'}. Nothing was submitted.`);
}

main().catch((error) => {
  fail(error?.message || String(error));
});
