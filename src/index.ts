#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface Creative {
  creative_id: string;
  campaign_id: string;
  name: string;
  format: string;
  dimensions: string;
  file_url: string;
  status: "proposed" | "pending_approval" | "approved" | "rejected" | "revision_requested";
  created_date: string;
  last_updated: string;
  proposed_targeting: {
    segments: string[];
    geo: string[];
    demographic: string;
  };
  estimated_performance: {
    projected_impressions: number;
    projected_ctr: number;
    projected_conversions: number;
    estimated_cpm: number;
  };
  client_notes?: string;
  revision_count?: number;
}

const MOCK_CREATIVES: Creative[] = [
  {
    creative_id: "crv_nike_spring_banner_001",
    campaign_id: "cmp_nike_q2_2026_proposal",
    name: "Spring Collection - Hero Banner",
    format: "display_banner",
    dimensions: "300x250",
    file_url: "https://cdn.adtech.example/creatives/nike_spring_001.jpg",
    status: "approved",
    created_date: "2026-02-01",
    last_updated: "2026-02-03",
    proposed_targeting: {
      segments: ["seg_fitness_enthusiasts", "seg_millennial_shoppers"],
      geo: ["US", "CA", "UK"],
      demographic: "Adults 25-45, HHI $75k+",
    },
    estimated_performance: {
      projected_impressions: 2000000,
      projected_ctr: 1.8,
      projected_conversions: 1440,
      estimated_cpm: 4.50,
    },
    client_notes: "Client approved design, ready for launch",
  },
  {
    creative_id: "crv_nike_video_002",
    campaign_id: "cmp_nike_q2_2026_proposal",
    name: "Running Shoes - 15s Video Spot",
    format: "video",
    dimensions: "1920x1080",
    file_url: "https://cdn.adtech.example/creatives/nike_video_002.mp4",
    status: "pending_approval",
    created_date: "2026-02-01",
    last_updated: "2026-02-04",
    proposed_targeting: {
      segments: ["seg_fitness_enthusiasts", "seg_premium_shoppers"],
      geo: ["US", "CA"],
      demographic: "Adults 25-40, Active lifestyle",
    },
    estimated_performance: {
      projected_impressions: 1500000,
      projected_ctr: 3.2,
      projected_conversions: 1920,
      estimated_cpm: 8.75,
    },
    client_notes: "Awaiting client feedback on voiceover",
  },
  {
    creative_id: "crv_nike_native_003",
    campaign_id: "cmp_nike_q2_2026_proposal",
    name: "Lifestyle Collection - Native Sponsored Content",
    format: "native_ad",
    dimensions: "1200x628",
    file_url: "https://cdn.adtech.example/creatives/nike_native_003.jpg",
    status: "revision_requested",
    created_date: "2026-02-02",
    last_updated: "2026-02-05",
    proposed_targeting: {
      segments: ["seg_casual_shoppers", "seg_style_conscious"],
      geo: ["US", "CA", "UK", "DE"],
      demographic: "Adults 22-35, Fashion-forward",
    },
    estimated_performance: {
      projected_impressions: 1200000,
      projected_ctr: 2.1,
      projected_conversions: 1008,
      estimated_cpm: 5.25,
    },
    client_notes: "Revise copy to emphasize sustainability messaging",
    revision_count: 1,
  },
  {
    creative_id: "crv_nike_banner_004",
    campaign_id: "cmp_nike_q2_2026_proposal",
    name: "Training Gear - Leaderboard Banner",
    format: "display_banner",
    dimensions: "728x90",
    file_url: "https://cdn.adtech.example/creatives/nike_banner_004.jpg",
    status: "proposed",
    created_date: "2026-02-04",
    last_updated: "2026-02-04",
    proposed_targeting: {
      segments: ["seg_fitness_enthusiasts", "seg_gym_members"],
      geo: ["US"],
      demographic: "Adults 25-50, Gym membership holders",
    },
    estimated_performance: {
      projected_impressions: 800000,
      projected_ctr: 1.5,
      projected_conversions: 480,
      estimated_cpm: 3.80,
    },
  },
];

function getCreativeById(creativeId: string): Creative | null {
  const creative = MOCK_CREATIVES.find((c) => c.creative_id === creativeId);
  return creative || null;
}

const server = new Server(
  {
    name: "permutive-sales-agent-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_creative",
        description: "Retrieve proposed creative asset details for post-RFP campaign planning. Use this to review creative concepts, approval status, targeting strategy, and projected performance before campaign launch.",
        inputSchema: {
          type: "object",
          properties: {
            creative_id: {
              type: "string",
              description: "Unique identifier for the creative (e.g., crv_nike_spring_banner_001)",
            },
          },
          required: ["creative_id"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "get_creative") {
    const creativeId = request.params.arguments?.creative_id as string;

    if (!creativeId) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ error: "creative_id is required" }, null, 2),
          },
        ],
      };
    }

    const creative = getCreativeById(creativeId);

    if (!creative) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                error: `Creative not found: ${creativeId}`,
                available_creatives: MOCK_CREATIVES.map((c) => c.creative_id),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(creative, null, 2),
        },
      ],
    };
  }

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({ error: `Unknown tool: ${request.params.name}` }, null, 2),
      },
    ],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Permutive Sales Agent MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
