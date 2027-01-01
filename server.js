require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const app = express();

app.enable('trust proxy');

// Canonical Domain Redirect (Production only)
app.use((req, res, next) => {
  const host = req.get('host');
  if (process.env.NODE_ENV === 'production' && host && host !== 'www.taxclearance.space') {
    return res.redirect(301, `https://www.taxclearance.space${req.originalUrl}`);
  }
  next();
});

// Global siteUrl and req middleware (always canonical www host in production)
app.use((req, res, next) => {
  res.locals.req = req;
  const rawSiteUrl = (process.env.SITE_URL || (req.protocol + '://' + req.get('host'))).replace(/\/+$/, '');
  res.locals.siteUrl = process.env.NODE_ENV === 'production'
    ? rawSiteUrl.replace(/^http:\/\//i, 'https://').replace('://taxclearance.space', '://www.taxclearance.space')
    : rawSiteUrl;
  next();
});

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Auto-clean stale node-sqlite3-wasm lock directory (left behind on crash)
const dbLockDir = path.join(__dirname, 'database/taxclearance.db.lock');
if (fs.existsSync(dbLockDir)) {
  try { fs.rmSync(dbLockDir, { recursive: true, force: true }); } catch {}
}

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Expose safe feature flags to all templates (never secrets)
const { getFeatureFlags } = require('./config/feature-flags');
app.use((req, res, next) => {
  res.locals.featureFlags = getFeatureFlags();
  next();
});

// Routes
const publicRoutes = require('./routes/public');
const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth');
const communityRoutes = require('./routes/community');

app.use('/', authRoutes);
app.use('/', communityRoutes);
app.use('/', publicRoutes);
app.use('/api', apiRoutes);
app.use('/admin', adminRoutes);

// 404 handler
app.use(async (req, res, next) => {
  try {
    const { getAllSettings } = require('./database/db');
    const settings = await getAllSettings();
    res.status(404).render('404', {
      settings,
      page: '404',
      title: '404 — Page Not Found | Tax Clearance',
      description: 'The page you are looking for could not be found.',
    });
  } catch (err) {
    next(err);
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('<h1>Server Error</h1><p>' + err.message + '</p>');
});

const { initializeDatabase, db } = require('./database/db');
const PORT = process.env.PORT || 3000;

// All known committed images in public/uploads/ and public/images/
const SLUG_IMAGE_MAP = [
  { slugPart: 'section-179',            image: '/uploads/section_179_vs_bonus_depreciation_2026.jpg' },
  { slugPart: 'bonus-deprec',           image: '/uploads/section_179_vs_bonus_depreciation_2026.jpg' },
  { slugPart: 'dependency-rule',        image: '/uploads/irs_dependency_rules_guide_2026.jpg' },
  { slugPart: 'qualifying-child',       image: '/uploads/irs_dependency_rules_guide_2026.jpg' },
  { slugPart: 'spains-50m',             image: '/uploads/world_cup_tax_spain_2026.png' },
  { slugPart: 'world-cup-prize',        image: '/uploads/spain_world_cup_tax_2026.png' },
  { slugPart: 'world-cup',              image: '/uploads/world_cup_tax_spain_2026.png' },
  { slugPart: 'sell-your-home',         image: '/uploads/home_sale_tax_free_2026.png' },
  { slugPart: 'home-sale',              image: '/uploads/home_sale_tax_free_2026.png' },
  { slugPart: 'capital-gains-tax-rates',image: '/uploads/capital_gains_tax_2026.png' },
  { slugPart: 'capital-gains',          image: '/uploads/capital_gains_tax_realistic.png' },
  { slugPart: 'qcd',                    image: '/uploads/charitable_contributions.png' },
  { slugPart: 'tariff-brazil',          image: '/uploads/us_brazil_tariff_2026.png' },
  { slugPart: 'mileage-rate',           image: '/uploads/gas_pump_mileage_rate_2026.png' },
  { slugPart: 'rmd-penalty',            image: '/uploads/missed_rmd_form_5329.png' },
  { slugPart: 'required-minimum',       image: '/uploads/missed_rmd_form_5329.png' },
  { slugPart: 'form-8606',              image: '/uploads/ira_double_tax_form_8606.png' },
  { slugPart: 'taxed-twice-ira',        image: '/uploads/ira_double_tax_form_8606.png' },
  { slugPart: 'voids-trump-irs',        image: '/uploads/irs_settlement_voided_macro_2026.png' },
  { slugPart: 'gig-economy',            image: '/uploads/gig_economy_social_security_2026.png' },
  { slugPart: 'reps-audit',             image: '/uploads/reps_audit_trap_2026.png' },
  { slugPart: 'form-1099-r',            image: '/uploads/form_1099r_tax_realistic_2026.png' },
  { slugPart: 'diy-taxes',              image: '/uploads/diy_vs_pro_taxes.png' },
  { slugPart: 'freelancers-schedule',   image: '/uploads/freelancer_outside.png' },
  { slugPart: 'automates-penalty',      image: '/uploads/irs_penalty_relief.png' },
  { slugPart: 'tax-bracket-updates',    image: '/img/articles/tax-brackets-2025.png' },
  { slugPart: 'overlooked-tax-deduct',  image: '/img/articles/standard-deduction-2025.png' },
  { slugPart: 'june-jobs',              image: '/uploads/june_jobs_report.png' },
  { slugPart: 'us-job-growth',          image: '/uploads/june_jobs_report.png' },
  { slugPart: 'jobs-report',            image: '/uploads/june_jobs_report.png' },
  { slugPart: 'irs-safe-harbor',        image: '/uploads/irs_safe_harbor_photo.png' },
  { slugPart: 'trump-account',          image: '/uploads/trump_account_tax.png' },
  { slugPart: 'working-families',       image: '/uploads/trump_account_tax.png' },
  { slugPart: 'property-tax',           image: '/uploads/property_tax_relief_photo.png' },
  { slugPart: 'counties-opt-out',       image: '/uploads/property_tax_relief_photo.png' },
  { slugPart: 'opt-out',                image: '/uploads/property_tax_relief_photo.png' },
  { slugPart: 'ai-risk',                image: '/uploads/irs_ai_risks_photo.png' },
  { slugPart: 'circular-230',           image: '/uploads/irs_ai_risks_photo.png' },
  { slugPart: 'charitable',             image: '/uploads/charitable_contributions.png' },
  { slugPart: 'obbba',                  image: '/uploads/obbba_tax_bill.png' },
  { slugPart: 'big-beautiful',          image: '/uploads/obbba_tax_bill.png' },
  { slugPart: 'digital-service',        image: '/uploads/digital_tax_concept.png' },
  { slugPart: 'dst',                    image: '/uploads/digital_tax_concept.png' },
  { slugPart: 'polestar',               image: '/uploads/polestar_ev_ban.png' },
  { slugPart: 'gift-tax',               image: '/uploads/gift_tax_safe_harbor_2026.png' },
  { slugPart: 'advocate',               image: '/uploads/advocate_report_2026.png' },
];

function fileExists(imgPath) {
  try {
    let normalizedPath = imgPath.startsWith('/') ? imgPath.slice(1) : imgPath;
    if (!normalizedPath.includes('/')) {
      normalizedPath = 'images/' + normalizedPath;
    }
    return fs.existsSync(path.join(__dirname, 'public', normalizedPath));
  } catch { return false; }
}

async function fixImagePaths() {
  try {
    const articles = await db.all('SELECT id, slug, featured_image FROM articles');
    let fixed = 0;
    for (const article of articles) {
      const cur = article.featured_image || '';
      
      // Ensure leading slash for relative filenames (e.g., aca_age_26...)
      if (cur && !cur.startsWith('/')) {
        let testPath = cur.includes('/') ? '/' + cur : '/images/' + cur;
        if (fileExists(testPath)) {
          await db.run('UPDATE articles SET featured_image = ? WHERE id = ?', [testPath, article.id]);
          console.log(`🖼️  Image prefix fixed: [${article.id}] ${article.slug} => ${testPath}`);
          fixed++;
          continue;
        }
      }

      // Skip if current file actually exists on disk and starts with a slash
      if (cur && cur.startsWith('/') && fileExists(cur)) continue;

      // Find a replacement based on slug
      const fix = SLUG_IMAGE_MAP.find(m => article.slug && article.slug.includes(m.slugPart));
      if (fix && fileExists(fix.image)) {
        await db.run('UPDATE articles SET featured_image = ? WHERE id = ?', [fix.image, article.id]);
        console.log(`🖼️  Image fixed: [${article.id}] ${article.slug} => ${fix.image}`);
        fixed++;
      } else if (cur) {
        console.log(`⚠️  No fix found: [${article.id}] ${article.slug} has missing image: ${cur}`);
      }
    }
    if (fixed > 0) console.log(`✅ Fixed ${fixed} article image paths.`);
    else console.log('✅ All article images OK.');
  } catch (e) {
    console.error('Image path migration error (non-fatal):', e.message);
  }
}

async function insertTrumpArticle() {
  try {
    // Only seed missing historical posts — NEVER overwrite publish_date or views on existing live records!
    const exists = await db.get("SELECT id FROM articles WHERE slug = 'trump-federal-challenge-new-york-luxury-pied-a-terre-tax'");
      if (exists) {
        // Leave existing article publish_date & views intact to preserve SEO and real metrics
      } else {
        console.log('ℹ️ Skipping legacy Trump NYC article auto-insert (use admin editor or publish script).');
      }

      const slug2 = 'trump-legal-challenge-nyc-luxury-second-home-tax-guide';
      const exists2 = await db.get("SELECT id FROM articles WHERE slug = ?", [slug2]);
      if (!exists2) {
        const content2 = `<p>New York City’s new tax on certain high-value non-primary residences has quickly become the center of a legal and political dispute.</p>
<p>President Donald Trump said he was assessing whether the federal government could mount a legal challenge against the city’s new "pied-à-terre" surcharge, while a separate lawsuit by New York City homeowners has already resulted in a temporary court order affecting the rollout of the program.</p>
<p>The controversy raises an important question for wealthy homeowners and real estate investors: <em>What happens when a local property tax becomes the subject of a federal legal challenge?</em></p>
<p>Here is what taxpayers and property owners should understand about the new NYC surcharge, the current legal dispute, and what could happen next.</p>
<h2>What Is the NYC Pied-à-Terre Tax?</h2>
<p>The tax is an annual surcharge on certain residential properties in New York City that are not used as the owner's primary residence. The policy was designed to increase taxes on high-value secondary residences, particularly properties owned by people whose primary residence is outside New York City.</p>
<p>According to New York City’s Department of Finance, the surcharge can apply during the 2026–27 and 2027–28 property tax years to:</p>
<ul>
  <li>One-, two-, and three-family homes valued at $5 million or more</li>
  <li>Condominiums and cooperative units valued at $1 million or more</li>
</ul>
<p>The surcharge generally does not apply when the property qualifies as a primary residence under the applicable rules or falls within certain exemptions. The city estimates that the tax could generate substantial additional revenue, with earlier analysis from the NYC Comptroller estimating the program could potentially raise around $500 million annually.</p>
<h2>Why Is Trump Considering a Legal Challenge?</h2>
<p>Trump criticized the new surcharge and said his administration was examining whether the federal government could challenge it. That does not mean the federal government has already filed a lawsuit or that the tax has been declared unconstitutional. At this stage, the issue is whether the federal government has a legal basis to intervene against a tax created and administered at the state and local level.</p>
<p>That distinction matters. A presidential statement about potentially challenging a tax is different from an actual federal lawsuit, injunction, or court ruling. For property owners, the practical question is therefore not simply whether Trump opposes the tax, but whether a court ultimately determines that the tax or its implementation violates applicable law.</p>
<h2>A Separate Lawsuit Has Already Put the Rollout Under Pressure</h2>
<p>The federal discussion comes as the NYC tax is already facing a separate legal challenge from property owners. A Staten Island judge temporarily blocked aspects of the city's rollout after homeowners challenged the way the program was being implemented. The lawsuit focuses on the city's process for identifying potentially affected properties and notifying owners.</p>
<p>The dispute is significant because some property owners who say their homes are actually their primary residences received notices indicating that their properties could be subject to the surcharge. The temporary court action therefore concerns not only the tax itself, but also how the city identified properties and placed the burden on owners to establish that they qualified for an exemption.</p>
<h2>Who Could Be Affected?</h2>
<p>The tax is aimed at a relatively narrow group of property owners. A typical homeowner with an ordinary primary residence is generally outside the intended scope of the surcharge. For the 2026–27 and 2027–28 property tax years, NYC lists the following general thresholds:</p>
<h3>One-, Two-, and Three-Family Homes</h3>
<p>Properties valued by the Department of Finance at:</p>
<ul>
  <li>$5 million or more but less than $15 million — 0.8%</li>
  <li>$15 million or more but less than $25 million — 1.05%</li>
  <li>$25 million or more — 1.3%</li>
</ul>
<h3>Condominiums and Cooperatives</h3>
<p>For the current property tax years, NYC states that the surcharge may apply to condominium and cooperative units with a Department of Finance value of $1 million or more. This distinction is important because the valuation methodology for different types of residential property is not identical.</p>
<h2>Is Every Second Home Taxed?</h2>
<p>No. Calling the measure a "second-home tax" can make the rule sound broader than it actually is. The key issue is whether the property is considered a non-primary residence under the applicable NYC rules.</p>
<p>The city says the surcharge generally does not apply when the property is used as a primary residence by:</p>
<ul>
  <li>The owner</li>
  <li>A qualifying tenant</li>
  <li>An immediate family member of the owner</li>
  <li>Certain individuals with a majority interest in an entity owning the property</li>
</ul>
<p>The exact exemption requirements matter, which means property owners should not assume that simply calling a property a primary residence is sufficient. Documentation can become important if the Department of Finance questions the property's status.</p>
<h2>Why the Primary-Residence Question Matters</h2>
<p>The current legal dispute highlights a broader issue in property taxation: <em>How does the government determine whether a luxury property is actually a primary residence?</em></p>
<p>A property owner might own a high-value apartment but maintain another home elsewhere. Another owner might have a New York City property that is legitimately their primary residence but still receive a notice because the property appears on a potentially affected list. That is why documentation can become critical. Taxpayers may need records supporting where they actually live, how the property is used, and whether another property is treated as their primary residence.</p>
<h2>What Should Property Owners Do Now?</h2>
<p>The current legal uncertainty does not mean property owners should ignore notices from the NYC Department of Finance. The Department of Finance says owners who received a notice and believe they are exempt must respond by the deadline stated in the notice and provide information supporting the exemption.</p>
<p>For the current cycle, NYC lists <strong>August 21, 2026</strong> as the deadline for residential homes and condos, and <strong>August 24, 2026</strong> for cooperative units.</p>
<p>Property owners should therefore:</p>
<ul>
  <li>Review the notice carefully.</li>
  <li>Determine how the property is classified.</li>
  <li>Confirm the property's Department of Finance valuation.</li>
  <li>Review whether a primary-residence or other exemption applies.</li>
  <li>Gather supporting documentation.</li>
  <li>Respond within the applicable deadline.</li>
  <li>Monitor the ongoing court proceedings.</li>
</ul>
<h2>What Could Happen Next?</h2>
<p>Several outcomes remain possible:</p>
<ul>
  <li>The courts could allow the NYC program to continue substantially as designed.</li>
  <li>The city could be required to modify how it identifies properties or communicates with owners.</li>
  <li>The litigation could produce additional guidance about exemptions and the government's burden of proof.</li>
  <li>Separately, the federal government could decide whether to pursue its own legal challenge.</li>
</ul>
<p>At this point, it is important to distinguish between what has already happened and what remains hypothetical. The NYC surcharge exists, the rollout has faced a state-court challenge, and Trump has said he is considering possible federal action. But the ultimate legal outcome has not yet been determined.</p>
<h2>Why This Matters Beyond New York</h2>
<p>The dispute could become an important case study in how cities attempt to tax high-value residential property. If the program survives, other jurisdictions could look at similar approaches to raising revenue from expensive secondary residences.</p>
<h2>Final Takeaway</h2>
<p>New York City's luxury second-home tax is no longer just a tax-policy debate. It is now a developing legal dispute involving property owners, New York City officials, state courts, and potentially the federal government.</p>
<p>For affected homeowners, the most important step is not to assume that the tax will disappear because of the current litigation. Instead, review the applicable rules, understand your property's classification, preserve supporting records, and pay attention to official notices and court developments.</p>`;

        await db.run(`
          INSERT INTO articles (title, slug, content, excerpt, author_id, category_id, status, featured_image, seo_title, seo_description, seo_keywords, reading_time, publish_date, views)
          VALUES (?, ?, ?, ?, 1, 1, 'published', ?, ?, ?, ?, 5, CURRENT_TIMESTAMP, 1800)
        `, [
          "Trump Considers Legal Challenge to New York City’s Luxury Second-Home Tax: What Property Owners Need to Know",
          slug2,
          content2,
          "New York City’s new tax on high-value non-primary residences has become the center of a legal and political dispute. Here is what taxpayers and property owners should understand about the NYC surcharge and what could happen next.",
          "/images/nyc_luxury_condos.jpg",
          "Trump Legal Challenge NYC Luxury Second-Home Tax Guide",
          "A comprehensive guide for property owners on the NYC pied-à-terre tax, exemptions, deadlines, and the potential federal legal challenge being considered by Donald Trump.",
          "NYC pied-a-terre tax guide, Trump NY luxury tax challenge, second home tax NYC exemptions, property tax NYC 2026, Zohran Mamdani tax"
        ]);
        console.log('✅ Inserted NYC Condos guide article.');
      }

      const slug3 = 'maryland-digital-ad-tax-invalidated-2026-analysis';
      const exists3 = await db.get("SELECT id FROM articles WHERE slug = ?", [slug3]);
      if (!exists3) {
        const content3 = `<p>In a landmark decision that could reverberate across the country, the Maryland Tax Court has officially invalidated the state's pioneering <strong>Digital Advertising Gross Revenues Tax</strong>. The ruling strikes down what was widely considered a test case for state-level taxation of digital economy giants.</p>

<p>The court concluded that the tax, which levied a surcharge on revenue generated from digital advertising within the state, violated both the federal <strong>Internet Tax Freedom Act (ITFA)</strong> and the U.S. Constitution's Commerce Clause.</p>

<h2>The Origins of the Digital Ad Tax</h2>

<p>Enacted amidst significant controversy, Maryland was the first state in the U.S. to pass a tax specifically targeting digital advertising revenue. The tax applied primarily to large technology companies—such as Google, Meta, and Amazon—that derive substantial income from targeted online ads displayed to users located in Maryland.</p>

<p>The core argument from state lawmakers was that these massive digital platforms were profiting immensely from Maryland residents' data and attention, yet paying disproportionately little in state corporate taxes compared to traditional businesses with physical footprints.</p>

<h2>Why the Court Struck It Down</h2>

<p>The court's decision hinged on two primary legal hurdles that critics of the tax have cited since its inception:</p>

<ul>
  <li><strong>The Internet Tax Freedom Act (ITFA):</strong> The ITFA prohibits states from imposing "discriminatory taxes on electronic commerce." The court agreed with the plaintiffs that Maryland's law unfairly singled out digital advertising for taxation while leaving traditional offline advertising (like print, radio, and television) untaxed.</li>
  <li><strong>The Commerce Clause:</strong> The ruling also noted that the tax inherently burdened interstate commerce. Because digital advertising operates seamlessly across state lines, calculating the exact portion of revenue derived "within Maryland" proved highly complex, and the tax's structure was found to penalize companies based on their out-of-state operations.</li>
</ul>

<h2>A Blueprint for Legal Challenges</h2>

<p>Tax experts and legal scholars are already analyzing the Maryland decision as a definitive roadmap for fighting similar legislation. In recent years, several other states—including New York, Massachusetts, and Texas—have explored or introduced bills mirroring Maryland's approach.</p>

<p>This ruling sets a powerful precedent. States attempting to tax the digital economy will now have to navigate the strict boundaries set by the ITFA, ensuring that any new digital tax cannot be construed as discriminating against electronic commerce in favor of traditional commerce.</p>

<h2>What Happens Next?</h2>

<p>The state of Maryland is expected to appeal the decision, meaning the legal battle may ultimately reach the state's highest court, or potentially even the federal courts, given the constitutional and ITFA questions involved.</p>

<p>For now, large tech platforms have secured a significant victory. Meanwhile, state governments facing budget shortfalls will need to return to the drawing board to find constitutionally sound methods for taxing the evolving digital landscape.</p>`;

        await db.run(`
          INSERT INTO articles (title, slug, content, excerpt, author_id, category_id, status, featured_image, seo_title, seo_description, seo_keywords, reading_time, publish_date, views)
          VALUES (?, ?, ?, ?, 1, 1, 'published', ?, ?, ?, ?, 4, CURRENT_TIMESTAMP, 1200)
        `, [
          "Maryland's Pioneering Digital Ad Tax Invalidated by Tax Court",
          slug3,
          content3,
          "The Maryland Tax Court has struck down the state's digital advertising gross revenues tax, citing violations of the Internet Tax Freedom Act and the U.S. Constitution.",
          "/images/maryland_digital_ad_tax.jpg",
          "Maryland Digital Ad Tax Invalidated | ITFA Ruling 2026",
          "The Maryland Tax Court has invalidated the state's controversial digital advertising tax, setting a major precedent for state-level taxation of tech giants.",
          "Maryland digital ad tax, ITFA violation, Internet Tax Freedom Act, digital advertising tax ruling, state digital taxes 2026, tech company taxes"
        ]);
        console.log('✅ Inserted Maryland Digital Ad Tax article.');
      }

      const slug4 = 'proposed-irs-rules-refundable-tax-credits-2026';
      const exists4 = await db.get("SELECT id FROM articles WHERE slug = ?", [slug4]);
      if (!exists4) {
        const content4 = `<p><strong>What U.S. taxpayers and tax professionals need to know about the latest Treasury and IRS proposal.</strong></p>

<p>A new U.S. tax proposal is putting refundable tax credits under the spotlight.</p>

<p>On August 19, 2026, the U.S. Department of the Treasury and the Internal Revenue Service issued proposed regulations addressing eligibility for the refundable portions of certain individual tax credits. The proposal is intended to clarify how federal law governing public benefits applies to these refundable credits.</p>

<p>Importantly, <strong>these are proposed regulations—not final rules</strong>. That distinction matters for taxpayers and tax professionals preparing for future filing seasons.</p>

<h2>Which tax credits are involved?</h2>

<p>The proposal focuses on the refundable portions of several major tax credits, including:</p>

<ul>
  <li>Earned Income Tax Credit (EITC)</li>
  <li>Additional Child Tax Credit (ACTC)</li>
  <li>American Opportunity Tax Credit (AOTC)</li>
  <li>Saver's Match Credit</li>
</ul>

<p>The Treasury and the IRS say the proposed rules would clarify that the refundable portions of these credits are considered federal public benefits, making them subject to eligibility restrictions under the Personal Responsibility and Work Opportunity Reconciliation Act of 1996 (PRWORA).</p>

<h2>Why does "refundable" matter?</h2>

<p>A refundable tax credit can provide a taxpayer with a direct payment even when the credit exceeds the taxpayer's total federal income tax liability. This makes refundable credits fundamentally different from ordinary nonrefundable credits, which can only reduce tax liability down to zero.</p>

<p>For example, if a taxpayer has a tax liability of $1,000 but qualifies for a $2,000 refundable credit, the refundable structure can potentially result in a $1,000 payment beyond the tax liability. Under the proposed framework, eligibility for that remaining refundable portion could depend on whether the taxpayer falls within the categories permitted under federal law.</p>

<h2>Who could be affected?</h2>

<p>The proposal is particularly important for taxpayers whose immigration or legal status does not fall within the categories recognized under the applicable federal public-benefit rules.</p>

<p>The Treasury announcement states that the proposed regulations are intended to prevent individuals who are legally barred from receiving federal public benefits from receiving the refundable portions of these credits. At the same time, reporting on the proposal has highlighted that some <strong>lawfully present immigrants</strong> could also be affected depending on their specific status and whether they fall within the qualifying categories. This makes the determination far more complicated than simply asking whether someone is a U.S. citizen.</p>

<h2>What does this mean for tax professionals?</h2>

<p>For tax preparers, the issue goes well beyond calculating income and applying standard credit formulas. Tax professionals may need to pay much closer attention to several key areas:</p>

<ul>
  <li><strong>1. Immigration-status documentation:</strong> Taxpayer eligibility may require additional documentation or rigorous verification of the taxpayer's legal status.</li>
  <li><strong>2. Refundable vs. nonrefundable benefits:</strong> A taxpayer's eligibility for a credit does not necessarily mean every portion of that credit will be refundable.</li>
  <li><strong>3. Client communication:</strong> Preparers should clearly explain to clients that the current proposal is not the same as a final, binding rule.</li>
  <li><strong>4. Future filing-season procedures:</strong> Tax software, IRS instructions, due-diligence procedures, and documentation requirements could change significantly if these regulations are finalized.</li>
</ul>

<h2>What should taxpayers do now?</h2>

<p>There is no reason to assume that the proposed rules are already the final filing requirements. Instead, proactive taxpayers should take the following steps:</p>

<ul>
  <li>Keep their tax and immigration-related documentation highly organized.</li>
  <li>Avoid relying on social-media headlines to determine their eligibility.</li>
  <li>Discuss their individual circumstances with a qualified, licensed tax professional.</li>
  <li>Watch closely for final Treasury and IRS guidance.</li>
  <li>Review the rules again before filing a return affected by the new requirements.</li>
</ul>

<h2>The bigger picture</h2>

<p>This development shows how U.S. tax administration is increasingly intersecting with <strong>immigration status, identity verification, and eligibility for refundable tax benefits</strong>.</p>

<p>For tax professionals, the takeaway is simple:</p>

<blockquote><strong>Tax eligibility is not always determined by income alone.</strong></blockquote>

<p>As the proposed regulations move through the complex rulemaking process, tax preparers should watch carefully for changes to eligibility rules, documentation requirements, and IRS filing guidance.</p>

<h3>Bottom Line</h3>

<p>The Treasury and IRS proposal could significantly affect how certain refundable tax credits are claimed by taxpayers whose immigration status falls outside the categories recognized under federal public-benefit law. But remember, <strong>the rules are still proposed</strong>.</p>

<p>For now, the most important step for tax professionals is to understand the proposal, identify potentially affected client groups, and monitor the final regulations before changing any standard filing practices.</p>

<p><em>This article is for informational purposes only and should not be treated as professional tax or legal advice.</em></p>`;

        await db.run(`
          INSERT INTO articles (title, slug, content, excerpt, author_id, category_id, status, featured_image, seo_title, seo_description, seo_keywords, reading_time, publish_date, views)
          VALUES (?, ?, ?, ?, 1, 1, 'published', ?, ?, ?, ?, 4, CURRENT_TIMESTAMP, 1400)
        `, [
          "Proposed IRS Rules Could Change Who Gets Refundable Tax Credits",
          slug4,
          content4,
          "A new U.S. tax proposal is putting refundable tax credits under the spotlight. Here is what taxpayers and tax professionals need to know about the latest Treasury and IRS proposal.",
          "/images/irs_refundable_credits_proposal.jpg",
          "Proposed IRS Rules: Refundable Tax Credits Eligibility Changes 2026",
          "The Treasury and IRS issued proposed regulations addressing eligibility for the refundable portions of certain individual tax credits, including EITC and ACTC. Learn who is affected.",
          "IRS proposed rules, refundable tax credits 2026, EITC eligibility, ACTC changes, federal public benefits, tax professionals guide, IRS tax updates"
        ]);
        console.log('✅ Inserted IRS Refundable Credits article.');
      }

      const slug5 = 'irs-going-digital-taxpayers-professionals-online-2026';
      const exists5 = await db.get("SELECT id FROM articles WHERE slug = ?", [slug5]);
      if (!exists5) {
        const content5 = `<p><strong>August 28, 2026</strong></p>

<p>The IRS is continuing its shift toward a more digital tax system, giving taxpayers, businesses, and tax professionals more ways to handle common tax tasks without calling the agency or sending paperwork by mail.</p>

<p>In a new announcement on August 28, the IRS encouraged taxpayers to make greater use of its online services, highlighting tools for checking tax records, making payments, viewing notices, tracking refunds, managing payment plans, and handling certain authorization requests.</p>

<p>For taxpayers who still associate the IRS with paper forms, long phone waits, and mailed notices, the change is significant.</p>

<h2>What Can You Do Through an IRS Online Account?</h2>

<p>The IRS Individual Online Account has become a central place for taxpayers to access their federal tax information.</p>

<p>After signing in, eligible taxpayers can:</p>

<ul>
  <li>View tax balances by year</li>
  <li>Make payments or schedule future payments</li>
  <li>Review payment history</li>
  <li>View important tax-return information, including adjusted gross income</li>
  <li>Access tax transcripts</li>
  <li>View available information returns, including certain Forms W-2 and 1099</li>
  <li>Check refund and amended-return status</li>
  <li>View digital IRS notices</li>
  <li>Request an Identity Protection PIN</li>
  <li>Review and electronically sign certain authorization requests from tax professionals</li>
</ul>

<p>This means taxpayers can now complete many routine tasks online instead of relying entirely on traditional IRS correspondence.</p>

<h2>A New Way to Show Tax Compliance</h2>

<p>One of the more notable recent developments is the IRS's digitally authenticated <strong>Tax Compliance Report</strong>.</p>

<p>The report can be downloaded through the Individual Online Account and is designed to verify whether a taxpayer has filed returns and paid taxes on time. Organizations receiving the report can use its digital certificate to verify that the document is authentic.</p>

<p>The report may be useful when a taxpayer needs to demonstrate federal tax compliance for purposes such as employment, loans, government benefits, or other services.</p>

<p>This is different from simply downloading a tax transcript. A transcript provides specific tax information, while the compliance report is designed to communicate a taxpayer's compliance status in a digitally authenticated format.</p>

<h2>Businesses Have Their Own Online Account</h2>

<p>The digital expansion isn't limited to individual taxpayers.</p>

<p>Eligible businesses can use the <strong>Business Tax Account</strong> to access certain federal tax information and perform tax-related tasks online.</p>

<p>Depending on the business structure and the user's role, available features may include:</p>

<ul>
  <li>Viewing business information</li>
  <li>Checking account balances</li>
  <li>Reviewing payment history</li>
  <li>Making federal tax deposits and other payments</li>
  <li>Accessing tax transcripts</li>
  <li>Obtaining an EIN verification letter</li>
  <li>Viewing tax compliance reports</li>
  <li>Reviewing certain IRS notices</li>
  <li>Managing account access for authorized users</li>
</ul>

<p>The Business Tax Account is available to several types of entities, including sole proprietors, partnerships, S corporations, C corporations, governments, and certain tax-exempt organizations, although access can vary depending on the user's role.</p>

<h2>What About Tax Professionals?</h2>

<p>Tax professionals are also becoming part of the IRS's digital workflow.</p>

<p>Through the <strong>Tax Pro Account</strong>, eligible practitioners can manage certain taxpayer authorizations online. Features include requesting powers of attorney and tax information authorizations, checking authorization status, viewing active authorizations, and withdrawing authorizations.</p>

<p>When both the tax professional and taxpayer have IRS online accounts, certain authorization requests can be handled electronically.</p>

<p>For tax firms, this can reduce the amount of administrative work associated with traditional authorization processes.</p>

<h2>Refunds, Payments and Tax Records</h2>

<p>The IRS also continues to provide separate online tools for some of the most common taxpayer questions.</p>

<p>Taxpayers can use IRS tools to:</p>

<ul>
  <li><strong>Check a refund:</strong> The IRS refund tracker allows taxpayers to check refund status without signing into an account.</li>
  <li><strong>Get tax records:</strong> The Get Transcript service provides access to tax transcripts and other tax-related records.</li>
  <li><strong>Make payments:</strong> Direct Pay allows taxpayers to make payments directly from a bank account.</li>
  <li><strong>Manage payment plans:</strong> Taxpayers who cannot pay their balance in full can use the IRS online payment-plan tools.</li>
  <li><strong>Estimate withholding:</strong> The Tax Withholding Estimator can help employees and pension recipients determine whether their federal withholding is appropriate.</li>
</ul>

<h2>The Important Part: Security</h2>

<p>More online access also means taxpayers need to be careful about where they enter their information.</p>

<p>The IRS specifically advises taxpayers to use <strong>IRS.gov</strong> when accessing online services. The agency says it does not initiate contact through email, text messages, or social media to request personal or financial information.</p>

<p>Taxpayers should also protect their usernames, passwords, and other account information and avoid clicking suspicious links claiming to provide IRS services.</p>

<h2>What This Means for Taxpayers</h2>

<p>The IRS's digital-first approach could make routine tax administration considerably easier.</p>

<p>Instead of waiting for a mailed notice or calling the IRS for basic information, taxpayers can increasingly access their records, payments, notices, and account information themselves.</p>

<p>For tax professionals, online authorization and account-management tools can also make client service more efficient.</p>

<p>But taxpayers should remember that <strong>online access does not replace professional tax advice</strong>. Seeing information in an IRS account does not necessarily mean that a taxpayer's return is correct, that a tax position is valid, or that no additional action is required.</p>

<h2>The Bigger Picture</h2>

<p>The IRS is gradually moving from a tax agency built around paper correspondence toward a system where taxpayers and professionals can interact with the agency digitally.</p>

<p>The latest announcement is another step in that direction.</p>

<p>For taxpayers, the practical takeaway is simple: <strong>your IRS Online Account is becoming increasingly important.</strong></p>

<p>Checking it periodically can help you stay informed about balances, notices, payments, tax records, and other important information—before a small issue becomes a bigger tax problem.</p>

<p><strong>TaxClearance.Space</strong> will continue covering important U.S. tax developments and breaking them down into practical, easy-to-understand guidance for taxpayers and tax professionals.</p>`;

        await db.run(`
          INSERT INTO articles (title, slug, content, excerpt, author_id, category_id, status, featured_image, seo_title, seo_description, seo_keywords, reading_time, publish_date, views)
          VALUES (?, ?, ?, ?, 1, 1, 'published', ?, ?, ?, ?, 5, CURRENT_TIMESTAMP, 1850)
        `, [
          "The IRS Is Going Digital: What Taxpayers and Tax Professionals Can Now Do Online",
          slug5,
          content5,
          "The IRS is continuing its shift toward a more digital tax system, giving taxpayers, businesses, and tax professionals more ways to handle common tax tasks online.",
          "/images/irs_digital_online_access.jpg",
          "IRS Digital Services: What Taxpayers & Pros Can Do Online in 2026",
          "The IRS continues its shift to a digital tax system. Learn about the new IRS online services, the Tax Compliance Report, and how you can manage your taxes online.",
          "IRS online account, digital tax system, Tax Compliance Report, Business Tax Account, Tax Pro Account, IRS modernization 2026, track IRS refund"
        ]);
        console.log('✅ Inserted IRS Going Digital article.');
      }

      const slug6 = 'irs-audits-down-30-percent-are-you-safe-2026';
      const exists6 = await db.get("SELECT id FROM articles WHERE slug = ?", [slug6]);
      if (!exists6) {
        const content6 = `<p><strong>September 2026</strong></p>

<p>A new Treasury Inspector General for Tax Administration (TIGTA) report is drawing attention to a significant change in IRS enforcement: individual examination starts fell by <strong>30%</strong> in fiscal year 2025 compared with fiscal year 2024. Audits of taxpayers with income above $400,000 also declined, falling 27%.</p>

<p>At first glance, that might sound like good news for taxpayers.</p>

<p>But a lower audit rate does not mean taxpayers can stop worrying about compliance. The reasons behind the decline—and what they could mean for future IRS enforcement—are much more complicated.</p>

<h2>What Happened to IRS Audits?</h2>

<p>According to TIGTA, the IRS lost about 27% of its examination and collection workforce between fiscal years 2024 and 2025. Examination and collection staffing fell from 27,217 employees at the end of fiscal 2024 to 19,612 at the end of fiscal 2025. TIGTA said staffing reductions contributed directly to the decline in examination activity.</p>

<p>As a result, individual examination starts dropped approximately 30%. For taxpayers earning more than $400,000, examinations declined 27%.</p>

<h2>Does a Lower Audit Rate Mean the IRS Is Less Focused on Taxpayers?</h2>

<p>Not necessarily.</p>

<p>The decline in examinations happened alongside a broader change in IRS staffing and enforcement resources. TIGTA reported that the IRS collected a record <strong>$5.3 trillion</strong> in federal tax revenue during fiscal 2025—13.2% more than in fiscal 2023. Individual income tax collections increased 17% over that same period.</p>

<p>So while examination activity declined, the IRS was still collecting substantial amounts of tax revenue. That distinction is critically important: fewer audits do not mean fewer tax obligations.</p>

<h2>What About High-Income Taxpayers?</h2>

<p>High-income taxpayers have received considerable attention from the IRS in recent years. However, TIGTA's latest figures show that examinations of taxpayers with income above $400,000 also declined in fiscal 2025.</p>

<p>The decline does not necessarily mean these taxpayers have become a low priority. Instead, TIGTA attributed the broader decline in enforcement activity partly to workforce reductions and the exhaustion of supplemental enforcement funding.</p>

<h2>Why Did IRS Enforcement Decline?</h2>

<p>There are two major factors highlighted by TIGTA:</p>

<ul>
  <li><strong>1. Workforce reductions:</strong> The IRS examination and collection workforce declined substantially during fiscal 2025. By January 10, 2026, staffing had fallen further to approximately 17,517 employees.</li>
  <li><strong>2. Enforcement funding changes:</strong> The IRS exhausted its remaining enforcement funding from the Inflation Reduction Act on December 31, 2025. With fewer personnel and reduced supplemental funding, enforcement activity declined significantly.</li>
</ul>

<h2>Does This Mean Taxpayers Should Expect Fewer IRS Notices?</h2>

<p>Not necessarily. Audits are only one part of IRS enforcement.</p>

<p>TIGTA reported that collection revenue actually <em>increased</em> between fiscal 2023 and fiscal 2025. The report also noted that the IRS resumed automated collection notices that had been paused during the COVID-19 period, increasing activity involving nonfilers and other compliance programs.</p>

<p>That means taxpayers can still encounter IRS collection activity even if examination numbers decline. A taxpayer might never be formally audited and still receive:</p>

<ul>
  <li>An IRS balance-due notice</li>
  <li>A nonfiling notice</li>
  <li>A request for additional information</li>
  <li>A collection notice</li>
  <li>A notice relating to income reported to the IRS by a third party</li>
</ul>

<h2>The Biggest Mistake: Assuming You Are "Safe"</h2>

<p>A lower audit rate can create a dangerous misconception:</p>

<blockquote><em>"The IRS is auditing fewer people, so I don't need to worry."</em></blockquote>

<p>That is not a sound tax strategy. Taxpayers remain legally responsible for reporting income correctly, claiming only appropriate deductions and credits, filing all required returns, and paying taxes when due. An audit is simply one possible way the IRS identifies compliance issues—it is far from the only one.</p>

<h2>What Should Taxpayers Do?</h2>

<p>Instead of trying to predict whether the IRS will audit you, focus on maintaining a return that can withstand scrutiny. Before filing, taxpayers should:</p>

<ul>
  <li><strong>Review income reporting:</strong> Make sure Forms W-2, 1099, and other income information is properly and completely reflected on your return.</li>
  <li><strong>Check deductions:</strong> Confirm that deductions are legitimate and supported by thorough records.</li>
  <li><strong>Review credits:</strong> Make sure you meet all eligibility requirements before claiming valuable credits.</li>
  <li><strong>Keep documentation:</strong> Maintain receipts, statements, mileage logs, charitable contribution records, and other supporting documents.</li>
  <li><strong>Respond to IRS notices promptly:</strong> Ignoring an IRS notice can create a much bigger problem than the original issue ever would have been.</li>
</ul>

<h2>What This Means for Tax Professionals</h2>

<p>For tax professionals, the recent decline in examinations is also worth watching carefully.</p>

<p>A reduction in examination activity today does not necessarily predict future enforcement levels. The IRS's enforcement capacity can change rapidly as staffing, funding, technology, and compliance priorities shift. Tax professionals should therefore continue emphasizing documentation, accurate reporting, and defensible tax positions—rather than building strategies around the assumption that a client is unlikely to be audited.</p>

<h2>The Bigger Picture</h2>

<p>The latest TIGTA findings tell a more complicated story than simply "IRS audits are down."</p>

<p>Yes, individual examination starts fell 30% in fiscal 2025. But IRS collections remained at near-record levels, collection activity continued to increase, and enforcement priorities can shift quickly as agency resources change.</p>

<p>For taxpayers, the practical lesson is straightforward:</p>

<blockquote><strong>Don't build your tax strategy around the odds of getting audited. Build it around getting the return right.</strong></blockquote>

<p>A smaller IRS enforcement workforce may reduce examination activity temporarily, but it does not remove the taxpayer's legal responsibility to comply with federal tax law.</p>

<h2>Final Takeaway</h2>

<p>IRS audits may be down—but your tax obligations haven't disappeared. The smartest approach is still to file accurately, keep thorough records, understand the applicable rules, respond promptly to any IRS notices, and stay prepared.</p>

<p>Because the question isn't simply: <em>"Will the IRS audit me?"</em></p>

<p>It's: <em>"If the IRS looks at my return, can I support what I reported?"</em></p>

<p><strong>TaxClearance.Space</strong> will continue tracking IRS enforcement, tax-policy changes, and practical developments affecting U.S. taxpayers and tax professionals.</p>

<p><em>Source: Treasury Inspector General for Tax Administration (TIGTA) findings as reported August 31, 2026.</em></p>`;

        await db.run(`
          INSERT INTO articles (title, slug, content, excerpt, author_id, category_id, status, featured_image, seo_title, seo_description, seo_keywords, reading_time, publish_date, views)
          VALUES (?, ?, ?, ?, 1, 1, 'published', ?, ?, ?, ?, 6, CURRENT_TIMESTAMP, 2100)
        `, [
          "IRS Audits Are Down 30% — But Does That Mean You're Safe?",
          slug6,
          content6,
          "IRS individual examination starts fell 30% in fiscal year 2025. But a lower audit rate does not mean taxpayers can stop worrying about compliance. Here's what you need to know.",
          "/images/irs_audit_decline_2026.jpg",
          "IRS Audits Down 30%: Are Taxpayers Really Safe? | 2026 TIGTA Report",
          "IRS audit rates dropped 30% in FY2025 per a new TIGTA report. Learn why audits declined, what it means for high-income taxpayers, and why compliance still matters.",
          "IRS audits 2026, TIGTA report, IRS enforcement down, audit rate decline, high income taxpayers, IRS compliance, tax examination 2026, IRS staffing cuts"
        ]);
        console.log('✅ Inserted IRS Audits Down 30% article.');
      }

      const slug7 = 'overtime-tax-deduction-irs-guidance-2026';
      const exists7 = await db.get("SELECT id FROM articles WHERE slug = ?", [slug7]);
      if (!exists7) {
        const content7 = `<p><strong>August 2026</strong></p>

<p>A new federal tax deduction is giving eligible workers another reason to pay close attention to their overtime pay.</p>

<p>Under the 2025 tax law changes, certain taxpayers can deduct qualified overtime compensation for tax years 2025 through 2028. The IRS recently updated its guidance on August 6, 2026, clarifying eligibility, limits, reporting requirements, and how qualified overtime should appear on tax forms.</p>

<p>But there is an important detail behind the popular phrase "no tax on overtime."</p>

<p><strong>It does not mean all overtime pay becomes tax-free.</strong></p>

<p>Instead, eligible taxpayers may be able to deduct the portion of qualifying overtime compensation that exceeds their regular rate of pay.</p>

<h2>What Is the New Overtime Deduction?</h2>

<p>The deduction applies to certain overtime compensation required under the Fair Labor Standards Act (FLSA). For a worker receiving typical "time-and-a-half" pay, the qualifying amount is generally the additional half-rate portion, rather than the worker's entire overtime paycheck.</p>

<p>For example, suppose an employee normally earns $20 per hour and receives $30 per hour for qualifying overtime. The entire $30 is not automatically treated as deductible overtime. The qualifying amount would generally be the additional <strong>$10 per overtime hour</strong>—the portion above the employee's regular rate. The exact calculation depends on the worker's circumstances and the applicable FLSA rules.</p>

<h2>How Much Can You Deduct?</h2>

<p>The maximum deduction is:</p>

<ul>
  <li><strong>$12,500</strong> for an individual return</li>
  <li><strong>$25,000</strong> for a married couple filing jointly</li>
</ul>

<p>The deduction begins to phase out when modified adjusted gross income (MAGI) exceeds:</p>

<ul>
  <li><strong>$150,000</strong> for other taxpayers</li>
  <li><strong>$300,000</strong> for married taxpayers filing jointly</li>
</ul>

<p>This means someone earning overtime should not assume that they automatically receive the full $12,500 deduction. The taxpayer's income and filing status both matter significantly.</p>

<h2>Who Can Qualify?</h2>

<p>The deduction is available to eligible individuals receiving qualified overtime compensation. The overtime must generally be compensation required under Section 7 of the FLSA. Employees who are not covered by the FLSA overtime requirement generally do not have qualified overtime compensation for this deduction, even if another agreement or law provides overtime pay.</p>

<p>There are also taxpayer-level requirements. For example, the taxpayer claiming the deduction must have a Social Security number valid for employment. A married taxpayer generally must file a joint return to claim the deduction.</p>

<h2>Your Entire Overtime Pay Is Not Tax-Free</h2>

<p>This is one of the most important points to understand. The IRS specifically states that the deduction does not mean overtime compensation is excluded from gross income.</p>

<p>Overtime wages generally remain subject to federal income-tax withholding and employment taxes, including Social Security and Medicare taxes. So the phrase "no tax on overtime" can be very misleading. The law creates a <em>deduction</em>, not a blanket exemption from taxation. That distinction could become particularly important when workers compare their paycheck withholding with the deduction they ultimately claim on their tax return.</p>

<h2>What Changed for 2026?</h2>

<p>The reporting rules become especially important beginning with tax year 2026. The IRS updated its guidance in August 2026 to clarify employer and payer reporting requirements.</p>

<p>For tax years 2026 and later, employers and other payers are required to <strong>separately report qualified overtime compensation</strong>. The 2026 Form W-2 instructions provide for <strong>Box 12, Code TT</strong> to report the total amount of qualified overtime compensation.</p>

<p>That is a significant change from 2025. For tax year 2025, employers generally were not required to separately report qualified overtime on Forms W-2, 1099-NEC or 1099-MISC, although transition rules allowed alternative methods for determining the qualifying amount. For 2026 and later years, the IRS expects separate reporting.</p>

<h2>Why Your W-2 Matters More Than Ever</h2>

<p>For workers, this makes payroll documentation increasingly important. The IRS's updated guidance says that qualified overtime compensation must be separately reported on the appropriate information return for tax year 2026 and later years in order for the deduction to be claimed.</p>

<p>Workers should pay close attention to their year-end tax documents. When the 2026 W-2 arrives, employees should look for the reporting of qualified overtime compensation in Box 12 (Code TT) and compare it with their own payroll records. If the reported amount appears inconsistent with their records, they should address the issue with their employer before filing their tax return.</p>

<h2>A Simple Calculation Example</h2>

<p>Consider an employee who receives qualifying overtime during 2026:</p>

<ul>
  <li>Regular rate: $20/hour</li>
  <li>Overtime rate (time-and-a-half): $30/hour</li>
  <li>Qualifying overtime component: $10/hour (the amount above the regular rate)</li>
  <li>Qualifying overtime hours worked: 300 hours</li>
</ul>

<p><strong>300 hours × $10 = $3,000 of qualified overtime compensation</strong></p>

<p>The employee would potentially have $3,000 to consider for the deduction, subject to all applicable rules and limitations. The employee's full overtime wages would still be included in gross income. This is why the deduction should never be confused with eliminating tax on the entire overtime paycheck.</p>

<h2>What Workers Should Do Now</h2>

<p>Workers who regularly earn overtime should start keeping better records rather than waiting until tax season. Keep track of:</p>

<ul>
  <li>Pay stubs for every overtime period</li>
  <li>Total overtime hours worked</li>
  <li>Your regular hourly rate and your overtime rate</li>
  <li>Employer statements and any payroll summaries</li>
  <li>Your year-end W-2 and all other payroll records</li>
</ul>

<p>The more clearly your payroll records establish how overtime was calculated, the easier it will be to identify discrepancies when preparing your return.</p>

<h2>Common Mistakes to Avoid</h2>

<p>One of the easiest mistakes is taking the phrase "no tax on overtime" literally. A taxpayer might look at their total overtime wages and assume the entire amount can be deducted. That is not how the rule works. The deduction generally focuses on the qualified overtime component above the regular rate of pay, and additional eligibility and income limitations apply.</p>

<p>Another common mistake is assuming that every type of overtime qualifies. The IRS guidance specifically ties the deduction to overtime compensation required under the FLSA.</p>

<h2>What Tax Professionals Should Watch</h2>

<p>Tax professionals should prepare for more detailed payroll reporting in the 2026 filing season. Important areas to review include:</p>

<ul>
  <li><strong>W-2 reporting:</strong> Qualified overtime should be separately reported under the updated rules (Box 12, Code TT).</li>
  <li><strong>FLSA eligibility:</strong> Not every overtime payment necessarily qualifies under the statute.</li>
  <li><strong>Income limitations:</strong> The deduction phases out above specified MAGI thresholds.</li>
  <li><strong>Filing status:</strong> Married taxpayers generally must file jointly to claim the deduction.</li>
  <li><strong>Documentation:</strong> Payroll records can be essential when determining the qualifying amount.</li>
</ul>

<h2>Final Takeaway</h2>

<p>The new overtime deduction could provide a meaningful federal income tax benefit for eligible workers—but your entire overtime paycheck isn't automatically tax-free.</p>

<p>For 2026, workers should pay particular attention to their W-2 reporting, keep thorough payroll records, and understand exactly how much of their overtime compensation qualifies.</p>

<blockquote><strong>Worked overtime in 2026? Don't just look at your total overtime pay. Look at the qualified overtime amount.</strong></blockquote>

<p>The IRS updated its guidance in August 2026, making this an important topic for both employees and tax professionals preparing for the upcoming filing season.</p>

<p><strong>TaxClearance.Space</strong> will continue tracking IRS guidance, tax-law changes, and practical developments that affect working Americans and their tax professionals.</p>`;

        await db.run(`
          INSERT INTO articles (title, slug, content, excerpt, author_id, category_id, status, featured_image, seo_title, seo_description, seo_keywords, reading_time, publish_date, views)
          VALUES (?, ?, ?, ?, 1, 1, 'published', ?, ?, ?, ?, 6, CURRENT_TIMESTAMP, 2400)
        `, [
          "Worked Overtime? The IRS Says You May Be Able to Deduct Part of It",
          slug7,
          content7,
          "A new federal deduction lets eligible workers deduct part of their overtime pay for 2025-2028. But it's not a blanket tax-free rule. Here's what the IRS guidance says.",
          "/images/overtime_tax_deduction_2026.jpg",
          "Overtime Tax Deduction 2026: IRS Guidance on Who Qualifies",
          "The IRS updated its guidance on the new overtime tax deduction for 2025-2028. Learn who qualifies, how much you can deduct, and why your entire overtime pay isn't tax-free.",
          "overtime tax deduction, IRS overtime deduction 2026, no tax on overtime, FLSA overtime deduction, W-2 Box 12 Code TT, qualified overtime compensation, working families tax cuts"
        ]);
        console.log('✅ Inserted Overtime Tax Deduction article.');
      }
  } catch(e) {
    console.error('Error inserting Trump article:', e);
  }
}

async function startServer() {
  try {
    await initializeDatabase();
    const { runMigrations } = require('./database/migrations');
    await runMigrations();
    await fixImagePaths();
    await insertTrumpArticle();
    // Publish/update the 10 verified 2027 Filing Season (Tax Year 2026) editorial guides once
    try {
      const { sync2027SeoArticles } = require('./services/seo-2027-seed');
      const seedRes = await sync2027SeoArticles();
      if (!seedRes.skipped) {
        console.log(`📚 2027 SEO Guides synced: created=${seedRes.created}, updated=${seedRes.updated}`);
      }
    } catch (seedErr) {
      console.warn('2027 SEO Guides sync notice:', seedErr.message);
    }
    // Publish/refresh Phase 2 organic SEO pillars + 10 decision-flowchart guides + Form 2441 patch once
    try {
      const { syncPhase2SeoArticles } = require('./services/phase2-seo-seed');
      const p2Res = await syncPhase2SeoArticles();
      if (!p2Res.skipped) {
        console.log(`📚 Phase 2 SEO Guides synced: created=${p2Res.created}, updated=${p2Res.updated}, patchedForm2441=${p2Res.patchedForm2441}`);
      }
    } catch (p2Err) {
      console.warn('Phase 2 SEO Guides sync notice:', p2Err.message);
    }
    // Publish the 5 high-intent Tax Year 2026 / 2027 filing guides (Jan 15, 1099-K, Age 17 CTC, Topic 203, Code W)
    try {
      const { syncPhase3SeoArticles } = require('./services/phase3-seo-seed');
      const p3Res = await syncPhase3SeoArticles();
      if (!p3Res.skipped) {
        console.log(`📚 Phase 3 SEO Guides synced: created=${p3Res.created}, updated=${p3Res.updated}, backlinked=${p3Res.backlinked}`);
      }
    } catch (p3Err) {
      console.warn('Phase 3 SEO Guides sync notice:', p3Err.message);
    }
    // Clean stray commas inside stored .tc-flow-stack flowcharts once
    try {
      const { runMobileFlowFix } = require('./services/mobile-flow-fix');
      const fixRes = await runMobileFlowFix();
      if (!fixRes.skipped && fixRes.fixed > 0) {
        console.log(`🔧 Cleaned stray commas in ${fixRes.fixed} flowchart guides`);
      }
    } catch (fixErr) {
      console.warn('Mobile flow fix notice:', fixErr.message);
    }
    // Apply targeted 1099-B & rental de minimis safe harbor accuracy clarifications once
    try {
      const { runAccuracyPatchV1 } = require('./services/accuracy-patch-v1');
      const accRes = await runAccuracyPatchV1();
      if (!accRes.skipped && accRes.updated > 0) {
        console.log(`✅ Applied accuracy corrections to ${accRes.updated} guides`);
      }
    } catch (accErr) {
      console.warn('Accuracy patch notice:', accErr.message);
    }
    // Fix broken -2026 dependency link & add inline Tax Checkers CTAs on 5 winning guides once
    try {
      const { runBugfix2027V1 } = require('./services/bugfix-2027-v1');
      const bfRes = await runBugfix2027V1();
      if (!bfRes.skipped) {
        console.log(`🛠️ Bugfix 2027 v1: fixedLinks=${bfRes.fixedLinks}, addedCtas=${bfRes.addedCtas}`);
      }
    } catch (bfErr) {
      console.warn('Bugfix 2027 v1 notice:', bfErr.message);
    }
    const flags = getFeatureFlags();
    const syncExplicitlyOff = ['0', 'false', 'no', 'off'].includes(String(process.env.IRS_SYNC_ENABLED || '').trim().toLowerCase());
    if (flags.irsSync.enabled || (!syncExplicitlyOff && process.env.NODE_ENV === 'production')) {
      const { startIrsScheduler, triggerSyncIfStale } = require('./services/irs-ingestion');
      startIrsScheduler(flags.irsSync.intervalHours);
      const t = setTimeout(() => {
        triggerSyncIfStale({ maxAgeHours: flags.irsSync.intervalHours, actor: 'startup_catchup' });
      }, 15000);
      if (t.unref) t.unref();
      console.log(`🏛️ Official news auto-sync active (every ${flags.irsSync.intervalHours}h + wake-up catch-up, autoPublish=${flags.irsSync.autoPublish})`);
    }
    app.listen(PORT, () => {
      console.log(`\n🚀 Tax Clearance is running at http://localhost:${PORT}`);
      console.log(`📊 Admin panel: http://localhost:${PORT}/admin\n`);
    });
  } catch (err) {
    console.error('Fatal database initialization error:', err);
    process.exit(1);
  }
}

startServer();
