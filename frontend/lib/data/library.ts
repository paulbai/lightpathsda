// lib/data/library.ts — Library content.
//
// BELIEFS: brief plain-language summaries written for this app (the official
// wording is at adventist.org/beliefs — linked from the Library page).
// EGW_BOOKS: Ellen G. White's foundational books, all first published before
// 1929 and in the public domain in the US; full text is freely available at
// the official egwwritings.org. In-app full text arrives with corpus ingest.

export interface Belief {
  n: number;
  title: string;
  summary: string;
}

export const BELIEFS: Belief[] = [
  { n: 1, title: "The Holy Scriptures", summary: "The Bible is the inspired Word of God — the authoritative revealer of doctrine and the trustworthy record of God's acts in history." },
  { n: 2, title: "The Trinity", summary: "There is one God: Father, Son, and Holy Spirit — a unity of three co-eternal Persons." },
  { n: 3, title: "God the Father", summary: "God the eternal Father is the Creator, Source, Sustainer, and Sovereign of all creation — just, holy, merciful, and gracious." },
  { n: 4, title: "God the Son", summary: "God the eternal Son became incarnate in Jesus Christ, lived a sinless life, died for our sins, rose again, and ministers for us in heaven." },
  { n: 5, title: "God the Holy Spirit", summary: "The eternal Spirit was active in creation, incarnation, and redemption, and draws, convicts, renews, and equips believers today." },
  { n: 6, title: "Creation", summary: "God created the heavens and the earth in six days and rested on the seventh, establishing the Sabbath as a memorial of creation." },
  { n: 7, title: "The Nature of Humanity", summary: "Man and woman were made in God's image; sin marred that image, but in Christ, God restores what was lost." },
  { n: 8, title: "The Great Controversy", summary: "All humanity is involved in a great controversy between Christ and Satan over God's character, law, and sovereignty." },
  { n: 9, title: "The Life, Death, and Resurrection of Christ", summary: "In Christ's life of perfect obedience, His death, and His resurrection, God provided the only means of atonement for sin." },
  { n: 10, title: "The Experience of Salvation", summary: "In infinite love and mercy God made Christ to be sin for us, so that in Him we might be made righteous — by grace, through faith." },
  { n: 11, title: "Growing in Christ", summary: "By His death Jesus triumphed over evil; as we walk with Him daily we are freed from the past and empowered for a new life." },
  { n: 12, title: "The Church", summary: "The church is the community of believers who confess Jesus Christ as Lord and Saviour — called out for worship, fellowship, and mission." },
  { n: 13, title: "The Remnant and Its Mission", summary: "In the last days a remnant keeps the commandments of God and the faith of Jesus, announcing the everlasting gospel to every nation." },
  { n: 14, title: "Unity in the Body of Christ", summary: "In Christ distinctions of race, culture, learning, and status fall away — we are one body, called to serve and be served without partiality." },
  { n: 15, title: "Baptism", summary: "By baptism we confess faith in the death and resurrection of Jesus — a symbol of union with Him, forgiveness, and new life by immersion." },
  { n: 16, title: "The Lord's Supper", summary: "The Lord's Supper is a participation in the emblems of Jesus' body and blood, preceded by foot-washing as an expression of humility and love." },
  { n: 17, title: "Spiritual Gifts and Ministries", summary: "God bestows on all members spiritual gifts for the common good of the church and humanity." },
  { n: 18, title: "The Gift of Prophecy", summary: "The Scriptures testify that prophecy is a gift of the Holy Spirit — manifested in the ministry of Ellen G. White, whose writings point to the Bible as the standard." },
  { n: 19, title: "The Law of God", summary: "The great principles of God's law are embodied in the Ten Commandments and exemplified in the life of Christ — an expression of God's love and will." },
  { n: 20, title: "The Sabbath", summary: "The seventh day, Saturday, is the Sabbath of the Lord — a memorial of creation and sign of redemption, kept from Friday evening to Saturday evening." },
  { n: 21, title: "Stewardship", summary: "We are God's stewards — of time, opportunities, abilities, possessions, and the earth itself — returning tithe and giving offerings with joy." },
  { n: 22, title: "Christian Behavior", summary: "We are called to think, feel, and act in harmony with biblical principles — caring for the body as the temple of the Holy Spirit." },
  { n: 23, title: "Marriage and the Family", summary: "Marriage was divinely established in Eden — a loving, lifelong union; family closeness is one of the marks of the final gospel message." },
  { n: 24, title: "Christ's Ministry in the Heavenly Sanctuary", summary: "Christ ministers in the heavenly sanctuary; since 1844 He has been engaged in the investigative judgment, the final phase of His atoning work." },
  { n: 25, title: "The Second Coming of Christ", summary: "The second coming of Christ is the blessed hope of the church — literal, personal, visible, and worldwide." },
  { n: 26, title: "Death and Resurrection", summary: "The wages of sin is death; death is an unconscious state until the resurrection, when the righteous dead are raised to eternal life." },
  { n: 27, title: "The Millennium and the End of Sin", summary: "The millennium is the thousand-year reign of Christ with His saints in heaven, after which sin and sinners are finally destroyed." },
  { n: 28, title: "The New Earth", summary: "On the new earth, God will provide an eternal home for the redeemed — where the great controversy is ended and God dwells with His people." },
];

export const BELIEFS_OFFICIAL_URL = "https://www.adventist.org/beliefs/";

export interface EgwBook {
  title: string;
  year: number;
  blurb: string;
}

// Foundational EGW books, all pre-1929 (US public domain). Read free at the
// official library: https://egwwritings.org
export const EGW_BOOKS: EgwBook[] = [
  { title: "Steps to Christ", year: 1892, blurb: "The beloved little book on coming to Jesus — repentance, faith, and growing in Him." },
  { title: "The Desire of Ages", year: 1898, blurb: "The life of Christ — Ellen White's masterwork on the love of God revealed in Jesus." },
  { title: "The Great Controversy", year: 1911, blurb: "The conflict between Christ and Satan from the destruction of Jerusalem to the earth made new." },
  { title: "Patriarchs and Prophets", year: 1890, blurb: "The story of the conflict from before creation through the reign of David." },
  { title: "Prophets and Kings", year: 1917, blurb: "From Solomon's temple to Israel's restoration — the drama of the divided kingdom." },
  { title: "The Acts of the Apostles", year: 1911, blurb: "The early church aflame — Pentecost, Paul, and the gospel to the world." },
  { title: "The Ministry of Healing", year: 1905, blurb: "The Adventist health message — healing for body, mind, and soul." },
  { title: "Christ's Object Lessons", year: 1900, blurb: "The parables of Jesus opened with warmth and practical depth." },
  { title: "Thoughts from the Mount of Blessing", year: 1896, blurb: "The Sermon on the Mount — the beatitudes as the anatomy of the Christian life." },
  { title: "Education", year: 1903, blurb: "True education: the harmonious development of the physical, mental, and spiritual." },
  { title: "Early Writings", year: 1882, blurb: "Ellen White's earliest visions and counsel to the young Advent movement." },
];

export const EGW_OFFICIAL_URL = "https://egwwritings.org/";
export const CHURCH_MANUAL_URL = "https://www.adventist.org/church-manual/";
