const { queryOne, execute } = require('./db');

function seedDatabase() {
  const existing = queryOne('SELECT COUNT(*) AS count FROM listings');
  if (existing && existing.count > 0) {
    return;
  }

  const now = new Date().toISOString();
  const earlier = new Date(Date.now() - 86400000 * 3).toISOString();
  const twoDaysAgo = new Date(Date.now() - 86400000 * 2).toISOString();

  // Seed demo users
  const demoUsers = [
    {
      id: '100000000000000001',
      username: 'nova_admin',
      global_name: 'Nova Commander',
      avatar: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=NovaAdmin&backgroundColor=6366f1',
      role: 'admin',
      guilds: [
        { id: '9001001001', name: 'Nova HQ Official', icon: null, owner: true, permissions: '8', member_count: 18420 },
        { id: '9001001002', name: 'Nebula Dev Hub', icon: null, owner: false, permissions: '32', member_count: 4290 }
      ]
    },
    {
      id: '100000000000000002',
      username: 'aria_dev',
      global_name: 'Aria Starlight',
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=AriaStar&backgroundColor=3b82f6',
      role: 'user',
      guilds: [
        { id: '9002002001', name: 'Aether Gaming Lounge', icon: null, owner: true, permissions: '8', member_count: 9320 },
        { id: '9002002002', name: 'Synthwave Collective', icon: null, owner: false, permissions: '32', member_count: 3150 }
      ]
    },
    {
      id: '100000000000000003',
      username: 'kael_forge',
      global_name: 'Kael Forge',
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=KaelForge&backgroundColor=8b5cf6',
      role: 'user',
      guilds: [
        { id: '9003003001', name: 'PixelCraft Studio', icon: null, owner: true, permissions: '8', member_count: 6410 }
      ]
    }
  ];

  for (const u of demoUsers) {
    execute(
      `INSERT OR IGNORE INTO users (id, username, global_name, avatar, email, role, guilds_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [u.id, u.username, u.global_name, u.avatar, `${u.username}@novanetwork.gg`, u.role, JSON.stringify(u.guilds), earlier, now]
    );
  }

  // Seed rich listings across all 4 types: bot, server, website, app
  const listings = [
    {
      slug: 'aether-guardian',
      type: 'bot',
      name: 'Aether Guardian',
      tagline: 'AI-powered anti-raid, smart automod, and real-time threat telemetry for modern Discord communities.',
      description: `Aether Guardian protects over 45,000 Discord communities with zero-latency neural moderation, adaptive anti-nuke locks, and customizable verification gates.\n\n### Key Features\n- **Neural AutoMod**: Detects phishing links, token grabbers, and coordinated raids in under 40ms.\n- **Visual Audit Logs**: Crystal-clear incident timelines in your web dashboard.\n- **Role & Ticket Engine**: Slash-command driven onboarding and multi-panel support tickets.`,
      category: 'Moderation',
      tags: ['AI', 'Security', 'AutoMod', 'Tickets', 'Slash Commands'],
      icon_url: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=AetherGuardian&backgroundColor=4f46e5',
      banner_url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80',
      invite_url: 'https://discord.com/oauth2/authorize',
      website_url: 'https://aetherguardian.gg',
      support_url: 'https://discord.gg/aether',
      discord_id: '880100200300400501',
      guild_id: null,
      member_count: 0,
      server_count: 45200,
      owner_id: '100000000000000002',
      status: 'approved',
      featured: 1,
      votes_count: 1420,
      rating_avg: 4.9,
      rating_count: 2
    },
    {
      slug: 'pulsewave-fm',
      type: 'bot',
      name: 'PulseWave FM',
      tagline: 'Lossless 24/7 spatial audio, collaborative playlists, and live DJ stage controls.',
      description: `PulseWave FM brings studio-grade 384kbps audio streaming directly into Discord Voice & Stage channels.\n\n### Highlights\n- **Lossless Audio Engine** with hardware-accelerated EQ presets.\n- **Live Web Queue** so members can add tracks from any browser.\n- **24/7 Lo-Fi & Synthwave Radio** channels out of the box.`,
      category: 'Music',
      tags: ['Music', '24/7', 'Audio', 'Stage', 'Playlists'],
      icon_url: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=PulseWave&backgroundColor=2563eb',
      banner_url: 'https://images.unsplash.com/photo-1614149162883-504ce4d13909?auto=format&fit=crop&w=1200&q=80',
      invite_url: 'https://discord.com/oauth2/authorize',
      website_url: 'https://pulsewave.fm',
      support_url: 'https://discord.gg/pulsewave',
      discord_id: '880100200300400502',
      guild_id: null,
      member_count: 0,
      server_count: 89100,
      owner_id: '100000000000000003',
      status: 'approved',
      featured: 1,
      votes_count: 2180,
      rating_avg: 4.8,
      rating_count: 1
    },
    {
      slug: 'nova-hq-official',
      type: 'server',
      name: 'Nova HQ Official',
      tagline: 'The flagship community for bot creators, web engineers, and Discord community architects.',
      description: `Join 18,000+ builders, designers, and server owners in Nova HQ Official.\n\n### What Happens Here\n- **Weekly App Showcases** with live feedback and spotlight awards.\n- **Developer Help Desks** for Discord.js, Discord.py, Rust, and Webhooks.\n- **Partner & Growth Lounge** to collaborate with verified communities.`,
      category: 'Technology',
      tags: ['Developers', 'Community', 'Bots', 'Design', 'Verified'],
      icon_url: 'https://api.dicebear.com/9.x/shapes/svg?seed=NovaHQ&backgroundColor=7c3aed',
      banner_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
      invite_url: 'https://discord.gg/novahq',
      website_url: 'https://novanetwork.gg',
      support_url: 'https://discord.gg/novahq',
      discord_id: '9001001001',
      guild_id: '9001001001',
      member_count: 18420,
      server_count: 0,
      owner_id: '100000000000000001',
      status: 'approved',
      featured: 1,
      votes_count: 960,
      rating_avg: 5.0,
      rating_count: 1
    },
    {
      slug: 'aether-gaming-lounge',
      type: 'server',
      name: 'Aether Gaming Lounge',
      tagline: 'Competitive scrims, LFG voice lobbies, and weekly tournaments across Valorant, Apex, and CS2.',
      description: `Aether Gaming Lounge is a high-energy, drama-free hub for competitive and casual gamers alike.\n\n### Community Perks\n- **Auto-creating Voice Lobbies** with custom region & rank tags.\n- **Automated Tournament Brackets** with nitro & skin prize pools.\n- **Active Staff 24/7** keeping lobbies friendly and fair.`,
      category: 'Gaming',
      tags: ['Gaming', 'LFG', 'Tournaments', 'Valorant', 'Esports'],
      icon_url: 'https://api.dicebear.com/9.x/shapes/svg?seed=AetherGaming&backgroundColor=3b82f6',
      banner_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      invite_url: 'https://discord.gg/aethergaming',
      website_url: 'https://aethergaming.gg',
      support_url: 'https://discord.gg/aethergaming',
      discord_id: '9002002001',
      guild_id: '9002002001',
      member_count: 9320,
      server_count: 0,
      owner_id: '100000000000000002',
      status: 'approved',
      featured: 0,
      votes_count: 645,
      rating_avg: 4.5,
      rating_count: 1
    },
    {
      slug: 'discostudio-builder',
      type: 'website',
      name: 'DiscoStudio Embeds',
      tagline: 'Visual drag-and-drop Discord embed, webhook, and interactive component builder in your browser.',
      description: `DiscoStudio lets community managers design rich Discord embeds, button rows, and scheduled webhook announcements without writing a single line of JSON.\n\n### Features\n- **Live Discord Preview** with dark & light theme parity.\n- **Reusable Templates** for rules, changelogs, and welcome cards.\n- **One-Click Webhook Dispatch** with saved channel profiles.`,
      category: 'Utilities',
      tags: ['Webhooks', 'Embeds', 'Design', 'No-Code', 'Tools'],
      icon_url: 'https://api.dicebear.com/9.x/icons/svg?seed=DiscoStudio&backgroundColor=6366f1',
      banner_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      invite_url: null,
      website_url: 'https://discostudio.app',
      support_url: 'https://discord.gg/discostudio',
      discord_id: null,
      guild_id: null,
      member_count: 0,
      server_count: 0,
      owner_id: '100000000000000003',
      status: 'approved',
      featured: 1,
      votes_count: 830,
      rating_avg: 4.8,
      rating_count: 1
    },
    {
      slug: 'orbit-analytics-web',
      type: 'website',
      name: 'Orbit Server Analytics',
      tagline: 'Real-time retention heatmaps, voice activity graphs, and member growth forecasting.',
      description: `Orbit turns raw Discord server telemetry into actionable growth insights.\n\n### Metrics Included\n- **Member Retention Cohorts** by invite link and onboarding role.\n- **Channel Engagement Heatmaps** to prune dead channels.\n- **Exportable PDF & CSV Reports** for community teams.`,
      category: 'Analytics',
      tags: ['Analytics', 'Dashboard', 'Growth', 'Telemetry'],
      icon_url: 'https://api.dicebear.com/9.x/icons/svg?seed=OrbitWeb&backgroundColor=0ea5e9',
      banner_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      invite_url: null,
      website_url: 'https://orbitanalytics.io',
      support_url: 'https://discord.gg/orbit',
      discord_id: null,
      guild_id: null,
      member_count: 0,
      server_count: 0,
      owner_id: '100000000000000002',
      status: 'approved',
      featured: 0,
      votes_count: 512,
      rating_avg: 0,
      rating_count: 0
    },
    {
      slug: 'lumina-activity-app',
      type: 'app',
      name: 'Lumina Whiteboard',
      tagline: 'Multiplayer infinite canvas & diagramming Discord Activity built for voice channel collaboration.',
      description: `Launch Lumina Whiteboard directly inside any Discord Voice Channel as an embedded Activity.\n\n### Built for Teams & Friends\n- **Zero-lag Multiplayer Cursors** with sticky notes and flowcharts.\n- **Snap-to-Grid & Dark Mode** native to Discord.\n- **Export to PNG/SVG** straight into the text channel.`,
      category: 'Productivity',
      tags: ['Activity', 'Whiteboard', 'Multiplayer', 'Collab'],
      icon_url: 'https://api.dicebear.com/9.x/shapes/svg?seed=LuminaApp&backgroundColor=8b5cf6',
      banner_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      invite_url: 'https://discord.com/oauth2/authorize',
      website_url: 'https://lumina.app',
      support_url: 'https://discord.gg/lumina',
      discord_id: '880100200300400599',
      guild_id: null,
      member_count: 0,
      server_count: 12400,
      owner_id: '100000000000000003',
      status: 'approved',
      featured: 1,
      votes_count: 740,
      rating_avg: 4.9,
      rating_count: 1
    },
    {
      slug: 'chronos-economy-bot',
      type: 'bot',
      name: 'Chronos RPG & Economy',
      tagline: 'Deep server economy, guild wars, crafting trees, and seasonal leaderboards.',
      description: `Transform your community into a living RPG world with Chronos.\n\n### Features\n- **Global & Server-Local Economies** with custom item shops.\n- **Co-op Boss Raids** inside threads.\n- **Anti-macro Fair Play** protections.`,
      category: 'Economy',
      tags: ['RPG', 'Economy', 'Fun', 'Games'],
      icon_url: 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=ChronosRPG&backgroundColor=a855f7',
      banner_url: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
      invite_url: 'https://discord.com/oauth2/authorize',
      website_url: 'https://chronosrpg.gg',
      support_url: 'https://discord.gg/chronos',
      discord_id: '880100200300400555',
      guild_id: null,
      member_count: 0,
      server_count: 15800,
      owner_id: '100000000000000002',
      status: 'pending',
      featured: 0,
      votes_count: 12,
      rating_avg: 0,
      rating_count: 0
    }
  ];

  for (const item of listings) {
    execute(
      `INSERT INTO listings (
        slug, type, name, tagline, description, category, tags_json,
        icon_url, banner_url, invite_url, website_url, support_url,
        discord_id, guild_id, member_count, server_count, owner_id,
        status, featured, votes_count, rating_avg, rating_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.slug,
        item.type,
        item.name,
        item.tagline,
        item.description,
        item.category,
        JSON.stringify(item.tags),
        item.icon_url,
        item.banner_url,
        item.invite_url,
        item.website_url,
        item.support_url,
        item.discord_id,
        item.guild_id,
        item.member_count,
        item.server_count,
        item.owner_id,
        item.status,
        item.featured,
        item.votes_count,
        item.rating_avg,
        item.rating_count,
        twoDaysAgo,
        now
      ]
    );
  }

  // Seed sample reviews
  const reviews = [
    { listing_id: 1, user_id: '100000000000000001', rating: 5, comment: 'Stopped a 300-bot raid in seconds. The dashboard timeline is miles ahead of any other mod bot.' },
    { listing_id: 1, user_id: '100000000000000003', rating: 5, comment: 'Clean slash commands and super responsive support team.' },
    { listing_id: 2, user_id: '100000000000000002', rating: 5, comment: 'Crystal clear audio and zero stutter even in 40-person stage channels.' },
    { listing_id: 3, user_id: '100000000000000002', rating: 5, comment: 'Best community for Discord developers. Always helpful!' },
    { listing_id: 4, user_id: '100000000000000003', rating: 4, comment: 'Great LFG channels and super active tournament nights.' },
    { listing_id: 5, user_id: '100000000000000002', rating: 5, comment: 'Saved our staff hours every week when formatting announcements.' },
    { listing_id: 7, user_id: '100000000000000001', rating: 5, comment: 'Our team uses Lumina Whiteboard daily in voice calls. Seamless!' }
  ];

  for (const r of reviews) {
    execute(
      `INSERT OR IGNORE INTO reviews (listing_id, user_id, rating, comment, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [r.listing_id, r.user_id, r.rating, r.comment, twoDaysAgo, now]
    );
  }

  // Seed sample notifications
  execute(
    `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      '100000000000000002',
      'approval',
      'Listing Approved!',
      'Your bot "Aether Guardian" has been approved and is now live on NOVA NETWORK.',
      '/listing/aether-guardian',
      0,
      twoDaysAgo
    ]
  );

  execute(
    `INSERT INTO notifications (user_id, type, title, message, link, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      '100000000000000001',
      'system',
      'Pending Review Queue',
      'Chronos RPG & Economy is awaiting admin review.',
      '/admin',
      0,
      now
    ]
  );
}

module.exports = { seedDatabase };
