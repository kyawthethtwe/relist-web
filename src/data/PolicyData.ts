export interface PolicySection {
  title: string;
  content: {
    heading: string;
    text: string | string[];
  }[];
}

export interface PolicyData {
  id: string;
  title: string;
  description: string;
  sections: PolicySection[];
}

export const policyData: PolicyData[] = [
  {
    id: "terms",
    title: "Terms of Service",
    description: "The rules and guidelines for using our platform",
    sections: [
      {
        title: "Acceptance of Terms",
        content: [
          {
            heading: "Agreement to Terms",
            text: "By accessing or using our platform, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.",
          },
          {
            heading: "Eligibility",
            text: "You must be at least 18 years old to use our services. By using our platform, you represent and warrant that you are at least 18 years of age and have the legal capacity to enter into a binding agreement.",
          },
        ],
      },
      {
        title: "User Accounts",
        content: [
          {
            heading: "Account Creation",
            text: "To use certain features of our platform, you must create an account. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate, current, and complete.",
          },
          {
            heading: "Account Security",
            text: "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account or any other breach of security.",
          },
          {
            heading: "Account Termination",
            text: "We reserve the right to suspend or terminate your account and access to our services at our sole discretion, without notice, for conduct that we believe violates these Terms of Service or is harmful to other users, us, or third parties, or for any other reason.",
          },
        ],
      },
      {
        title: "User Conduct",
        content: [
          {
            heading: "Prohibited Activities",
            text: [
              "You agree not to engage in any of the following prohibited activities:",
              "Violating any applicable laws or regulations",
              "Infringing on the intellectual property rights of others",
              "Posting or transmitting unauthorized commercial communications",
              "Uploading or transmitting viruses, malware, or other malicious code",
              "Collecting user information without their consent",
              "Impersonating another person or entity",
              "Interfering with the proper functioning of the platform",
            ],
          },
          {
            heading: "Content Guidelines",
            text: "You are solely responsible for the content you post on our platform. Content must not be illegal, deceptive, misleading, defamatory, obscene, or otherwise objectionable. We reserve the right to remove any content that violates these guidelines.",
          },
        ],
      },
      {
        title: "Intellectual Property",
        content: [
          {
            heading: "Platform Content",
            text: "Unless otherwise stated, we own or license all intellectual property rights in the platform and the material published on it. These works are protected by copyright laws and treaties around the world.",
          },
          {
            heading: "User Content",
            text: "By posting content on our platform, you grant us a non-exclusive, transferable, sub-licensable, royalty-free, worldwide license to use, modify, publicly display, and distribute such content on our platform.",
          },
        ],
      },
      {
        title: "Limitation of Liability",
        content: [
          {
            heading: "Disclaimer of Warranties",
            text: "Our platform is provided 'as is' and 'as available' without any warranties of any kind, either express or implied, including but not limited to the implied warranties of merchantability, fitness for a particular purpose, or non-infringement.",
          },
          {
            heading: "Limitation of Liability",
            text: "To the fullest extent permitted by applicable law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, use, or goodwill, arising out of or in connection with your use of our platform.",
          },
        ],
      },
      {
        title: "Changes to Terms",
        content: [
          {
            heading: "Modifications",
            text: "We reserve the right to modify these Terms of Service at any time. We will provide notice of significant changes by posting the updated terms on our platform with a new effective date. Your continued use of our platform after such changes constitutes your acceptance of the new terms.",
          },
        ],
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    description: "How we collect, use, and protect your personal information",
    sections: [
      {
        title: "Information We Collect",
        content: [
          {
            heading: "Personal Information",
            text: "We collect personal information that you voluntarily provide to us when you register on our platform, express interest in obtaining information about us or our products, or otherwise contact us. This information may include your name, email address, postal address, phone number, and payment information.",
          },
          {
            heading: "Automatically Collected Information",
            text: "When you visit our platform, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies that are installed on your device. Additionally, as you browse our platform, we collect information about the individual web pages that you view, what websites or search terms referred you to our platform, and information about how you interact with our platform.",
          },
        ],
      },
      {
        title: "How We Use Your Information",
        content: [
          {
            heading: "Provide and Maintain Our Platform",
            text: "We use the information we collect to provide, maintain, and improve our platform and to develop new services.",
          },
          {
            heading: "Process Transactions",
            text: "We use your information to process transactions and send you related information, including confirmations and receipts.",
          },
          {
            heading: "Send Administrative Information",
            text: "We may use your information to send you product, service, and new feature information and/or information about changes to our terms, conditions, and policies.",
          },
          {
            heading: "Marketing and Promotional Communications",
            text: "With your consent, we may use your information for marketing purposes, such as sending you promotional emails about new products, special offers, or other information which we think you may find interesting.",
          },
        ],
      },
      {
        title: "Information Sharing",
        content: [
          {
            heading: "Third-Party Service Providers",
            text: "We may share your information with third-party service providers who perform services on our behalf, such as payment processing, data analysis, email delivery, hosting services, customer service, and marketing assistance.",
          },
          {
            heading: "Business Transfers",
            text: "If we are involved in a merger, acquisition, or sale of all or a portion of our assets, your information may be transferred as part of that transaction.",
          },
          {
            heading: "Legal Requirements",
            text: "We may disclose your information where we are legally required to do so in order to comply with applicable law, governmental requests, a judicial proceeding, court order, or legal process.",
          },
        ],
      },
      {
        title: "Data Security",
        content: [
          {
            heading: "Security Measures",
            text: "We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, please also remember that we cannot guarantee that the internet itself is 100% secure.",
          },
        ],
      },
      {
        title: "Your Rights",
        content: [
          {
            heading: "Access and Update",
            text: "You have the right to access and update the personal information we hold about you. You can do this by accessing your account settings.",
          },
          {
            heading: "Data Deletion",
            text: "You have the right to request that we delete your personal information. Please note that in some cases, we may be legally required to retain certain information.",
          },
          {
            heading: "Opt-Out",
            text: "You can opt-out of receiving marketing communications from us by following the unsubscribe instructions included in our marketing communications.",
          },
        ],
      },
      {
        title: "Cookies Policy",
        content: [
          {
            heading: "What Are Cookies",
            text: "Cookies are small pieces of text sent to your web browser by a website you visit. They help that website remember information about your visit, like your preferred language and other settings.",
          },
          {
            heading: "How We Use Cookies",
            text: "We use cookies for various purposes, including to understand and save user preferences, keep track of advertisements, and compile aggregate data about site traffic and site interaction.",
          },
          {
            heading: "Your Choices",
            text: "Most web browsers allow you to control cookies through their settings preferences. However, if you limit the ability of websites to set cookies, you may worsen your overall user experience.",
          },
        ],
      },
    ],
  },
  {
    id: "refunds",
    title: "Cancellation & Refund Policy",
    description: "When you can cancel an order and how refunds work",
    sections: [
      {
        title: "Cancelling an Order",
        content: [
          {
            heading: "Before It's Dispatched",
            text: "You can cancel an order yourself until Relist dispatches it: open it in Purchases and choose Cancel order, or Cancel item to drop just one item from a larger order. Paid orders are dispatched at the next 11:00 (Bangkok time) after payment, so you have until then. What you paid for the cancelled items is refunded to your original payment method.",
          },
          {
            heading: "Unpaid Orders",
            text: "An order is held for 30 minutes while you pay. If you left checkout before paying, you can finish from Purchases with Complete payment, or cancel it there. If it isn't paid within the 30 minutes, it's cancelled automatically and the items go back on sale. You are not charged.",
          },
          {
            heading: "After It's Dispatched",
            text: "Once an item has been dispatched it can't be cancelled. After it's delivered you can return it instead; see Returns below.",
          },
        ],
      },
      {
        title: "Returns",
        content: [
          {
            heading: "Return Window",
            text: "You can return a delivered item within 7 days of delivery. Open the order in Purchases, choose Request return on the item and tell us why; a reason is required.",
          },
          {
            heading: "How Returns Work",
            text: "Delivery on Relist is simulated (it's a portfolio project), so there's nothing to post back. Your return is processed at the next daily run at 11:00 Bangkok time: the item is marked returned, what you paid for it is refunded to your card, and the listing goes back on sale. A return can't be withdrawn once requested.",
          },
        ],
      },
      {
        title: "Problems With an Order",
        content: [
          {
            heading: "Contacting Support",
            text: "If something is wrong with an order that a cancellation or return doesn't cover, contact our support team with your order number and, where it helps, photos.",
          },
          {
            heading: "How We Decide",
            text: "Our team reviews each case individually and decides whether a refund is due.",
          },
        ],
      },
      {
        title: "Refunds",
        content: [
          {
            heading: "Refund Method",
            text: "Refunds go back to the original payment method through Stripe. We don't offer store credit or exchanges.",
          },
          {
            heading: "Refund Amount",
            text: "A refund covers the full amount you paid for what is cancelled or returned: the whole order, or a single item.",
          },
          {
            heading: "Processing Time",
            text: "A cancellation is refunded straight away and a return at the next 11:00 run. It usually takes 5–10 business days for the money to appear, depending on your bank.",
          },
        ],
      },
    ],
  },
  {
    id: "shipping",
    title: "Shipping Policy",
    description: "How Relist's simulated delivery works, when orders arrive, and what it costs",
    sections: [
      {
        title: "How Delivery Works",
        content: [
          {
            heading: "A Simulated Service",
            text: "Relist is a portfolio project, so delivery is simulated: no parcel actually travels and there is no real courier. Every order still moves through the same stages, with dates and a tracking number, so the whole flow can be tried end to end.",
          },
          {
            heading: "Relist Delivery",
            text: "Relist handles delivery for every order. Sellers don't ship anything themselves.",
          },
        ],
      },
      {
        title: "Delivery Schedule",
        content: [
          {
            heading: "Dispatch",
            text: "Paid orders are dispatched at the next 11:00 (Bangkok time) after payment. Each item gets a Relist Delivery tracking number when it's dispatched.",
          },
          {
            heading: "Delivery",
            text: "Dispatched items are delivered at 11:00 the next day. An order paid on Monday afternoon is dispatched on Tuesday at 11:00 and delivered on Wednesday at 11:00.",
          },
          {
            heading: "Orders on Hold",
            text: "An order with an open payment dispute is held and skips the daily run until the dispute is resolved.",
          },
        ],
      },
      {
        title: "Cost and Coverage",
        content: [
          {
            heading: "Delivery Cost",
            text: "Delivery is free. Your order total is the price of the items, with no rate tiers or size and weight charges.",
          },
          {
            heading: "Where We Deliver",
            text: "Orders go to the address you give at checkout, which can't be changed once the order is placed. There is no international shipping, so there are no customs or import duties.",
          },
        ],
      },
      {
        title: "Tracking",
        content: [
          {
            heading: "Following an Order",
            text: "The tracking number and each item's progress, with dates, are shown on the order in Purchases. Sellers see the same progress on the sale.",
          },
        ],
      },
      {
        title: "After Delivery",
        content: [
          {
            heading: "Returns",
            text: "If a delivered item isn't right, you can return it within 7 days of delivery from Purchases. See the Cancellation & Refund Policy for how returns are refunded.",
          },
        ],
      },
    ],
  },
  {
    id: "seller",
    title: "Seller Guidelines",
    description: "Rules and best practices for selling on our platform",
    sections: [
      {
        title: "Seller Eligibility",
        content: [
          {
            heading: "Account Requirements",
            text: "To sell on Relist you need an account with a valid email address. Depending on your location and the volume of sales, you may also be required to provide additional information for tax purposes.",
          },
          {
            heading: "Seller Performance Standards",
            text: "We expect sellers to maintain high standards of customer service, including prompt communication and accurate item descriptions. Sellers who consistently fail to meet these standards may have their selling privileges restricted or revoked.",
          },
        ],
      },
      {
        title: "Listing Guidelines",
        content: [
          {
            heading: "Prohibited Items",
            text: [
              "The following items are prohibited from being listed on our platform:",
              "Illegal items or services",
              "Counterfeit or replica items",
              "Hazardous materials",
              "Recalled items",
              "Weapons and ammunition",
              "Adult content or services",
              "Prescription drugs or medical devices",
              "Personal information",
              "Items that infringe on intellectual property rights",
            ],
          },
          {
            heading: "Item Condition",
            text: "You must accurately describe the condition of your items using our condition categories: New, Like New, Very Good, Good, Acceptable, or For Parts/Not Working. Misrepresenting the condition of an item may result in returns, refunds, and potential account restrictions.",
          },
          {
            heading: "Listing Content",
            text: "Listings must include clear, accurate descriptions, high-quality photos from multiple angles, appropriate categorization, and reasonable pricing. Misleading titles, descriptions, or images are not permitted.",
          },
        ],
      },
      {
        title: "Pricing and Fees",
        content: [
          {
            heading: "Setting Prices",
            text: "You have full control over the pricing of your items, but prices must be reasonable and competitive. Artificially inflating prices to compensate for our fees is discouraged and may affect your sales performance.",
          },
          {
            heading: "Platform Fees",
            text: "Relist keeps a commission of 5% of the sale price of each item sold. It is deducted from your payout. There are no listing fees or monthly subscription fees.",
          },
          {
            heading: "Card Processing",
            text: "There is no separate card-processing fee for sellers; it is covered by the commission.",
          },
        ],
      },
      {
        title: "Delivery",
        content: [
          {
            heading: "Relist Handles Delivery",
            text: "You don't ship anything yourself. Delivery on Relist is simulated (it's a portfolio project): paid orders are dispatched at the next 11:00 (Bangkok time) after payment and delivered at 11:00 the next day.",
          },
          {
            heading: "Tracking",
            text: "Relist Delivery generates a tracking number when each item is dispatched. You and the buyer can follow its progress on the order.",
          },
          {
            heading: "Cancellations",
            text: "Until an item is dispatched, the buyer can cancel it for a full refund, and your listing goes back on sale.",
          },
        ],
      },
      {
        title: "Customer Service",
        content: [
          {
            heading: "Communication",
            text: "You must respond to buyer inquiries within 24 hours. Prompt, professional communication is essential for maintaining a positive seller rating.",
          },
          {
            heading: "Returns and Refunds",
            text: "A buyer can cancel an item before it's dispatched, or return it within 7 days of delivery. Either way they're refunded in full and your listing goes back on sale; a return is completed at the next 11:00 run. Any other refund is decided by Relist's support team, who may contact you about the order.",
          },
          {
            heading: "Order Problems",
            text: "If a buyer reports a problem with an order, our support team reviews the case and makes the final decision on any refund, based on our policies and the evidence provided.",
          },
        ],
      },
      {
        title: "Seller Protection",
        content: [
          {
            heading: "Fraud Prevention",
            text: "We have systems in place to detect and prevent fraudulent buyer activity. If you suspect a buyer is engaging in fraud, report it to our support team immediately.",
          },
          {
            heading: "Payouts",
            text: "Payouts are simulated (Relist is a portfolio project), so no money is actually transferred. Your payout, the sale price minus the 5% commission, is released at the daily 11:00 (Bangkok time) run once the item's 7-day return window has closed. Items that are returned or refunded earn no payout.",
          },
        ],
      },
    ],
  },
];
