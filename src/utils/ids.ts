let counter = 0;

/** Unique local ID, e.g. createId('m') -> "m_lx3k2a_7". Good enough for local-only data. */
export function createId(prefix: string): string {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter}`;
}

/** Turns a channel title into a sample public link: "Campus News!" -> "t.me/campusnews". */
export function makeChannelLink(title: string): string {
  const slug = title.toLowerCase().replace(/[^a-z0-9]/g, '');
  return `t.me/${slug || 'channel'}`;
}
