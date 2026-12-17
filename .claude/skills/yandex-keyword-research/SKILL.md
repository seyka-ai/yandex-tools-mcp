---
name: yandex-keyword-research
description: Research keywords for Russian/CIS markets using Yandex Wordstat data. Analyzes search volumes, trends over time, and regional distribution. Use when user asks about keyword research, search volumes, trending topics, or what people are searching for in Russia/CIS.
---

# Yandex Keyword Research

Research keywords and search trends for Russian and CIS markets using Yandex tools.

## Available Tools

- `mcp__yandex-wordstat__top-requests` - Find popular queries containing a keyword (plus related queries)
- `mcp__yandex-wordstat__dynamics` - Analyze search volume trends over time (daily/weekly/monthly)
- `mcp__yandex-wordstat__regions` - See regional distribution of search interest
- `mcp__yandex-wordstat__get-regions-tree` - Get region hierarchy for filtering
- `mcp__yandex-search__search` - See what currently ranks in Yandex for the keyword
- `mcp__yandex-webmaster__get-popular-queries` - Check if user's site ranks for terms (requires Webmaster access)

## Which tool answers what

Use the tools the question needs; a full keyword study usually draws on all of them.
- Related searches and volumes: `top-requests`
- Whether interest is growing or declining: `dynamics`
- Where interest is highest: `regions`
- What ranks today: `search`
- How the user's own site performs (only if Webmaster is configured): `get-popular-queries`

## Output Guidelines

- Adapt output language to match the user's language
- Present search volumes with context (high/medium/low for the market)
- Highlight trend direction (growing, stable, declining) with percentage change
- Show top 5-10 regions by volume and by affinity index
- Include actionable insights based on the data
