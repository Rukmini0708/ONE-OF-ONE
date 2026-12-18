/* =====================================
   ONE OF ONE — YOUR CONTENT
   Change ONLY the text between the quote marks.
   Keep the commas, quotes and brackets as they are.
   Save the file and refresh the page.
===================================== */
const CONFIG = {
    name: "DEV",

    /* ---- REAL SONG ----
       Put your song file inside the "audio" folder and name it song.mp3
       (The Metro Proposal - Dude OR Blue - Yung Kai). If the file is missing,
       the site falls back to the soft built-in music automatically. */
    song: { file: "audio/song.mp3", volume: 0.6 },

    /* ---- REPLY BUTTON (end of the page) ----
       phone: country code + number, digits only, e.g. "919876543210".
       Leave phone empty to let her pick the chat herself. */
    reply: {
        label: "✦ REPLY TO ME",
        phone: "",
        email: "",
        message: "Hey Reethu, I opened your birthday universe ✦ Thank you for this."
    },

    date: "Happy Birthday",
    typing: [
        "There are things I never say out loud…",
        "so I hid them here, between the stars.",
        "Read them slowly. Every word is true."
    ],
    notes: [
        "If stars could keep secrets, they would know how often you crossed my mind.",
        "Some people have a way of making ordinary moments feel extraordinary.",
        "Thank you for being the person I can always count on.",
        "You may never know how effortlessly you became someone worth remembering.",
        "There is something special about the way you exist, without even trying.",
        "Some smiles stay in our minds longer than the moments that created them.",
        "I'm proud of you, more than I ever say.",
        "Not every beautiful feeling needs to be expressed to be real.",
        "Never forget how rare and special you are.",
        "Whatever this year brings, you're not facing it alone."
    ],
    gifts: [
       {
        emoji: "🌌",
        title: "A Universe of Wishes",
        text: "If I could gift you the universe, I'd fill every star with a wish for your happiness, success and beautiful future.",
        box: "#8d6fc9"
    },
        { emoji: "🍫", title: "Emergency Snack Kit", text: "In case of a bad day: eat chocolate, call me, repeat until smiling.", box: "#c0587a" },
        {
        emoji: "🏆",
        title: "The Crown of Greatness",
        text: "For someone with dreams worth chasing and a future worth waiting for. May you achieve everything you've ever wished for.",
        box: "#b8892f"
    },
        { emoji: "📸", title: "A Memory Frame", text: "Some moments don't need photos. They stay with us anyway, and I'm keeping every one.", box: "#3f9aa8" },
        { emoji: "🌟", title: "A Star Named You", text: "I couldn't buy you a real star, so I built you a whole universe. Hope that counts!", box: "#d08a3c" },
        {
        emoji: "💌",
        title: "A Wish That Stays",
        text: "No matter where life takes you, I genuinely hope it treats you kindly. May you always have reasons to smile.",
        box: "#5e9e6a"
    },
        { emoji: "🤝", title: "A Tiny Promise", text: "I promise to cheer the loudest, to listen the longest, and to always be on your side.", box: "#4a7fc1" },
        { emoji: "🎟️", title: "A Scratch Card", scratch: true, text: "ONE FREE COFFEE · ONE LONG CATCH-UP CHAT · UNLIMITED CHEERING. Valid forever, no expiry. 🎟️", box: "#c9a14a" }
    ],
    mystery: {
        emoji: "🎁",
        title: "The Ultimate Gift",
        text: "You opened every box, but the real gift was never inside one. It's you, and the way the world is brighter because you're in it. Now go and read the letter. ♥"
    },
    letter: {
    greeting: "Dear DEV,",

    body: [
        "I don't know where to begin, because sometimes the simplest feelings are the hardest to put into words. But today is your day, and I didn't want it to pass without telling you how genuinely special you are.",
        "You know what? It's been almost six months since we last talked, and I genuinely miss those little conversations we used to have. I miss telling you how my day went, sharing the tiniest bits of gossip, and talking about absolutely everything and nothing. Now, I sometimes find myself wondering how I even used to put all those little things into words. I guess I've forgotten how to share my everyday life the way I once did.",
        "And on your special day, there's something I really wanted to tell you. My resume got shortlisted for an interview! It was something I should have been excited to share with you. But somewhere along the way, mentally, I feel like a part of me got stuck in July, especially October. I wasn't in the right state of mind to move forward, and eventually, I made the difficult decision to turn down the offer letter.",
        "You might see yourself as an ordinary person, but there's something about you that makes you different. Your smile, your laughter, your little habits, your personality and even the smallest things you probably never notice about yourself — they all make you uniquely YOU.",
        "Life has its own unexpected ways of bringing people into our stories. Some moments become memories, some people become lessons, and some simply leave a little mark that words cannot fully explain. I'm glad our paths crossed, and I'll always appreciate the little moments that became memories.",
        "I wish you could see yourself through the eyes of someone who genuinely admires you. You would understand how much potential, goodness and uniqueness you carry within yourself. Never underestimate the person you are or the person you're becoming.",
        "I hope you achieve every dream you've ever kept close to your heart. I hope you find reasons to smile even on difficult days, strength when things get challenging, and happiness in places you never expected to find it.",
        "And if someday life feels a little too heavy, remember that you don't have to have everything figured out. Take your time, make mistakes, learn, grow and keep moving forward. You deserve a life that makes you proud of yourself.",
        "I cannot predict how many chapters life has written for us or what the future holds. But today, I genuinely wish that your chapter ahead is filled with beautiful beginnings, unforgettable memories and opportunities that take you closer to everything you've ever wanted.",
        "Thank you for being YOU, DEV. Never lose that spark, never stop dreaming and never forget that your existence is worth celebrating.",
        "Happy Birthday! May life be kinder than your expectations, brighter than your dreams and more beautiful than anything you've imagined."
    ],

    sign: "With countless unspoken wishes, ♥"
},
    wish: "May every dream you carry find its way home. Today the sky is lit just for you."
    ,
    /* ---- Chapter 02 planet notes (shown in a small pop-up next to the planet) ---- */
    planets: {
    charm: {
        title: "The planet of charm",
        text: "There's something about your presence that naturally draws people in. You don't have to try to be special; you simply are."
    },
    kindness: {
        title: "A world of kindness",
        text: "Your little gestures and the way you treat people reveal a beautiful side of you that words can hardly describe."
    },
    confidence: {
        title: "The power of confidence",
        text: "You carry yourself with a confidence that makes you stand out. Never lose the belief you have in yourself."
    },
    intelligence: {
        title: "A universe of intelligence",
        text: "The way you think, understand and see things makes you interesting in ways beyond what meets the eye."
    },
    laughter: {
        title: "The planet of laughter",
        text: "Your smile and laughter have a way of making even the simplest moments feel a little more beautiful."
    },
    ambition: {
        title: "The stars of ambition",
        text: "You have dreams waiting to become reality. Keep chasing them, because your future deserves every bit of your effort."
    },
    uniqueness: {
        title: "A soul unlike any other",
        text: "There's something uniquely you about the way you exist. No comparison, no imitation, just your own kind of magic."
    },
    mystery: {
        title: "The beauty of mystery",
        text: "There are so many little things about you that remain unexplained, and perhaps that's what makes you so intriguing."
    }
},

    /* ---- The final envelope (after the finale) ---- */
    epilogue: {
        label: "ONE OF ONE",
        lines: [
            "Out of billions of people, there is only one YOU. And this entire universe exists to celebrate that one person.",
            "That's what ONE OF ONE represents.",
            "This is not just an ordinary birthday celebration.",
            "A universe that belongs to you, created by Me (Reethu) who wanted your existence to feel extraordinary. 🌌"
        ],
        sign: "— Reethu"
    }
};
