// lib/data/onboarding-content.ts — New Believer Path teaching content.
//
// ⚠️ PASTORAL REVIEW REQUESTED: this content was written for the app in plain
// language, aligned with mainstream Adventist teaching and anchored to KJV
// texts (public domain). It is a gentle introduction, not official church
// wording — the pastoral review board should confirm before public launch
// (PRD §6, §9). Stage keys match app/data/onboarding_stages.py.

export interface StagePoint {
  title: string;
  body: string;
}
export interface StageVerse {
  ref: string;
  text: string;
}
export interface StageContent {
  key: string;
  stageId: number;
  title: string;
  intro: string;
  points: StagePoint[];
  verses: StageVerse[];
  questions: string[];
}

export const STAGE_CONTENT: StageContent[] = [
  {
    key: "welcome-orientation",
    stageId: 1,
    title: "Welcome & Orientation",
    intro:
      "Welcome — we're glad you're here. The Seventh-day Adventist Church is a worldwide family of Christians, over 20 million strong, found in nearly every country on earth. This short journey will walk you gently through what Adventists believe and why.",
    points: [
      { title: "A people of the Book", body: "Adventists are Protestant Christians who take the Bible as their guide for faith and life. Everything in this journey will point you back to Scripture." },
      { title: "'Adventist' means hope", body: "The name comes from the 'advent' — the return of Jesus. Adventists live in joyful expectation that Christ is coming again." },
      { title: "'Seventh-day' means rest", body: "Adventists keep the seventh day, Saturday, as the Bible Sabbath — a weekly day of rest and worship you'll learn more about in stage five." },
    ],
    verses: [
      { ref: "Jeremiah 29:11", text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end." },
      { ref: "Matthew 11:28", text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest." },
    ],
    questions: [
      "What drew you to begin exploring the Adventist faith?",
      "What is one question you hope this journey will answer?",
      "What does 'hope' mean to you right now?",
    ],
  },
  {
    key: "bible-foundation",
    stageId: 2,
    title: "The Bible — Our Foundation",
    intro:
      "Everything Adventists believe stands on one foundation: the Bible. We believe Scripture is the inspired Word of God — trustworthy, life-giving, and able to be understood by ordinary people who read it prayerfully.",
    points: [
      { title: "Sola Scriptura", body: "A Latin phrase meaning 'Scripture alone.' The Bible is the final measure for every teaching. Any belief — including everything in this journey — should be tested against it." },
      { title: "The Bible explains itself", body: "Scripture is best understood by comparing passage with passage, letting clear texts shed light on difficult ones, and asking the Holy Spirit for guidance." },
      { title: "A daily companion", body: "The Bible isn't only for church. A few unhurried minutes each day — this app's Bible works offline — will change how you see God and yourself." },
    ],
    verses: [
      { ref: "2 Timothy 3:16", text: "All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness." },
      { ref: "Psalm 119:105", text: "Thy word is a lamp unto my feet, and a light unto my path." },
    ],
    questions: [
      "Do you have a time of day when reading the Bible could become a habit?",
      "What part of the Bible have you found most confusing — and most comforting?",
      "How would you test whether a teaching is truly biblical?",
    ],
  },
  {
    key: "the-godhead",
    stageId: 3,
    title: "The Godhead",
    intro:
      "The Bible reveals one God in three co-eternal Persons: Father, Son, and Holy Spirit. This is a mystery no one fully grasps — but it is, above all, the revelation that God is love, and has always been in loving relationship.",
    points: [
      { title: "The Father", body: "The source and sustainer of all creation — just, merciful, and slow to anger. Jesus said that whoever has seen Him has seen the Father." },
      { title: "The Son", body: "Jesus Christ, God become human — He lived our life, died our death, rose again, and now ministers for us in heaven. He is the center of everything Adventists believe." },
      { title: "The Holy Spirit", body: "God present with us now — convicting, comforting, teaching, and transforming everyone who welcomes Him." },
    ],
    verses: [
      { ref: "Matthew 28:19", text: "Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost." },
      { ref: "John 14:9", text: "He that hath seen me hath seen the Father." },
    ],
    questions: [
      "Which Person of the Godhead do you feel you know least — and what would help?",
      "How does 'God is love' change the way you picture Him?",
      "Where have you sensed the Holy Spirit at work in your life lately?",
    ],
  },
  {
    key: "salvation-grace",
    stageId: 4,
    title: "Salvation & Grace",
    intro:
      "Here is the heart of the gospel: you cannot earn your way to God — and you don't have to. Salvation is God's free gift, received by trusting what Jesus did for you at the cross. Everything else in the Christian life grows out of that gift.",
    points: [
      { title: "Grace, not works", body: "We are saved by grace through faith — not by being good enough. Obedience matters, but it is the fruit of salvation, never the price of it." },
      { title: "Righteousness by faith", body: "When you trust Jesus, His perfect life is counted as yours. God treats you as if you had never sinned — and begins making you new from the inside." },
      { title: "Assurance and the judgment", body: "Adventists believe Christ is now ministering in heaven's sanctuary, and that judgment is good news for believers: our Advocate is the Judge's own Son. You can have assurance today." },
    ],
    verses: [
      { ref: "Ephesians 2:8–9", text: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: not of works, lest any man should boast." },
      { ref: "1 John 5:13", text: "These things have I written unto you that believe on the name of the Son of God; that ye may know that ye have eternal life." },
    ],
    questions: [
      "Have you ever felt you had to earn God's acceptance? What would change if you fully believed it is a gift?",
      "What does 'assurance of salvation' mean to you?",
      "In your own words: why is the judgment good news for someone who trusts Jesus?",
    ],
  },
  {
    key: "the-sabbath",
    stageId: 5,
    title: "The Sabbath",
    intro:
      "The Sabbath is God's weekly gift — a whole day, from Friday sunset to Saturday sunset, set apart for rest, worship, family, and joy. It goes back to creation itself, long before there were Jews or Christians, and it remains at the heart of the Ten Commandments.",
    points: [
      { title: "Rooted in creation", body: "God rested on the seventh day, blessed it, and made it holy — a memorial that this world, and you, are His handiwork, not accidents." },
      { title: "Kept by Jesus", body: "Jesus kept the Sabbath, called Himself Lord of the Sabbath, and said it was made for us — a delight, not a burden." },
      { title: "A weekly appointment with God", body: "From Friday evening to Saturday evening, Adventists lay work aside for worship, fellowship, nature, and rest. It's the day this app greets you with 'Happy Sabbath.'" },
    ],
    verses: [
      { ref: "Exodus 20:8–10", text: "Remember the sabbath day, to keep it holy. Six days shalt thou labour, and do all thy work: but the seventh day is the sabbath of the LORD thy God." },
      { ref: "Mark 2:27–28", text: "The sabbath was made for man, and not man for the sabbath: therefore the Son of man is Lord also of the sabbath." },
    ],
    questions: [
      "What would a true day of rest look like in your week?",
      "What obstacles would you face keeping Sabbath from Friday evening to Saturday evening?",
      "How could Sabbath become a delight rather than a rule for you?",
    ],
  },
  {
    key: "health-lifestyle",
    stageId: 6,
    title: "Health & Lifestyle",
    intro:
      "Adventists believe the body is the temple of the Holy Spirit — so caring for your health is a spiritual act. That's why Adventists are known worldwide for healthy living, and why several Adventist communities are among the longest-living on earth.",
    points: [
      { title: "Whole-person faith", body: "God cares about your body, mind, and spirit together. Rest, clean water, sunshine, exercise, nutritious food, and trust in God all work as one." },
      { title: "Daniel's example", body: "Daniel chose simple food and clear water in Babylon's palace, and God honored his faithfulness with health and wisdom." },
      { title: "Freedom, not legalism", body: "Adventists avoid alcohol, tobacco, and foods Scripture calls unclean — not to earn salvation, but as gratitude for it, and for the freedom good health brings." },
    ],
    verses: [
      { ref: "1 Corinthians 10:31", text: "Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God." },
      { ref: "3 John 1:2", text: "Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth." },
    ],
    questions: [
      "Which one health habit, changed this month, would bless you most?",
      "How does seeing your body as God's temple change daily choices?",
      "What would you find hardest to give up — and what could help?",
    ],
  },
  {
    key: "prophecy-last-days",
    stageId: 7,
    title: "Prophecy & Last Days",
    intro:
      "The books of Daniel and Revelation pull back the curtain on history: behind every empire, a great controversy between Christ and Satan is being fought — and Christ wins. Prophecy isn't given to frighten us, but to anchor our hope.",
    points: [
      { title: "The Great Controversy", body: "The Bible's big story: a conflict over God's character that began in heaven and ends with love vindicated, evil destroyed, and God's people home." },
      { title: "Prophecy proves trustworthy", body: "Daniel foretold the rise and fall of empires centuries in advance. The same prophecies that came true then point to Christ's soon return now." },
      { title: "Jesus is coming again", body: "His return will be literal, visible, and worldwide — the blessed hope. No one knows the day, so the invitation is simply: be ready, and help others be ready." },
    ],
    verses: [
      { ref: "John 14:1–3", text: "I go to prepare a place for you… I will come again, and receive you unto myself; that where I am, there ye may be also." },
      { ref: "Amos 3:7", text: "Surely the Lord GOD will do nothing, but he revealeth his secret unto his servants the prophets." },
    ],
    questions: [
      "Does the thought of Jesus' return bring you more fear or more hope? Why?",
      "Where do you see the 'great controversy' playing out in the world — or in your own heart?",
      "What would 'being ready' look like in everyday life?",
    ],
  },
  {
    key: "church-community",
    stageId: 8,
    title: "The Church Community",
    intro:
      "Faith was never meant to be lived alone. The church is Christ's family on earth — imperfect people, learning grace together. Joining through baptism is the Bible's way of saying a public 'yes' to Jesus.",
    points: [
      { title: "Baptism", body: "Full immersion in water, just as Jesus was baptized — a burial of the old life and resurrection to a new one. It's a beginning, not a graduation." },
      { title: "Belonging", body: "Membership means a community that prays with you, studies with you, celebrates with you, and carries you when life is heavy — and you do the same for them." },
      { title: "Serving", body: "Every member has spiritual gifts. In the church you'll find your place to serve — teaching, singing, helping, welcoming, leading." },
    ],
    verses: [
      { ref: "Acts 2:38", text: "Repent, and be baptized every one of you in the name of Jesus Christ for the remission of sins, and ye shall receive the gift of the Holy Ghost." },
      { ref: "Hebrews 10:25", text: "Not forsaking the assembling of ourselves together… but exhorting one another: and so much the more, as ye see the day approaching." },
    ],
    questions: [
      "What has been your experience of church — good or painful?",
      "What would baptism mean to you personally?",
      "What gift or skill could you imagine offering a church family?",
    ],
  },
  {
    key: "your-next-step",
    stageId: 9,
    title: "Your Next Step",
    intro:
      "You've walked the whole path — from the Bible's foundation to the blessed hope. This journey was an introduction, not a finish line. The next steps are personal, and you don't have to take them alone.",
    points: [
      { title: "Talk with a pastor", body: "A local Adventist pastor or elder will gladly answer your questions, study with you personally, and — when you're ready — prepare you for baptism. This app is a study aid; they are your shepherds." },
      { title: "Visit on Sabbath", body: "Find the nearest Seventh-day Adventist church and visit this Saturday. Come as you are — you will be welcomed." },
      { title: "Keep studying", body: "Continue with the Study Plans in this app, read the Bible daily, and bring every question to the Ask tab — every answer cited from Scripture." },
    ],
    verses: [
      { ref: "Joshua 1:9", text: "Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest." },
      { ref: "Psalm 118:24", text: "This is the day which the LORD hath made; we will rejoice and be glad in it." },
    ],
    questions: [
      "What is the single clearest next step for you after this journey?",
      "Who is one person you could share what you've learned with?",
      "What would you like to say to God right now?",
    ],
  },
];

export function getStageContent(key: string): StageContent | undefined {
  return STAGE_CONTENT.find((s) => s.key === key);
}
