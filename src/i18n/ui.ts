export type SiteLang = 'ENG' | 'IN'

export interface UiDictionary {
  chrome: {
    skipToContent: string
    navMainAria: string
    langSwitchAria: string
    langInTitle: string
    langEngTitle: string
    letsTalk: string
    openMenuAria: string
    closeMenuAria: string
    footerAboutHeading: string
    footerOfficeHeading: string
    footerContactHeading: string
    footerCopyrightTagline: string
    whatsappGreeting: string
    scrollToTopAria: string
    whatsAppButtonAria: string
    navLabelsByPath: Record<string, string>
  }
  ctaSection: {
    kicker: string
    headline: string
    subBadge: string
    defaultTitle: string
    subtitle: string
    buttonLabel: string
  }
  meta: {
    home: { title: string; description: string }
    services: { title: string; description: string }
    work: { title: string; description: string }
    about: { title: string; description: string }
    insights: { title: string; description: string }
    contact: { title: string; description: string }
    privacy: { title: string; description: string }
    terms: { title: string; description: string }
    notFound: { title: string }
  }
  home: {
    showreelPlay: string
    showreelPause: string
    showreelBeatsAria: string
    statementExploreCta: string
    statementTouchCta: string
    marqueeCapLead: string
    marqueeCapAccent: string
    marqueeClientsLead: string
    marqueeClientsAccent: string
    capabilityBadgeSuffix: string
    aboutDexsRibbon: string
    aboutDexsCta: string
    aboutDexsVisualTop: string
    aboutDexsVisualBottom: string
    ourWorkBadge: string
    ourWorkHeading: string
    ourWorkSubcopy: string
    learnMore: string
    seeMoreProjects: string
    briefIssueBadge: string
    briefMonograph: string
    briefCardTitle: string
    briefPlaybookBadge: string
    briefMetricScore: string
    briefMetricRoas: string
    briefMetricLcp: string
    briefEmailLabel: string
    briefSubmitting: string
    briefErrorInvalid: string
    briefSuccess: string
    briefErrorFailed: string
    bottomBadge: string
    bottomPrompt: string
    bottomCta: string
  }
  services: {
    marqueeLead: string
    marqueeAccent: string
    filterTabAria: string
    tabWeb: string
    tabMarketing: string
    offeringLeadEyebrow: string
    coreCapabilities: string
    howWeDeliverEyebrow: string
    howWeDeliverTitle: string
    howWeDeliverText: string
    processBadgeWeb: string
    processBadgeMarketing: string
    processSummaryWeb: string
    processSummaryMarketing: string
    stepPrefix: string
    viewProjectDefault: string
    tiersEyebrow: string
    tiersTitleWeb: string
    tiersTitleMarketing: string
    tiersTextWeb: string
    tiersTextMarketing: string
    choosePlan: string
  }
  work: {
    heroEyebrow: string
    heroTitle: string
    heroText: string
    filterAria: string
    filterLabels: Record<string, string>
    emptyPortfolioTag: string
    emptyPortfolioTitle: string
    emptyPortfolioText: string
    startProject: string
    exploreServices: string
    emptyCategoryPrefix: string
    emptyCategorySuffix: string
    showAllProjects: string
    learnMore: string
    viewCaseStudyPrefix: string
    viewCaseStudySuffix: string
  }
  caseStudy: {
    backToWork: string
    conceptShowcase: string
    verifiedOutcomes: string
    sampleBenchmark: string
    conceptFootnote: string
    visitLiveSite: string
    viewRepository: string
    clientLabel: string
    industryLabel: string
    servicesLabel: string
    timelineLabel: string
    overviewEyebrow: string
    clickToEnlarge: string
    toolsPlatforms: string
    techStack: string
    coreToolsSuffix: string
    processEyebrow: string
    processTitleMarketing: string
    processTitleWeb: string
    processDescMarketing: string
    processDescWeb: string
    outcomesEyebrow: string
    outcomesTitleMarketing: string
    outcomesTitleWeb: string
    visualGalleryEyebrowMarketing: string
    visualGalleryEyebrowWeb: string
    visualGalleryTitleMarketing: string
    visualGalleryTitleWeb: string
    nextPortfolioEyebrow: string
    continueExploring: string
    browseAllWork: string
    ctaTitle: string
    lightboxPrev: string
    lightboxNext: string
    lightboxClose: string
    enlargePrefix: string
    overviewVisualSuffix: string
    builtForPrefix: string
    imageWord: string
    screenWord: string
    imagePreviewSuffix: string
    closeImagePreviewAria: string
  }
  about: {
    philosophyKicker: string
    capabilitiesKicker: string
    teamKicker: string
    teamHeadline: string
    teamSubBadge: string
    directKicker: string
    directHeadline: string
    directSubBadge: string
    emailLabel: string
    whatsappLabel: string
    whatsappChatPrefix: string
    whatsappFallback: string
    responseTimeLabel: string
    quickBriefBadge: string
    quickBriefHeading: string
    replyGuaranteePrefix: string
    serviceRequired: string
    servicePlaceholder: string
    nameLabel: string
    namePlaceholder: string
    phoneLabel: string
    companyLabel: string
    companyPlaceholder: string
    emailFieldLabel: string
    scopeLabel: string
    scopePlaceholder: string
    submitSending: string
    submitIdle: string
    errorValidation: string
    errorSubmit: string
    successPrefix: string
    successBodyPrefix: string
    ctaTitle: string
  }
  insights: {
    heroEyebrow: string
    heroTitle: string
    heroText: string
    filterAria: string
    allCategory: string
    emptyText: string
    showAllArticles: string
    readMore: string
    ctaTitle: string
    backToInsights: string
    copyLink: string
    linkCopied: string
    linkCopiedAria: string
    inThisArticle: string
    writtenByPrefix: string
    authorBio: string
    discussTopic: string
    keepReading: string
    relatedTitle: string
    minReadSuffix: string
  }
  contact: {
    sideEmailCopy: string
    sideEmailCopied: string
    whatsappHeading: string
    whatsappChatBtn: string
    formHeading: string
    receivedEyebrow: string
    receivedHeading: string
    receivedBodySupabase: string
    receivedBodyPreview: string
    sendAnother: string
    labelName: string
    labelEmail: string
    labelPhone: string
    placeholderPhone: string
    labelCompany: string
    labelService: string
    selectServicePlaceholder: string
    labelDetails: string
    placeholderDetails: string
    errorRequired: string
    errorEmailInvalid: string
    errorPhoneInvalid: string
    errorSubmit: string
    submittingBtn: string
    submitBtn: string
    serviceOptionLabels: Record<string, string>
  }
  legal: {
    eyebrow: string
    lastUpdated: string
    privacyTitle: string
    privacyText: string
    readTermsLink: string
    privacyContactEyebrow: string
    privacyContactTitle: string
    privacyContactBody: string
    privacySections: Array<{ number: string; title: string; body: string }>
    termsTitle: string
    termsText: string
    readPrivacyLink: string
    legalInquiriesEyebrow: string
    legalInquiriesTitle: string
    legalInquiriesBody: string
    termsSections: Array<{ number: string; title: string; body: string }>
  }
  system: {
    notFoundTitle: string
    returnHome: string
    errorCodeFallback: string
    errorTitle: string
    errorNotFoundTitle: string
    errorDescription: string
    tryAgain: string
  }
}

