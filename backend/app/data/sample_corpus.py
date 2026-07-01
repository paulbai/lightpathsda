"""
app/data/sample_corpus.py — small PUBLIC-DOMAIN sample corpus for LOCAL_MODE.

The King James Version is public domain. The Fundamental Belief entries here
are brief, author-written neutral summaries for demonstration only — NOT the
official copyrighted text (the real corpus is ingested in Phase 0 once
licensing is confirmed, PRD §7.4).

Each chunk carries the metadata the citation resolver needs to build a proper
reference for the Chain of Evidence.
"""

from __future__ import annotations


def _kjv(book: str, chapter: int, v_start: int, v_end: int, text: str) -> dict:
    ref = f"{book} {chapter}:{v_start}" + (f"-{v_end}" if v_end != v_start else "")
    return {
        "chunk_id": f"kjv-{book}-{chapter}-{v_start}".lower().replace(" ", "-"),
        "source_tier": "bible",
        "text": text,
        "metadata": {
            "source": "bible",
            "translation": "KJV",
            "book": book,
            "chapter": chapter,
            "verse_start": v_start,
            "verse_end": v_end,
            "reference": f"{ref} (KJV)",
            "full_source_url": f"https://www.biblegateway.com/passage/?search={book}+{chapter}:{v_start}-{v_end}&version=KJV",
        },
    }


def _fb(number: int, title: str, text: str) -> dict:
    return {
        "chunk_id": f"fb-{number}",
        "source_tier": "fundamentals",
        "text": text,
        "metadata": {
            "source": "fundamentals",
            "belief_number": number,
            "belief_title": title,
            "reference": f"Fundamental Belief {number}: {title}",
            "full_source_url": "https://www.adventist.org/beliefs/",
        },
    }


