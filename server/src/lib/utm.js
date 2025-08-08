const { URL } = require('url');

function generateUtmParams({ source = 'social', medium = 'social', campaign = 'default', term = '', content = '' } = {}) {
  const params = new URLSearchParams();
  params.set('utm_source', source);
  params.set('utm_medium', medium);
  params.set('utm_campaign', campaign);
  if (term) params.set('utm_term', term);
  if (content) params.set('utm_content', content);
  return params.toString();
}

function appendUtmToUrl(rawUrl, utmQueryString) {
  try {
    const url = new URL(rawUrl);
    const existing = url.search ? new URLSearchParams(url.search) : new URLSearchParams();
    const utm = new URLSearchParams(utmQueryString);
    for (const [k, v] of utm.entries()) {
      existing.set(k, v);
    }
    url.search = existing.toString();
    return url.toString();
  } catch (err) {
    return rawUrl; // return as-is if invalid
  }
}

module.exports = { generateUtmParams, appendUtmToUrl };