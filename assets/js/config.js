/*
  LUMEN SOFTWORKS SITE DATA
  ---------------------------------------------------------------
  Almost everything you'll want to change lives in this one file.
  Edit the values, save, push to GitHub, and the whole site updates.
  Anything marked PLACEHOLDER is waiting for your real data.
*/
window.LUMEN = {
  studio: {
    name: "Lumen Softworks",
    short: "LUMEN",
    tagline: "Light the way. Build what lasts.",
    email: "help@lumensoftworks.com",
    discord: "https://discord.gg/your-invite",   // PLACEHOLDER
    roblox: "https://www.roblox.com/groups/0",   // PLACEHOLDER
    x: "https://x.com/lumensoftworks",           // PLACEHOLDER
    year: new Date().getFullYear()
  },

  // Contact form. GitHub Pages can't receive form posts itself, so paste a
  // Formspree (formspree.io) or similar endpoint here. Left empty, the form
  // opens the visitor's email app instead.
  formEndpoint: "",

  // Home page "featured experiences" row. Put cover images in assets/img/games/
  // visits = total Roblox visits (from the Roblox games API, 22 Oct 2026).
  games: [
    { name: "Evade",             visits: 9355449713, image: "assets/img/games/evade.jpg",             url: "https://www.roblox.com/games/9872472334/Evade" },
    { name: "Fish It!",          visits: 4794154740, image: "assets/img/games/fish-it.jpg",           url: "https://www.roblox.com/games/121864768012064/Fish-It" },
    { name: "Emergency Hamburg", visits: 1458790142, image: "assets/img/games/emergency-hamburg.jpg", url: "https://www.roblox.com/games/7711635737/Emergency-Hamburg" },
    { name: "Sell Fries!",       visits: 53166006,   image: "assets/img/games/sell-fries.jpg",        url: "https://www.roblox.com/games/94891079210424/Sell-Fries" },
    { name: "Kukirin Life",      visits: 34191012,   image: "assets/img/games/kukirin-life.jpg",      url: "https://www.roblox.com/games/122840796290491/Kukirin-Life" },
    { name: "Chop A Forest",     visits: 21244019,   image: "assets/img/games/chop-a-forest.jpg",     url: "https://www.roblox.com/games/103363457515322/Chop-A-Forest" },
    { name: "Fix My Phone!",     visits: 3623428,    image: "assets/img/games/fix-my-phone.jpg",      url: "https://www.roblox.com/games/139165770588984/Fix-My-Phone" }
  ],

  // Big animated counters on the home page
  // Combined totals of the games above (Roblox games API, 22 Oct 2026):
  // 15,720,619,060 visits, 342,777 playing at the time, 11,698,572 favorites.
  stats: [
    { value: 15.7, suffix: "B+", label: "Total visits", decimals: 1 },
    { value: 342,  suffix: "K+", label: "Concurrent players" },
    { value: 11.6, suffix: "M+", label: "Favorites", decimals: 1 }
  ],

  // Scrolling logo/name strip ("Brands"). logo is optional: a single-colour
  // SVG or transparent PNG in assets/img/partners/ (it gets recoloured).
  // With a logo only the logo shows; name is used for screen readers.
  // size: "wide" for wide logos, "big" for detailed ones, "word" for square SVGs
  // with a thin wordmark in the middle.
  partners: [
    { name: "IKEA",    logo: "assets/img/partners/ikea.svg",    size: "word" },
    { name: "Netflix", logo: "assets/img/partners/netflix.svg" },
    { name: "LEGO",    logo: "assets/img/partners/lego.png",    size: "wide" },
    { name: "BMW",     logo: "assets/img/partners/bmw.svg" },
    { name: "Samsung", logo: "assets/img/partners/samsung.svg", size: "word" },
    { name: "Huawei",  logo: "assets/img/partners/huawei.svg" },
    { name: "Corteiz", logo: "assets/img/partners/corteiz.png", size: "big" },
    { name: "Audi",    logo: "assets/img/partners/audi.svg",    size: "word" },
    { name: "Walmart", logo: "assets/img/partners/walmart.svg", size: "word" }
  ],

  // Process slider on the home page
  process: [
    { title: "Spark",    text: "We dig into the idea, the audience and what makes it stand out, then agree on a clear plan." },
    { title: "Shape",    text: "Design, art and systems come together into a playable build we test early and often." },
    { title: "Launch",   text: "We ship with a release plan covering thumbnails, events and community so day one counts." },
    { title: "Sustain",  text: "Live updates, analytics and player feedback keep the experience growing long after launch." }
  ],

  // Verify Outreach page: Discord user IDs of people who really work with you.
  // For a live profile (avatar, name, online status, activity) the person joins
  // discord.gg/lanyard once. Otherwise the card uses name/username/avatar below.
  // avatar can be a URL or a file like "assets/img/team/name.png" (optional).
  // banner can be an image URL/file or a colour like "#e8b64a" (optional). Members
  // can also set it themselves by typing  .set banner <image url>  in the Lanyard server.
  // Anyone without their own banner gets teamBanner, the Lumen Softworks banner.
  teamBanner: "assets/img/team-banner.webp",
  team: [
    { id: "357626903982505994", name: "Lumen Staff", role: "Staff" },
    { id: "280343071239962624", name: "Lumen Staff", role: "Staff" },
    { id: "236813330851823616", name: "Lumen Staff", role: "Staff" },
    { id: "652778675967623169", name: "Lumen Staff", role: "Staff" },
    { id: "326905851464122371", name: "Lumen Staff", role: "Staff" },
  ],

  // Merch page. Set images to files in assets/img/merch/
  merch: [
    { name: "Lumen Signature Tee", category: "Apparel",     price: "$30.00", text: "A heavyweight boxy black tee with the gold Lumen mark on the chest and a large print across the back.",
      images: ["assets/img/merch/tee-1.webp", "assets/img/merch/tee-2.webp"] },
    { name: "Lumen Glow Hoodie",   category: "Apparel",     price: "$55.00", text: "A heavyweight black fleece hoodie with the gold Lumen mark on the chest and a full back print.",
      images: ["assets/img/merch/hoodie-1.webp", "assets/img/merch/hoodie-2.webp"] },
    { name: "Lumen Crewneck",      category: "Apparel",     price: "$45.00", text: "A soft cream crewneck with the gold Lumen mark centred on the chest. An easy everyday layer.",
      images: ["assets/img/merch/crewneck-1.webp", "assets/img/merch/crewneck-2.webp"] },
    { name: "Lumen Cap",           category: "Accessories", price: "$25.00", text: "A black six-panel cap with the gold Lumen mark on the front and a brass strap buckle.",
      images: ["assets/img/merch/cap-1.webp", "assets/img/merch/cap-2.webp"] }
  ]
};
