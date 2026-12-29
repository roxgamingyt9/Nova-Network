import React from 'react';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PRIVACY_SECTIONS = [
  {
    title: '1. Privacy Policy',
    body: `Nova Network (“Nova Network”, “Nova”, “we”, “our”, or “us”) is a Discord community discovery and listing platform that allows users to discover, submit, browse, and manage listings for Discord servers and bots. This Privacy Policy explains what information we collect, how we use and protect it, and the choices available to you.

By accessing or using Nova Network, you acknowledge that you have read this Privacy Policy.`
  },
  {
    title: '2. Information We Collect',
    body: `2.1 Discord Account Information. When you authenticate through Discord OAuth2, we may receive information made available through the scopes you approve, such as your Discord username and display name, Discord user ID, avatar, and information about servers you can access or manage where the approved scopes and Discord API make that information available. We do not need or request your Discord account password.

2.2 Server Information. To help you select and submit eligible server listings, we may process server names, server IDs, server icons, your permissions within a server, and other information made available through Discord’s API and the permissions you authorize.

2.3 Bot Listing Information. When submitting a bot, we may collect its name, bot ID, description, profile image, invitation link, website and support-server links, categories, tags, and listing owner or submitter information.

2.4 Technical Information. We may automatically collect technical information such as IP address, browser type and version, device and operating-system information, access timestamps, website activity, diagnostic logs, and security-related events.`
  },
  {
    title: '3. How We Use Your Information',
    body: `We may use information to authenticate users through Discord; provide account access and session management; display profile information; retrieve eligible servers through authorized API access; allow users to submit and manage server and bot listings; verify listing ownership or administrative authorization where possible; maintain security; detect fraudulent or abusive submissions; improve performance; respond to support requests; and comply with legal obligations.`
  },
  {
    title: '4. Discord OAuth2 and Third-Party Services',
    body: `Nova Network uses Discord OAuth2. When you select “Sign in with Discord”, you are redirected to Discord’s authorization interface and can review the requested permissions before approving access. We receive only information made available through the scopes and permissions you authorize. We do not ask users to provide Discord passwords or paste personal Discord account tokens into Nova Network. Your use of Discord is also subject to Discord’s policies: https://discord.com/privacy and https://discord.com/terms.`
  },
  {
    title: '5. Information Sharing',
    body: `5.1 Public Listings. Information intentionally submitted for public display may be visible to visitors, including server and bot names, descriptions, images, categories, and public invitation links.

5.2 Service Providers. We may use third-party hosting, database, authentication, security, and monitoring providers. They may process information as necessary to provide services to Nova Network.

5.3 Legal Requirements. We may disclose information when reasonably necessary to comply with applicable law, legal process, or valid government requests.

5.4 Security. We may share relevant information when necessary to investigate fraud, security incidents, abuse, or violations of our Terms of Service.

We do not sell your personal information.`
  },
  {
    title: '6. Data Storage and Security',
    body: `We use reasonable technical and organizational safeguards to protect information against unauthorized access, alteration, disclosure, or destruction. Depending on our actual infrastructure, safeguards may include HTTPS, restricted database access, protected authentication sessions, environment-based secret management, access controls, security monitoring, and backups. No internet-based platform can guarantee absolute security. Never share passwords, authentication tokens, or confidential credentials with anyone claiming to represent Nova Network.`
  },
  {
    title: '7. Data Retention',
    body: `We retain information only for as long as reasonably necessary to operate accounts, maintain listings, provide platform functionality, resolve disputes and support requests, meet legal requirements, and protect the platform. Information may be deleted or anonymized when no longer required, subject to legitimate retention obligations and technical limitations.`
  },
  {
    title: '8. Your Privacy Rights',
    body: `Depending on your location and applicable law, you may have rights to request access to, correction of, or deletion of personal information; withdraw previously granted OAuth authorization; request information about processing; or object to or restrict certain processing. You can revoke Nova Network’s Discord authorization through Discord’s Authorized Apps settings. Revoking access may prevent certain features from working. Contact us to request assistance with account or data deletion.`
  },
  {
    title: '9. Cookies and Sessions',
    body: `Nova Network may use cookies or similar technologies to maintain authenticated sessions, protect accounts, remember necessary preferences, and improve website functionality. Where required by law, we will obtain consent before using non-essential cookies.`
  },
  {
    title: '10. Children’s Privacy',
    body: `Nova Network is not intended to knowingly collect personal information from children below the minimum age permitted by applicable law or Discord’s age requirements. Users must satisfy the minimum age requirements applicable to their location and Discord account. If we become aware that information has been collected in violation of applicable children’s privacy laws, we will take appropriate steps.`
  },
  {
    title: '11. International Data Transfers',
    body: `Your information may be processed or stored in countries other than your own. Where required, we will take reasonable steps to follow applicable legal requirements for international data transfers.`
  },
  {
    title: '12. Third-Party Websites',
    body: `Nova Network may contain links to Discord servers, bot websites, invitation pages, and other third-party services. We do not control those websites or their privacy practices. Review third-party privacy policies before providing them with personal information.`
  },
  {
    title: '13. Changes to This Privacy Policy',
    body: `We may update this Privacy Policy when our services, technology, or legal requirements change. Changes will be published on this page with an updated revision date. Where required by law, we will provide notice or obtain consent.`
  },
  {
    title: '14. Contact Us',
    body: `For privacy questions, data requests, or concerns, contact:
Platform: Nova Network
Contact Email: [YOUR OFFICIAL SUPPORT EMAIL]
Website: https://nova-network-vd0k.onrender.com`
  }
];

