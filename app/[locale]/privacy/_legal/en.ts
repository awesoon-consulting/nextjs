import type { SiteLegalSet } from './types'

export const en: SiteLegalSet = {
  privacy: {
    title: 'Privacy policy',
    updated: 'Effective 31 December 2026. Replaces the version of 29 December 2026.',
    lead: 'This policy explains what the Awesoon website collects, why, who helps us handle it, how long we keep it, and the choices and rights you have.',
    sections: [
      {
        id: 'who',
        h: '1. Who we are and what this policy covers',
        p: [
          'Awesoon Technologies Inc. is a company in British Columbia, Canada (registration number BC1381961), trading as Awesoon. In this policy, "we", "us" and "Awesoon" mean that company. We decide how the personal information described here is used, so we are responsible for it.',
          'This policy covers the website awesoontechnologies.com: the contact form and health check requests, emails you send to our awesoontechnologies.com addresses, the Ownvane and TapBody waitlists, and the cookies the site uses.',
          'It does not cover the Awesoon games, the Multiverse ID or the games pages of this site. They have their own [games privacy policy](/games/privacy). Work we do for a client runs under the written agreement for that work.',
          'We wrote this policy for the privacy laws that apply to us and our visitors, including Canada\'s PIPEDA, Quebec\'s Law 25, the GDPR for visitors in Europe and the UK, and California\'s CCPA.',
        ],
      },
      {
        id: 'collect',
        h: '2. What we collect',
        p: ['When you send the contact form or ask for a health check, we collect what you type:'],
        list: [
          'Your name, company name and work email',
          'Your phone number, if you give one',
          'Your industry and company size',
          'The challenges you pick, your timeline and budget range',
          'Your message, if you write one',
          'Your language, the page you sent it from, and the time',
        ],
        after: [
          'With each inquiry we also keep the campaign tags, landing page and referring site from your first visit that came through a link with campaign tags, so we know which ad or page brought you. We keep a scrambled (hashed) form of your IP address, which cannot be turned back into the address, and your browser\'s user agent, to stop spam and abuse.',
          'Waitlists. If you join the Ownvane or TapBody waitlist, we keep your email, your first name if you give it, where you signed up (and for Ownvane, where you are licensed), your language and the consent you gave.',
          'Emails. If you write to us, we keep your message, any files you attach, and our reply.',
          'Analytics, only with your analytics consent. Google Analytics records the pages you visit, how long you stay, your device and browser, and an approximate location worked out from your IP address.',
          'Ads, only with your marketing consent. Google Ads records whether you reached the site from one of our ads, and whether you then sent the contact form or clicked our email link. With the same consent, Google can add your browser to a list so our ads may be shown to you again on other sites.',
          'Ads from other companies, only with your marketing consent. Google AdSense can show ads on our articles, comparisons and work pages. Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this site or other sites. Google\'s advertising cookies let Google and its partners show you ads based on your visits to this site and other sites on the internet. Before we load AdSense, our server checks which country your request comes from. We do not save the country, and we do not load AdSense for visitors in the European Economic Area, the UK or Switzerland.',
          'Your cookie choice. We save it in your browser\'s local storage under the name awesoon_consent, so we do not ask again on every page.',
        ],
      },
      {
        id: 'use',
        h: '3. How we use it',
        list: [
          'To answer your inquiry. Our team reads every inquiry, and we email ourselves a notice when one arrives so it is answered quickly.',
          'To send waitlist emails, only after you confirm your email address. Every waitlist email has an unsubscribe link.',
          'To understand, in totals, what kinds of businesses contact us and what they need.',
          'To see how the site is used and improve it, with your analytics consent.',
          'To measure and show our ads, with your marketing consent.',
          'To show other companies\' ads on our articles, which helps pay for the site, with your marketing consent.',
          'To keep the site and the form safe from spam and abuse, and to meet our legal duties.',
        ],
        after: [
          'We do not sell your personal information. We do not use it to make automated decisions about you. We use it only for the purposes above, and we ask you first if we ever want to use it for something new.',
        ],
      },
      {
        id: 'share',
        h: '4. Who helps us handle it',
        p: ['These companies run parts of the site for us. They may use your information only to do that work.'],
        table: {
          head: ['Company', 'What it does for us', 'When'],
          rows: [
            ['Supabase', 'Database that stores inquiries, waitlist sign-ups and the emails you exchange with us. Its servers are in the United States.', 'When you send a form or an email'],
            ['Resend', 'Carries our email. It receives what you write to our addresses and sends our replies, the notice we get about a new inquiry or sign-up, and waitlist confirmation and update emails. It sees each email\'s content and addresses.', 'When an email is sent or received'],
            ['Vercel', 'Hosts the website. It handles every page request, including your IP address, to deliver the page and keep the site secure.', 'Every visit'],
            ['Google Analytics', 'Measures how the site is used.', 'Only with analytics consent'],
            ['Google Ads', 'Measures which ads bring visitors and inquiries, and can show our ads again to past visitors.', 'Only with marketing consent'],
            ['Google AdSense', 'Shows ads from Google and its advertising partners on our articles, comparisons and work pages.', 'Only with marketing consent, and not in the European Economic Area, the UK or Switzerland'],
          ],
        },
        after: [
          'To turn off personalized ads from Google, visit [Google\'s ad settings](https://www.google.com/settings/ads). To opt out of personalized ads from other vendors, visit [aboutads.info](https://www.aboutads.info/choices/). Other ad vendors and networks may also serve ads through AdSense. Google lists them, with links to their policies, on its [ad technology providers page](https://support.google.com/adsense/answer/9012903).',
          'Google uses data under its own policy at [policies.google.com/privacy](https://policies.google.com/privacy). The other companies\' policies are at [supabase.com/privacy](https://supabase.com/privacy), [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy) and [vercel.com/legal/privacy-policy](https://vercel.com/legal/privacy-policy).',
          'We do not use a CRM or marketing automation platform. We may also share information when the law requires it, to protect someone\'s safety or our rights, or with a buyer if our business is sold, in which case we tell you first.',
        ],
      },
      {
        id: 'where',
        h: '5. Where it is stored',
        p: [
          'Our providers store and process information in the United States and other countries. When information leaves Canada or your country, the laws there may let authorities see it. We choose providers with contracts and safeguards that protect it.',
          'Only the people at Awesoon who need an inquiry to answer it can see it. Forms are saved by our server only; the public parts of the site cannot read them.',
        ],
      },
      {
        id: 'retention',
        h: '6. How long we keep it',
        list: [
          'Inquiries and the emails about them: up to 3 years from when you send them, or until you ask us to delete them, whichever comes first.',
          'Other emails you exchange with us: up to 3 years, or until you ask us to delete them, whichever comes first.',
          'Waitlist sign-ups: until you ask us to delete them.',
          'Analytics and ads data: kept by Google under its own retention rules.',
          'Your cookie choice: in your browser until you clear it.',
        ],
      },
      {
        id: 'rights',
        h: '7. Your rights',
        p: ['Depending on where you live, you can ask us to:'],
        list: [
          'Give you a copy of the personal information we hold about you',
          'Correct it',
          'Delete it',
          'Limit how we use it, or stop using it',
          'Send it to you in a format you can move to another service',
          'Withdraw a consent you gave, at any time',
        ],
        after: [
          'Email {privacyEmail} to use any of these rights. We may ask you to confirm the request comes from you. We reply within 30 days. Using your rights never changes how we treat you.',
          'You can also complain to a regulator: the Office of the Privacy Commissioner of Canada, the Information and Privacy Commissioner for British Columbia, the Commission d\'accès à l\'information du Québec, or the data protection authority where you live. We would like the chance to fix it first.',
        ],
      },
      {
        id: 'cookies',
        h: '8. Cookies and your choices',
        p: [
          'Nothing that tracks you runs before you choose. Analytics and marketing are separate choices, and you can change either at any time. Our [cookie policy](/cookies) lists every cookie and has the button to change your choice.',
        ],
      },
      {
        id: 'contact',
        h: '9. Contact and privacy officer',
        p: [
          'To reach our privacy officer, write to {privacyEmail}, or by mail to Awesoon Technologies Inc., attention privacy officer, {address}.',
        ],
      },
      {
        id: 'changes',
        h: '10. Changes to this policy',
        p: [
          'When we change this policy, we post the new version here with a new date. If a change affects how we use information you already gave us, we tell you before it applies.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of use',
    updated: 'Effective 9 December 2026. Replaces the version of 21 March 2026.',
    lead: 'These terms cover your use of the Awesoon website. They are short, and we wrote them to be read.',
    sections: [
      {
        id: 'agreement',
        h: '1. Who we are and this agreement',
        p: [
          'The website awesoontechnologies.com (the "site") is run by Awesoon Technologies Inc., a company in British Columbia, Canada (registration number BC1381961), trading as Awesoon ("we", "us"). By using the site, you agree to these terms. If you do not agree, please do not use the site.',
          'The Awesoon games and the Multiverse ID have their own [terms for the games](/games/terms). Work we do for a client is governed by the written agreement for that work, not by these terms.',
        ],
      },
      {
        id: 'site',
        h: '2. What the site is for',
        p: [
          'Awesoon is a systems firm. On this site we describe our services (operations consulting, software development, automation and integration, ERP and CRM, design, advertising and ongoing support), publish free guides, tools and public data, show our games, and take inquiries, health check requests and waitlist sign-ups for Ownvane and TapBody.',
          'The site is for information and for getting in touch. Nothing on it is an offer to do work. Work starts only when we both sign an agreement.',
        ],
      },
      {
        id: 'information',
        h: '3. Guides, tools and public data',
        p: [
          'Our guides, cost figures, procurement listings, calculators and other tools are general information, drawn from the public sources we name. They can contain errors and can go out of date. They are not professional, legal, tax or financial advice for your situation, so check anything before you rely on it.',
        ],
      },
      {
        id: 'ip',
        h: '4. Our content',
        p: [
          'The text, graphics, logos and software on the site belong to Awesoon or the people who licensed them to us, and are protected by intellectual property law. You may read, share links to and print pages for your own use. Do not copy, republish or sell them without our written permission.',
        ],
      },
      {
        id: 'forms',
        h: '5. What you send us',
        p: [
          'When you send the contact form or ask for a health check, you agree that we may contact you about that inquiry. We do not add you to a mailing list for it. When you join a waitlist, you confirm your email first, and you can unsubscribe from any email.',
          'Please send only what we need to understand your question, and do not send passwords or confidential information we have not asked for. Our [privacy policy](/privacy) explains how we handle what you send.',
        ],
      },
      {
        id: 'as-is',
        h: '6. No warranty',
        p: [
          'The site and everything on it are provided "as is". We work to keep it accurate and available, but we do not promise that it is complete, current, free of errors or always online.',
        ],
      },
      {
        id: 'liability',
        h: '7. Limit of liability',
        p: [
          'As far as the law allows, we are not liable for any indirect, incidental, special or consequential loss arising from your use of the site. Our total liability for any claim arising from your use of the site is limited to 100 Canadian dollars.',
          'Nothing in these terms limits a right you have under consumer protection law where you live that cannot be limited.',
        ],
      },
      {
        id: 'links',
        h: '8. Links to other sites',
        p: [
          'The site links to other websites, such as app stores and public data sources. We do not control them and are not responsible for their content or their privacy practices.',
        ],
      },
      {
        id: 'law',
        h: '9. Governing law',
        p: [
          'These terms are governed by the laws of British Columbia and the federal laws of Canada that apply there, and the courts of British Columbia can hear any dispute about them. If you are a consumer, you also keep the protection of the mandatory laws of the place where you live.',
        ],
      },
      {
        id: 'changes',
        h: '10. Changes to these terms',
        p: [
          'We may update these terms when the site or the law changes. We post the new version here with a new date. The version posted when you use the site is the one that applies.',
        ],
      },
      {
        id: 'contact',
        h: '11. Contact',
        p: ['Questions about these terms: {email}, or Awesoon Technologies Inc., {address}.'],
      },
    ],
  },
  cookies: {
    title: 'Cookie policy',
    updated: 'Effective 31 December 2026. Replaces the version of 9 December 2026.',
    lead: 'This page lists every cookie and similar item the Awesoon website uses, what each one is for, and how to change your choice.',
    sections: [
      {
        id: 'what',
        h: 'What cookies are',
        p: [
          'Cookies are small text files a website saves in your browser. Local storage works in a similar way. We use them to remember your choices and, only if you agree, to measure how the site is used and how our ads perform.',
          'Before you choose, no Google tag loads and nothing that tracks you is saved. Analytics and marketing are separate choices.',
        ],
      },
      {
        id: 'necessary',
        h: 'Necessary: always on',
        p: ['These keep the site working. They do not track you.'],
        table: {
          head: ['Name', 'Type', 'What it does', 'How long'],
          rows: [
            ['awesoon_consent', 'Local storage', 'Remembers your cookie choice.', 'Until you clear it in your browser'],
            ['NEXT_LOCALE', 'Cookie', 'Remembers the language you chose for the site.', 'Until you close your browser'],
          ],
        },
      },
      {
        id: 'analytics',
        h: 'Analytics: only if you agree',
        p: ['Set by Google Analytics to count visits and see which pages help people.'],
        table: {
          head: ['Name', 'Provider', 'What it does', 'How long'],
          rows: [
            ['_ga', 'Google', 'Tells one visitor\'s browser apart from another with a random number.', '2 years'],
            ['_ga_<id>', 'Google', 'Keeps track of your current visit across pages.', '2 years'],
          ],
        },
      },
      {
        id: 'marketing',
        h: 'Marketing: only if you agree',
        p: ['Set by Google Ads to measure which of our ads bring visitors and inquiries, and to show our ads again to people who visited the site. Also set by Google AdSense, which shows other companies\' ads on our articles, comparisons and work pages.'],
        table: {
          head: ['Name', 'Provider', 'What it does', 'How long'],
          rows: [
            ['_gcl_au', 'Google', 'Links a visit to the ad that brought it, so a later inquiry can be counted.', '90 days'],
            ['test_cookie', 'Google (doubleclick.net)', 'Checks whether your browser accepts cookies.', '15 minutes'],
            ['__gads', 'Google AdSense', 'Measures the ads shown on this site and limits how often you see the same one.', '13 months'],
            ['__gpi', 'Google AdSense', 'Helps choose and measure ads using your visits to this site.', '13 months'],
            ['__eoi', 'Google AdSense', 'Helps detect fraud and abuse of ads.', '6 months'],
            ['IDE', 'Google (doubleclick.net)', 'Lets Google and its partners show and measure ads based on sites you have visited.', 'Up to 24 months'],
          ],
        },
        after: [
          'You can turn off personalized ads from Google in [Google\'s ad settings](https://www.google.com/settings/ads), and from other vendors at [aboutads.info](https://www.aboutads.info/choices/). AdSense does not load for visitors in the European Economic Area, the UK or Switzerland.',
          'With marketing consent, Google may also read or set its own cookies on its domains, such as google.com and doubleclick.net, to show and measure ads. Google explains these at [policies.google.com/technologies/cookies](https://policies.google.com/technologies/cookies).',
        ],
      },
      {
        id: 'manage',
        h: 'Change your choice',
        p: ['You can change your choice at any time. Turning a category off stops it from that moment.'],
        manageButton: 'Change cookie settings',
        after: [
          'You can also block or delete cookies in your browser settings. The site still works if you do.',
        ],
      },
      {
        id: 'more',
        h: 'More information',
        p: ['Our [privacy policy](/privacy) explains how we handle personal information. Questions: {privacyEmail}.'],
      },
    ],
  },
}
