export const LEGAL_CONTACT = {
  brand: "MeriJodi.com",
  company: "MeriJodi Technologies Private Limited",
  effectiveDate: "1 July 2026",
  governingLaw: "Laws of India",
  jurisdiction: "Hyderabad, Telangana",
  supportEmail: "support@merijodi.com",
  billingEmail: "billing@merijodi.com",
  dpoEmail: "dpo@merijodi.com",
  privacyEmail: "privacy@merijodi.com",
  grievanceEmail: "grievance@merijodi.com",
  emergencyEmail: "emergency@merijodi.com",
  ceoEmail: "ceo@merijodi.com",
  registeredOfficeTerms: "Ashirwad Nagar, Kamatghar, Bhiwandi 421305",
  legalPhone: "9545615866",
  legalPhoneDisplay: "+91 95456 15866",
  legalPhoneHref: "tel:+919545615866",
  supportPhoneDisplay: "+91 84463 60709",
  supportPhoneHref: "tel:+918446360709",
  dpoName: "Designated Data Protection Officer — MeriJodi Technologies Private Limited",
  grievanceOfficerName: "Designated Grievance Officer — MeriJodi Technologies Private Limited",
  grievanceOfficeAddress: "Ashirwad Nagar, Kamatghar, Bhiwandi 421305 (Administrative Jurisdiction: Hyderabad, Telangana)",
}