export const UI_DICTIONARY: Record<SiteLang, UiDictionary> = {
  ENG: {
    chrome: {
      skipToContent: 'Skip to content',
      navMainAria: 'Main navigation',
      langSwitchAria: 'Language switch',
      langInTitle: 'Bahasa Indonesia',
      langEngTitle: 'English',
      letsTalk: "Let's Talk",
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      footerAboutHeading: 'ABOUT DEXS',
      footerOfficeHeading: 'STUDIO OFFICE',
      footerContactHeading: 'CONTACT',
      footerCopyrightTagline: 'Advertise Digital Choice.',
      whatsappGreeting: 'Hello Dexs Digital, I would like to discuss a project.',
      scrollToTopAria: 'Scroll to top',
      whatsAppButtonAria: 'Chat on WhatsApp',
      navLabelsByPath: {
        '/services': 'Services',
        '/work': 'Work',
        '/about': 'About',
        '/insights': 'Insights',
      },
    },
    ctaSection: {
      kicker: "LET'S WORK",
      headline: 'TOGETHER',
      subBadge: 'NEXT STEP',
      defaultTitle: 'Your next digital advantage starts here.',
      subtitle: "Have a business challenge or a project in mind? Let's explore what's possible.",
      buttonLabel: 'START A PROJECT',
    },
    meta: {
      home: {
        title: 'Dexs Digital | Web Development & Performance Marketing',
        description: 'Dexs Digital combines digital strategy, web development, and performance marketing to help businesses grow.',
      },
      services: {
        title: 'Services | Dexs Digital',
        description: 'Web Development packages and data-driven Performance Marketing built for measurable commercial growth.',
      },
      work: {
        title: 'Work | Dexs Digital',
        description: 'Selected websites and performance marketing case studies built for measurable commercial outcomes.',
      },
      about: {
        title: 'About | Dexs Digital',
        description: 'Meet the Dexs Digital team, our philosophy, and how we unite strategy, creative, and engineering.',
      },
      insights: {
        title: 'Insights | Dexs Digital',
        description: 'Perspectives on web engineering, conversion UX, and performance marketing.',
      },
      contact: {
        title: 'Contact | Dexs Digital',
        description: 'Start a conversation with Dexs Digital about web development or performance marketing.',
      },
      privacy: {
        title: 'Privacy Policy | Dexs Digital',
        description: 'How Dexs Digital collects, uses, and protects inquiry data.',
      },
      terms: {
        title: 'Terms & Conditions | Dexs Digital',
        description: 'Terms governing website usage and engagements with Dexs Digital.',
      },
      notFound: {
        title: 'Page Not Found | Dexs Digital',
      },
    },
    home: {
      showreelPlay: 'PLAY',
      showreelPause: 'PAUSE',
      showreelBeatsAria: 'Showreel beats',
      statementExploreCta: 'Explore Our Services',
      statementTouchCta: 'GET IN TOUCH',
      marqueeCapLead: 'SAY HELLO TO',
      marqueeCapAccent: 'OUR CAPABILITIES',
      marqueeClientsLead: 'TRUSTED BY',
      marqueeClientsAccent: 'OUR CLIENTS',
      capabilityBadgeSuffix: 'CAPABILITY',
      aboutDexsRibbon: 'DIGITAL MARKETING · WEB · CREATIVE',
      aboutDexsCta: 'LEARN ABOUT DEXS',
      aboutDexsVisualTop: 'STUDIO OVERVIEW',
      aboutDexsVisualBottom: 'STRATEGY · CREATIVE · PERFORMANCE',
      ourWorkBadge: 'OUR WORK',
      ourWorkHeading: 'Selected Case Studies',
      ourWorkSubcopy: 'Focused websites and performance campaigns engineered for measurable commercial growth.',
      learnMore: 'LEARN MORE',
      seeMoreProjects: 'SEE MORE PROJECTS',
      briefIssueBadge: 'ISSUE 01',
      briefMonograph: 'DEXS MONOGRAPH',
      briefCardTitle: 'THE BRIEF',
      briefPlaybookBadge: 'DIGITAL GROWTH PLAYBOOK',
      briefMetricScore: 'SCORE',
      briefMetricRoas: 'ROAS',
      briefMetricLcp: 'LCP',
      briefEmailLabel: 'Email address for Digital Brief',
      briefSubmitting: 'SUBSCRIBING...',
      briefErrorInvalid: 'Please enter a valid email address to subscribe.',
      briefSuccess: 'You are subscribed to Digital Brief. Expect actionable notes in your inbox.',
      briefErrorFailed: 'Unable to save your subscription right now. Please try again shortly.',
      bottomBadge: 'COME SAY HELLO',
      bottomPrompt: 'Ready to build something measurable?',
      bottomCta: 'START A CONVERSATION →',
    },
    services: {
      marqueeLead: 'BUILT FOR GROWTH',
      marqueeAccent: 'OUR SERVICES',
      filterTabAria: 'Filter service category',
      tabWeb: 'Web Development',
      tabMarketing: 'Performance Marketing',
      offeringLeadEyebrow: 'CAPABILITIES',
      coreCapabilities: 'Core Capabilities',
      howWeDeliverEyebrow: 'HOW WE DELIVER',
      howWeDeliverTitle: 'Clear milestones from strategy to launch.',
      howWeDeliverText: 'Structured milestones from discovery and build through measurable launch.',
      processBadgeWeb: 'Web Development Process',
      processBadgeMarketing: 'Performance Marketing Process',
      processSummaryWeb: 'From discovery to live launch and team handover.',
      processSummaryMarketing: 'Transparent, measurable paid advertising focused on qualified leads and sales.',
      stepPrefix: 'STEP',
      viewProjectDefault: 'VIEW PROJECT',
      tiersEyebrow: 'COLLABORATION TIERS',
      tiersTitleWeb: 'Website development packages.',
      tiersTitleMarketing: 'Starter, Growth, and Scale plans.',
      tiersTextWeb: 'Custom-coded websites built cleanly from landing pages to full web applications and ERP systems—domain, hosting, and support included.',
      tiersTextMarketing: 'Paid advertising packages customizable based on your target and budget requirements.',
      choosePlan: 'Choose Plan',
    },
    work: {
      heroEyebrow: 'OUR WORK',
      heroTitle: 'All our project work. Built for real results.',
      heroText: 'Focused websites and performance campaigns engineered for measurable results.',
      filterAria: 'Filter projects by category',
      filterLabels: {
        'Web Development': 'Web Development',
        'Performance Marketing': 'Performance Marketing',
        'Digital Experience': 'Digital Experience',
      },
      emptyPortfolioTag: 'PORTFOLIO IN PROGRESS',
      emptyPortfolioTitle: 'New case studies are on the way.',
      emptyPortfolioText:
        'We are curating our latest web development and performance marketing engagements. Explore our services or reach out to discuss your next project.',
      startProject: 'Start a Project',
      exploreServices: 'Explore Services',
      emptyCategoryPrefix: 'No projects found in “',
      emptyCategorySuffix: '” yet.',
      showAllProjects: 'Show all projects',
      learnMore: 'LEARN MORE',
      viewCaseStudyPrefix: 'View ',
      viewCaseStudySuffix: ' case study',
    },
    caseStudy: {
      backToWork: 'Back to Work',
      conceptShowcase: 'CONCEPT SHOWCASE',
      verifiedOutcomes: 'Verified Outcomes',
      sampleBenchmark: 'Sample Benchmark',
      conceptFootnote:
        'Concept showcase benchmarks illustrate expected impact targets — no historical client revenue is claimed.',
      visitLiveSite: 'Visit Live Site',
      viewRepository: 'View Repository',
      clientLabel: 'CLIENT',
      industryLabel: 'INDUSTRY',
      servicesLabel: 'SERVICES',
      timelineLabel: 'TIMELINE',
      overviewEyebrow: '01 / OVERVIEW',
      clickToEnlarge: 'Click to Enlarge',
      toolsPlatforms: 'TOOLS & PLATFORMS',
      techStack: 'TECH STACK',
      coreToolsSuffix: 'Core Tools',
      processEyebrow: '02 / PROCESS',
      processTitleMarketing: 'How campaigns scale clearly.',
      processTitleWeb: 'From idea to live launch.',
      processDescMarketing: 'Each stage connects audience strategy, matched creatives, and clear monthly reporting.',
      processDescWeb: 'Structured milestones keep design, development, QA, and team handover completely transparent.',
      outcomesEyebrow: 'MEASURED IMPACT',
      outcomesTitleMarketing: 'Campaign & Growth Impact',
      outcomesTitleWeb: 'Key Outcomes',
      visualGalleryEyebrowMarketing: 'CREATIVES & FUNNELS',
      visualGalleryEyebrowWeb: 'VISUAL WALKTHROUGH',
      visualGalleryTitleMarketing: 'Campaign assets & conversion touchpoints.',
      visualGalleryTitleWeb: 'Interface & key product screens.',
      nextPortfolioEyebrow: 'NEXT IN PORTFOLIO',
      continueExploring: 'Continue Exploring',
      browseAllWork: 'Browse All Work',
      ctaTitle: 'Ready to build something measurable?',
      lightboxPrev: 'Previous',
      lightboxNext: 'Next',
      lightboxClose: 'Close',
      enlargePrefix: 'Enlarge',
      overviewVisualSuffix: 'overview visual',
      builtForPrefix: 'Built for',
      imageWord: 'image',
      screenWord: 'Screen',
      imagePreviewSuffix: 'image preview',
      closeImagePreviewAria: 'Close image preview',
    },
    about: {
      philosophyKicker: 'SAY HELLO TO',
      capabilitiesKicker: 'OUR CAPABILITIES',
      teamKicker: 'SAY',
      teamHeadline: 'HELLO',
      teamSubBadge: 'TO SOME OF THE TEAM',
      directKicker: 'DIRECT',
      directHeadline: 'CONTACT',
      directSubBadge: 'REACH THE STUDIO OR SEND A BRIEF',
      emailLabel: 'EMAIL',
      whatsappLabel: 'WHATSAPP',
      whatsappChatPrefix: 'Chat via WhatsApp',
      whatsappFallback: 'Available via contact inquiry',
      responseTimeLabel: 'RESPONSE TIME',
      quickBriefBadge: 'QUICK BRIEF',
      quickBriefHeading: 'Start a direct project inquiry.',
      replyGuaranteePrefix: 'Reply guarantee:',
      serviceRequired: 'Service Required *',
      servicePlaceholder: 'Select a service...',
      nameLabel: 'Name *',
      namePlaceholder: 'Your full name',
      phoneLabel: 'Phone Number',
      companyLabel: 'Company',
      companyPlaceholder: 'Company or brand name',
      emailFieldLabel: 'Email *',
      scopeLabel: 'Project Scope / Notes',
      scopePlaceholder: 'Share goals, timeline, or links you would like us to review.',
      submitSending: 'SENDING...',
      submitIdle: 'SEND MESSAGE',
      errorValidation: 'Please select a service and enter your name and valid email.',
      errorSubmit: 'Unable to send your message right now. Please reach us directly via email or WhatsApp above.',
      successPrefix: 'Thanks,',
      successBodyPrefix: 'Your inquiry is logged and our team responds',
      ctaTitle: 'Looking for a digital partner focused on measurable growth?',
    },
    insights: {
      heroEyebrow: 'INSIGHTS',
      heroTitle: 'Perspectives on digital growth.',
      heroText: 'Clear thinking on websites, advertising, conversion, and the systems that connect them.',
      filterAria: 'Filter insights by category',
      allCategory: 'All',
      emptyText: 'No insights found in this category.',
      showAllArticles: 'Show all articles',
      readMore: 'READ →',
      ctaTitle: 'Better questions lead to better growth.',
      backToInsights: 'Back to Insights',
      copyLink: 'Copy Link',
      linkCopied: 'Link Copied',
      linkCopiedAria: 'Article link copied to clipboard.',
      inThisArticle: 'IN THIS ARTICLE',
      writtenByPrefix: 'Written by',
      authorBio: 'Practical perspectives on web engineering, user experience, and performance marketing built for real outcomes.',
      discussTopic: 'Discuss This Topic',
      keepReading: 'KEEP READING',
      relatedTitle: 'Related perspectives.',
      minReadSuffix: 'min read',
    },
    contact: {
      sideEmailCopy: 'Copy Email',
      sideEmailCopied: 'Copied',
      whatsappHeading: 'WHATSAPP',
      whatsappChatBtn: 'Chat via WhatsApp',
      formHeading: 'Send a Project Brief',
      receivedEyebrow: 'INQUIRY RECEIVED',
      receivedHeading: 'Thank you. We’ll be in touch.',
      receivedBodySupabase: 'Your inquiry has been saved and our team will reply within 1x24 hours.',
      receivedBodyPreview: 'Your project details have been captured in this preview. In production, our team will reach out within 1x24 hours.',
      sendAnother: 'Send another inquiry',
      labelName: 'Full Name',
      labelEmail: 'Business Email',
      labelPhone: 'Phone / WhatsApp Number',
      placeholderPhone: 'e.g. +62 812-3456-7890',
      labelCompany: 'Company Name',
      labelService: 'Service Required',
      selectServicePlaceholder: 'Select a service',
      labelDetails: 'Project Details',
      placeholderDetails: 'Tell us about your project scope, goals, and timeline.',
      errorRequired: 'This field is required.',
      errorEmailInvalid: 'Enter a valid business email.',
      errorPhoneInvalid: 'Enter a valid phone or WhatsApp number (min. 8 digits).',
      errorSubmit: 'Unable to submit your inquiry right now. Please try again or reach us directly.',
      submittingBtn: 'Submitting...',
      submitBtn: 'Submit Inquiry',
      serviceOptionLabels: {
        'Web Development': 'Web Development',
        'Performance Marketing': 'Performance Marketing',
      },
    },
    legal: {
      eyebrow: 'LEGAL',
      lastUpdated: 'Last updated: December 6, 2026',
      privacyTitle: 'Privacy Policy',
      privacyText: 'How Dexs Digital collects, uses, and safeguards your business contact information.',
      readTermsLink: 'Read Terms & Conditions →',
      privacyContactEyebrow: 'PRIVACY CONTACT',
      privacyContactTitle: 'Questions about your data?',
      privacyContactBody: 'Reach us anytime to request data access, updates, or removal. Typical response time:',
      privacySections: [
        {
          number: '01',
          title: 'Information We Collect',
          body: 'When you submit a project inquiry through our Contact form, we collect your Full Name, Business Email, Phone / WhatsApp Number, Company Name, selected Service Required, and Project Details.',
        },
        {
          number: '02',
          title: 'How We Use Your Data',
          body: 'We use your submitted details strictly to review your request, prepare tailored project consultations or proposals, and communicate directly with you via Email or WhatsApp.',
        },
        {
          number: '03',
          title: 'Data Storage & Third Parties',
          body: 'Inquiry records are stored in access-controlled cloud infrastructure (Supabase with Row Level Security) restricted to authorized Dexs Digital administrators. We never sell, rent, or share your contact data with third-party marketers.',
        },
        {
          number: '04',
          title: 'Your Rights & Data Removal',
          body: 'You may request access to, correction of, or permanent deletion of your inquiry data at any time by contacting our team directly via email.',
        },
      ],
      termsTitle: 'Terms & Conditions',
      termsText: 'Clear terms governing website usage, project scopes, intellectual property, and client collaboration.',
      readPrivacyLink: 'Read Privacy Policy →',
      legalInquiriesEyebrow: 'LEGAL INQUIRIES',
      legalInquiriesTitle: 'Need clarification on these terms?',
      legalInquiriesBody: 'Contact our studio team directly prior to starting your project or submitting an inquiry.',
      termsSections: [
        {
          number: '01',
          title: 'Scope of Services',
          body: 'Dexs Digital provides Web Development and Performance Marketing services. Specific deliverables, timelines, ad spend budgets, and pricing are defined in approved written proposals or client agreements.',
        },
        {
          number: '02',
          title: 'Project Estimates & Client Collaboration',
          body: 'Delivery timelines rely on timely access to required assets, feedback rounds, and technical credentials. Scope changes requested after milestone sign-off are quoted and scheduled separately.',
        },
        {
          number: '03',
          title: 'Intellectual Property & Deliverables',
          body: 'Upon full settlement of agreed project fees, ownership and usage rights for agreed final website deliverables transfer to the client. Dexs Digital retains ownership of pre-existing tools, internal starter utilities, and portfolio showcase rights unless restricted by a written NDA.',
        },
        {
          number: '04',
          title: 'Showcase & Concept Case Studies',
          body: 'Case studies, illustrative visuals, and sample metrics displayed on this website demonstrate our engineering quality, campaign structure, and user-experience standards.',
        },
        {
          number: '05',
          title: 'Limitation of Liability',
          body: 'All strategy, engineering, and campaign management services are executed with professional care. Third-party ad platform policies, external API downtime, and downstream sales conversions remain subject to market and operational factors beyond our direct control.',
        },
      ],
    },
    system: {
      notFoundTitle: "That page isn't here.",
      returnHome: 'Return Home',
      errorCodeFallback: 'ERROR',
      errorTitle: 'Something went wrong.',
      errorNotFoundTitle: "That page isn't here.",
      errorDescription: 'We ran into an unexpected problem while loading this view. Please try again.',
      tryAgain: 'Try Again',
    },
  },
  IN: {
    chrome: {
      skipToContent: 'Lewati ke konten',
      navMainAria: 'Navigasi utama',
      langSwitchAria: 'Pilihan bahasa',
      langInTitle: 'Bahasa Indonesia',
      langEngTitle: 'English',
      letsTalk: 'Konsultasi',
      openMenuAria: 'Buka menu navigasi',
      closeMenuAria: 'Tutup menu navigasi',
      footerAboutHeading: 'TENTANG DEXS',
      footerOfficeHeading: 'KANTOR STUDIO',
      footerContactHeading: 'KONTAK',
      footerCopyrightTagline: 'Advertise Digital Choice.',
      whatsappGreeting: 'Halo Dexs Digital, saya ingin berdiskusi tentang proyek.',
      scrollToTopAria: 'Kembali ke atas',
      whatsAppButtonAria: 'Chat di WhatsApp',
      navLabelsByPath: {
        '/services': 'Layanan',
        '/work': 'Portofolio',
        '/about': 'Tentang',
        '/insights': 'Insight',
      },
    },
    ctaSection: {
      kicker: 'MARI BEKERJA',
      headline: 'BERSAMA',
      subBadge: 'LANGKAH BERIKUTNYA',
      defaultTitle: 'Keunggulan digital Anda berikutnya dimulai di sini.',
      subtitle: 'Punya tantangan bisnis atau proyek digital yang ingin diwujudkan? Mari diskusikan solusi terbaiknya.',
      buttonLabel: 'MULAI PROYEK',
    },
    meta: {
      home: {
        title: 'Dexs Digital | Pengembangan Web & Performance Marketing',
        description: 'Dexs Digital memadukan strategi digital, pengembangan website, konten kreatif, dan performance marketing untuk pertumbuhan bisnis yang terukur.',
      },
      services: {
        title: 'Layanan | Dexs Digital',
        description: 'Paket pembuatan website profesional dan Performance Marketing berbasis data untuk leads berkualitas.',
      },
      work: {
        title: 'Portofolio | Dexs Digital',
        description: 'Pilihan studi kasus website dan kampanye iklan berbayar yang dirancang untuk hasil bisnis terukur.',
      },
      about: {
        title: 'Tentang Kami | Dexs Digital',
        description: 'Kenali tim Dexs Digital, filosofi kerja profesional kami, dan sistem pertumbuhan digital terintegrasi.',
      },
      insights: {
        title: 'Insight | Dexs Digital',
        description: 'Perspektif praktis seputar pengembangan web, konversi UX, dan strategi performance marketing.',
      },
      contact: {
        title: 'Kontak | Dexs Digital',
        description: 'Mulai diskusi bersama tim Dexs Digital untuk proyek website atau kampanye iklan digital Anda.',
      },
      privacy: {
        title: 'Kebijakan Privasi | Dexs Digital',
        description: 'Bagaimana Dexs Digital mengumpulkan, menggunakan, dan menjaga keamanan data kontak bisnis Anda.',
      },
      terms: {
        title: 'Syarat & Ketentuan | Dexs Digital',
        description: 'Ketentuan penggunaan situs web serta ruang lingkup kolaborasi proyek bersama Dexs Digital.',
      },
      notFound: {
        title: 'Halaman Tidak Ditemukan | Dexs Digital',
      },
    },
    home: {
      showreelPlay: 'PUTAR',
      showreelPause: 'JEDA',
      showreelBeatsAria: 'Segmen video profil',
      statementExploreCta: 'Jelajahi Layanan',
      statementTouchCta: 'HUBUNGI KAMI',
      marqueeCapLead: 'KENALI',
      marqueeCapAccent: 'LAYANAN KAMI',
      marqueeClientsLead: 'DIPERCAYA OLEH',
      marqueeClientsAccent: 'KLIEN KAMI',
      capabilityBadgeSuffix: 'LAYANAN',
      aboutDexsRibbon: 'DIGITAL MARKETING · WEB · KREATIF',
      aboutDexsCta: 'TENTANG DEXS DIGITAL',
      aboutDexsVisualTop: 'PROFIL STUDIO',
      aboutDexsVisualBottom: 'STRATEGI · KREATIF · HASIL NYATA',
      ourWorkBadge: 'PORTOFOLIO KAMI',
      ourWorkHeading: 'Karya Pilihan Kami',
      ourWorkSubcopy: 'Website yang meyakinkan pembeli dan kampanye iklan terarah untuk membantu bisnis berkembang lebih cepat.',
      learnMore: 'SELENGKAPNYA',
      seeMoreProjects: 'LIHAT SEMUA PROYEK',
      briefIssueBadge: 'EDISI 01',
      briefMonograph: 'CATATAN DEXS',
      briefCardTitle: 'RINGKASAN',
      briefPlaybookBadge: 'PANDUAN BISNIS DIGITAL',
      briefMetricScore: 'SKOR WEB',
      briefMetricRoas: 'HASIL IKLAN',
      briefMetricLcp: 'KECEPATAN',
      briefEmailLabel: 'Alamat email untuk menerima tips bisnis digital',
      briefSubmitting: 'MENYIMPAN...',
      briefErrorInvalid: 'Mohon masukkan alamat email yang benar terlebih dahulu.',
      briefSuccess: 'Terima kasih, email Anda sudah terdaftar. Nantikan tips praktis dari kami langsung di kotak masuk Anda.',
      briefErrorFailed: 'Maaf, pendaftaran belum berhasil disimpan. Silakan coba lagi sebentar lagi.',
      bottomBadge: 'MARI BERKENALAN',
      bottomPrompt: 'Siap membangun pertumbuhan usaha yang terukur?',
      bottomCta: 'MULAI DISKUSI →',
    },
    services: {
      marqueeLead: 'DIRANCANG UNTUK TUMBUH',
      marqueeAccent: 'LAYANAN KAMI',
      filterTabAria: 'Pilih jenis layanan',
      tabWeb: 'Pembuatan Website',
      tabMarketing: 'Iklan Berbayar',
      offeringLeadEyebrow: 'LAYANAN',
      coreCapabilities: 'Yang Anda Dapatkan',
      howWeDeliverEyebrow: 'CARA KAMI BEKERJA',
      howWeDeliverTitle: 'Tahapan jelas dari rencana hingga siap pakai.',
      howWeDeliverText: 'Proses kerja yang rapi mulai dari diskusi awal, penyiapan, hingga website atau iklan siap berjalan.',
      processBadgeWeb: 'Proses Pembuatan Website',
      processBadgeMarketing: 'Proses Iklan Berbayar',
      processSummaryWeb: 'Dari perencanaan awal sampai website aktif dan tim Anda siap mengelolanya.',
      processSummaryMarketing: 'Pengelolaan iklan berbayar yang terukur, transparan, dan fokus mendatangkan calon pembeli.',
      stepPrefix: 'TAHAP',
      viewProjectDefault: 'LIHAT PORTOFOLIO',
      tiersEyebrow: 'PILIHAN PAKET',
      tiersTitleWeb: 'Paket pembuatan website.',
      tiersTitleMarketing: 'Paket Starter, Growth, dan Scale.',
      tiersTextWeb: 'Dibangun 100% dengan koding kustom—mulai dari landing page hingga sistem bisnis seperti ERP, lengkap dengan domain, hosting, buku panduan, dan support.',
      tiersTextMarketing: 'Paket pengelolaan iklan dapat disesuaikan secara fleksibel dengan target dan anggaran usaha Anda.',
      choosePlan: 'Pilih Paket',
    },
    work: {
      heroEyebrow: 'PORTOFOLIO KAMI',
      heroTitle: 'Setiap karya dibuat untuk hasil nyata.',
      heroText: 'Website siap pakai dan kampanye iklan terarah untuk membantu menarik lebih banyak pelanggan.',
      filterAria: 'Saring proyek berdasarkan kategori',
      filterLabels: {
        'Web Development': 'Pembuatan Website',
        'Performance Marketing': 'Iklan Berbayar',
        'Digital Experience': 'Pengalaman Digital',
      },
      emptyPortfolioTag: 'PORTOFOLIO DIPERBARUI',
      emptyPortfolioTitle: 'Portofolio proyek terbaru sedang disiapkan.',
      emptyPortfolioText:
        'Kami sedang merapikan daftar proyek website dan kampanye iklan terbaru kami. Lihat layanan kami atau hubungi tim untuk berkonsultasi.',
      startProject: 'Mulai Proyek',
      exploreServices: 'Lihat Layanan',
      emptyCategoryPrefix: 'Belum ada proyek di kategori “',
      emptyCategorySuffix: '”.',
      showAllProjects: 'Tampilkan semua proyek',
      learnMore: 'SELENGKAPNYA',
      viewCaseStudyPrefix: 'Lihat studi kasus ',
      viewCaseStudySuffix: '',
    },
    caseStudy: {
      backToWork: 'Kembali ke Portofolio',
      conceptShowcase: 'CONTOH KONSEP PROYEK',
      verifiedOutcomes: 'Hasil Nyata',
      sampleBenchmark: 'Contoh Target Hasil',
      conceptFootnote:
        'Angka pada contoh konsep ini menggambarkan perkiraan target hasil yang dirancang — bukan laporan penjualan klien terdahulu.',
      visitLiveSite: 'Kunjungi Situs',
      viewRepository: 'Lihat Kode Proyek',
      clientLabel: 'KLIEN',
      industryLabel: 'BIDANG USAHA',
      servicesLabel: 'LAYANAN',
      timelineLabel: 'LAMA PENGERJAAN',
      overviewEyebrow: '01 / RINGKASAN',
      clickToEnlarge: 'Klik untuk Perbesar',
      toolsPlatforms: 'PLATFORM YANG DIGUNAKAN',
      techStack: 'TEKNOLOGI YANG DIGUNAKAN',
      coreToolsSuffix: 'Perangkat Utama',
      processEyebrow: '02 / PROSES PENGERJAAN',
      processTitleMarketing: 'Bagaimana iklan dijalankan dan ditingkatkan.',
      processTitleWeb: 'Dari rencana awal hingga website resmi tayang.',
      processDescMarketing: 'Setiap tahap menghubungkan riset calon pembeli, materi iklan yang tepat sasaran, dan laporan bulanan yang mudah dipahami.',
      processDescWeb: 'Tahapan yang tertata rapi membuat proses desain, pembuatan website, pengecekan, hingga serah terima tim berjalan lancar.',
      outcomesEyebrow: 'HASIL YANG DICAPAI',
      outcomesTitleMarketing: 'Dampak Iklan & Pertumbuhan',
      outcomesTitleWeb: 'Hasil Utama',
      visualGalleryEyebrowMarketing: 'MATERI IKLAN & PENAWARAN',
      visualGalleryEyebrowWeb: 'TAMPILAN VISUAL',
      visualGalleryTitleMarketing: 'Materi iklan dan halaman penawaran untuk menarik pembeli.',
      visualGalleryTitleWeb: 'Tampilan layar & fitur utama website.',
      nextPortfolioEyebrow: 'PROYEK LAINNYA',
      continueExploring: 'Lihat Karya Lainnya',
      browseAllWork: 'Semua Portofolio',
      ctaTitle: 'Siap membangun hasil usaha yang nyata?',
      lightboxPrev: 'Sebelumnya',
      lightboxNext: 'Berikutnya',
      lightboxClose: 'Tutup',
      enlargePrefix: 'Perbesar',
      overviewVisualSuffix: 'tampilan utama',
      builtForPrefix: 'Dibangun untuk',
      imageWord: 'gambar',
      screenWord: 'Tampilan',
      imagePreviewSuffix: 'pratinjau gambar',
      closeImagePreviewAria: 'Tutup pratinjau gambar',
    },
    about: {
      philosophyKicker: 'KENALI',
      capabilitiesKicker: 'KEAHLIAN KAMI',
      teamKicker: 'KENALI',
      teamHeadline: 'TIM KAMI',
      teamSubBadge: 'ORANG-ORANG DI BALIK DEXS DIGITAL',
      directKicker: 'KONTAK',
      directHeadline: 'LANGSUNG',
      directSubBadge: 'HUBUNGI STUDIO ATAU KIRIM KEBUTUHAN ANDA',
      emailLabel: 'EMAIL',
      whatsappLabel: 'WHATSAPP',
      whatsappChatPrefix: 'Chat via WhatsApp',
      whatsappFallback: 'Tersedia melalui formulir kontak',
      responseTimeLabel: 'WAKTU BALASAN',
      quickBriefBadge: 'KONSULTASI CEPAT',
      quickBriefHeading: 'Kirim kebutuhan proyek Anda.',
      replyGuaranteePrefix: 'Jaminan balasan:',
      serviceRequired: 'Layanan yang Dibutuhkan *',
      servicePlaceholder: 'Pilih layanan...',
      nameLabel: 'Nama Lengkap *',
      namePlaceholder: 'Nama lengkap Anda',
      phoneLabel: 'Nomor Telepon / WhatsApp',
      companyLabel: 'Nama Usaha / Perusahaan',
      companyPlaceholder: 'Nama usaha atau brand Anda',
      emailFieldLabel: 'Email *',
      scopeLabel: 'Cerita Singkat Kebutuhan / Catatan',
      scopePlaceholder: 'Ceritakan tujuan usaha, perkiraan waktu, atau contoh website/produk yang ingin dibahas.',
      submitSending: 'MENGIRIM...',
      submitIdle: 'KIRIM PESAN',
      errorValidation: 'Mohon pilih layanan serta isi nama dan alamat email yang benar.',
      errorSubmit: 'Pesan belum dapat terkirim saat ini. Silakan hubungi kami lewat email atau WhatsApp di atas.',
      successPrefix: 'Terima kasih,',
      successBodyPrefix: 'Pesan Anda sudah masuk dan tim kami akan membalas',
      ctaTitle: 'Sedang mencari partner digital yang fokus membantu bisnis bertumbuh?',
    },
    insights: {
      heroEyebrow: 'INSIGHT',
      heroTitle: 'Tips & wawasan bisnis digital.',
      heroText: 'Panduan praktis seputar website, iklan berbayar, dan cara membantu pengunjung lebih yakin membeli.',
      filterAria: 'Saring artikel berdasarkan topik',
      allCategory: 'Semua',
      emptyText: 'Belum ada artikel di topik ini.',
      showAllArticles: 'Tampilkan semua artikel',
      readMore: 'BACA →',
      ctaTitle: 'Langkah yang tepat membawa pertumbuhan usaha yang lebih baik.',
      backToInsights: 'Kembali ke Insight',
      copyLink: 'Salin Tautan',
      linkCopied: 'Tautan Disalin',
      linkCopiedAria: 'Tautan artikel berhasil disalin.',
      inThisArticle: 'ISI ARTIKEL INI',
      writtenByPrefix: 'Ditulis oleh',
      authorBio: 'Tips praktis seputar pembuatan website, kenyamanan pengunjung, dan iklan digital yang fokus pada hasil usaha Anda.',
      discussTopic: 'Diskusikan Topik Ini',
      keepReading: 'BACAAN LAINNYA',
      relatedTitle: 'Artikel terkait.',
      minReadSuffix: 'menit baca',
    },
    contact: {
      sideEmailCopy: 'Salin Email',
      sideEmailCopied: 'Tersalin',
      whatsappHeading: 'WHATSAPP',
      whatsappChatBtn: 'Chat via WhatsApp',
      formHeading: 'Kirim Detail Proyek',
      receivedEyebrow: 'PESAN DITERIMA',
      receivedHeading: 'Terima kasih. Tim kami akan segera menghubungi Anda.',
      receivedBodySupabase: 'Permintaan Anda sudah tersimpan dengan baik dan tim kami akan membalas dalam 1x24 jam.',
      receivedBodyPreview: 'Detail permintaan Anda tercatat pada pratinjau ini. Di situs utama, tim kami merespon dalam 1x24 jam.',
      sendAnother: 'Kirim pesan lain',
      labelName: 'Nama Lengkap',
      labelEmail: 'Email Bisnis',
      labelPhone: 'Nomor Telepon / WhatsApp',
      placeholderPhone: 'mis. +62 812-3456-7890',
      labelCompany: 'Nama Usaha / Perusahaan',
      labelService: 'Layanan yang Dibutuhkan',
      selectServicePlaceholder: 'Pilih layanan',
      labelDetails: 'Detail Kebutuhan Proyek',
      placeholderDetails: 'Ceritakan kebutuhan usaha, target, serta perkiraan waktu yang Anda inginkan.',
      errorRequired: 'Bagian ini wajib diisi.',
      errorEmailInvalid: 'Masukkan alamat email yang benar.',
      errorPhoneInvalid: 'Masukkan nomor telepon atau WhatsApp yang benar (minimal 8 angka).',
      errorSubmit: 'Maaf, pesan belum dapat dikirim saat ini. Silakan coba lagi atau hubungi kami langsung.',
      submittingBtn: 'Mengirim...',
      submitBtn: 'Kirim Permintaan',
      serviceOptionLabels: {
        'Web Development': 'Pembuatan Website (Web Development)',
        'Performance Marketing': 'Iklan Berbayar (Performance Marketing)',
      },
    },
    legal: {
      eyebrow: 'KETENTUAN',
      lastUpdated: 'Diperbarui terakhir: 6 Desember 2026',
      privacyTitle: 'Kebijakan Privasi',
      privacyText: 'Bagaimana Dexs Digital mengumpulkan, menggunakan, dan menjaga keamanan data kontak Anda.',
      readTermsLink: 'Baca Syarat & Ketentuan →',
      privacyContactEyebrow: 'KONTAK PRIVASI',
      privacyContactTitle: 'Ada pertanyaan mengenai data Anda?',
      privacyContactBody: 'Hubungi kami kapan saja untuk melihat, memperbarui, atau meminta penghapusan data. Waktu balasan normal:',
      privacySections: [
        {
          number: '01',
          title: 'Informasi yang Kami Kumpulkan',
          body: 'Saat Anda mengirimkan pesan melalui formulir Kontak, kami mencatat Nama Lengkap, Email, Nomor Telepon / WhatsApp, Nama Usaha, Layanan yang Dipilih, serta Catatan Proyek Anda.',
        },
        {
          number: '02',
          title: 'Bagaimana Kami Menggunakan Data Anda',
          body: 'Seluruh data yang Anda kirim hanya digunakan untuk memahami kebutuhan Anda, menyiapkan konsultasi atau penawaran yang sesuai, serta berkomunikasi langsung melalui Email atau WhatsApp.',
        },
        {
          number: '03',
          title: 'Penyimpanan & Keamanan Data',
          body: 'Catatan permintaan disimpan dalam sistem cloud aman yang hanya dapat diakses oleh pengelola resmi Dexs Digital. Kami tidak pernah menjual atau membagikan data kontak Anda kepada pihak ketiga untuk pemasaran lain.',
        },
        {
          number: '04',
          title: 'Hak Anda atas Data Pribadi',
          body: 'Anda dapat meminta salinan, perbaikan, atau penghapusan permanen data permintaan Anda kapan saja dengan mengirim email ke tim kami.',
        },
      ],
      termsTitle: 'Syarat & Ketentuan',
      termsText: 'Ketentuan jelas yang mengatur penggunaan situs web, ruang lingkup kerja, hak kepemilikan hasil kerja, dan kerja sama klien.',
      readPrivacyLink: 'Baca Kebijakan Privasi →',
      legalInquiriesEyebrow: 'PERTANYAAN KETENTUAN',
      legalInquiriesTitle: 'Butuh penjelasan lebih lanjut mengenai ketentuan ini?',
      legalInquiriesBody: 'Hubungi tim studio kami secara langsung sebelum memulai kerja sama atau mengajukan permintaan proyek.',
      termsSections: [
        {
          number: '01',
          title: 'Ruang Lingkup Layanan',
          body: 'Dexs Digital menyediakan jasa pembuatan website dan pengelolaan iklan berbayar. Rincian pekerjaan, perkiraan waktu, anggaran iklan, dan biaya ditetapkan dalam penawaran tertulis atau surat perjanjian yang disepakati bersama.',
        },
        {
          number: '02',
          title: 'Jadwal Pengerjaan & Kerja Sama Klien',
          body: 'Ketepatan jadwal bergantung pada kelengkapan materi, waktu persetujuan desain/revisi, serta akses akun teknis yang diperlukan. Tambahan permintaan di luar kesepakatan awal akan dijadwalkan terpisah.',
        },
        {
          number: '03',
          title: 'Hak Kepemilikan Hasil Pekerjaan',
          body: 'Setelah pelunasan penuh biaya proyek yang disepakati, hak kepemilikan dan penggunaan hasil akhir website menjadi milik klien sepenuhnya. Dexs Digital tetap berhak menampilkan karya pada portofolio kecuali ada perjanjian kerahasiaan tertulis.',
        },
        {
          number: '04',
          title: 'Contoh Karya & Simulasi Hasil',
          body: 'Studi kasus, gambar contoh, dan angka target pada situs web ini ditampilkan untuk memberi gambaran standar kerapian desain, struktur kampanye, dan kenyamanan penggunaan.',
        },
        {
          number: '05',
          title: 'Batasan Tanggung Jawab',
          body: 'Seluruh layanan perencanaan, pembuatan web, dan pengelolaan iklan dijalankan secara profesional. Perubahan kebijakan platform iklan pihak ketiga, gangguan layanan eksternal, maupun hasil akhir penjualan tetap dipengaruhi kondisi pasar di luar kendali langsung kami.',
        },
      ],
    },
    system: {
      notFoundTitle: 'Halaman tidak ditemukan.',
      returnHome: 'Kembali ke Beranda',
      errorCodeFallback: 'KENDALA',
      errorTitle: 'Terjadi kendala.',
      errorNotFoundTitle: 'Halaman tidak ditemukan.',
      errorDescription: 'Maaf, halaman tidak dapat dimuat dengan sempurna saat ini. Silakan coba lagi.',
      tryAgain: 'Coba Lagi',
    },
  },
}
