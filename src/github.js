const EVENT_LIMIT = 5;

function summarize(event) {
  const repo = event.repo?.name || 'a repository';
  const payload = event.payload || {};

  switch (event.type) {
    case 'PushEvent': {
      const count = payload.commits?.length ?? payload.size;
      return Number.isFinite(count) ? `Pushed ${count} commit${count === 1 ? '' : 's'} to ${repo}` : `Pushed changes to ${repo}`;
    }
    case 'PullRequestEvent':
      return `${(payload.action || 'Updated').replace(/^./, (c) => c.toUpperCase())} a pull request in ${repo}`;
    case 'IssuesEvent':
      return `${(payload.action || 'Updated').replace(/^./, (c) => c.toUpperCase())} an issue in ${repo}`;
    case 'IssueCommentEvent':
      return `Commented on an issue in ${repo}`;
    case 'CreateEvent':
      return `Created ${payload.ref_type || 'content'} in ${repo}`;
    case 'WatchEvent':
      return `Starred ${repo}`;
    case 'ForkEvent':
      return `Forked ${repo}`;
    case 'ReleaseEvent':
      return `Published a release in ${repo}`;
    default:
      return `${event.type?.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2') || 'Activity'} in ${repo}`;
  }
}

function timeAgo(dateString) {
  const timestamp = new Date(dateString).getTime();
  if (!Number.isFinite(timestamp)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return `${Math.floor(seconds / 604800)}w ago`;
}

export async function fetchRecentActivity(username) {
  if (!username || username === 'your-github-username') {
    return { status: 'unconfigured', events: [] };
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=${EVENT_LIMIT}`,
      {
        headers: {
          accept: 'application/vnd.github+json',
          'user-agent': 'profile-npm-terminal-profile'
        },
        signal: AbortSignal.timeout(5000)
      }
    );

    if (response.status === 404) return { status: 'not-found', events: [] };
    if (response.status === 403 || response.status === 429) return { status: 'rate-limited', events: [] };
    if (!response.ok) return { status: 'unavailable', events: [] };

    const data = await response.json();
    if (!Array.isArray(data)) return { status: 'unavailable', events: [] };
    return {
      status: data.length ? 'ok' : 'empty',
      events: data.slice(0, EVENT_LIMIT).map((event) => ({
        summary: summarize(event),
        ago: timeAgo(event.created_at)
      }))
    };
  } catch {
    return { status: 'unavailable', events: [] };
  }
}
