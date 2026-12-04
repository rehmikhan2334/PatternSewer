/* =========================================================
   PatternSewer — seed data (demo content)
   The dashboard edits a copy of this data saved in the
   browser (localStorage). "Reset demo data" restores it.
   ========================================================= */
window.PS_SEED = {
  version: 5, // bump to refresh content saved in visitors' browsers
  settings: {
    siteName: "PatternSewer",
    tagline: "A little creativity. A lot of heart.",
    author: "Mathilda",
    contactEmail: "contact@patternsewer.com",
    formEmail: "rehmatuk.15@gmail.com",
    siteUrl: "",
    ogImage: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/12c17209-5316-4a8a-b311-8a7ca8eac079/sewing-hero.webp",
    googleVerification: "",
    bingVerification: "",
    gaId: "",
    twitterHandle: "",
    instagram: "#",
    pinterest: "#",
    youtube: "#",
    tiktok: "#",
    keywords: "sewing patterns, PDF sewing patterns, free sewing patterns, sewing tutorials for beginners, how to sew, hair bow pattern, scrunchie pattern, patchwork quilt block, tote bag pattern, kids dress pattern, bow tie pattern, quilting, DIY sewing projects, handmade gifts, printable sewing patterns",
    currency: "USD",
    announcement: "✨ New: free fabric bow cutting guide — download it today!"
  },

  categories: [
    { slug: "bundle-patterns", name: "Bundle Patterns", short: "Bundle Patterns", icon: "fa-layer-group", tone: "rose", blurb: "Money-saving pattern bundles: several printable PDF sewing projects in one download, ready to fill your sewing table.", seoTitle: "Sewing Pattern Bundles — PDF Pattern Packs | PatternSewer", metaDescription: "Save with PatternSewer pattern bundles: several printable PDF sewing patterns in one download, with clear step-by-step instructions for every project.", metaKeywords: "sewing pattern bundle, PDF pattern pack, sewing pattern set, printable sewing patterns" },
    { slug: "quilted-patterns", name: "Quilted Patterns", short: "Quilted Patterns", icon: "fa-border-all", tone: "violet", blurb: "Cosy quilted projects: padded, stitched layers for bags, cushions, blankets and gifts, with calm step-by-step guidance.", seoTitle: "Quilted Sewing Patterns & Quilting Tutorials | PatternSewer", metaDescription: "Quilted sewing patterns and tutorials from PatternSewer: cosy padded bags, cushions and blankets with easy quilting steps for every skill level.", metaKeywords: "quilted sewing pattern, quilting pattern PDF, quilted bag pattern, easy quilting tutorial" },
    { slug: "patchwork",  name: "Patchwork",          short: "Patchwork",  icon: "fa-table-cells",     tone: "gold",   blurb: "Cut, piece and press your way to blocks you'll love stitching together." },
    { slug: "women",      name: "Women's Patterns",   short: "Women's",    icon: "fa-bag-shopping",    tone: "mint",   blurb: "Everyday bags, pouches and wearables with clear, calm instructions." },
    { slug: "kids",       name: "Kids' Patterns",     short: "Kids'",      icon: "fa-child-dress",     tone: "sky",    blurb: "Comfortable little garments and accessories for growing makers to wear." },
    { slug: "men",        name: "Men's Patterns",     short: "Men's",      icon: "fa-user-tie",        tone: "ink",    blurb: "Classic ties, bow ties and pocket squares with neat, tailored finishes." },
    { slug: "beginners",  name: "Beginner Tutorials", short: "Beginners",  icon: "fa-graduation-cap",  tone: "coral",  blurb: "Your first straight seam, first pressed corner, first finished project." }
  ],

  tutorials: [
    {
      slug: "fabric-hair-bow", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp", title: "How to Sew a Fabric Hair Bow", category: "bundle-patterns", level: "Beginner",
      time: 20, read: 8, cost: "$2–$5", size: "About 4 in wide", status: "full", featured: true, views: 4820,
      excerpt: "A sweet, softly gathered bow from a little fabric and a few simple stitches.",
      intro: "This bow uses very little fabric, has a softly gathered centre and needs no stiff interfacing. You can sew it on a machine or completely by hand. Choose a stable quilting cotton — slippery satin is much harder to control for a first bow.",
      materials: [
        { name: "Quilting cotton — 9 × 5 in rectangle (bow body)", shop: "Etsy" },
        { name: "Cotton strip — 3 × 1½ in (centre wrap)", shop: "Etsy" },
        { name: "Matching all-purpose thread", shop: "Amazon" },
        { name: "Universal needle, size 80/12", shop: "Amazon" },
        { name: "Fabric scissors and a ruler", shop: "Amazon" },
        { name: "Pins or sewing clips", shop: "Amazon" },
        { name: "Iron and a blunt turning tool", shop: "Amazon" },
        { name: "Hand-sewing needle", shop: "Amazon" },
        { name: "Barrette or sew-on clip (optional)", shop: "Etsy" }
      ],
      steps: [
        { t: "Prepare and cut", d: "Pre-wash and press your fabric. Cut both rectangles straight along the grain. The measurements already include a ¼ in seam allowance." },
        { t: "Fold and sew the body", d: "Fold the large rectangle in half lengthwise, right sides together. Sew the long edge, leaving a 2 in gap in the middle for turning. Backstitch at each end, then close both short ends." },
        { t: "Trim, turn and press", d: "Clip the corners, turn the tube right side out through the gap and ease the corners out with a blunt tool. Press flat and close the gap with a ladder stitch." },
        { t: "Shape the centre", d: "Fold an accordion pleat across the middle of the rectangle. Wrap thread tightly around the pleats several times and tack it in place." },
        { t: "Make and attach the wrap", d: "Fold and stitch the narrow strip into a tube, wrap it around the centre so it hides the thread, and hand-stitch the overlap at the back." },
        { t: "Finish and check hardware", d: "Attach a barrette or clip following the maker's instructions. Tug-test the clip, trim loose threads and check the back. Small clips and bows are a choking hazard — never leave them with babies or young children." }
      ],
      tips: [
        "Bow looks twisted? Check that your seam allowances are even and the pleats sit in the exact centre.",
        "Stable quilting cotton gives the crispest shape — avoid bulky or loosely woven fabric.",
        "Use a 2–2.5 mm stitch length and test on a scrap first.",
        "Spot-clean only, keep away from heat and flame, and check the back for loose threads before wearing."
      ],
      faq: [
        { q: "Can I sew this without a machine?", a: "Yes. A small, even backstitch by hand is strong enough for every seam in this bow." },
        { q: "Do I need interfacing?", a: "No. Two layers of quilting cotton hold the shape well. Add lightweight fusible interfacing only if your fabric is very soft." },
        { q: "Can I make other sizes?", a: "Keep the body rectangle at roughly a 9:5 ratio. Try 7 × 4 in for a mini bow or 11 × 6 in for a statement bow." },
        { q: "My bow looks flat — how do I fix it?", a: "Make deeper pleats and wrap the centre more tightly. A firm press before pleating also helps." }
      ]
    },
    {
      slug: "everyday-scrunchie", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/fafbf2e9-6846-46b3-8c85-f836787d91e4/sewing-project-1.webp", title: "The Perfect Everyday Scrunchie", category: "quilted-patterns", level: "Beginner",
      time: 20, read: 6, cost: "$1–$3", size: "Adult size", status: "preview", featured: true, views: 3910,
      excerpt: "Turn fabric scraps into a soft, gentle hair accessory you'll wear every day.",
      intro: "A scrunchie is one of the most satisfying first projects: one seam, a little elastic and an instant result. This version is gentle on hair and perfect for using up favourite scraps.",
      materials: [
        { name: "Cotton or viscose — 20 × 4 in strip", shop: "Etsy" },
        { name: "¼ in covered elastic — 8 in", shop: "Amazon" },
        { name: "Matching thread", shop: "Amazon" },
        { name: "Safety pin", shop: "Amazon" }
      ],
      steps: [
        { t: "Cut your strip", d: "Cut a 20 × 4 in strip. Longer strips give a fuller scrunch." },
        { t: "Sew the tube", d: "Fold right sides together lengthwise and sew the long edge with a ¼ in seam. Turn right side out." },
        { t: "Thread the elastic", d: "Attach a safety pin to the elastic and feed it through the tube. Overlap the ends by ½ in and zigzag them together." },
        { t: "Close the ring", d: "Tuck one raw end inside the other and slip-stitch the join closed. Spread the gathers evenly." }
      ],
      tips: ["Silky fabrics are gentler on hair but slide more — use clips instead of pins.", "Test the elastic length around your wrist before stitching."],
      faq: [{ q: "Which fabric is best?", a: "Quilting cotton is easiest. Viscose and satin feel softer but need more care." }, { q: "Can I use regular elastic?", a: "Yes — covered hair elastic is simply softer and lasts longer." }]
    },
    {
      slug: "first-patchwork-block", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp", title: "Your First Patchwork Quilt Block", category: "patchwork", level: "Beginner",
      time: 45, read: 9, cost: "$3–$8", size: "12½ in block", status: "preview", featured: true, views: 3120,
      excerpt: "Learn cutting, piecing and pressing with a classic nine-patch block.",
      intro: "The nine-patch is where many quilters begin. Nine squares, two rows of seams, and a lot of quiet satisfaction when the corners meet.",
      materials: [
        { name: "Two contrasting cottons — fat quarters", shop: "Etsy" },
        { name: "Rotary cutter, mat and ruler", shop: "Amazon" },
        { name: "Neutral piecing thread", shop: "Amazon" },
        { name: "Iron and pressing cloth", shop: "Amazon" }
      ],
      steps: [
        { t: "Cut nine squares", d: "Cut five 4½ in squares from fabric A and four from fabric B." },
        { t: "Lay out the block", d: "Arrange in a checkerboard: A-B-A / B-A-B / A-B-A." },
        { t: "Sew the rows", d: "Sew each row with an accurate ¼ in seam. Press seams toward the darker fabric, alternating direction per row." },
        { t: "Join the rows", d: "Nest the opposing seams so corners lock, pin and sew the rows together. Press the long seams open or to one side." }
      ],
      tips: ["An accurate ¼ in seam matters more than speed.", "Press, don't iron — lift and lower to avoid stretching."],
      faq: [{ q: "What size is the finished block?", a: "12½ in unfinished, 12 in once sewn into a quilt." }, { q: "Do I need to prewash?", a: "Prewash if mixing reds or darks with light fabrics to prevent bleeding." }]
    },
    {
      slug: "weekend-tote", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/7bfd292c-d48a-4f93-9fa4-674bb773534c/sewing-project-3.webp", title: "Sew a Lovely Everyday Tote", category: "women", level: "Beginner",
      time: 90, read: 10, cost: "$10–$20", size: "15 × 16 in", status: "preview", featured: true, views: 2760,
      excerpt: "A roomy cotton tote with a patch pocket and sturdy handles.",
      intro: "This tote is roomy enough for groceries or a laptop, with a handy inside pocket and handles reinforced to carry real weight.",
      materials: [
        { name: "Canvas or heavy cotton — ½ yd outer", shop: "Etsy" },
        { name: "Quilting cotton — ½ yd lining", shop: "Etsy" },
        { name: "Medium fusible interfacing", shop: "Amazon" },
        { name: "Heavy-duty thread and size 90/14 needle", shop: "Amazon" }
      ],
      steps: [
        { t: "Cut the pieces", d: "Cut two outer panels, two lining panels, two handles and one pocket." },
        { t: "Make the pocket and handles", d: "Hem the pocket and stitch it to one lining panel. Fold and edgestitch both handles." },
        { t: "Assemble outer and lining", d: "Sew each pair of panels together along sides and bottom, then box the corners 2 in deep." },
        { t: "Join and finish", d: "Baste handles to the outer bag, drop it inside the lining, sew the top edge, turn through a gap and topstitch." }
      ],
      tips: ["Box stitch the handles for extra strength.", "Use clips on thick canvas instead of pins."],
      faq: [{ q: "Can I skip the lining?", a: "Yes, finish the seams with French seams or a zigzag instead." }, { q: "Is it machine washable?", a: "Yes, if your fabrics were prewashed." }]
    },
    {
      slug: "little-linen-dress", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/a92c6458-e4b9-4841-82a0-da83a4d853a0/sewing-project-4.webp", image: "https://images.pexels.com/photos/6461152/pexels-photo-6461152.jpeg?auto=compress&cs=tinysrgb&w=900", title: "A Little Linen Dress", category: "kids", level: "Intermediate",
      time: 180, read: 12, cost: "$15–$30", size: "Ages 2–8", status: "preview", featured: true, views: 2210,
      excerpt: "A comfortable gathered dress for warm afternoons.",
      intro: "Breathable linen, a simple yoke and a gathered skirt make this a dress little ones actually want to wear. It's a lovely step up once you're comfortable with seams and hems.",
      materials: [
        { name: "Linen or linen-cotton — 1–1½ yd", shop: "Etsy" },
        { name: "Lightweight interfacing for the yoke", shop: "Amazon" },
        { name: "Two buttons", shop: "Etsy" },
        { name: "Matching thread", shop: "Amazon" }
      ],
      steps: [
        { t: "Prepare the fabric", d: "Prewash linen twice — it shrinks. Press and cut the yoke, lining and skirt pieces." },
        { t: "Sew the yoke", d: "Join front and back yokes at the shoulders, line them and turn." },
        { t: "Gather the skirt", d: "Run two rows of basting along the skirt top and pull to fit the yoke." },
        { t: "Attach and finish", d: "Sew skirt to yoke, finish seams, add buttonholes and hem the skirt." }
      ],
      tips: ["Spread gathers evenly with pins every 2 in.", "French seams keep linen from fraying."],
      faq: [{ q: "Can I use cotton instead?", a: "Yes, lawn or double gauze both work beautifully." }, { q: "How do I size it?", a: "Measure chest and length, then pick the closest size from the chart." }]
    },
    {
      slug: "classic-bow-tie", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/8126b0c1-785d-463a-9bd0-7a9489a59228/sewing-project-5.webp", title: "The Classic Handmade Bow Tie", category: "men", level: "Intermediate",
      time: 60, read: 8, cost: "$5–$10", size: "Adjustable neck", status: "preview", featured: true, views: 1980,
      excerpt: "Fabric choice and bow tie basics for a crisp, tailored finish.",
      intro: "A self-tie bow tie is a wonderful gift. Careful cutting on the bias and a light interfacing give it a sharp, tailored look.",
      materials: [
        { name: "Cotton, silk or wool — fat quarter", shop: "Etsy" },
        { name: "Lightweight fusible interfacing", shop: "Amazon" },
        { name: "Bow tie hardware (optional, adjustable)", shop: "Etsy" },
        { name: "Matching thread", shop: "Amazon" }
      ],
      steps: [
        { t: "Cut on the bias", d: "Cut four bow tie pieces on the bias and two pieces of interfacing." },
        { t: "Interface and join", d: "Fuse interfacing to two pieces and join the halves at the centre neck." },
        { t: "Sew and turn", d: "Sew front to back, leaving a gap, trim, turn and press carefully." },
        { t: "Close and tie", d: "Slip-stitch the gap closed and practise the tie!" }
      ],
      tips: ["Bias cutting lets the tie knot smoothly.", "Press with a cloth on silk."],
      faq: [{ q: "Can I make a pre-tied version?", a: "Yes — fold a simple bow and add a neck band with hardware." }, { q: "What neck size?", a: "Measure the neck and add 1 in for comfort." }]
    },
    {
      slug: "mini-clip-bow", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp", title: "Tiny Clip Bows from Scraps", category: "bundle-patterns", level: "Beginner",
      time: 15, read: 5, cost: "Under $2", size: "About 2½ in", status: "preview", views: 1540,
      excerpt: "Pocket-size bows that turn the smallest scraps into something sweet.",
      intro: "Once you've made the full-size fabric bow, these little versions come together in minutes using the same method on a smaller rectangle.",
      materials: [{ name: "Cotton scrap — 6 × 3½ in", shop: "Etsy" }, { name: "Alligator clip", shop: "Amazon" }, { name: "Thread and hand needle", shop: "Amazon" }],
      steps: [{ t: "Cut", d: "Cut a 6 × 3½ in rectangle and a 2 × 1 in strip." }, { t: "Sew and turn", d: "Sew as a tube, turn, press and close." }, { t: "Pleat and wrap", d: "Pleat the centre, bind with thread and wrap with the strip." }, { t: "Attach clip", d: "Stitch or glue to a lined clip and test it." }],
      tips: ["Use lightweight cotton so the small bow isn't bulky."], faq: [{ q: "Safe for toddlers?", a: "Not unsupervised — small clips are a choking hazard." }]
    },
    {
      slug: "skinny-scrunchie", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/fafbf2e9-6846-46b3-8c85-f836787d91e4/sewing-project-1.webp", title: "A Skinny Scrunchie for Everyday Ponytails", category: "quilted-patterns", level: "Beginner",
      time: 15, read: 4, cost: "Under $2", size: "Slim, adult", status: "preview", views: 1320,
      excerpt: "A slimmer scrunchie that holds a ponytail firmly without bulk.",
      intro: "Narrower than the classic, this scrunchie is great for workouts and fine hair.",
      materials: [{ name: "Cotton strip — 18 × 2½ in", shop: "Etsy" }, { name: "⅛ in elastic — 7 in", shop: "Amazon" }],
      steps: [{ t: "Sew a narrow tube", d: "Fold, sew with a ¼ in seam and turn using a loop turner." }, { t: "Add elastic", d: "Thread elastic through and overlap ends." }, { t: "Close", d: "Tuck and slip-stitch the opening." }],
      tips: ["A loop turner makes narrow tubes much easier."], faq: [{ q: "Can I use satin?", a: "Yes, but cut it slightly wider to allow for fraying." }]
    },
    {
      slug: "half-square-triangles", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp", title: "Half-Square Triangles Made Simple", category: "patchwork", level: "Intermediate",
      time: 40, read: 7, cost: "$3–$6", size: "Makes 8 units", status: "preview", views: 1290,
      excerpt: "The eight-at-a-time method for sharp, accurate HST units.",
      intro: "Half-square triangles are the building block of countless quilt designs. This method makes eight at once with very little waste.",
      materials: [{ name: "Two 8 in squares of cotton", shop: "Etsy" }, { name: "Rotary cutter and square ruler", shop: "Amazon" }],
      steps: [{ t: "Mark", d: "Draw both diagonals on the lighter square." }, { t: "Sew", d: "Stack right sides together and sew ¼ in either side of each line." }, { t: "Cut", d: "Cut horizontally, vertically and along both lines." }, { t: "Press and trim", d: "Press open and trim each unit to 3½ in." }],
      tips: ["Starch fabric first to reduce bias stretch."], faq: [{ q: "Why trim?", a: "Trimming gives perfectly square units so blocks line up." }]
    },
    {
      slug: "drawstring-pouch", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/7bfd292c-d48a-4f93-9fa4-674bb773534c/sewing-project-3.webp", title: "A Simple Drawstring Pouch", category: "beginners", level: "Beginner",
      time: 30, read: 6, cost: "$2–$5", size: "8 × 10 in", status: "preview", views: 2050,
      excerpt: "Straight seams, a casing and a cord — the perfect first bag.",
      intro: "This pouch teaches three core skills — straight seams, a channel casing and boxed bottoms — in one quick project.",
      materials: [{ name: "Cotton — 2 pieces 9 × 12 in", shop: "Etsy" }, { name: "Cord — 1 yd", shop: "Amazon" }, { name: "Safety pin", shop: "Amazon" }],
      steps: [{ t: "Sew sides", d: "Sew sides and bottom, stopping 2 in from the top." }, { t: "Make the casing", d: "Fold the top down twice and stitch to form a channel." }, { t: "Thread cord", d: "Thread cord through with a safety pin and knot the ends." }],
      tips: ["Two cords from opposite sides make it close evenly."], faq: [{ q: "Can kids help?", a: "Yes, with adult supervision at the machine and iron." }]
    },
    {
      slug: "kids-bucket-hat", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/a92c6458-e4b9-4841-82a0-da83a4d853a0/sewing-project-4.webp", title: "Reversible Kids' Bucket Hat", category: "kids", level: "Intermediate",
      time: 120, read: 9, cost: "$8–$15", size: "Ages 1–10", status: "preview", views: 1180,
      excerpt: "Two fabrics, one hat — sunny days sorted, both sides out.",
      intro: "Curved seams and topstitching make this a good confidence-builder. Reversible means double the outfits.",
      materials: [{ name: "Two cottons — ½ yd each", shop: "Etsy" }, { name: "Medium interfacing for the brim", shop: "Amazon" }],
      steps: [{ t: "Cut", d: "Cut crown, sides and brim from both fabrics." }, { t: "Sew each hat", d: "Join side to crown, then brim to side, for both fabrics." }, { t: "Join hats", d: "Place right sides together, sew the brim edge, turn and topstitch rows around the brim." }],
      tips: ["Clip curves generously so the crown lies flat."], faq: [{ q: "How do I size it?", a: "Measure around the head just above the ears." }]
    },
    {
      slug: "pocket-square", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/8126b0c1-785d-463a-9bd0-7a9489a59228/sewing-project-5.webp", title: "A Rolled-Hem Pocket Square", category: "men", level: "Beginner",
      time: 25, read: 5, cost: "$3–$6", size: "12 × 12 in", status: "preview", views: 980,
      excerpt: "A finishing touch for any jacket, with a neat narrow hem.",
      intro: "A pocket square is a great way to practise narrow hems. Silk-look or cotton lawn both look lovely.",
      materials: [{ name: "Lawn or silk — 13 in square", shop: "Etsy" }, { name: "Fine thread", shop: "Amazon" }],
      steps: [{ t: "Cut square", d: "Cut a perfect 13 in square on grain." }, { t: "Hem", d: "Press ¼ in twice and stitch, or use a rolled hem foot." }, { t: "Press", d: "Press with a cloth and fold your favourite style." }],
      tips: ["Mitre the corners for a neat finish."], faq: [{ q: "Hand or machine?", a: "Either — a hand-rolled hem looks especially fine." }]
    },
    {
      slug: "patchwork-cushion", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp", title: "Quilted Patchwork Cushion Cover", category: "patchwork", level: "Advanced",
      time: 240, read: 14, cost: "$15–$25", size: "18 × 18 in", status: "preview", views: 890,
      excerpt: "Piece, quilt and bind a cushion front with an envelope back.",
      intro: "Bring your patchwork skills together: piecing, quilting through layers and an invisible zip or envelope closure.",
      materials: [{ name: "Assorted cotton scraps", shop: "Etsy" }, { name: "Batting — 20 in square", shop: "Amazon" }, { name: "Backing fabric — ½ yd", shop: "Etsy" }, { name: "18 in cushion insert", shop: "Amazon" }],
      steps: [{ t: "Piece the front", d: "Sew four nine-patch blocks and join them into a 18½ in square." }, { t: "Quilt", d: "Layer with batting and muslin, then quilt straight lines with a walking foot." }, { t: "Make the back", d: "Hem two overlapping back panels." }, { t: "Assemble", d: "Sew front to back panels, clip corners, turn and insert the cushion." }],
      tips: ["A walking foot prevents layers shifting."], faq: [{ q: "Zip or envelope?", a: "Envelope is easier; a zip looks neater." }]
    }
  ],

  products: [
    { slug: "scrunchie-set", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/fafbf2e9-6846-46b3-8c85-f836787d91e4/sewing-project-1.webp", name: "Everyday Scrunchie Set", category: "quilted-patterns", level: "Beginner", price: 5, pages: 8, featured: 1, active: true, sales: 142,
      tagline: "A thoughtful little PDF pattern.", description: "A relaxed making project built on clear measurements and careful finishing — three widths, from skinny to statement.",
      included: ["Three widths: skinny, classic and statement", "8 pages of instructions and pattern information", "PDF files formatted for A4 and US Letter", "Print-at-home test square and assembly notes", "Materials list, seam allowances and step-by-step guidance"] },
    { slug: "bow-pattern-pack", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp", name: "Little Bow Pattern Pack", category: "bundle-patterns", level: "Beginner", price: 6, pages: 10, featured: 2, active: true, sales: 118,
      tagline: "Three bows, one lovely afternoon.", description: "Mini, classic and statement bows with full-size cutting guides and a clear pleating diagram.",
      included: ["Mini, classic and statement bow templates", "10 pages of illustrated instructions", "A4 and US Letter PDFs", "1 in test square", "Hardware and safety notes"] },
    { slug: "patchwork-quilt-block", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp", name: "Heirloom Patchwork Block", category: "patchwork", level: "Intermediate", price: 8, pages: 14, featured: 3, active: true, sales: 87,
      tagline: "A block to pass down.", description: "A 12 in heirloom block combining nine-patch and half-square triangles, with colouring sheet and cutting chart.",
      included: ["Cutting chart and colouring sheet", "14 pages of step-by-step guidance", "A4 and US Letter PDFs", "Pressing diagrams", "Quilt layout ideas"] },
    { slug: "everyday-tote", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/7bfd292c-d48a-4f93-9fa4-674bb773534c/sewing-project-3.webp", name: "The Everyday Tote", category: "women", level: "Beginner", price: 9, pages: 16, featured: 4, active: true, sales: 96,
      tagline: "Roomy, sturdy and lined.", description: "A fully lined tote with inside pocket, boxed corners and reinforced handles — two sizes included.",
      included: ["Two sizes: everyday and market", "16 pages of instructions", "A4, US Letter and A0 copy-shop files", "Test square", "Interfacing guide"] },
    { slug: "little-linen-dress", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/a92c6458-e4b9-4841-82a0-da83a4d853a0/sewing-project-4.webp", name: "Little Linen Dress", category: "kids", level: "Intermediate", price: 12, pages: 24, featured: 5, active: true, sales: 64,
      tagline: "Made for warm afternoons.", description: "A gathered yoke dress in sizes 2–8 with optional pockets and two sleeve options.",
      included: ["Sizes 2–8 with layers", "24 pages of illustrated steps", "A4, US Letter and A0 files", "Size chart and finished measurements", "Pocket and sleeve options"] },
    { slug: "classic-tie-bow-tie", image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/8126b0c1-785d-463a-9bd0-7a9489a59228/sewing-project-5.webp", name: "Classic Tie & Bow Tie", category: "men", level: "Intermediate", price: 7, pages: 12, featured: 6, active: true, sales: 53,
      tagline: "Sharp, tailored and handmade.", description: "A self-tie bow tie and a classic necktie with bias-cutting guides and interfacing templates.",
      included: ["Necktie and self-tie bow tie", "12 pages of instructions", "A4 and US Letter PDFs", "Bias cutting layouts", "Neck size guide"] }
  ],

  freePatterns: [
    { slug: "fabric-hair-bow", name: "The Fabric Hair Bow", category: "bundle-patterns", status: "free", file: "assets/pdf/fabric-hair-bow-cutting-guide.pdf", downloads: 1268,
      description: "Measured cutting guide, seam allowance notes and beginner-friendly instructions." },
    { slug: "everyday-scrunchie", name: "Everyday Scrunchie", category: "quilted-patterns", status: "soon", file: "", downloads: 0,
      description: "Pattern in progress. Read the project preview in the meantime." },
    { slug: "simple-nine-patch", name: "A Simple Nine-Patch", category: "patchwork", status: "soon", file: "", downloads: 0,
      description: "Pattern in progress. Read the project preview in the meantime." }
  ],

  supplies: [
    { group: "Fabrics", icon: "fa-layer-group", items: [
      { name: "Quilting cotton", image: "https://images.pexels.com/photos/6580555/pexels-photo-6580555.jpeg?auto=compress&cs=tinysrgb&w=900", text: "A stable, medium-weight cotton that suits first bows and bags. Prewash it and check the care label.", shop: "Amazon" },
      { name: "Linen and cotton blends", image: "https://images.pexels.com/photos/7998342/pexels-photo-7998342.jpeg?auto=compress&cs=tinysrgb&w=900", text: "Lovely for lightweight garments. Test seams and shrinkage on a sample before cutting a full project.", shop: "Amazon" } ] },
    { group: "Thread", icon: "fa-circle-dot", items: [
      { name: "All-purpose polyester thread", image: "https://images.pexels.com/photos/1212179/pexels-photo-1212179.jpeg?auto=compress&cs=tinysrgb&w=900", text: "A practical choice for everyday cotton projects. Match the colour of your main fabric.", shop: "Amazon" } ] },
    { group: "Needles & Pins", icon: "fa-thumbtack", items: [
      { name: "Universal sewing needles", image: "https://images.pexels.com/photos/31070325/pexels-photo-31070325.jpeg?auto=compress&cs=tinysrgb&w=900", text: "Start with size 80/12 for medium cotton. Replace bent or blunt needles straight away.", shop: "Amazon" } ] },
    { group: "Sewing Machines", icon: "fa-gear", items: [
      { name: "A simple mechanical machine", image: "https://images.pexels.com/photos/6461130/pexels-photo-6461130.jpeg?auto=compress&cs=tinysrgb&w=900", text: "Reliable straight stitching matters more than dozens of decorative stitches. Try the controls before you buy.", shop: "Amazon" } ] },
    { group: "Scissors & Cutters", icon: "fa-scissors", items: [
      { name: "Dedicated fabric shears", image: "https://images.pexels.com/photos/461035/pexels-photo-461035.jpeg?auto=compress&cs=tinysrgb&w=900", text: "Comfortable handles and clean cuts. Keep them for fabric only — never paper.", shop: "Amazon" } ] },
    { group: "Clips, Elastic & Hardware", icon: "fa-paperclip", items: [
      { name: "Covered elastic and sew-on clips", image: "https://images.pexels.com/photos/7256924/pexels-photo-7256924.jpeg?auto=compress&cs=tinysrgb&w=900", text: "Check stretch, attachment strength and intended age range. Small clips are unsuitable for babies.", shop: "Amazon" } ] }
  ],

  policies: [
    { slug: "privacy-policy", title: "Privacy Policy", sections: [
      ["What we collect", "When you subscribe, contact us or buy a pattern we collect the details you give us — usually your name and email address — plus basic, anonymous site analytics."],
      ["How we use it", "We use your details to answer messages, deliver patterns and send the sewing emails you asked for. We never sell your information."],
      ["Your choices", "You can unsubscribe from any email with one click, and ask us to view, correct or delete your data at any time by contacting us."],
      ["Cookies", "We use a small number of cookies to keep the site working and, with your consent, to understand how it is used. See our Cookie Policy."] ] },
    { slug: "terms", title: "Terms of Service", sections: [
      ["Using this site", "By using PatternSewer you agree to these terms. Content is provided for personal, non-commercial sewing inspiration."],
      ["Accounts and purchases", "Prices are shown in USD. Digital patterns are licensed, not sold — see the Pattern License."],
      ["Liability", "Sewing involves sharp tools and heat. Follow safety guidance and use your own judgement; we can't be responsible for results."],
      ["Changes", "We may update these terms. The latest version is always on this page."] ] },
    { slug: "affiliate-disclosure", title: "Affiliate Disclosure", sections: [
      ["How affiliate links work", "Some links to supplies are affiliate links. If you buy through them, PatternSewer may earn a small commission at no extra cost to you."],
      ["Our promise", "Recommendations are buying considerations based on what suits the projects, not paid placements."] ] },
    { slug: "disclaimer", title: "Disclaimer", sections: [
      ["Information only", "Tutorials and patterns are shared in good faith for general information. Results vary with fabric, tools and experience."],
      ["Safety", "Children's accessories with small parts are a choking hazard. Always supervise children and check finished items carefully."] ] },
    { slug: "refund-policy", title: "Refund & Delivery", sections: [
      ["Delivery", "Patterns are instant digital downloads delivered after payment. No physical item is shipped."],
      ["Refunds", "Because files can't be returned, sales are final. If a file is faulty or won't open, contact us within 14 days and we'll fix it or refund you."],
      ["Order help", "Include your order reference when you write. Never send card details by email."] ] },
    { slug: "cookie-policy", title: "Cookie Policy", sections: [
      ["Essential cookies", "Needed for basics like your cart and cookie choices."],
      ["Analytics cookies", "Only set if you accept them, to help us understand which tutorials are most useful."],
      ["Managing cookies", "Use the Cookie settings link in the footer at any time to change your choice."] ] },
    { slug: "pattern-license", title: "Pattern License", sections: [
      ["Personal use", "You may print and use patterns for your own personal sewing and gifts."],
      ["Small-batch selling", "You may sell up to 50 finished items per pattern made by your own hands. Please credit PatternSewer."],
      ["Not allowed", "Sharing, reselling or redistributing the pattern files, or mass production."] ] },
    { slug: "editorial-policy", title: "Editorial Policy", sections: [
      ["How we write", "Every tutorial is written to be clear, calm and accurate, with measurements checked before publishing."],
      ["Previews", "Projects marked 'preview' are summaries; full instructions are published once tested."],
      ["Corrections", "Spotted a mistake? Tell us and we'll correct it promptly and note the update."] ] }
  ],

  pageSeo: [
    { key: "home", label: "Home", seoTitle: "Sewing Patterns & Beginner Sewing Tutorials | PatternSewer", metaDescription: "Learn to sew with simple step-by-step tutorials and printable PDF sewing patterns — hair bows, scrunchies, patchwork, tote bags, kids' dresses and bow ties. Free bow pattern included.", metaKeywords: "sewing patterns, PDF sewing patterns, free sewing patterns, sewing tutorials for beginners, how to sew, DIY sewing projects, hair bow pattern, scrunchie pattern, tote bag pattern, patchwork quilt block", ogImage: "" },
    { key: "tutorials", label: "Tutorials", seoTitle: "Easy Sewing Tutorials for Beginners | PatternSewer", metaDescription: "Free step-by-step sewing tutorials for every kind of maker: hair bows, scrunchies, patchwork quilt blocks, tote bags, kids' dresses and bow ties.", metaKeywords: "sewing tutorials, beginner sewing projects, how to sew, easy sewing projects, step by step sewing, sewing for beginners", ogImage: "" },
    { key: "shop", label: "Shop", seoTitle: "PDF Sewing Patterns — Instant Download | PatternSewer", metaDescription: "Digital PDF sewing patterns: hair bows, scrunchies, quilt blocks, tote bags, kids' dresses and men's accessories. A4 & US Letter, instant download.", metaKeywords: "PDF sewing patterns, buy sewing patterns, digital sewing patterns, printable sewing patterns, instant download sewing patterns", ogImage: "" },
    { key: "free-patterns", label: "Free Patterns", seoTitle: "Free Sewing Patterns (Printable PDF) | PatternSewer", metaDescription: "Download free printable sewing patterns from PatternSewer, starting with the fabric hair bow cutting guide with a 1 inch test square.", metaKeywords: "free sewing patterns, free PDF sewing pattern, free hair bow pattern, printable sewing pattern free", ogImage: "" },
    { key: "supplies", label: "Supplies We Love", seoTitle: "Sewing Supplies for Beginners | PatternSewer", metaDescription: "A beginner's buying guide to sewing supplies: fabrics, thread, needles, sewing machines, scissors, clips and elastic.", metaKeywords: "sewing supplies, best fabric for beginners, quilting cotton, sewing thread, sewing needles, fabric scissors, beginner sewing machine", ogImage: "" },
    { key: "about", label: "About", seoTitle: "Meet Mathilda — About PatternSewer", metaDescription: "Meet the maker behind PatternSewer and our gentle, practical sewing philosophy: one skill at a time, press as you go, patience over speed.", metaKeywords: "about PatternSewer, sewing blog, sewing teacher, handmade sewing", ogImage: "" },
    { key: "contact", label: "Contact", seoTitle: "Contact Mathilda | PatternSewer", metaDescription: "Questions, kind notes or pattern help — get in touch with PatternSewer.", metaKeywords: "contact PatternSewer, sewing help, sewing pattern support", ogImage: "" },
    { key: "search", label: "Search", seoTitle: "Search | PatternSewer", metaDescription: "Search PatternSewer tutorials, PDF patterns and sewing supplies.", metaKeywords: "search sewing tutorials, find sewing patterns", ogImage: "" },
    { key: "sitemap", label: "Site map", seoTitle: "Site Map | PatternSewer", metaDescription: "Every page on PatternSewer: tutorials, patterns, categories and policies.", metaKeywords: "", ogImage: "" },
    { key: "cart", label: "Bag", seoTitle: "Your Bag | PatternSewer", metaDescription: "Your PatternSewer shopping bag.", metaKeywords: "", ogImage: "" },
    { key: "checkout", label: "Checkout", seoTitle: "Checkout | PatternSewer", metaDescription: "Secure checkout for PatternSewer digital patterns.", metaKeywords: "", ogImage: "" }
  ],

  slides: [
    { image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/12c17209-5316-4a8a-b311-8a7ca8eac079/sewing-hero.webp", eyebrow: "A little creativity. A lot of heart.", title: "Sew Something <em>Beautiful,</em> One Stitch at a Time", text: "Simple tutorials, lovely patterns, and inspiration for turning fabric into something you love.", cta: ["Start Learning", "tutorials"], cta2: ["Browse Patterns", "shop"] },
    { image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b9e9c7a6-4e05-4fa1-8cdd-f51ab1ccb060/sewing-project-0.webp", eyebrow: "Free PDF pattern", title: "Your next lovely make starts <em>here.</em>", text: "Download the free fabric hair bow cutting guide — measured, printable and beginner-friendly.", cta: ["Get Free Pattern", "free-patterns"], cta2: ["Read the tutorial", "tutorials/fabric-hair-bow"] },
    { image: "https://pattern-sewer-stitch-studio.lovable.app/__l5e/assets-v1/b363e513-22cc-4d80-8c9a-dd9c457beffd/sewing-project-2.webp", eyebrow: "The pattern shop", title: "Patterns to <em>fall in love</em> with", text: "Scrunchies, bows, patchwork, totes, kids' dresses and bow ties — instant PDF downloads.", cta: ["Visit the shop", "shop"], cta2: ["Supplies we love", "supplies"] }
  ],

  /* ---------- Demo dashboard data ---------- */
  customers: [
    { id: "C-1001", name: "Ayesha Khan", email: "ayesha@example.com", country: "Pakistan", joined: "2026-08-14" },
    { id: "C-1002", name: "Emily Carter", email: "emily@example.com", country: "United Kingdom", joined: "2026-08-29" },
    { id: "C-1003", name: "Sofia Rossi", email: "sofia@example.com", country: "Italy", joined: "2026-09-10" },
    { id: "C-1004", name: "Hannah Lee", email: "hannah@example.com", country: "United States", joined: "2026-09-22" },
    { id: "C-1005", name: "Maria Gomez", email: "maria@example.com", country: "Spain", joined: "2026-10-03" },
    { id: "C-1006", name: "Olivia Brown", email: "olivia@example.com", country: "Canada", joined: "2026-10-19" },
    { id: "C-1007", name: "Fatima Noor", email: "fatima@example.com", country: "UAE", joined: "2026-11-02" },
    { id: "C-1008", name: "Chloe Martin", email: "chloe@example.com", country: "France", joined: "2026-11-21" }
  ],
  orders: [
    { id: "PS-24031", date: "2026-11-30", customer: "Chloe Martin", email: "chloe@example.com", items: [["everyday-tote", 1], ["scrunchie-set", 1]], total: 14, status: "Completed" },
    { id: "PS-24030", date: "2026-11-29", customer: "Fatima Noor", email: "fatima@example.com", items: [["little-linen-dress", 1]], total: 12, status: "Completed" },
    { id: "PS-24029", date: "2026-11-27", customer: "Hannah Lee", email: "hannah@example.com", items: [["bow-pattern-pack", 2]], total: 12, status: "Processing" },
    { id: "PS-24028", date: "2026-11-25", customer: "Emily Carter", email: "emily@example.com", items: [["patchwork-quilt-block", 1]], total: 8, status: "Completed" },
    { id: "PS-24027", date: "2026-11-22", customer: "Olivia Brown", email: "olivia@example.com", items: [["classic-tie-bow-tie", 1], ["bow-pattern-pack", 1]], total: 13, status: "Completed" },
    { id: "PS-24026", date: "2026-11-18", customer: "Ayesha Khan", email: "ayesha@example.com", items: [["scrunchie-set", 1]], total: 5, status: "Refunded" },
    { id: "PS-24025", date: "2026-11-12", customer: "Sofia Rossi", email: "sofia@example.com", items: [["everyday-tote", 1]], total: 9, status: "Completed" },
    { id: "PS-24024", date: "2026-11-05", customer: "Maria Gomez", email: "maria@example.com", items: [["little-linen-dress", 1], ["scrunchie-set", 1]], total: 17, status: "Completed" }
  ],
  subscribers: [
    { email: "ayesha@example.com", date: "2026-08-14", source: "Home" },
    { email: "emily@example.com", date: "2026-08-29", source: "Footer" },
    { email: "sofia@example.com", date: "2026-09-10", source: "Free Patterns" },
    { email: "hannah@example.com", date: "2026-09-22", source: "Home" },
    { email: "olivia@example.com", date: "2026-10-19", source: "Footer" },
    { email: "chloe@example.com", date: "2026-11-21", source: "About" }
  ],
  messages: [
    { id: 1, date: "2026-11-28", name: "Hannah Lee", email: "hannah@example.com", subject: "Printer scaling question", message: "My test square measures 0.9 in — what should I change?", read: false },
    { id: 2, date: "2026-11-20", name: "Sofia Rossi", email: "sofia@example.com", subject: "Lovely tote pattern!", message: "Just finished the tote, the instructions were so clear. Thank you!", read: true }
  ],
  revenue: [
    { m: "Jun", v: 182 }, { m: "Jul", v: 240 }, { m: "Aug", v: 318 }, { m: "Sep", v: 402 }, { m: "Oct", v: 466 }, { m: "Nov", v: 548 }
  ]
};
