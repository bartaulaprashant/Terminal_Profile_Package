#!/usr/bin/env node

import { profile } from '../src/profile.js';
import { fetchRecentActivity } from '../src/github.js';
import { renderProfile } from '../src/render.js';

const username = process.env.PROFILE_GITHUB_USERNAME || profile.githubUsername;
const activity = await fetchRecentActivity(username);
const output = await renderProfile(profile, activity, {
  color: process.env.NO_COLOR === undefined && process.env.FORCE_COLOR !== '0',
  width: process.stdout.columns || 100,
});

process.stdout.write(`${output}\n`);
