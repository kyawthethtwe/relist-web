export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  category: string;
  icon: string;
  items: FaqItem[];
}

export const faqData: FaqCategory[] = [
  {
    category: "Buying",
    icon: "shopping-cart",
    items: [
      {
        question: "How do I purchase an item?",
        answer:
          "To purchase an item, open the product page, click 'Add to Cart', and proceed to checkout. You pay by card through Stripe; any other methods available to you are shown at checkout.",
      },
      {
        question: "Can I make an offer on an item?",
        answer:
          "Yes, on many items you can make an offer to the seller. Look for the 'Make an Offer' button on the product page. The seller can then accept, decline, or counter your offer.",
      },
      {
        question: "How can I be sure the item is as described?",
        answer:
          "Sellers must describe their items accurately and show real photos, including the item's condition grade. If an item arrives different from its description, you can return it within 7 days of delivery for a full refund.",
      },
      {
        question: "What if the item I receive is damaged or not as described?",
        answer:
          "Return it: within 7 days of delivery, open the order in Purchases, choose Request return on the item and say what's wrong. After the 7 days, contact our support team with your order number and photos; we review each case individually.",
      },
      {
        question: "How do returns work?",
        answer:
          "You can return a delivered item within 7 days of delivery from Purchases; a short reason is required. Delivery on Relist is simulated, so there's nothing to post back: at the next daily run at 11:00 Bangkok time the item is marked returned, what you paid for it is refunded to your card, and the listing goes back on sale.",
      },
      {
        question: "Can I cancel my order?",
        answer:
          "Yes, until it's dispatched. Paid orders are dispatched at the next 11:00 (Bangkok time) after payment; until then, open the order in Purchases and choose Cancel order, or Cancel item to cancel one item from a larger order, and what you paid for it is refunded to your card. Once an item has been dispatched it can't be cancelled, but after delivery you can return it within 7 days.",
      },
    ],
  },
  {
    category: "Selling",
    icon: "tag",
    items: [
      {
        question: "How do I list an item for sale?",
        answer:
          "To list an item, click on the 'Sell' button in the navigation bar, then fill out the listing form with details about your item including title, description, condition, price, and photos. Once submitted, your listing will be reviewed and published.",
      },
      {
        question: "What fees are associated with selling?",
        answer:
          "Relist keeps a 5% commission on the sale price of each item you sell. There are no listing fees, no subscription fees and no separate card-processing fee for sellers.",
      },
      {
        question: "How do I price my items?",
        answer:
          "We recommend researching similar items on our platform to get an idea of market value. Consider factors like the item's condition, original retail price, age, and demand. You can also use our 'Price Suggestion' tool for guidance.",
      },
      {
        question: "How do I ship items to buyers?",
        answer:
          "You don't: Relist handles delivery for every order. On this portfolio site delivery is simulated. Paid orders are dispatched at the next 11:00 (Bangkok time) after payment, with a generated tracking number, and delivered at 11:00 the next day. You can follow each item on the sale in your dashboard.",
      },
      {
        question: "When do I get paid for my sales?",
        answer:
          "Relist arranges your payout, minus the 5% commission, after the order has been delivered. Your sales dashboard shows the amount you'll receive for each sale; returned or refunded items earn nothing.",
      },
    ],
  },
  {
    category: "Payments",
    icon: "credit-card",
    items: [
      {
        question: "What payment methods are accepted?",
        answer:
          "Payments are processed by Stripe. You can pay by credit or debit card, and checkout shows any other methods Stripe offers for your account and region.",
      },
      {
        question: "Is it safe to use my credit card on your platform?",
        answer:
          "Yes. Your card details are entered into Stripe's secure payment form and go straight to Stripe; they never reach or get stored on Relist's servers.",
      },
      {
        question: "Can I use multiple payment methods for a single purchase?",
        answer: "No, each order is paid with a single payment method.",
      },
      {
        question: "When am I charged for my purchase?",
        answer:
          "You're charged when you pay at checkout. If you cancel before the order is dispatched, or return an item after delivery, what you paid for it is refunded to your card; refunds usually take 5–10 business days to appear.",
      },
      {
        question: "Do you offer installment payment options?",
        answer: "Not at the moment. Each order is paid in full at checkout.",
      },
    ],
  },
  {
    category: "Shipping",
    icon: "truck",
    items: [
      {
        question: "How much does shipping cost?",
        answer: "Nothing. Delivery is free, so your order total is just the price of the items.",
      },
      {
        question: "How long will it take to receive my order?",
        answer:
          "Paid orders are dispatched at the next 11:00 (Bangkok time) after payment and delivered at 11:00 the next day, so an order paid on Monday afternoon arrives on Wednesday. Delivery is simulated on this portfolio site: no parcel actually travels.",
      },
      {
        question: "Do you ship internationally?",
        answer:
          "No. Orders go to the address you give at checkout, and because delivery is simulated there are no shipping zones, rates or customs duties.",
      },
      {
        question: "Can I track my order?",
        answer:
          "Yes. When an item is dispatched it gets a Relist Delivery tracking number, such as RLX-3F9A1C2B7D. The order in Purchases shows it, along with each stage and its date.",
      },
      {
        question: "What if my package is lost or stolen?",
        answer:
          "Delivery is simulated, so a parcel can't go missing. If something is wrong with a delivered item, return it within 7 days from Purchases, or contact our support team with your order number.",
      },
    ],
  },
  {
    category: "Account & Security",
    icon: "shield",
    items: [
      {
        question: "How do I create an account?",
        answer:
          "Click the 'Sign Up' button in the top right corner of the homepage. You can register using your email address, or through Google, Facebook, or Apple accounts. Follow the prompts to complete your profile setup.",
      },
      {
        question: "How can I reset my password?",
        answer:
          "Click on 'Login', then select 'Forgot Password'. Enter the email address associated with your account, and we'll send you a password reset link. For security reasons, this link expires after 24 hours.",
      },
      {
        question: "How is my personal information protected?",
        answer:
          "We use industry-standard encryption and security measures to protect your data. We never share your personal information with third parties without your consent. For more details, please review our Privacy Policy.",
      },
      {
        question: "Can I have multiple accounts?",
        answer:
          "Our terms of service allow one account per person. Multiple accounts may be flagged and suspended. If you need to manage both personal and business sales, please contact our support team for assistance.",
      },
      {
        question: "How do I delete my account?",
        answer:
          "To delete your account, go to Account Settings, scroll to the bottom, and click 'Delete Account'. Note that this action is permanent and will remove all your data, including listing history and reviews.",
      },
    ],
  },
];
