const dns = require("node:dns").promises;
const net = require("node:net");

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

function stripBrackets(hostname) {
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    return hostname.slice(1, -1);
  }
  return hostname;
}

function isBlockedHostname(hostname) {
  const normalized = stripBrackets(hostname).toLowerCase().replace(/\.+$/, "");
  if (!normalized) return true;
  if (BLOCKED_HOSTNAMES.has(normalized)) return true;
  if (
    normalized.endsWith(".localhost") ||
    normalized.endsWith(".local") ||
    normalized.endsWith(".internal") ||
    normalized.endsWith(".localdomain")
  ) {
    return true;
  }
  return false;
}

function isBlockedIPv4(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b, c] = parts;

  if (a === 0) return true; // 0.0.0.0/8 (unspecified / this network)
  if (a === 10) return true; // 10.0.0.0/8 (private)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local & metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (private)
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24 (IETF protocol)
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 88 && c === 99) return true; // 192.88.99.0/24 (6to4 relay)
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (private)
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 (benchmarking)
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 (TEST-NET-2)
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 (TEST-NET-3)
  if (a >= 224) return true; // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved/broadcast

  return false;
}

function groupsToIPv4(high, low) {
  return `${(high >> 8) & 0xff}.${high & 0xff}.${(low >> 8) & 0xff}.${low & 0xff}`;
}

function parseIPv6Groups(rawIp) {
  if (rawIp.includes("%")) return null;

  let ip = rawIp.toLowerCase();
  if (ip.includes(".")) {
    const lastColon = ip.lastIndexOf(":");
    if (lastColon === -1) return null;
    const v4Part = ip.slice(lastColon + 1);
    if (!net.isIPv4(v4Part)) return null;
    const octets = v4Part.split(".").map(Number);
    const g1 = ((octets[0] << 8) | octets[1]).toString(16);
    const g2 = ((octets[2] << 8) | octets[3]).toString(16);
    ip = `${ip.slice(0, lastColon)}:${g1}:${g2}`;
  }

  const doubleColonParts = ip.split("::");
  if (doubleColonParts.length > 2) return null;

  let parts;
  if (doubleColonParts.length === 2) {
    const left = doubleColonParts[0] ? doubleColonParts[0].split(":") : [];
    const right = doubleColonParts[1] ? doubleColonParts[1].split(":") : [];
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    parts = [...left, ...Array(missing).fill("0"), ...right];
  } else {
    parts = ip.split(":");
  }

  if (parts.length !== 8) return null;

  const groups = parts.map((p) => (/^[0-9a-f]{1,4}$/.test(p) ? parseInt(p, 16) : NaN));
  if (groups.some(Number.isNaN)) return null;
  return groups;
}

function isBlockedIPv6(ip) {
  const groups = parseIPv6Groups(ip);
  if (!groups) return true;

  const first6Zero =
    groups[0] === 0 &&
    groups[1] === 0 &&
    groups[2] === 0 &&
    groups[3] === 0 &&
    groups[4] === 0 &&
    groups[5] === 0;

  // ::/128 and ::1/128 and ::/96 IPv4-compatible
  if (first6Zero) {
    if (groups[6] === 0 && (groups[7] === 0 || groups[7] === 1)) return true;
    return isBlockedIPv4(groupsToIPv4(groups[6], groups[7]));
  }

  // ::ffff:0:0/96 (IPv4-mapped IPv6)
  if (
    groups[0] === 0 &&
    groups[1] === 0 &&
    groups[2] === 0 &&
    groups[3] === 0 &&
    groups[4] === 0 &&
    groups[5] === 0xffff
  ) {
    return isBlockedIPv4(groupsToIPv4(groups[6], groups[7]));
  }

  // 64:ff9b::/96 and 64:ff9b:1::/48 (NAT64)
  if (groups[0] === 0x0064 && groups[1] === 0xff9b) {
    if (groups[2] === 0 && groups[3] === 0 && groups[4] === 0 && groups[5] === 0) return true;
    if (groups[2] === 1) return true;
  }

  // 100::/64 (discard-only)
  if (groups[0] === 0x0100 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0) {
    return true;
  }

  // 2001::/32 (Teredo), 2001:2::/48 (benchmarking), 2001:db8::/32 (documentation)
  if (groups[0] === 0x2001) {
    if (groups[1] === 0) return true;
    if (groups[1] === 0x0002 && groups[2] === 0) return true;
    if (groups[1] === 0x0db8) return true;
  }

  // 2002::/16 (6to4)
  if (groups[0] === 0x2002) return true;

  // fc00::/7 (unique local)
  if ((groups[0] & 0xfe00) === 0xfc00) return true;

  // fe80::/10 (link-local)
  if ((groups[0] & 0xffc0) === 0xfe80) return true;

  // fec0::/10 (deprecated site-local)
  if ((groups[0] & 0xffc0) === 0xfec0) return true;

  // ff00::/8 (multicast)
  if ((groups[0] & 0xff00) === 0xff00) return true;

  return false;
}

function isBlockedIp(rawIp) {
  const ip = stripBrackets(String(rawIp || "").trim());
  const version = net.isIP(ip);
  if (version === 4) return isBlockedIPv4(ip);
  if (version === 6) return isBlockedIPv6(ip);
  return true;
}

function createBadUrlError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * Validates URL syntax, protocol, hostname, and DNS-resolved IP addresses.
 */
async function validateTargetUrl(rawUrl, dnsLookup = dns.lookup) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw createBadUrlError("Enter a valid HTTP or HTTPS URL");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw createBadUrlError("Only HTTP and HTTPS URLs are supported");
  }

  if (parsed.username || parsed.password) {
    throw createBadUrlError("URLs containing embedded credentials are not allowed");
  }

  const hostname = stripBrackets(parsed.hostname);
  if (isBlockedHostname(hostname)) {
    throw createBadUrlError("This destination URL is not allowed");
  }

  const ipVersion = net.isIP(hostname);
  if (ipVersion !== 0) {
    if (isBlockedIp(hostname)) {
      throw createBadUrlError("This destination IP address is not allowed");
    }
    return {
      url: parsed,
      hostname,
      resolvedAddresses: [{ address: hostname, family: ipVersion }],
    };
  }

  let records;
  try {
    records = await dnsLookup(hostname, { all: true, verbatim: true });
  } catch {
    throw createBadUrlError("Could not reach the requested website", 502);
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw createBadUrlError("Could not reach the requested website", 502);
  }

  for (const record of records) {
    if (!record?.address || isBlockedIp(record.address)) {
      throw createBadUrlError("This destination URL resolves to a restricted address");
    }
  }

  return {
    url: parsed,
    hostname,
    resolvedAddresses: records.map((r) => ({
      address: r.address,
      family: r.family || net.isIP(r.address),
    })),
  };
}

/**
 * Pins Node socket DNS lookups to pre-validated IPs to mitigate DNS rebinding.
 */
function createPinnedLookup(resolvedAddresses) {
  return function pinnedLookup(_hostname, options, callback) {
    let cb = callback;
    let opts = options;
    if (typeof opts === "function") {
      cb = opts;
      opts = {};
    }

    if (opts && opts.all) {
      return cb(null, resolvedAddresses);
    }
    return cb(null, resolvedAddresses[0].address, resolvedAddresses[0].family);
  };
}

module.exports = {
  isBlockedIPv4,
  isBlockedIPv6,
  isBlockedIp,
  validateTargetUrl,
  createPinnedLookup,
};
