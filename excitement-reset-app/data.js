const STEPS = [
  {
    n: 1, name: "Pause & Realign", short: "Pause & Realign",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    daily: "Five quiet minutes. What is draining you right now?",
    prompt: "What's draining me?",
    examples: ["Back-to-back meetings with no room to breathe", "Scrolling my phone late at night", "Saying yes to things I don't want to do", "A decision I keep putting off"],
    actions: [
      "Schedule uninterrupted reflection time.",
      "Review your life honestly.",
      "Identify what's draining you.",
      "Decide what must change."
    ],
    tip: { insight: "Clarity comes from stillness.", mistake: "Staying busy to avoid truth.", shortcut: "90-minute weekly reset." }
  },
  {
    n: 2, name: "Reconnect With Joy", short: "Reconnect With Joy",
    icon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    daily: "Do one thing that makes you feel alive, however small.",
    prompt: "What gave me joy today?",
    examples: ["A slow coffee in the sun", "Ten minutes on my guitar", "A walk with no destination", "Laughing with a friend"],
    actions: [
      "List what makes you feel alive.",
      "Revisit hobbies and curiosities.",
      "Do one joy-filled activity weekly.",
      "Notice energy, not just outcome."
    ],
    tip: { insight: "Joy is data, not a luxury.", mistake: "Dismissing small joys.", shortcut: "Schedule joy like work." }
  },
  {
    n: 3, name: "Choose Your Direction", short: "Choose Direction",
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    daily: "Make one choice that points toward your North Star.",
    prompt: "The choice I made toward my direction:",
    examples: ["Said no to a meeting that didn't matter", "Spent the morning on my main project", "Booked time with someone I love", "Turned down a shiny distraction"],
    actions: [
      "Define your North Star.",
      "Choose 3\u20135 core life priorities.",
      "Align choices to that direction.",
      "Say no to misaligned opportunities."
    ],
    tip: { insight: "Direction > motivation.", mistake: "Too many directions.", shortcut: "One page. One direction." }
  },
  {
    n: 4, name: "Design Your Life On Purpose", short: "Design On Purpose",
    icon: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 9h6M9 13h6"/>',
    daily: "Protect one block of time for what matters.",
    prompt: "The block I protected:",
    examples: ["6:30 to 7:30am: exercise, phone off", "Two focused hours before email", "Friday evening: no work", "A 20-minute walk at lunch"],
    actions: [
      "Define your ideal life blueprint.",
      "Set clear goals in each area.",
      "Create routines that support it.",
      "Protect your time and energy."
    ],
    tip: { insight: "A plan creates freedom.", mistake: "Overplanning perfection.", shortcut: "Progress over perfect." }
  },
  {
    n: 5, name: "Take Bold, Consistent Action", short: "Bold, Consistent Action",
    icon: '<path d="M3 20h5v-4h5v-4h5V8h3"/><path d="M21 8V3"/>',
    daily: "Pick the next smallest step. Do it today.",
    prompt: "My smallest step today:",
    examples: ["Write one paragraph", "Book the appointment", "Take a ten-minute walk", "Send the email I've been avoiding"],
    actions: [
      "Identify the next smallest step.",
      "Do it today.",
      "Build daily habits that compound.",
      "Track consistency, not intensity."
    ],
    tip: { insight: "Momentum comes from motion.", mistake: "Waiting for motivation.", shortcut: "1% better every day." }
  },
  {
    n: 6, name: "Measure What Matters", short: "Measure What Matters",
    icon: '<path d="M4 20V10M10 20V5M16 20v-7M22 20H2"/>',
    daily: "Name one win. Do your weekly check-in on the Week tab.",
    prompt: "Today's win:",
    examples: ["Kept my promise to exercise", "Did the hard task first", "Had a real conversation", "Went to bed on time"],
    actions: [
      "Define your key life metrics.",
      "Review weekly.",
      "Celebrate wins.",
      "Adjust what isn't working."
    ],
    tip: { insight: "What gets measured grows.", mistake: "Tracking vanity metrics.", shortcut: "3\u20135 metrics max." }
  },
  {
    n: 7, name: "Evolve & Keep It Alive", short: "Evolve & Keep It Alive",
    icon: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/>',
    daily: "What did you learn today? What will you adapt?",
    prompt: "What I learned:",
    examples: ["I need a break before 3pm, not after", "Small steps beat big plans", "Mornings are my best thinking time", "I do more when I say no more"],
    actions: [
      "Reflect monthly.",
      "Learn and adapt.",
      "Upgrade your systems.",
      "Keep raising your standards."
    ],
    tip: { insight: "Growth is a lifestyle.", mistake: "Set it and forget it.", shortcut: "Monthly life review." }
  }
];

const AREAS = [
  { key: "health", label: "Health" },
  { key: "growth", label: "Growth" },
  { key: "relationships", label: "Relationships" },
  { key: "experiences", label: "Experiences" },
  { key: "meaning", label: "Meaning" }
];

const DESIGN_AREAS = [
  { key: "health", label: "Health" },
  { key: "work", label: "Work" },
  { key: "relationships", label: "Relationships" },
  { key: "growth", label: "Growth" },
  { key: "experience", label: "Experience" }
];

const QUOTES = [
  "Small steps. Big change.",
  "Progress over perfect.",
  "Direction beats motivation.",
  "Joy is data, not a luxury.",
  "1% better every day.",
  "Momentum comes from motion.",
  "One page. One direction."
];