export const TERMS_SECTIONS = [
  {
    title: '1. Terms of Service',
    body: `These Terms of Service (“Terms”) govern your access to and use of Nova Network, including its website, account authentication, server listings, bot listings, and related features. By accessing or using Nova Network, you agree to these Terms. If you do not agree, you must discontinue using the platform.`
  },
  {
    title: '2. About Nova Network',
    body: `Nova Network is an independent Discord server and bot discovery platform. Services may include Discord account authentication, server and bot discovery and listings, submission systems, listing management, public listing information, search and filtering, and other community-related features. Features may change, expand, or be discontinued as the platform develops.`
  },
  {
    title: '3. Eligibility and User Accounts',
    body: `You must meet applicable minimum age requirements, have a valid Discord account where authentication is required, provide accurate information, use the platform lawfully, and have appropriate authorization to submit or manage listings. You are responsible for your account and authenticated sessions. You must not impersonate another person, misrepresent ownership, or access another person’s account without authorization.`
  },
  {
    title: '4. Discord Authentication',
    body: `Nova Network uses Discord OAuth2. By signing in, you authorize Nova Network to access the Discord information permitted by the scopes you approve. You must not bypass authentication, exploit OAuth2 vulnerabilities, use another person’s credentials, submit stolen or unauthorized tokens, or misuse Discord API functionality through our platform. Nova Network does not request your Discord password. Your use of Discord remains subject to Discord’s independent terms and policies.`
  },
  {
    title: '5. Server Listings',
    body: `You may submit Discord servers where the relevant functionality is available. By submitting a server, you confirm that you have the necessary authority; the information is accurate to the best of your knowledge; you are authorized to use submitted names, descriptions, and images; and the listing does not intentionally violate applicable law or these Terms. We may reject, hide, or remove listings that violate these Terms. Submission does not guarantee approval, ranking, visibility, or permanent placement.`
  },
  {
    title: '6. Bot Listings',
    body: `You may submit Discord bots for discovery and listing. You must own the bot or have permission to submit it; ensure the description is accurate; provide the intended invitation link; avoid misrepresenting capabilities; have rights to submitted materials; and ensure the bot and associated services comply with applicable platform policies. Nova Network does not guarantee that listed bots are safe, reliable, functional, or officially verified. Users should independently evaluate bots before inviting or using them.`
  },
  {
    title: '7. Prohibited Activities',
    body: `You may not submit fraudulent or deceptive listings; impersonate individuals, developers, servers, or organizations; distribute malicious software or harmful links; promote scams, phishing, or credential theft; exploit vulnerabilities or interfere with platform operations; attempt unauthorized access to accounts or databases; abuse API endpoints or automated submission systems; manipulate popularity or rankings fraudulently; harass or threaten users; publish unlawful content; circumvent security or moderation restrictions; or infringe intellectual property rights.`
  },
  {
    title: '8. Listing Moderation and Removal',
    body: `We may review submissions, reject inaccurate or incomplete listings, remove fraudulent or misleading content, suspend or restrict abusive accounts, remove policy-violating listings, and restrict features when necessary for security. We are not obligated to provide advance notice where immediate action is reasonably necessary to protect the platform or users. Where appropriate, users may contact support to request a review.`
  },
  {
    title: '9. User-Generated Content',
    body: `Users retain ownership of content they lawfully own and submit. By submitting content, you grant Nova Network a non-exclusive, worldwide, royalty-free license to host, store, reproduce, display, and distribute that content as reasonably necessary to operate, promote, and maintain the platform. This permission continues for as long as reasonably necessary to provide the service or satisfy applicable legal and operational obligations. You represent that you have the rights and permissions necessary to grant this license.`
  },
  {
    title: '10. Intellectual Property',
    body: `Nova Network’s original branding, website design, interface, logos, platform materials, and original software are protected by applicable intellectual property laws. You may not copy, redistribute, reverse engineer, or commercially exploit protected Nova Network materials without authorization, except where permitted by law. Discord names, logos, trademarks, and third-party materials remain the property of their respective owners.`
  },
  {
    title: '11. Third-Party Services',
    body: `Nova Network may integrate with or link to Discord and external hosting or infrastructure providers. We do not own or control these services and are not responsible for third-party outages, API changes, external website content, third-party account restrictions, privacy practices, or external service decisions. Your use of third-party services is governed by their own terms.`
  },
  {
    title: '12. Availability and Service Changes',
    body: `We aim to maintain a reliable platform but do not guarantee uninterrupted availability. The platform may experience maintenance, unexpected downtime, technical errors, infrastructure interruptions, API limitations, or security-related restrictions. We may modify, suspend, or discontinue features when reasonably necessary and will make reasonable efforts to maintain continuity where possible.`
  },
  {
    title: '13. Disclaimer of Warranties',
    body: `To the maximum extent permitted by applicable law, Nova Network is provided on an “AS IS” and “AS AVAILABLE” basis. We do not guarantee that the platform will always be available, every listing is accurate, every listed server or bot is trustworthy, every submission will be approved, or the platform will be free of errors or interruptions. Users are responsible for independently evaluating servers, bots, and external links.`
  },
  {
    title: '14. Limitation of Liability',
    body: `To the maximum extent permitted by applicable law, Nova Network and its operators shall not be liable for indirect, incidental, special, consequential, or punitive damages arising from platform use, including losses resulting from third-party services, inaccurate user submissions, external Discord server activity, bot functionality or behavior, unauthorized access beyond reasonable control, or temporary service interruptions. Nothing in these Terms excludes liability that cannot legally be excluded.`
  },
  {
    title: '15. Suspension and Termination',
    body: `We may suspend, restrict, or terminate access where a user violates these Terms, engages in fraud, abuses platform functionality, creates security risks, uses the platform unlawfully, or repeatedly submits prohibited content. Users may stop using Nova Network at any time. Where appropriate, users may request account or personal data deletion in accordance with the Privacy Policy and applicable law.`
  },
  {
    title: '16. Indemnification',
    body: `To the extent permitted by applicable law, you are responsible for claims, losses, and reasonable expenses arising from your unlawful conduct, infringement of third-party rights, or material violation of these Terms. Nothing in this section removes rights or protections that cannot legally be waived.`
  },
  {
    title: '17. Privacy',
    body: `Your use of Nova Network is also governed by our Privacy Policy, which explains how we collect, process, store, and protect information. The Privacy Policy is available through the relevant page on our website.`
  },
  {
    title: '18. Changes to These Terms',
    body: `We may revise these Terms to reflect changes to platform functionality, security requirements, legal obligations, third-party integrations, or platform policies. Updated Terms will be published with a revised date. Where legally required, we will provide additional notice or obtain consent.`
  },
  {
    title: '19. Governing Law',
    body: `These Terms shall be interpreted in accordance with applicable laws. Where legally appropriate, disputes shall be subject to the jurisdiction of the competent courts in [YOUR JURISDICTION]. Nothing in these Terms limits mandatory consumer or other statutory rights available under applicable law.`
  },
  {
    title: '20. Contact Information',
    body: `For questions, legal notices, or support inquiries, contact:
Platform: Nova Network
Email: [YOUR OFFICIAL SUPPORT EMAIL]
Website: https://nova-network-vd0k.onrender.com`
  }
];