SAMPLE_CHUNKS: list[dict] = [
    # -- The Sabbath --------------------------------------------------------
    _kjv("Genesis", 2, 2, 3, "And on the seventh day God ended his work which he had made; and he rested on the seventh day from all his work which he had made. And God blessed the seventh day, and sanctified it: because that in it he had rested from all his work which God created and made."),
    _kjv("Exodus", 20, 8, 11, "Remember the sabbath day, to keep it holy. Six days shalt thou labour, and do all thy work: but the seventh day is the sabbath of the LORD thy God. For in six days the LORD made heaven and earth, the sea, and all that in them is, and rested the seventh day: wherefore the LORD blessed the sabbath day, and hallowed it."),
    _kjv("Mark", 2, 27, 28, "And he said unto them, The sabbath was made for man, and not man for the sabbath: therefore the Son of man is Lord also of the sabbath."),
    _kjv("Isaiah", 58, 13, 14, "If thou turn away thy foot from the sabbath, from doing thy pleasure on my holy day; and call the sabbath a delight, the holy of the LORD, honourable; then shalt thou delight thyself in the LORD."),
    _kjv("Ezekiel", 20, 12, 12, "Moreover also I gave them my sabbaths, to be a sign between me and them, that they might know that I am the LORD that sanctify them."),
    _kjv("Exodus", 31, 16, 17, "Wherefore the children of Israel shall keep the sabbath, to observe the sabbath throughout their generations, for a perpetual covenant. It is a sign between me and the children of Israel for ever."),
    # -- The state of the dead ---------------------------------------------
    _kjv("Ecclesiastes", 9, 5, 5, "For the living know that they shall die: but the dead know not any thing, neither have they any more a reward; for the memory of them is forgotten."),
    _kjv("Ecclesiastes", 9, 6, 6, "Also their love, and their hatred, and their envy, is now perished; neither have they any more a portion for ever in any thing that is done under the sun."),
    _kjv("Psalms", 146, 4, 4, "His breath goeth forth, he returneth to his earth; in that very day his thoughts perish."),
    _kjv("Ecclesiastes", 12, 7, 7, "Then shall the dust return to the earth as it was: and the spirit shall return unto God who gave it."),
    _kjv("John", 11, 11, 14, "Our friend Lazarus sleepeth; but I go, that I may awake him out of sleep. Howbeit Jesus spake of his death: then said Jesus unto them plainly, Lazarus is dead."),
    _kjv("Daniel", 12, 2, 2, "And many of them that sleep in the dust of the earth shall awake, some to everlasting life, and some to shame and everlasting contempt."),
    # -- The second coming & resurrection ----------------------------------
    _kjv("John", 14, 1, 3, "Let not your heart be troubled: ye believe in God, believe also in me. I go to prepare a place for you. And if I go and prepare a place for you, I will come again, and receive you unto myself; that where I am, there ye may be also."),
    _kjv("1 Thessalonians", 4, 16, 17, "For the Lord himself shall descend from heaven with a shout, and the dead in Christ shall rise first: then we which are alive and remain shall be caught up together with them in the clouds, to meet the Lord in the air: and so shall we ever be with the Lord."),
    _kjv("Acts", 1, 11, 11, "This same Jesus, which is taken up from you into heaven, shall so come in like manner as ye have seen him go into heaven."),
    _kjv("Revelation", 1, 7, 7, "Behold, he cometh with clouds; and every eye shall see him, and they also which pierced him: and all kindreds of the earth shall wail because of him."),
    # -- Salvation & righteousness by faith --------------------------------
    _kjv("Ephesians", 2, 8, 9, "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: not of works, lest any man should boast."),
    _kjv("Romans", 3, 23, 23, "For all have sinned, and come short of the glory of God."),
    _kjv("Romans", 5, 1, 1, "Therefore being justified by faith, we have peace with God through our Lord Jesus Christ."),
    _kjv("John", 3, 16, 16, "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."),
    # -- The sanctuary & the judgment --------------------------------------
    _kjv("Daniel", 8, 14, 14, "Unto two thousand and three hundred days; then shall the sanctuary be cleansed."),
    _kjv("Hebrews", 8, 1, 2, "We have such an high priest, who is set on the right hand of the throne of the Majesty in the heavens; a minister of the sanctuary, and of the true tabernacle, which the Lord pitched, and not man."),
    _kjv("Revelation", 14, 7, 7, "Fear God, and give glory to him; for the hour of his judgment is come: and worship him that made heaven, and earth, and the sea, and the fountains of waters."),
    _kjv("Daniel", 7, 9, 10, "I beheld till the thrones were cast down, and the Ancient of days did sit. The judgment was set, and the books were opened."),
    # -- The Spirit of Prophecy --------------------------------------------
    _kjv("Revelation", 12, 17, 17, "And the dragon was wroth with the woman, and went to make war with the remnant of her seed, which keep the commandments of God, and have the testimony of Jesus Christ."),
    _kjv("Revelation", 19, 10, 10, "Worship God: for the testimony of Jesus is the spirit of prophecy."),
    _kjv("Amos", 3, 7, 7, "Surely the Lord GOD will do nothing, but he revealeth his secret unto his servants the prophets."),
    # -- Health & the body --------------------------------------------------
    _kjv("1 Corinthians", 6, 19, 20, "What? know ye not that your body is the temple of the Holy Ghost which is in you, which ye have of God, and ye are not your own? Therefore glorify God in your body, and in your spirit, which are God's."),
    _kjv("1 Corinthians", 10, 31, 31, "Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God."),
    _kjv("Daniel", 1, 8, 8, "But Daniel purposed in his heart that he would not defile himself with the portion of the king's meat, nor with the wine which he drank."),

    # -- Fundamental Beliefs (brief summaries — demo only) -----------------
    _fb(10, "The Experience of Salvation", "Salvation is wholly of grace, received through faith in Jesus Christ. By His grace we are justified, adopted as God's children, and delivered from the bondage of sin."),
    _fb(18, "The Gift of Prophecy", "One of the gifts of the Holy Spirit is prophecy, an identifying mark of the remnant church. It was manifested in the ministry of Ellen G. White, whose writings point believers back to the Bible as the supreme standard."),
    _fb(20, "The Sabbath", "The seventh day, Saturday, is the Sabbath of the Lord — a memorial of creation and a sign of redemption, kept holy from Friday sunset to Saturday sunset as a day of rest, worship, and fellowship."),
    _fb(22, "Christian Behavior", "Adventists care for the body as the temple of the Holy Spirit, adopting a healthful lifestyle and abstaining from harmful substances such as alcohol, tobacco, and unclean foods."),
    _fb(24, "Christ's Ministry in the Heavenly Sanctuary", "Since 1844 Christ has been engaged in the investigative judgment, the final phase of His atoning ministry in the heavenly sanctuary, reviewing the records of the saved before His return."),
    _fb(25, "The Second Coming of Christ", "The second coming of Christ is the blessed hope of the church. His return will be literal, personal, visible, and worldwide, when the righteous dead are raised to eternal life."),
    _fb(26, "Death and Resurrection", "Death is an unconscious sleep. The dead know nothing and rest in the grave until the resurrection, when Christ grants eternal life to the righteous at His coming."),
]
