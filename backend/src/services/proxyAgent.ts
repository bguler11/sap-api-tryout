import type { Agent } from 'http';
import { HttpsProxyAgent } from 'https-proxy-agent';

// https-proxy-agent v9 extends http.Agent at runtime, but its type definitions
// don't line up with what node-fetch v2 expects — expose it as a plain http.Agent.
export function getProxyAgent(): Agent | undefined {
  const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY;
  return proxyUrl ? (new HttpsProxyAgent(proxyUrl) as unknown as Agent) : undefined;
}