export const LEGAL_DOCUMENTS = {
  terms: {
    id: "terms",
    tabLabel: "Terms of Use",
    title: "Terms of Use",
    subtitle:
      "Drafted in accordance with the Information Technology Act 2000, IT Rules 2021, DPDP Act 2023, Consumer Protection Act 2019, and applicable Indian law",
    metaLine: `Effective Date: ${LEGAL_CONTACT.effectiveDate}  |  Governing Law: ${LEGAL_CONTACT.governingLaw}  |  Jurisdiction: ${LEGAL_CONTACT.jurisdiction}`,
    notice:
      "IMPORTANT: Please read these Terms of Use carefully before registering on or using MeriJodi.com. By registering, browsing, or using any feature of this website or mobile application, you agree to be legally bound by these Terms. If you do not agree, please do not use our platform.",
    sections: [
      {
        heading: "1. Definitions and Interpretation",
        paragraphs: [
          "In these Terms of Use, the following words and expressions shall have the meanings set out below unless the context otherwise requires:",
        ],
        bullets: [
          `"Platform" means the website www.merijodi.com, its mobile application, and any related digital services operated by MeriJodi Technologies Private Limited.`,
          `"Company", "We", "Us", "Our" means MeriJodi Technologies Private Limited, a company incorporated under the Companies Act 2013, with its operational registered contact office at ${LEGAL_CONTACT.registeredOfficeTerms} and administrative jurisdiction in Hyderabad, Telangana.`,
          `"User", "You", "Your" means any individual who accesses, registers on, or uses the Platform in any capacity, including candidates seeking matrimonial alliances and their family members.`,
          `"Profile" means the matrimonial profile created by a User on the Platform containing personal, educational, professional, and family information.`,
          `"Membership Plan" means any paid subscription or pay-per-use package purchased by a User to access premium features of the Platform.`,
          `"Sensitive Personal Data" shall have the same meaning as defined under the Digital Personal Data Protection Act 2023 and includes caste, religion, health, income, biometric identifiers, and photographs.`,
          `"Verified Badge" means a mark indicating that the Company has verified a User's identity and/or credentials through government-issued documents or authorised third-party verification services.`,
        ],
      },
      {
        heading: "2. Nature and Purpose of the Platform",
        bullets: [
          "2.1 MeriJodi.com is a matrimonial services platform and is expressly NOT a dating website, social networking site, friendship portal, or general-purpose communication platform. The Platform is designed exclusively to facilitate matrimonial alliances among consenting adults.",
          `2.2 The Platform is operated as an "intermediary" within the meaning of Section 2(1)(w) of the Information Technology Act 2000 and is subject to the safe harbour provisions of Section 79 of the IT Act, subject to compliance with applicable rules.`,
          "2.3 The Company does not guarantee matrimonial alliances, compatibility, accuracy of third-party profile information, or outcomes arising from introductions made through the Platform.",
        ],
      },
      {
        heading: "3. Eligibility to Register",
        paragraphs: ["You are eligible to register on MeriJodi.com only if you satisfy ALL of the following conditions:"],
        bullets: [
          "You are a natural person (not a corporation, trust, or artificial entity).",
          "You are a citizen or resident of India, or a Non-Resident Indian (NRI) seeking matrimonial alliances with Indian nationals.",
          "You are of the minimum legal age to marry under applicable law: 21 years for males and 18 years for females, as prescribed under the Hindu Marriage Act 1955 and the Special Marriage Act 1954.",
          "You are not currently married or in a legally recognised civil union, OR you are legally divorced or widowed with documentary evidence.",
          "You have the legal capacity to enter into a binding contract under the Indian Contract Act 1872.",
          "You are seeking matrimonial alliance in good faith and not for purposes of fraud, financial exploitation, harassment, or any other unlawful purpose.",
          "You are not prohibited from using this Platform by any court order, competent authority, or applicable law.",
        ],
        closingNote:
          "Providing false information to circumvent eligibility requirements constitutes fraud and will result in immediate termination of your account. The Company reserves the right to report such conduct to law enforcement authorities.",
      },
      {
        heading: "4. User Registration and Account Obligations",
        subsections: [
          {
            title: "4.1 Identity Verification",
            paragraphs: [
              "In compliance with the DeitY Advisory on Matrimonial Websites, ALL Users must submit a valid government-issued identity document at the time of registration. Acceptable documents include:",
            ],
            bullets: [
              "Aadhaar Card (preferred — verified via Manual check)",
              "Passport",
              "Driving Licence issued by a competent authority",
              "Voter ID Card",
            ],
            note: "The Company shall store and process identity documents strictly in accordance with the Digital Personal Data Protection Act 2023 and applicable rules. Aadhaar data shall not be stored in raw form; only masked references shall be retained.",
          },
          {
            title: "4.2 Account Accuracy",
            paragraphs: [
              "You represent and warrant that all information provided at registration and in your Profile is true, accurate, current, and complete. You undertake to update your Profile promptly whenever there is a material change in your circumstances. Creating a Profile with false, misleading, or fraudulent information is a violation of these Terms and may constitute an offence under the Bharatiya Nyaya Sanhita 2023 (BNS).",
            ],
          },
          {
            title: "4.3 Account Security",
            paragraphs: [
              "You are solely responsible for maintaining the confidentiality of your login credentials. You must notify the Grievance Officer immediately at grievance@merijodi.com upon becoming aware of any unauthorised access to your account. The Company shall not be liable for any loss or damage arising from your failure to maintain account security.",
            ],
          },
          {
            title: "4.4 One Profile Per Person",
            paragraphs: [
              "Each individual may maintain only one active Profile on the Platform. Creating duplicate profiles is prohibited and will result in cancellation of all associated accounts without refund.",
            ],
          },
        ],
      },
      {
        heading: "5. Prohibited Conduct",
        paragraphs: [
          "Users are strictly prohibited from engaging in the following conduct on the Platform. Breach of these prohibitions may result in account suspension, termination, legal action, and/or reporting to law enforcement:",
        ],
        subsections: [
          {
            title: "5.1 Fraudulent and Harmful Conduct",
            bullets: [
              "Creating a false, fake, or misleading Profile or impersonating any person.",
              "Using photographs of another person without their consent.",
              "Misrepresenting marital status, age, educational qualifications, employment, income, or any other material information.",
              "Using AI-generated images, deepfakes, or digitally altered photographs in Profiles.",
              "Engaging in any form of financial fraud, investment fraud, or romance scam through the Platform.",
              "Soliciting money, gifts, or financial assistance from other Users.",
            ],
          },
          {
            title: "5.2 Dowry-Related Conduct",
            paragraphs: ["In strict compliance with the Dowry Prohibition Act 1961:"],
            bullets: [
              "Demanding, offering, or negotiating dowry (dahej) or any form of property, cash, or gifts from the prospective spouse's family as a condition of marriage, whether explicitly or implicitly.",
              "Communicating dowry expectations through Profile fields, messages, or any other feature of the Platform.",
              "Facilitating or acting as an intermediary for dowry transactions.",
            ],
            note: "Any User found to be engaging in dowry-related conduct will be immediately and permanently suspended. The Company will cooperate fully with law enforcement and family members who report such conduct.",
          },
          {
            title: "5.3 Harassment and Abusive Conduct",
            bullets: [
              "Sending unsolicited, offensive, sexually explicit, or harassing messages to other Users.",
              "Using the Platform to stalk, surveil, or track any individual without their consent.",
              "Publishing or transmitting obscene or sexually explicit content — an offence under Sections 67 and 67A of the IT Act 2000.",
              "Threatening, intimidating, or coercing other Users or their family members.",
            ],
          },
          {
            title: "5.4 Commercial and Unauthorised Use",
            bullets: [
              "Accessing or using the Platform for commercial purposes without the Company's written consent.",
              "Scraping, crawling, or harvesting User data from the Platform by automated means.",
              "Using the Platform to advertise matrimonial bureau services, astrology services, wedding services, or any other commercial offerings without an authorised partnership agreement.",
              "Sublicensing, selling, or transferring access to your account to any third party.",
            ],
          },
          {
            title: "5.5 Technical Violations",
            bullets: [
              "Attempting to gain unauthorised access to any part of the Platform or other Users' accounts.",
              "Introducing viruses, malware, or any harmful code into the Platform.",
              "Circumventing any security, verification, or access control mechanism of the Platform.",
              "Registering using VPN, proxy servers, or other means to conceal your true identity or location.",
            ],
          },
        ],
      },
      {
        heading: "6. Membership Plans, Payments, and Refund Policy",
        subsections: [
          {
            title: "6.1 Free Access",
            paragraphs: [
              "Basic registration and browsing of Profile summaries is available free of charge. However, access to full contact details, unlimited messaging, and certain premium features requires the purchase of a Membership Plan.",
            ],
          },
          {
            title: "6.2 Membership Plans",
            paragraphs: [
              "Current Membership Plans, pricing, and features are published on the Platform and may be updated from time to time. All prices are inclusive of applicable Goods and Services Tax (GST) at 18% unless otherwise stated.",
            ],
          },
          {
            title: "6.3 Payment",
            paragraphs: [
              "All payments are processed through Razorpay, a Reserve Bank of India (RBI) regulated payment aggregator. The Company does not store full payment card details. By making a payment, you authorise the Company to charge the specified amount to your chosen payment method.",
            ],
          },
          {
            title: "6.4 Auto-Renewal",
            paragraphs: [
              "If you opt for a recurring Membership Plan, the Company will send you a written reminder via email and SMS at least 7 (seven) days before the renewal date, clearly stating the renewal amount and the date of charge. Renewal will only proceed if you take no action to cancel within this notice period. You may cancel auto-renewal at any time through your Account Settings. There are no cancellation fees.",
            ],
          },
          {
            title: "6.5 Refund Policy",
            paragraphs: ["The Company offers the following refunds in good faith:"],
            bullets: [
              "Fake Profile Guarantee: If you encounter and report a Profile that is verified by the Company to be fraudulent or fake after investigation, you are entitled to a full refund of your current Membership Plan amount, regardless of usage.",
              "Technical Non-Delivery: If a technical failure on the Platform's side prevents you from accessing features you have paid for, you are entitled to a pro-rata refund for the affected period.",
              "Cooling-Off Period: You may request a full refund within 48 hours of purchase of a new Membership Plan if you have not used any premium features. Refund requests must be submitted to billing@merijodi.com.",
            ],
            note: "Refunds are not available in the following circumstances: change of mind after using premium features, inability to find a suitable match, dissatisfaction with match quality or quantity, or violation of these Terms by the User. All approved refunds will be credited to your original payment source within 7 working days.",
          },
        ],
      },
      {
        heading: "7. Intellectual Property",
        paragraphs: [
          "All content on the Platform — including but not limited to the MeriJodi name, logo, software, algorithms, design, text, and graphics — is the exclusive intellectual property of MeriJodi Technologies Private Limited and is protected under the Copyright Act 1957, Trade Marks Act 1999, and related Indian law.",
          "By uploading content (photographs, text, videos) to your Profile, you grant the Company a non-exclusive, royalty-free, worldwide licence to use such content for the purpose of operating the Platform and displaying your Profile to other Users. You represent that you own or have the necessary rights to all content you upload.",
        ],
      },
      {
        heading: "8. Limitation of Liability",
        paragraphs: ["To the fullest extent permitted by applicable law:"],
        bullets: [
          "The Company is an intermediary and is not a party to any matrimonial alliance, agreement, or arrangement made between Users.",
          "The Company does not guarantee the accuracy, completeness, or truthfulness of any Profile on the Platform. Users are advised to conduct independent due diligence before proceeding with any matrimonial alliance.",
          "The Company's total aggregate liability to any User for any claim arising out of or related to use of the Platform shall not exceed the total amount paid by that User to the Company in the 3 months immediately preceding the claim.",
          "The Company shall not be liable for indirect, incidental, special, consequential, or punitive damages, including loss of data, revenue, goodwill, or business opportunity.",
          "Nothing in this clause shall limit the Company's liability for death or personal injury caused by gross negligence, fraud, or wilful misconduct.",
        ],
      },
      {
        heading: "9. Indemnification",
        paragraphs: [
          "You agree to indemnify, defend, and hold harmless MeriJodi Technologies Private Limited, its directors, officers, employees, and agents from and against any claims, damages, losses, liabilities, costs, and expenses (including legal fees) arising out of or related to: (a) your use of the Platform; (b) your Profile content; (c) your violation of these Terms; or (d) your violation of any applicable law or the rights of any third party.",
        ],
      },
      {
        heading: "10. Termination and Suspension",
        bullets: [
          "10.1 The Company reserves the right to suspend or permanently terminate your account, without prior notice and without refund (except where required by law), if you violate these Terms, engage in fraudulent conduct, or pose a risk to other Users or the Platform.",
          "10.2 You may delete your account at any time through Account Settings. Upon account deletion, your Profile will be removed from public view. Personal data will be handled in accordance with our Privacy Policy.",
          "10.3 The Company may also suspend or terminate the Platform or any feature thereof at any time, with reasonable notice to Users where practicable.",
        ],
      },
      {
        heading: "11. Dispute Resolution",
        bullets: [
          "11.1 In the event of any dispute, difference, or claim arising out of or in connection with these Terms, the parties shall first attempt resolution through good-faith negotiation for a period of 30 days.",
          "11.2 If the dispute is not resolved through negotiation, it shall be submitted to binding arbitration in accordance with the Arbitration and Conciliation Act 1996. The seat of arbitration shall be Hyderabad. The arbitration shall be conducted in English by a sole arbitrator appointed by mutual agreement.",
          "11.3 These Terms shall be governed by and construed in accordance with the laws of India. Subject to the arbitration clause above, the courts of Hyderabad, Telangana shall have exclusive jurisdiction over any disputes.",
          "11.4 Nothing in this clause shall prevent the Company from seeking urgent injunctive or other equitable relief from a competent court.",
        ],
      },
      {
        heading: "12. Amendments to Terms",
        paragraphs: [
          "The Company reserves the right to update these Terms of Use at any time. Where changes are material, we will notify registered Users by email at least 14 days before the changes take effect. Continued use of the Platform after the effective date of any amendment constitutes acceptance of the revised Terms.",
        ],
      },
      {
        heading: "13. Contact for Terms of Use",
        paragraphs: [
          "For queries regarding these Terms of Use, please contact:",
        ],
        contactCard: [
          { label: "Platform", value: LEGAL_CONTACT.brand },
          { label: "Email", value: LEGAL_CONTACT.supportEmail, href: `mailto:${LEGAL_CONTACT.supportEmail}` },
          { label: "Registered Office", value: LEGAL_CONTACT.registeredOfficeTerms },
          { label: "Phone", value: LEGAL_CONTACT.legalPhone, href: LEGAL_CONTACT.legalPhoneHref },
        ],
      },
    ],
  },

  privacy: {
    id: "privacy",
    tabLabel: "Privacy Policy",
    title: "Privacy Policy",
    subtitle:
      "Drafted in compliance with the Digital Personal Data Protection Act 2023, DPDP Rules 2025, IT Act 2000, and IT (Intermediary Guidelines) Rules 2021",
    metaLine: `Effective Date: ${LEGAL_CONTACT.effectiveDate}  |  Governing Law: ${LEGAL_CONTACT.governingLaw}  |  Jurisdiction: ${LEGAL_CONTACT.jurisdiction}`,
    notice:
      "MeriJodi.com is committed to protecting your personal data. This Privacy Policy explains what data we collect, why we collect it, how we use it, and your rights under applicable Indian law. We collect data only for matrimonial matchmaking purposes and do not sell your personal data to advertisers or third parties.",
    sections: [
      {
        heading: "1. Identity of the Data Fiduciary",
        paragraphs: [
          `MeriJodi Technologies Private Limited ("Data Fiduciary") is responsible for the processing of your personal data as described in this Privacy Policy. Our Data Protection Officer can be contacted at dpo@merijodi.com.`,
        ],
      },
      {
        heading: "2. Personal Data We Collect",
        subsections: [
          {
            title: "2.1 Data You Provide Directly",
            paragraphs: ["When you register and create a Profile, we collect:"],
            bullets: [
              "Identity Data: Full name, date of birth, gender, photograph, video profile (optional).",
              "Contact Data: Mobile number, email address, city and district of residence.",
              "Verification Data: Aadhaar number (processed via DigiLocker — not stored in raw form), passport number, or other government ID for identity verification.",
              "Community and Family Data: Caste/community (Padmasali/other), sub-caste, gotram, pravaram, mother tongue, religion, family background, parents' details, siblings' details.",
              "Educational and Professional Data: Highest educational qualification, institution name, profession, employer name, annual income.",
              "Lifestyle and Preference Data: Diet (vegetarian/non-vegetarian), height, physical description, horoscope details (if provided), spouse preferences.",
              "Financial Data: Payment information processed through Razorpay (we do not store full card numbers); billing address for GST invoice purposes.",
            ],
          },
          {
            title: "2.2 Data Collected Automatically",
            bullets: [
              "Device and Log Data: IP address, browser type, device type, operating system, login timestamps, and pages visited.",
              "Usage Data: Profiles viewed, interests sent, messages exchanged (metadata only), search filters used.",
              "Cookies and Tracking: Session cookies (necessary for functionality) and analytics cookies (with your consent). See our Cookie Policy below.",
            ],
          },
          {
            title: "2.3 Data Received from Third Parties",
            bullets: [
              "Identity verification data from DigiLocker and government API services.",
              "Background verification data from authorised verification partners (only if you opt for the Background Check feature).",
              "Payment status information from Razorpay.",
            ],
          },
        ],
      },
      {
        heading: "3. Legal Basis and Purpose of Processing",
        paragraphs: [
          "We process your personal data strictly for the purposes for which it was collected. Under the DPDP Act 2023, we rely on your explicit consent for each category of data processing as outlined below:",
        ],
        table: {
          headers: ["Category of Data", "Purpose of Processing", "Retention Period"],
          rows: [
            ["Identity & Contact Data", "Profile creation, display to matched Users, customer support, legal compliance", "Duration of active account + 2 years"],
            ["Verification Documents", "Identity verification per DeitY guidelines and DPDP Act", "3 years from submission (encrypted storage)"],
            ["Community & Family Data", "Matrimonial matching and community-specific filtering", "Duration of active account"],
            ["Educational & Professional Data", "Profile display and compatibility matching", "Duration of active account"],
            ["Sensitive Personal Data (health, caste, religion)", "Matrimonial matching only — with explicit consent", "Duration of active account; deleted on request"],
            ["IP Address & Access Logs", "Fraud prevention, legal compliance per DeitY mandate", "1 year from account deactivation"],
            ["Payment Data", "Transaction processing, GST compliance, refunds", "7 years (as required by tax law)"],
            ["Usage and Analytics Data", "Platform improvement and personalisation (with consent)", "13 months (analytics); session only (functional)"],
          ],
        },
      },
      {
        heading: "4. How Your Data is Shared",
        paragraphs: [
          "We do NOT sell your personal data to advertisers, data brokers, or any third party for commercial purposes. Your data is shared only as follows:",
        ],
        bullets: [
          "With other registered Users: Your Profile is visible to other registered Users of the Platform as per your privacy settings. Contact details are shared only when both parties mutually agree.",
          "Service Providers: Razorpay (payments), DigiLocker API (verification), AWS (cloud hosting), Firebase (push notifications), Twilio (SMS), SendGrid (email). These providers are bound by data processing agreements and may not use your data for their own purposes.",
          "Law Enforcement: We are required by law to disclose User information (including IP addresses, identity documents, and activity logs) to authorised law enforcement agencies, courts, or government bodies upon receipt of a valid legal order, summons, or court direction. We will endeavour to notify you of such disclosures unless prohibited by law.",
          "Business Transfers: In the event of a merger, acquisition, or sale of the Company's assets, your data may be transferred to the successor entity, subject to equivalent privacy protections.",
          "With your consent: For any other purpose not described above, we will seek your fresh, explicit, and specific consent before sharing your data.",
        ],
      },
      {
        heading: "5. Your Rights Under the DPDP Act 2023",
        paragraphs: ["As a Data Principal under the DPDP Act 2023, you have the following rights with respect to your personal data:"],
        bullets: [
          "Right to Access: You may request a summary of the personal data we hold about you and the purposes for which it is processed.",
          "Right to Correction: You may request correction of inaccurate or incomplete personal data.",
          "Right to Erasure: You may request deletion of your personal data. We will comply within 30 days except where retention is required by law (e.g., tax records, fraud prevention, law enforcement logs).",
          "Right to Withdraw Consent: You may withdraw your consent to any specific processing at any time. Withdrawal of consent does not affect the lawfulness of processing based on consent before withdrawal.",
          "Right to Grievance Redressal: You may raise a complaint with the Company's Grievance Officer. If unsatisfied, you may escalate to the Data Protection Board of India.",
          "Right of Nominee: In the event of death or incapacity, a nominee may exercise the above rights on your behalf subject to our verification procedures.",
        ],
        closingNote:
          "To exercise any of the above rights, please contact: privacy@merijodi.com or submit a request through the Privacy Centre in your Account Settings. We will respond within 30 days.",
      },
      {
        heading: "6. Data Security",
        paragraphs: ["The Company implements the following technical and organisational measures to protect your personal data:"],
        bullets: [
          "Encryption of personal data at rest (AES-256) and in transit (TLS 1.3 or higher).",
          "Aadhaar data processed exclusively through DigiLocker API; raw Aadhaar numbers are never stored.",
          "Access controls limiting employee access to personal data on a need-to-know basis.",
          "Regular security audits and penetration testing by independent cybersecurity professionals.",
          "Multi-factor authentication for administrative access to user databases.",
          "Automated intrusion detection and 24-hour security monitoring.",
        ],
        closingNote:
          "In the event of a data breach likely to cause harm to Users, the Company will: (a) notify the Data Protection Board of India within 72 hours of becoming aware of the breach; and (b) notify affected Users as soon as reasonably practicable.",
      },
      {
        heading: "7. Cookies",
        bullets: [
          "Strictly Necessary Cookies: These are required for the Platform to function (login sessions, security tokens). You cannot opt out of these.",
          "Analytics Cookies: These help us understand how Users interact with the Platform (Google Analytics or equivalent). You may opt out via the Cookie Preference Centre accessible from the website footer.",
          "We do not use advertising or tracking cookies.",
        ],
      },
      {
        heading: "8. Children's Data",
        paragraphs: [
          "The Platform is not intended for persons below the minimum legal age of marriage (18 years for females, 21 years for males). We do not knowingly collect personal data from minors. If you believe a minor has registered on the Platform, please report this immediately to grievance@merijodi.com and we will delete the account promptly.",
        ],
      },
      {
        heading: "9. Cross-Border Data Transfers",
        paragraphs: [
          "Your personal data is stored on servers located in India (AWS Mumbai region). If data is transferred outside India (e.g., for technical support from an overseas service provider), such transfers will be carried out in compliance with the DPDP Act 2023 and subject to adequate safeguards.",
        ],
      },
      {
        heading: "10. Contact for Privacy Matters",
        contactCard: [
          { label: "Data Protection Officer", value: LEGAL_CONTACT.dpoName },
          { label: "Email", value: `${LEGAL_CONTACT.dpoEmail} | ${LEGAL_CONTACT.privacyEmail}`, href: `mailto:${LEGAL_CONTACT.dpoEmail}` },
          { label: "Address", value: `${LEGAL_CONTACT.company}, ${LEGAL_CONTACT.grievanceOfficeAddress}` },
          { label: "Response Time", value: "We will acknowledge your request within 3 working days and respond fully within 30 days." },
        ],
      },
    ],
  },

  grievance: {
    id: "grievance",
    tabLabel: "Grievance Redressal Policy",
    title: "Grievance Redressal Policy",
    subtitle:
      "Mandated under Rule 3(1)(c) of the IT (Intermediary Guidelines and Digital Media Ethics Code) Rules 2021 and the Digital Personal Data Protection Act 2023",
    metaLine: `Effective Date: ${LEGAL_CONTACT.effectiveDate}  |  Governing Law: ${LEGAL_CONTACT.governingLaw}  |  Jurisdiction: ${LEGAL_CONTACT.jurisdiction}`,
    notice:
      "MeriJodi.com is committed to ensuring that every User complaint is acknowledged promptly and resolved fairly. This policy sets out the mechanism for filing grievances, the timelines for resolution, and the escalation pathway available to Users who are dissatisfied with the Company's response.",
    sections: [
      {
        heading: "1. Appointment and Contact Details of Grievance Officer",
        paragraphs: [
          "In compliance with Rule 3(1)(c) of the IT (Intermediary Guidelines and Digital Media Ethics Code) Rules 2021, the Company has appointed a Grievance Officer. The contact details are prominently displayed on the Platform and are reproduced below:",
        ],
        contactCard: [
          { label: "Name", value: LEGAL_CONTACT.grievanceOfficerName },
          { label: "Designation", value: `Grievance Officer — ${LEGAL_CONTACT.company}` },
          { label: "Email", value: LEGAL_CONTACT.grievanceEmail, href: `mailto:${LEGAL_CONTACT.grievanceEmail}` },
          { label: "Postal Address", value: LEGAL_CONTACT.grievanceOfficeAddress },
          { label: "Phone", value: `${LEGAL_CONTACT.legalPhoneDisplay} (available Monday to Saturday, 9 AM to 6 PM IST)`, href: LEGAL_CONTACT.legalPhoneHref },
          { label: "WhatsApp", value: `${LEGAL_CONTACT.legalPhoneDisplay} (for urgent complaints — fake profiles, harassment, fraud)` },
        ],
      },
      {
        heading: "2. Categories of Grievances",
        paragraphs: ["Users may file grievances in the following categories:"],
        subsections: [
          {
            title: "Category A — Urgent Safety and Fraud Complaints (7-day resolution target)",
            bullets: [
              "Fake or fraudulent Profile reported on the Platform.",
              "Harassment, sexual harassment, or threatening communications from another User.",
              "Financial fraud, scam, or deception perpetrated by a User through the Platform.",
              "Suspected minor using the Platform.",
              "Profile impersonating a known individual.",
              "Dowry demand or facilitation of dowry transaction through the Platform.",
            ],
          },
          {
            title: "Category B — Content and Profile Complaints (15-day resolution target)",
            bullets: [
              "Misleading or materially inaccurate Profile information.",
              "Obscene, offensive, or inappropriate Profile content or photographs.",
              "Unsolicited and harassing messages not rising to the level of Category A.",
              "Request to remove specific content from the Platform.",
              "Copyright infringement complaint.",
            ],
          },
          {
            title: "Category C — Account and Service Complaints (15-day resolution target)",
            bullets: [
              "Billing disputes, unauthorised charges, or refund requests.",
              "Account suspension or termination that the User believes is unjustified.",
              "Technical issues preventing access to paid features.",
              "Data access, correction, or deletion requests under the DPDP Act 2023.",
            ],
          },
          {
            title: "Category D — General Queries (30-day resolution target)",
            bullets: [
              "Questions about Terms of Use, Privacy Policy, or Platform features.",
              "Requests for information about Company policies.",
              "Suggestions for Platform improvement.",
            ],
          },
        ],
      },
      {
        heading: "3. How to Submit a Grievance",
        subsections: [
          {
            title: "3.1 Online (Preferred)",
            paragraphs: [
              "Submit your grievance through the 'Report / Grievance' button available on every Profile page, in the messaging interface, and through the 'Help & Support' section in Account Settings. Online submission is the fastest route and generates an automatic timestamped acknowledgement.",
            ],
          },
          {
            title: "3.2 By Email",
            paragraphs: [
              "Send your grievance to grievance@merijodi.com with the subject line: 'GRIEVANCE — [Your Registered Mobile Number] — [Category: A/B/C/D]'",
              "Please include: your registered name and mobile number; the nature of the complaint; the User ID or Profile link of the reported User (if applicable); supporting screenshots or documents; and your preferred contact method for follow-up.",
            ],
          },
          {
            title: "3.3 By Post",
            paragraphs: [
              "Written complaints may be sent to the Grievance Officer at the postal address listed in Clause 1. Please note that postal complaints will have longer processing times.",
            ],
          },
        ],
      },
      {
        heading: "4. Grievance Processing Timeline",
        paragraphs: [
          "The Company shall process all grievances in accordance with the following legally mandated timelines under the IT Rules 2021:",
        ],
        table: {
          headers: ["Action", "Timeline", "Method of Communication"],
          rows: [
            ["Acknowledgement of receipt", "Within 24 hours of receipt", "Automated email + SMS confirmation with unique Grievance ID"],
            ["Initial assessment and categorisation", "Within 48 hours", "Email notification of category assigned and expected resolution date"],
            ["Profile suspension (Category A)", "Within 24 hours of complaint", "Reported profile suspended pending investigation"],
            ["Resolution — Category A (Urgent)", "Within 7 calendar days", "Email with outcome, action taken, and any refund applicable"],
            ["Resolution — Category B and C", "Within 15 calendar days", "Email with detailed outcome and reasoning"],
            ["Resolution — Category D", "Within 30 calendar days", "Email response"],
            ["Removal of unlawful content (per Govt/Court order)", "Within 36 hours of order", "As mandated by Rule 3(1)(d) of IT Rules 2021"],
          ],
        },
      },
      {
        heading: "5. Investigation Procedure",
        paragraphs: ["Upon receipt of a grievance, the Grievance Officer will:"],
        bullets: [
          "Assign a unique Grievance ID and send an acknowledgement to the complainant.",
          "Assess the grievance and assign it to the appropriate category.",
          "For Category A complaints: immediately suspend the reported User's account pending investigation and notify the reported User of the complaint (without disclosing the complainant's identity).",
          "Gather relevant evidence including activity logs, IP records, messages (metadata), and identity verification records.",
          "Give the reported User a reasonable opportunity to respond to the complaint (typically 5 working days for non-urgent matters).",
          "Review all evidence and take one of the following actions: dismiss the complaint (with reasons), issue a formal warning to the reported User, temporarily suspend the reported User's account, permanently ban the reported User, remove specific content, and/or refer the matter to law enforcement where a cognisable offence appears to have been committed.",
          "Communicate the outcome and reasoning to the complainant in writing.",
        ],
      },
      {
        heading: "6. Law Enforcement Cooperation",
        paragraphs: ["The Company will cooperate fully with the police, Cyber Crime Cells, courts, and other competent authorities in India. In furtherance of this cooperation, the Company will:"],
        bullets: [
          "Provide IP address records, identity document details, login timestamps, and account activity logs upon receipt of a valid legal notice, FIR reference, or court order.",
          "Preserve digital evidence related to a reported offence for a minimum of 180 days upon request from a law enforcement authority.",
          "Assign a dedicated Law Enforcement Liaison contact for urgent criminal investigations.",
          "Provide a 24-hour emergency contact for cases involving imminent risk to safety: emergency@merijodi.com.",
          "Users who have been victimised through the Platform are encouraged to file a complaint with the Cyber Crime Cell of Telangana Police (cybercrime.gov.in) in addition to submitting a grievance to the Company.",
        ],
      },
      {
        heading: "7. Escalation Mechanism",
        subsections: [
          {
            title: "7.1 Internal Escalation",
            paragraphs: [
              "If you are unsatisfied with the resolution provided by the Grievance Officer, you may escalate your complaint to the Chief Executive Officer of MeriJodi Technologies Private Limited by email at ceo@merijodi.com within 30 days of receiving the Grievance Officer's decision.",
            ],
          },
          {
            title: "7.2 External Escalation — Grievance Appellate Committee (GAC)",
            paragraphs: [
              "If you remain dissatisfied after exhausting the internal escalation process, you have the right to appeal to the Grievance Appellate Committee (GAC) constituted by the Ministry of Electronics and Information Technology (MeitY) under the IT Rules 2021. Information about the GAC and how to file an appeal is available at: appeals.meity.gov.in.",
            ],
          },
          {
            title: "7.3 Data Protection Board of India",
            paragraphs: [
              "For grievances specifically related to violations of the Digital Personal Data Protection Act 2023 (e.g., data breach, refusal to honour data rights), you may file a complaint directly with the Data Protection Board of India after exhausting the Company's internal grievance mechanism.",
            ],
          },
          {
            title: "7.4 Consumer Disputes",
            paragraphs: [
              "For billing disputes and consumer complaints, you may approach the Consumer Disputes Redressal Commission at the District, State, or National level under the Consumer Protection Act 2019, or file a complaint through the National Consumer Helpline at 1800-11-4000 or consumerhelpline.gov.in.",
            ],
          },
        ],
      },
      {
        heading: "8. Anti-Victimisation Undertaking",
        paragraphs: [
          "The Company undertakes that no User who files a genuine, good-faith grievance shall face any adverse action, account suspension, or discrimination on account of having filed that grievance. Any employee of the Company found to have retaliated against a User for filing a complaint will be subject to disciplinary action.",
        ],
      },
      {
        heading: "9. Record-Keeping",
        paragraphs: [
          "The Company maintains timestamped records of all grievances received, actions taken, and resolutions communicated for a minimum period of 3 years. These records are available for inspection by competent authorities upon request.",
        ],
      },
      {
        heading: "10. Review of this Policy",
        paragraphs: [
          "This Grievance Redressal Policy will be reviewed and updated at minimum once every 12 months, or earlier if required by changes in applicable law. The current version and effective date are displayed on the Platform at all times.",
        ],
      },
    ],
  },
}
