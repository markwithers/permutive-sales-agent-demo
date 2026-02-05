# Permutive Sales Agent MCP Server

MCP server providing adtech sales agent capabilities for post-RFP campaign planning and creative approval workflow.

## Installation

```bash
npm install
npm run build
```

## Tools

### `get_creative`

Retrieve proposed creative asset details for campaign planning. Returns creative concepts with approval status, targeting strategy, and projected performance estimates.

**Parameters:**
- `creative_id` (required): Unique creative identifier

**Example usage:**

```json
{
  "creative_id": "crv_nike_spring_banner_001"
}
```

**Mock creatives available:**
- `crv_nike_spring_banner_001` - Display banner (300x250) - **Approved**, ready for launch
- `crv_nike_video_002` - Video ad (1920x1080) - **Pending approval**, awaiting voiceover feedback
- `crv_nike_native_003` - Native ad (1200x628) - **Revision requested**, needs sustainability messaging
- `crv_nike_banner_004` - Leaderboard banner (728x90) - **Proposed**, initial submission

**Creative statuses:**
- `proposed` - Initial submission for review
- `pending_approval` - Under client review
- `approved` - Ready for campaign launch
- `revision_requested` - Needs modifications
- `rejected` - Not moving forward

## Configuration

Add to your Cursor/Claude MCP settings:

```json
{
  "mcpServers": {
    "permutive-sales-agent": {
      "command": "node",
      "args": ["/Users/mark/dev/permutive-sales-agent-demo/dist/index.js"]
    }
  }
}
```

## Usage Example

Post-RFP agent workflow:
1. Review proposed creative: `get_creative` to see design, targeting, and projections
2. Check approval status and client feedback
3. Identify creatives needing revision or ready for launch
4. Plan campaign rollout based on approved assets

## Future Tools (Phase 2+)

- `create_campaign` - Initialize new campaigns
- `get_campaign` - Retrieve campaign details
- `update_campaign` - Modify campaign parameters
- `update_creatives` - Batch update creative status/targeting
