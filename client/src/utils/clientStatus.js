export const CLIENT_STATUSES = ['waiting', 'active', 'expired', 'blocked'];

/** One word for the coach's screens: blocked wins, otherwise the subscription state. */
export const clientStatus = (client) =>
  client?.isRestricted ? 'blocked' : client?.subscription?.state ?? 'waiting';
