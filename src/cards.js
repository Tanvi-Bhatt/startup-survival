/*
 * Startup Survival – card deck
 * ------------------------------------------------------------
 * Every card is one monthly decision.
 *   who / role / emoji : the character who brings the decision
 *   text               : the situation
 *   left / right       : the two choices
 *       label : button text
 *       fx    : changes to the meters (cash, team, customers, investors)
 *       set   : (optional) flag that unlocks follow-up cards
 *       end   : (optional) ends the game with a special ending
 *   requires : (optional) flag needed before this card can appear
 *   minMonth : (optional) earliest month the card can appear
 *
 * To add a card, copy one block and change the text and numbers.
 */
(function (root) {
  "use strict";

  const CARDS = [
    {
      id: "rewrite",
      who: "Aino", role: "Co-founder & CTO", emoji: "👩‍💻",
      text: "We should rewrite the whole app with a new framework. It will take two months, but the code will be so much nicer.",
      left:  { label: "No, ship features", fx: { team: -15, customers: 15 } },
      right: { label: "Do the rewrite",     fx: { team: 15, customers: -15, cash: -5 } }
    },
    {
      id: "angel",
      who: "Mikko", role: "Angel investor", emoji: "🧔",
      text: "I like your energy. I'll invest €50,000 – for 30% of the company.",
      left:  { label: "Too expensive", fx: { investors: -15, team: 10 } },
      right: { label: "Deal!",         fx: { cash: 30, investors: 15, team: -5 } }
    },
    {
      id: "tiktok",
      who: "Jussi", role: "Marketing intern", emoji: "🧑‍🎓",
      text: "Can I post our product on TikTok? I made a little dance about our login page.",
      left:  { label: "Absolutely not", fx: { team: -5, investors: 10 } },
      right: { label: "Go viral!",      fx: { customers: 25, investors: -5 } }
    },
    {
      id: "vat",
      who: "Seija", role: "Accountant", emoji: "🧮",
      text: "The VAT payment is due this week. Pay it all now or ask the tax office for a payment plan?",
      left:  { label: "Payment plan", fx: { cash: 10, investors: -15 } },
      right: { label: "Pay it now",   fx: { cash: -20, investors: 10 } }
    },
    {
      id: "bigclient",
      who: "Lena", role: "Head of IT, big retail chain", emoji: "👩‍💼",
      text: "We'll sign a one-year contract – if you build a custom feature only for us.",
      left:  { label: "Stay focused", fx: { customers: -15, team: 10 } },
      right: { label: "Sign it",      fx: { cash: 30, team: -20 }, set: "customClient" }
    },
    {
      id: "bigclient_followup",
      requires: "customClient",
      who: "Lena", role: "Head of IT, big retail chain", emoji: "👩‍💼",
      text: "The custom feature keeps breaking. Fix it this weekend or we cancel the contract.",
      left:  { label: "Let them leave",  fx: { cash: -20, team: 15 } },
      right: { label: "Weekend crunch", fx: { team: -20, customers: 10 } }
    },
    {
      id: "grant",
      who: "Business Finland", role: "Funding advisor", emoji: "🏛️",
      text: "You could apply for a €30,000 innovation grant. The application is 40 pages long.",
      left:  { label: "No time",     fx: { team: 10, investors: -5 } },
      right: { label: "Apply",       fx: { cash: 25, team: -15 } }
    },
    {
      id: "fourday",
      who: "The team", role: "All employees", emoji: "👥",
      text: "Everyone is asking for a 4-day work week. Other startups are doing it.",
      left:  { label: "No way",  fx: { team: -20, customers: 10 } },
      right: { label: "Try it",  fx: { team: 25, customers: -15 } }
    },
    {
      id: "copycat",
      who: "Viktor", role: "CEO of a bigger competitor", emoji: "🦈",
      text: "We just copied your main feature. And we're 50% cheaper. Good luck!",
      left:  { label: "Ignore them", fx: { customers: -15, investors: -5 } },
      right: { label: "Price war",   fx: { cash: -20, customers: 15 } }
    },
    {
      id: "interview",
      who: "Kaisa", role: "Tech journalist", emoji: "📰",
      text: "I'm writing a story about young Finnish startups. Can I interview you?",
      left:  { label: "Decline",   fx: { investors: -5, team: 10 } },
      right: { label: "Sure!",     fx: { customers: 15, investors: 10, team: -5 } }
    },
    {
      id: "slush",
      who: "Event sales", role: "Slush startup conference", emoji: "🎟️",
      text: "A booth at Slush costs €8,000. Every investor in the Nordics will be there.",
      left:  { label: "Skip it",    fx: { investors: -15, cash: 10 } },
      right: { label: "Book a booth", fx: { cash: -20, investors: 25 } }
    },
    {
      id: "rent",
      who: "Landlord", role: "Office in Kallio", emoji: "🏢",
      text: "From next month, your office rent goes up by 30%.",
      left:  { label: "Go fully remote", fx: { cash: 15, team: -15 } },
      right: { label: "Pay it",          fx: { cash: -15, team: 10 } }
    },
    {
      id: "outage",
      who: "Aino", role: "Co-founder & CTO", emoji: "👩‍💻",
      text: "Server outage! Nobody can log in. Quick patch now, or take the app offline for a day and fix it properly?",
      left:  { label: "Quick patch",  fx: { customers: 10, team: -15 } },
      right: { label: "Fix properly", fx: { customers: -20, team: 10, investors: 10 } }
    },
    {
      id: "ads",
      who: "Mikko", role: "Angel investor", emoji: "🧔",
      text: "Growth is too slow. Spend €20,000 on ads this quarter?",
      left:  { label: "Grow organically", fx: { investors: -20, cash: 10 } },
      right: { label: "Buy ads",          fx: { cash: -20, customers: 25, investors: 10 } }
    },
    {
      id: "mom",
      who: "Mom", role: "Calling from Tampere", emoji: "👵",
      text: "Are you eating properly? Come home for the weekend, I'm making karjalanpiirakat.",
      left:  { label: "Work all weekend", fx: { customers: 10, team: -5 } },
      right: { label: "Go home and rest", fx: { team: 15, customers: -5 } }
    },
    {
      id: "seniordev",
      who: "Antti", role: "Senior developer (candidate)", emoji: "🧑‍🔧",
      text: "I can join your team. My salary request is €7,000 a month.",
      left:  { label: "Too much", fx: { team: -15, cash: 10 } },
      right: { label: "Hire him", fx: { cash: -20, team: 25 }, set: "seniorDev" }
    },
    {
      id: "aifeature",
      requires: "seniorDev",
      who: "Antti", role: "Senior developer", emoji: "🧑‍🔧",
      text: "Investors keep asking about AI. I could build an AI assistant into the app in a month.",
      left:  { label: "Not now",     fx: { investors: -15, team: 10 } },
      right: { label: "Build it",    fx: { investors: 25, cash: -5, team: -5 } }
    },
    {
      id: "support",
      who: "Customer support", role: "Shared inbox", emoji: "📬",
      text: "There are 300 unanswered support emails. Customers are getting angry.",
      left:  { label: "Add a chatbot",           fx: { cash: -5, customers: -15 } },
      right: { label: "Everyone answers today", fx: { team: -15, customers: 25 } }
    },
    {
      id: "leak",
      who: "Unknown researcher", role: "Security email", emoji: "🕵️",
      text: "I found a data leak in your app. Will you disclose it publicly?",
      left:  { label: "Keep it quiet",    fx: { customers: 10, investors: 10 }, set: "hidLeak" },
      right: { label: "Disclose and fix", fx: { customers: -15, investors: -5, team: 10 } }
    },
    {
      id: "leak_followup",
      requires: "hidLeak",
      who: "Kaisa", role: "Tech journalist", emoji: "📰",
      text: "I heard about a data leak you never reported. Any comment before I publish?",
      left:  { label: "No comment",          fx: { customers: -30, investors: -15 } },
      right: { label: "Apologise publicly",  fx: { customers: -15, team: -5 } }
    },
    {
      id: "sauna",
      who: "The team", role: "All employees", emoji: "🧖",
      text: "Can we have a sauna evening on Friday? Company pays the drinks and snacks.",
      left:  { label: "No budget", fx: { team: -15, cash: 10 } },
      right: { label: "Sauna!",    fx: { cash: -5, team: 15 } }
    },
    {
      id: "acquire",
      minMonth: 12,
      who: "MegaCorp", role: "Corporate development", emoji: "💼",
      text: "We'd like to acquire your startup for €2 million. You would become one of our departments.",
      left:  { label: "Not for sale", fx: { investors: -15, team: 15 } },
      right: { label: "Sell!",         fx: { cash: 45 }, end: "acquired" }
    },
    {
      id: "influencer",
      who: "Nella", role: "Lifestyle influencer", emoji: "🤳",
      text: "I'll promote your app to my 200k followers for €3,000.",
      left:  { label: "No thanks", fx: { customers: -5, cash: 10 } },
      right: { label: "Deal",      fx: { cash: -15, customers: 15 } }
    },
    {
      id: "burnout",
      who: "Aino", role: "Co-founder & CTO", emoji: "👩‍💻",
      text: "I'm burning out. I need two weeks completely offline.",
      left:  { label: "Not now",       fx: { team: -20, customers: 10 } },
      right: { label: "Take the time", fx: { team: 15, customers: -5 } }
    },
    {
      id: "loan",
      who: "Bank advisor", role: "Local bank", emoji: "🏦",
      text: "We can offer you a €40,000 loan at 8% interest.",
      left:  { label: "No debt",    fx: { investors: 10, cash: -5 } },
      right: { label: "Take the loan", fx: { cash: 30, investors: -15 } }
    },
    {
      id: "students",
      who: "Emilia", role: "University student", emoji: "🎒",
      text: "I love your app, but it's way too expensive for students.",
      left:  { label: "Keep prices",      fx: { cash: 15, customers: -15 } },
      right: { label: "Student discount", fx: { cash: -5, customers: 25 } }
    },
    {
      id: "deleted",
      who: "Jussi", role: "Marketing intern", emoji: "🧑‍🎓",
      text: "Um… I accidentally deleted the customer database. There is a backup… from last month.",
      left:  { label: "Fire Jussi",         fx: { team: -15, customers: -5 } },
      right: { label: "Restore, move on",   fx: { customers: -15, team: 10 } }
    },
    {
      id: "boardseat",
      who: "Mikko", role: "Angel investor", emoji: "🧔",
      text: "Let's raise a bigger round together. In return, I want a seat on the board.",
      left:  { label: "Keep control",   fx: { investors: -20, team: 10 } },
      right: { label: "Give the seat",  fx: { cash: 30, investors: 25, team: -15 } }
    },
    {
      id: "poach",
      who: "Laura", role: "Engineer at a competitor", emoji: "👩‍🔬",
      text: "I want to switch to your startup – and I can bring two colleagues with me.",
      left:  { label: "Too risky",     fx: { team: -5, cash: 10 } },
      right: { label: "Hire them all", fx: { team: 25, cash: -20 } }
    },
    {
      id: "gdpr",
      who: "Legal advisor", role: "Law firm", emoji: "⚖️",
      text: "New EU rules: you must update your privacy policy and consent flow this month.",
      left:  { label: "Do it later", fx: { investors: -15, customers: -5 } },
      right: { label: "Do it now",   fx: { team: -15, customers: 10 } }
    },
    {
      id: "sweden",
      who: "Aino", role: "Co-founder & CTO", emoji: "👩‍💻",
      text: "Should we launch in Sweden next? Translation and marketing will cost a lot.",
      left:  { label: "Finland first", fx: { investors: -15, team: 10 } },
      right: { label: "Expand!",       fx: { cash: -20, customers: 15, investors: 15 } }
    },
    {
      id: "coffee",
      who: "The team", role: "All employees", emoji: "☕",
      text: "The coffee machine broke. In Finland, this is an emergency.",
      left:  { label: "Drink tea",           fx: { team: -15, cash: 10 } },
      right: { label: "Buy a fancy machine", fx: { cash: -5, team: 15 } }
    },
    {
      id: "hackathon",
      who: "Hackathon team", role: "Student hackathon", emoji: "🛠️",
      text: "Would you sponsor our weekend hackathon? You'd meet 1,000 young developers.",
      left:  { label: "Pass",    fx: { team: -5, cash: 10 } },
      right: { label: "Sponsor", fx: { cash: -15, team: 15, investors: 10 } }
    },
    {
      id: "pivot",
      who: "Data analyst", role: "Freelancer", emoji: "📊",
      text: "Data shows users only really use one small feature. Pivot the company around it?",
      left:  { label: "Stay the course", fx: { investors: -15, team: 10 } },
      right: { label: "Pivot",           fx: { customers: -20, investors: 25, team: -5 } }
    },
    {
      id: "review",
      who: "App store", role: "Review notification", emoji: "⭐",
      text: "A 1-star review is trending: “Worst app I have ever used.”",
      left:  { label: "Ignore it",       fx: { customers: -15, team: 10 } },
      right: { label: "Reply personally", fx: { customers: 15, team: -5 } }
    },
    {
      id: "salary",
      who: "Mikko", role: "Angel investor", emoji: "🧔",
      text: "Other founders pay themselves nothing. You take €3,000 a month. Cut it?",
      left:  { label: "Keep my salary", fx: { investors: -15, team: 10 } },
      right: { label: "Cut it to zero", fx: { cash: 15, investors: 15, team: -15 } }
    },
    {
      id: "trial",
      who: "Growth consultant", role: "Freelancer", emoji: "📈",
      text: "Offer a 30-day free trial. Conversion will go up – but so will your server costs.",
      left:  { label: "No free lunch", fx: { cash: 15, customers: -15 } },
      right: { label: "Free trial",    fx: { customers: 25, cash: -15 } }
    },
    {
      id: "salesperson",
      who: "Sofia", role: "Your best salesperson", emoji: "💃",
      text: "A big tech company offered me double my salary. Can you match it?",
      left:  { label: "Let her go",    fx: { customers: -15, cash: 15 } },
      right: { label: "Counter-offer", fx: { cash: -20, team: 15 } }
    },
    {
      id: "office_dog",
      who: "Aino", role: "Co-founder & CTO", emoji: "🐕",
      text: "Can I bring my dog to the office every day? Half the team is allergic.",
      left:  { label: "No dogs",   fx: { team: 10, investors: -5 } },
      right: { label: "Yes!",      fx: { team: -15, customers: 10 } }
    },
    {
      id: "award",
      minMonth: 6,
      who: "Startup awards", role: "Jury", emoji: "🏆",
      text: "You're nominated for “Startup of the Year”. Attending the gala costs a full week of work.",
      left:  { label: "Stay and work", fx: { customers: 10, investors: -15 } },
      right: { label: "Go to the gala", fx: { investors: 25, team: -5, customers: -5 } }
    },
    {
      id: "partnership",
      who: "Telecom company", role: "Partnerships manager", emoji: "📡",
      text: "We want to pre-install your app on our phones. We take 40% of the revenue.",
      left:  { label: "Too greedy", fx: { customers: -5, cash: 10 } },
      right: { label: "Partner up", fx: { customers: 30, cash: -15, team: -5 } }
    },
    {
      id: "summer",
      who: "The team", role: "All employees", emoji: "🌞",
      text: "It's July. Everyone in Finland is at their summer cottage. Close the office for four weeks?",
      left:  { label: "Keep working",  fx: { team: -20, customers: 15 } },
      right: { label: "Kesäloma!",     fx: { team: 25, customers: -15, cash: 10 } }
    }
  ];

  root.STARTUP_CARDS = CARDS;
})(typeof window !== "undefined" ? window : globalThis);