export default function LegalPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <a href="#privacy" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition">
            Privacy Policy
          </a>
          <a href="#terms" className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition">
            Terms of Service
          </a>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-10 space-y-3">
        <div className="text-xs font-mono uppercase tracking-widest text-violet-300">
          NOVA NETWORK • Legal Documentation
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Privacy Policy & Terms of Service
        </h1>
        <p className="text-xs text-slate-400">
          Effective Date: December 29, 2026 • Last Updated: December 29, 2026
        </p>
      </div>

      {/* Privacy Policy */}
      <section id="privacy" className="surface-panel rounded-3xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h2 className="text-2xl font-bold text-white">Part I — Privacy Policy</h2>
        </div>

        <div className="space-y-6">
          {PRIVACY_SECTIONS.map((sec) => (
            <div key={sec.title} className="space-y-2">
              <h3 className="text-base font-bold text-white">{sec.title}</h3>
              <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Terms of Service */}
      <section id="terms" className="surface-panel rounded-3xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
          <FileText className="w-6 h-6 text-violet-400" />
          <h2 className="text-2xl font-bold text-white">Part II — Terms of Service</h2>
        </div>

        <div className="space-y-6">
          {TERMS_SECTIONS.map((sec) => (
            <div key={sec.title} className="space-y-2">
              <h3 className="text-base font-bold text-white">{sec.title}</h3>
              <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-white/[0.08] text-center text-xs font-semibold text-slate-400">
          NOVA NETWORK — Discover. Connect. Grow.
        </div>
      </section>
    </div>
  );
}
