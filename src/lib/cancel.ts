// Where to cancel. Only pages that were checked to exist; anything else falls back to a web search.
const PAGES: [RegExp, string][] = [
  [/\bnetflix\b/i, 'https://www.netflix.com/cancelplan'],
  [/\bspotify\b/i, 'https://www.spotify.com/account/'],
  [/\byoutube\b/i, 'https://www.youtube.com/paid_memberships'],
  [/\bgoogle one\b/i, 'https://one.google.com/settings'],
  [/\badobe\b/i, 'https://account.adobe.com/plans'],
  [/\bdropbox\b/i, 'https://www.dropbox.com/account/plan'],
  [/\b(microsoft|office) 365\b|\bxbox\b/i, 'https://account.microsoft.com/services'],
  [/\bhulu\b/i, 'https://secure.hulu.com/account'],
  [/\b(icloud|apple (music|tv))\b/i, 'https://apps.apple.com/account/subscriptions'],
];

export function cancelLink(name: string): { url: string; known: boolean } {
  const page = PAGES.find(([re]) => re.test(name));
  return page ? { url: page[1], known: true } : { url: `https://www.google.com/search?q=${encodeURIComponent(`cancel ${name} subscription`)}`, known: false };
}
