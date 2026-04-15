const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../models');

const seed = async () => {
  try {
    await db.sequelize.authenticate();
    console.log('Database connected.\n');

    // ── Clear all data (FK-safe order) ──────────────────────────
    console.log('Clearing existing data...');
    await db.AuditLog.destroy({ where: {}, force: true });
    await db.Notification.destroy({ where: {}, force: true });
    await db.Review.destroy({ where: {}, force: true });
    await db.Dispute.destroy({ where: {}, force: true });
    await db.Refund.destroy({ where: {}, force: true });
    await db.Payment.destroy({ where: {}, force: true });
    await db.Commission.destroy({ where: {}, force: true });
    await db.Invoice.destroy({ where: {}, force: true });
    await db.Message.destroy({ where: {}, force: true });
    await db.OrderItem.destroy({ where: {}, force: true });
    await db.Order.destroy({ where: {}, force: true });
    await db.QuoteItem.destroy({ where: {}, force: true });
    await db.Quote.destroy({ where: {}, force: true });
    await db.BulkPricingTier.destroy({ where: {}, force: true });
    await db.ProductVariant.destroy({ where: {}, force: true });
    await db.Product.destroy({ where: {}, force: true });
    await db.DeliveryAddress.destroy({ where: {}, force: true });
    await db.VendorTerms.destroy({ where: {}, force: true });
    await db.PlatformContent.destroy({ where: {}, force: true });
    await db.SystemConfig.destroy({ where: {}, force: true });
    await db.Category.destroy({ where: {}, force: true });
    await db.BusinessProfile.destroy({ where: {}, force: true });
    await db.User.destroy({ where: {}, force: true });
    console.log('All data cleared.\n');

    // ── Password hash ───────────────────────────────────────────
    const adminPass = await bcrypt.hash('Admin@123', 12);
    const vendorPass = await bcrypt.hash('Vendor@123', 12);
    const buyerPass = await bcrypt.hash('Buyer@123', 12);

    // ── IDs (pre-generated for cross-references) ────────────────
    const adminId = uuidv4();
    const vendor1Id = uuidv4();
    const vendor2Id = uuidv4();
    const buyer1Id = uuidv4();
    const buyer2Id = uuidv4();

    const cat = {
      electronics: uuidv4(),
      networking: uuidv4(),
      audioVideo: uuidv4(),
      office: uuidv4(),
      furniture: uuidv4(),
      stationery: uuidv4(),
      industrial: uuidv4(),
      safety: uuidv4(),
      tools: uuidv4(),
      packaging: uuidv4(),
      boxes: uuidv4(),
      tapeWrap: uuidv4(),
    };

    const prodIds = Array.from({ length: 16 }, () => uuidv4());
    const variantIds = Array.from({ length: 20 }, () => uuidv4());
    const addr = { b1a1: uuidv4(), b1a2: uuidv4(), b1a3: uuidv4(), b2a1: uuidv4(), b2a2: uuidv4() };
    const quoteIds = { q1: uuidv4(), q2: uuidv4(), q3: uuidv4() };
    const orderIds = { o1: uuidv4(), o2: uuidv4(), o3: uuidv4(), o4: uuidv4(), o5: uuidv4(), o6: uuidv4() };
    const invoiceIds = { i1: uuidv4(), i2: uuidv4(), i3: uuidv4() };
    const paymentIds = { p1: uuidv4(), p2: uuidv4() };

    // ── 1. USERS ────────────────────────────────────────────────
    console.log('Seeding users...');
    await db.User.bulkCreate([
      { id: adminId, firstName: 'Khalid', lastName: 'Al-Rashid', email: 'admin@b2b-ecommerce.com', password: adminPass, role: 'admin', status: 'approved', language: 'en' },
      { id: vendor1Id, firstName: 'Ahmed', lastName: 'Al-Farsi', email: 'vendor@alfarsi-supplies.com', password: vendorPass, role: 'vendor', status: 'approved', language: 'en' },
      { id: vendor2Id, firstName: 'Sara', lastName: 'Al-Mansouri', email: 'vendor@mansouri-tech.com', password: vendorPass, role: 'vendor', status: 'approved', language: 'ar' },
      { id: buyer1Id, firstName: 'Omar', lastName: 'Hassan', email: 'buyer@hassan-trading.com', password: buyerPass, role: 'buyer', status: 'approved', language: 'en' },
      { id: buyer2Id, firstName: 'Fatima', lastName: 'Al-Zahra', email: 'buyer@zahra-logistics.com', password: buyerPass, role: 'buyer', status: 'approved', language: 'ar' },
    ]);

    // ── 2. BUSINESS PROFILES ────────────────────────────────────
    console.log('Seeding business profiles...');
    await db.BusinessProfile.bulkCreate([
      { userId: vendor1Id, companyName: 'Al-Farsi Industrial Supplies', companyNameAr: 'مستلزمات الفارسي الصناعية', industry: 'Industrial Supply & Equipment', businessAddress: 'Building 45, 2nd Industrial Area, Al Khobar 34441, Saudi Arabia', contactPhone: '+966-13-867-5500', verificationStatus: 'verified', preferredPaymentTerms: 'net_30' },
      { userId: vendor2Id, companyName: 'Mansouri Tech Solutions', companyNameAr: 'حلول المنصوري التقنية', industry: 'Technology & Electronics', businessAddress: 'Office 1204, Business Bay Tower, Sheikh Zayed Road, Dubai, UAE', contactPhone: '+971-4-332-8800', verificationStatus: 'verified', preferredPaymentTerms: 'net_15' },
      { userId: buyer1Id, companyName: 'Hassan Trading Group', companyNameAr: 'مجموعة حسن التجارية', industry: 'General Trading & Import/Export', businessAddress: '12 King Fahad Road, Al Olaya District, Riyadh 12211, Saudi Arabia', contactPhone: '+966-11-465-3200', verificationStatus: 'verified', preferredPaymentTerms: 'net_30' },
      { userId: buyer2Id, companyName: 'Zahra Logistics LLC', companyNameAr: 'زهرة للخدمات اللوجستية', industry: 'Logistics & Warehousing', businessAddress: 'Warehouse Complex 7, Jebel Ali Free Zone, Dubai, UAE', contactPhone: '+971-4-881-6700', verificationStatus: 'verified', preferredPaymentTerms: 'net_60' },
    ]);

    // ── 3. CATEGORIES ───────────────────────────────────────────
    console.log('Seeding categories...');
    await db.Category.bulkCreate([
      { id: cat.electronics, name: 'Electronics', nameAr: 'إلكترونيات', parentId: null },
      { id: cat.office, name: 'Office Supplies', nameAr: 'لوازم مكتبية', parentId: null },
      { id: cat.industrial, name: 'Industrial Equipment', nameAr: 'معدات صناعية', parentId: null },
      { id: cat.packaging, name: 'Packaging', nameAr: 'تغليف', parentId: null },
    ]);
    await db.Category.bulkCreate([
      { id: cat.networking, name: 'Networking', nameAr: 'شبكات', parentId: cat.electronics },
      { id: cat.audioVideo, name: 'Audio & Video', nameAr: 'صوت ومرئي', parentId: cat.electronics },
      { id: cat.furniture, name: 'Furniture', nameAr: 'أثاث مكتبي', parentId: cat.office },
      { id: cat.stationery, name: 'Stationery', nameAr: 'قرطاسية', parentId: cat.office },
      { id: cat.safety, name: 'Safety Gear', nameAr: 'معدات السلامة', parentId: cat.industrial },
      { id: cat.tools, name: 'Power Tools', nameAr: 'أدوات كهربائية', parentId: cat.industrial },
      { id: cat.boxes, name: 'Boxes & Cartons', nameAr: 'صناديق وكراتين', parentId: cat.packaging },
      { id: cat.tapeWrap, name: 'Tape & Wrap', nameAr: 'شريط لاصق وتغليف', parentId: cat.packaging },
    ]);

    // ── 4. PRODUCTS ─────────────────────────────────────────────
    console.log('Seeding products...');
    const products = [
      // Vendor 1 - Al-Farsi Industrial Supplies (8 products)
      { id: prodIds[0], vendorId: vendor1Id, categoryId: cat.safety, name: 'Safety Helmet with Face Shield', nameAr: 'خوذة أمان مع واقي وجه', description: 'ABS shell safety helmet with integrated polycarbonate face shield. ANSI Z89.1 and EN 397 certified. Adjustable ratchet suspension fits head sizes 52-63cm.', descriptionAr: 'خوذة أمان بقشرة ABS مع واقي وجه من البولي كربونات', basePrice: 24.50, minOrderQty: 50, status: 'active', specifications: { material: 'ABS + Polycarbonate', certification: 'ANSI Z89.1, EN 397', weight: '420g', sizes: '52-63cm' }, images: [] },
      { id: prodIds[1], vendorId: vendor1Id, categoryId: cat.safety, name: 'High-Visibility Safety Vest', nameAr: 'سترة سلامة عاكسة', description: 'Class 3 high-visibility vest with 360° reflective strips. Breathable mesh fabric, multiple pockets. ANSI/ISEA 107-2015 compliant.', descriptionAr: 'سترة سلامة فئة 3 مع شرائط عاكسة 360 درجة', basePrice: 12.75, minOrderQty: 100, status: 'active', specifications: { class: 'Class 3', material: 'Polyester mesh', pockets: '4', certification: 'ANSI/ISEA 107-2015' }, images: [] },
      { id: prodIds[2], vendorId: vendor1Id, categoryId: cat.tools, name: 'Cordless Impact Drill 20V', nameAr: 'مثقاب صدمات لاسلكي 20 فولت', description: '20V lithium-ion cordless impact drill with 2 speed settings. 1500 RPM max speed, 60Nm torque. Includes 2 batteries and fast charger.', descriptionAr: 'مثقاب صدمات لاسلكي بقوة 20 فولت ليثيوم أيون', basePrice: 89.00, minOrderQty: 10, status: 'active', specifications: { voltage: '20V', speed: '1500 RPM', torque: '60Nm', battery: '2x 2.0Ah Li-ion' }, images: [] },
      { id: prodIds[3], vendorId: vendor1Id, categoryId: cat.tools, name: 'Industrial Angle Grinder 9"', nameAr: 'جلاخة زاوية صناعية 9 بوصة', description: '2400W angle grinder with 9" disc capacity. Soft-start motor, anti-vibration handle. Ideal for cutting steel and concrete.', descriptionAr: 'جلاخة زاوية صناعية 2400 واط بقطر 9 بوصة', basePrice: 145.00, minOrderQty: 5, status: 'active', specifications: { wattage: '2400W', disc_size: '9 inch', speed: '6500 RPM', weight: '5.2kg' }, images: [] },
      { id: prodIds[4], vendorId: vendor1Id, categoryId: cat.boxes, name: 'Heavy-Duty Corrugated Box (Large)', nameAr: 'صندوق كرتون مقوى كبير', description: 'Double-wall corrugated shipping box 24x18x18 inch. ECT-48 rated for heavy items up to 80 lbs. Kraft brown, sold in bundles of 25.', descriptionAr: 'صندوق شحن كرتون مزدوج الجدار كبير الحجم', basePrice: 3.20, minOrderQty: 100, status: 'active', specifications: { dimensions: '24x18x18 inch', wall: 'Double-wall', ect_rating: '48', capacity: '80 lbs' }, images: [] },
      { id: prodIds[5], vendorId: vendor1Id, categoryId: cat.tapeWrap, name: 'Industrial Stretch Wrap 20" x 1000ft', nameAr: 'فيلم تغليف صناعي 20 بوصة', description: '80-gauge industrial stretch wrap film. Clear, puncture-resistant. Excellent load retention. 4 rolls per case.', descriptionAr: 'فيلم تغليف صناعي 80 مقاس شفاف مقاوم للثقب', basePrice: 42.00, minOrderQty: 10, status: 'active', specifications: { width: '20 inch', length: '1000 ft', gauge: '80', rolls_per_case: '4' }, images: [] },
      { id: prodIds[6], vendorId: vendor1Id, categoryId: cat.furniture, name: 'Ergonomic Office Chair Pro', nameAr: 'كرسي مكتب مريح برو', description: 'Fully adjustable ergonomic chair with lumbar support, breathable mesh back, 4D armrests. Supports up to 300 lbs. 5-year warranty.', descriptionAr: 'كرسي مكتب مريح قابل للتعديل بالكامل مع دعم أسفل الظهر', basePrice: 195.00, minOrderQty: 5, status: 'active', specifications: { material: 'Mesh + High-density foam', capacity: '300 lbs', warranty: '5 years', adjustments: 'Height, tilt, armrests, lumbar' }, images: [] },
      { id: prodIds[7], vendorId: vendor1Id, categoryId: cat.stationery, name: 'A4 Premium Copy Paper (5000 sheets)', nameAr: 'ورق نسخ A4 ممتاز 5000 ورقة', description: '80gsm premium white copy paper. 10 reams per box. High brightness 95%, suitable for laser and inkjet printers.', descriptionAr: 'ورق نسخ أبيض ممتاز 80 جرام، 10 رزم في الصندوق', basePrice: 34.00, minOrderQty: 20, status: 'active', specifications: { gsm: '80', sheets_per_ream: '500', reams_per_box: '10', brightness: '95%' }, images: [] },

      // Vendor 2 - Mansouri Tech Solutions (8 products)
      { id: prodIds[8], vendorId: vendor2Id, categoryId: cat.networking, name: 'Enterprise Managed Switch 48-Port', nameAr: 'سويتش مُدار 48 منفذ للشركات', description: '48-port Gigabit managed switch with 4x 10G SFP+ uplinks. Layer 3 routing, VLAN support, PoE+ on all ports (740W budget).', descriptionAr: 'سويتش مدار 48 منفذ جيجابت مع 4 منافذ 10 جيجا', basePrice: 1250.00, minOrderQty: 1, status: 'active', specifications: { ports: '48x 1GbE + 4x 10G SFP+', poe_budget: '740W', layer: 'Layer 3', management: 'Web, CLI, SNMP' }, images: [] },
      { id: prodIds[9], vendorId: vendor2Id, categoryId: cat.networking, name: 'Enterprise Access Point Wi-Fi 6E', nameAr: 'نقطة وصول واي فاي 6E للشركات', description: 'Tri-band Wi-Fi 6E access point. 4x4 MU-MIMO, up to 5.4 Gbps. Cloud-managed with built-in BLE for IoT.', descriptionAr: 'نقطة وصول واي فاي 6E ثلاثية النطاق للشركات', basePrice: 420.00, minOrderQty: 5, status: 'active', specifications: { standard: 'Wi-Fi 6E (802.11ax)', bands: 'Tri-band', speed: '5.4 Gbps', mimo: '4x4 MU-MIMO' }, images: [] },
      { id: prodIds[10], vendorId: vendor2Id, categoryId: cat.audioVideo, name: '4K Conference Room Camera', nameAr: 'كاميرا غرفة اجتماعات 4K', description: '4K PTZ conference camera with 12x optical zoom. AI-powered auto-framing, built-in microphone array with noise cancellation.', descriptionAr: 'كاميرا اجتماعات 4K مع تكبير بصري 12 مرة', basePrice: 680.00, minOrderQty: 2, status: 'active', specifications: { resolution: '4K UHD', zoom: '12x optical', fov: '120°', ai_features: 'Auto-framing, Speaker tracking' }, images: [] },
      { id: prodIds[11], vendorId: vendor2Id, categoryId: cat.audioVideo, name: '75" Interactive Smart Display', nameAr: 'شاشة ذكية تفاعلية 75 بوصة', description: '75-inch 4K interactive touch display with built-in Android OS. 20-point multi-touch, anti-glare glass, wireless screen sharing.', descriptionAr: 'شاشة لمس تفاعلية 75 بوصة بدقة 4K', basePrice: 2850.00, minOrderQty: 1, status: 'active', specifications: { size: '75 inch', resolution: '4K UHD', touch_points: '20', os: 'Android 12' }, images: [] },
      { id: prodIds[12], vendorId: vendor2Id, categoryId: cat.electronics, name: 'USB-C Docking Station 14-in-1', nameAr: 'محطة إرساء USB-C متعددة المنافذ', description: 'Universal USB-C dock with triple display support. 100W PD pass-through, 2x HDMI 2.0, 1x DisplayPort, Gigabit Ethernet.', descriptionAr: 'محطة إرساء USB-C عالمية بـ 14 منفذ', basePrice: 74.99, minOrderQty: 10, status: 'active', specifications: { ports: '14', pd_charging: '100W', displays: '3', ethernet: 'Gigabit' }, images: [] },
      { id: prodIds[13], vendorId: vendor2Id, categoryId: cat.electronics, name: 'Rugged Tablet 10" for Field Ops', nameAr: 'جهاز لوحي متين 10 بوصة للعمل الميداني', description: 'IP68 waterproof 10.1" tablet, MIL-STD-810H certified. 8GB RAM, 256GB storage, 4G LTE, barcode scanner module.', descriptionAr: 'جهاز لوحي مقاوم للماء والصدمات للعمل الميداني', basePrice: 599.00, minOrderQty: 3, status: 'active', specifications: { screen: '10.1 inch', ram: '8GB', storage: '256GB', rating: 'IP68, MIL-STD-810H' }, images: [] },
      { id: prodIds[14], vendorId: vendor2Id, categoryId: cat.furniture, name: 'Electric Standing Desk 160cm', nameAr: 'مكتب كهربائي قابل للتعديل 160 سم', description: 'Dual-motor electric standing desk with memory presets. Height range 62-127cm, load capacity 120kg. Anti-collision sensor.', descriptionAr: 'مكتب واقف كهربائي مع ذاكرة لضبط الارتفاعات', basePrice: 385.00, minOrderQty: 3, status: 'active', specifications: { width: '160cm', height_range: '62-127cm', motors: 'Dual', capacity: '120kg' }, images: [] },
      { id: prodIds[15], vendorId: vendor2Id, categoryId: cat.stationery, name: 'Wireless Presentation Clicker', nameAr: 'جهاز تحكم عن بعد للعروض', description: 'USB-C wireless presenter with laser pointer, air mouse, and timer. 100m range, plug-and-play.', descriptionAr: 'مقدم عروض لاسلكي مع مؤشر ليزر وماوس هوائي', basePrice: 28.50, minOrderQty: 20, status: 'active', specifications: { connectivity: 'USB-C dongle', range: '100m', battery: 'Rechargeable Li-ion', features: 'Laser, air mouse, timer' }, images: [] },
    ];
    await db.Product.bulkCreate(products);

    // ── 5. PRODUCT VARIANTS ─────────────────────────────────────
    console.log('Seeding product variants...');
    await db.ProductVariant.bulkCreate([
      // Safety Helmet variants
      { id: variantIds[0], productId: prodIds[0], sku: 'HLM-WHT-STD', attributes: { color: 'White', type: 'Standard' }, price: 24.50, stock: 500, minOrderQty: 50 },
      { id: variantIds[1], productId: prodIds[0], sku: 'HLM-YLW-STD', attributes: { color: 'Yellow', type: 'Standard' }, price: 24.50, stock: 350, minOrderQty: 50 },
      { id: variantIds[2], productId: prodIds[0], sku: 'HLM-ORG-HV', attributes: { color: 'Orange', type: 'High-Vis' }, price: 28.00, stock: 200, minOrderQty: 50 },
      // Safety Vest variants
      { id: variantIds[3], productId: prodIds[1], sku: 'VST-YLW-M', attributes: { color: 'Yellow', size: 'M' }, price: 12.75, stock: 800, minOrderQty: 100 },
      { id: variantIds[4], productId: prodIds[1], sku: 'VST-YLW-L', attributes: { color: 'Yellow', size: 'L' }, price: 12.75, stock: 600, minOrderQty: 100 },
      { id: variantIds[5], productId: prodIds[1], sku: 'VST-ORG-XL', attributes: { color: 'Orange', size: 'XL' }, price: 13.50, stock: 400, minOrderQty: 100 },
      // Cordless Drill variants
      { id: variantIds[6], productId: prodIds[2], sku: 'DRL-20V-2BAT', attributes: { kit: '2-Battery Kit' }, price: 89.00, stock: 120, minOrderQty: 10 },
      { id: variantIds[7], productId: prodIds[2], sku: 'DRL-20V-PRO', attributes: { kit: 'Pro Kit with 68pc Bits' }, price: 119.00, stock: 60, minOrderQty: 5 },
      // Managed Switch variants
      { id: variantIds[8], productId: prodIds[8], sku: 'SW-48P-POE', attributes: { poe: 'PoE+ 740W' }, price: 1250.00, stock: 25, minOrderQty: 1 },
      { id: variantIds[9], productId: prodIds[8], sku: 'SW-48P-NOPOE', attributes: { poe: 'Non-PoE' }, price: 890.00, stock: 40, minOrderQty: 1 },
      // Conference Camera variants
      { id: variantIds[10], productId: prodIds[10], sku: 'CAM-4K-BLK', attributes: { color: 'Black', mount: 'Table' }, price: 680.00, stock: 30, minOrderQty: 2 },
      { id: variantIds[11], productId: prodIds[10], sku: 'CAM-4K-WALL', attributes: { color: 'Black', mount: 'Wall Mount' }, price: 720.00, stock: 20, minOrderQty: 2 },
      // Standing Desk variants
      { id: variantIds[12], productId: prodIds[14], sku: 'DSK-160-WHT', attributes: { color: 'White', size: '160cm' }, price: 385.00, stock: 15, minOrderQty: 3 },
      { id: variantIds[13], productId: prodIds[14], sku: 'DSK-140-BLK', attributes: { color: 'Black', size: '140cm' }, price: 345.00, stock: 20, minOrderQty: 3 },
      // Rugged Tablet variants
      { id: variantIds[14], productId: prodIds[13], sku: 'TAB-10-WIFI', attributes: { connectivity: 'Wi-Fi Only' }, price: 499.00, stock: 40, minOrderQty: 3 },
      { id: variantIds[15], productId: prodIds[13], sku: 'TAB-10-LTE', attributes: { connectivity: '4G LTE' }, price: 599.00, stock: 25, minOrderQty: 3 },
    ]);

    // ── 6. BULK PRICING TIERS ───────────────────────────────────
    console.log('Seeding bulk pricing tiers...');
    await db.BulkPricingTier.bulkCreate([
      // Safety Helmet
      { productId: prodIds[0], minQty: 50, maxQty: 199, price: 24.50 },
      { productId: prodIds[0], minQty: 200, maxQty: 499, price: 22.00 },
      { productId: prodIds[0], minQty: 500, maxQty: null, price: 19.50 },
      // Safety Vest
      { productId: prodIds[1], minQty: 100, maxQty: 499, price: 12.75 },
      { productId: prodIds[1], minQty: 500, maxQty: null, price: 10.50 },
      // Copy Paper
      { productId: prodIds[7], minQty: 20, maxQty: 99, price: 34.00 },
      { productId: prodIds[7], minQty: 100, maxQty: 499, price: 31.00 },
      { productId: prodIds[7], minQty: 500, maxQty: null, price: 28.00 },
      // Enterprise Switch
      { productId: prodIds[8], minQty: 1, maxQty: 9, price: 1250.00 },
      { productId: prodIds[8], minQty: 10, maxQty: 24, price: 1150.00 },
      { productId: prodIds[8], minQty: 25, maxQty: null, price: 1050.00 },
      // Docking Station
      { productId: prodIds[12], minQty: 10, maxQty: 49, price: 74.99 },
      { productId: prodIds[12], minQty: 50, maxQty: 199, price: 68.00 },
      { productId: prodIds[12], minQty: 200, maxQty: null, price: 62.00 },
      // Standing Desk
      { productId: prodIds[14], minQty: 3, maxQty: 9, price: 385.00 },
      { productId: prodIds[14], minQty: 10, maxQty: 24, price: 355.00 },
      { productId: prodIds[14], minQty: 25, maxQty: null, price: 325.00 },
    ]);

    // ── 7. DELIVERY ADDRESSES ───────────────────────────────────
    console.log('Seeding delivery addresses...');
    await db.DeliveryAddress.bulkCreate([
      { id: addr.b1a1, userId: buyer1Id, label: 'Head Office', address: '12 King Fahad Road, Al Olaya District', city: 'Riyadh', country: 'Saudi Arabia', isDefault: true },
      { id: addr.b1a2, userId: buyer1Id, label: 'Warehouse', address: 'Unit 8, Logistics Park, 2nd Industrial City', city: 'Dammam', country: 'Saudi Arabia', isDefault: false },
      { id: addr.b1a3, userId: buyer1Id, label: 'Branch Office', address: '45 Prince Sultan Street, Al Rawdah', city: 'Jeddah', country: 'Saudi Arabia', isDefault: false },
      { id: addr.b2a1, userId: buyer2Id, label: 'Main Warehouse', address: 'Warehouse Complex 7, Jebel Ali Free Zone', city: 'Dubai', country: 'UAE', isDefault: true },
      { id: addr.b2a2, userId: buyer2Id, label: 'Abu Dhabi Branch', address: 'Office 301, Capital Tower, ADGM Square', city: 'Abu Dhabi', country: 'UAE', isDefault: false },
    ]);

    // ── 8. QUOTES ───────────────────────────────────────────────
    console.log('Seeding quotes...');
    const now = new Date();
    const daysAgo = (d) => new Date(now - d * 86400000);
    const daysLater = (d) => new Date(now.getTime() + d * 86400000);

    await db.Quote.bulkCreate([
      // Q1: requested (buyer1 -> vendor2 for networking gear)
      { id: quoteIds.q1, buyerId: buyer1Id, vendorId: vendor2Id, status: 'requested', notes: 'Need pricing for new office network setup. 3 floors, approximately 120 users.', totalAmount: null, validUntil: null, createdAt: daysAgo(2) },
      // Q2: responded (buyer2 -> vendor1 for safety gear)
      { id: quoteIds.q2, buyerId: buyer2Id, vendorId: vendor1Id, status: 'responded', notes: 'Annual safety gear order for all warehouse staff. Need competitive bulk rates.', totalAmount: 8500.00, validUntil: daysLater(14), createdAt: daysAgo(5) },
      // Q3: accepted (buyer1 -> vendor1 for tools - linked to order)
      { id: quoteIds.q3, buyerId: buyer1Id, vendorId: vendor1Id, status: 'accepted', notes: 'Tools for new construction project. Need reliable delivery.', totalAmount: 4450.00, validUntil: daysLater(7), createdAt: daysAgo(10) },
    ]);

    // ── 9. QUOTE ITEMS ──────────────────────────────────────────
    console.log('Seeding quote items...');
    await db.QuoteItem.bulkCreate([
      // Q1 items (networking gear)
      { quoteId: quoteIds.q1, productId: prodIds[8], variantId: variantIds[8], quantity: 3, unitPrice: null },
      { quoteId: quoteIds.q1, productId: prodIds[9], quantity: 15, unitPrice: null },
      // Q2 items (safety gear - responded with prices)
      { quoteId: quoteIds.q2, productId: prodIds[0], variantId: variantIds[0], quantity: 200, unitPrice: 22.00 },
      { quoteId: quoteIds.q2, productId: prodIds[1], variantId: variantIds[3], quantity: 200, unitPrice: 10.50 },
      { quoteId: quoteIds.q2, productId: prodIds[1], variantId: variantIds[5], quantity: 100, unitPrice: 11.00 },
      // Q3 items (tools - accepted)
      { quoteId: quoteIds.q3, productId: prodIds[2], variantId: variantIds[7], quantity: 20, unitPrice: 110.00 },
      { quoteId: quoteIds.q3, productId: prodIds[3], quantity: 15, unitPrice: 138.00 },
    ]);

    // ── 10. ORDERS ──────────────────────────────────────────────
    console.log('Seeding orders...');
    await db.Order.bulkCreate([
      // O1: pending (buyer2 -> vendor2, direct order)
      { id: orderIds.o1, poNumber: 'PO-2026-0001', buyerId: buyer2Id, vendorId: vendor2Id, status: 'pending', deliveryAddressId: addr.b2a1, subtotal: 2099.97, taxAmount: 315.00, totalAmount: 2414.97, paymentTerms: 'net_30', notes: 'Please deliver during business hours only.', createdAt: daysAgo(1) },
      // O2: confirmed (buyer1 -> vendor2)
      { id: orderIds.o2, poNumber: 'PO-2026-0002', buyerId: buyer1Id, vendorId: vendor2Id, status: 'confirmed', deliveryAddressId: addr.b1a1, subtotal: 5700.00, taxAmount: 855.00, totalAmount: 6555.00, paymentTerms: 'net_30', createdAt: daysAgo(5) },
      // O3: processing (buyer2 -> vendor1)
      { id: orderIds.o3, poNumber: 'PO-2026-0003', buyerId: buyer2Id, vendorId: vendor1Id, status: 'processing', deliveryAddressId: addr.b2a1, subtotal: 1680.00, taxAmount: 252.00, totalAmount: 1932.00, paymentTerms: 'net_15', createdAt: daysAgo(7) },
      // O4: shipped (buyer1 -> vendor1)
      { id: orderIds.o4, poNumber: 'PO-2026-0004', buyerId: buyer1Id, vendorId: vendor1Id, status: 'shipped', deliveryAddressId: addr.b1a2, subtotal: 4450.00, taxAmount: 667.50, totalAmount: 5117.50, paymentTerms: 'net_30', quoteId: quoteIds.q3, trackingNumber: 'ARAMEX-SA-78234561', carrier: 'Aramex', shippedDate: daysAgo(2), createdAt: daysAgo(9) },
      // O5: delivered (buyer1 -> vendor2)
      { id: orderIds.o5, poNumber: 'PO-2026-0005', buyerId: buyer1Id, vendorId: vendor2Id, status: 'delivered', deliveryAddressId: addr.b1a1, subtotal: 3750.00, taxAmount: 562.50, totalAmount: 4312.50, paymentTerms: 'net_30', trackingNumber: 'DHL-AE-99182736', carrier: 'DHL Express', shippedDate: daysAgo(8), createdAt: daysAgo(15) },
      // O6: receipt_confirmed (buyer2 -> vendor1)
      { id: orderIds.o6, poNumber: 'PO-2026-0006', buyerId: buyer2Id, vendorId: vendor1Id, status: 'receipt_confirmed', deliveryAddressId: addr.b2a1, subtotal: 6800.00, taxAmount: 1020.00, totalAmount: 7820.00, paymentTerms: 'net_60', trackingNumber: 'FEDEX-AE-44529871', carrier: 'FedEx', shippedDate: daysAgo(14), deliveryConfirmedAt: daysAgo(3), deliveryConfirmedBy: buyer2Id, qualityVerified: true, createdAt: daysAgo(20) },
    ]);

    // ── 11. ORDER ITEMS ─────────────────────────────────────────
    console.log('Seeding order items...');
    await db.OrderItem.bulkCreate([
      // O1 items (docking stations + presentation clicker)
      { orderId: orderIds.o1, productId: prodIds[12], quantity: 25, unitPrice: 68.00, totalPrice: 1700.00 },
      { orderId: orderIds.o1, productId: prodIds[15], quantity: 14, unitPrice: 28.57, totalPrice: 399.97 },
      // O2 items (smart displays)
      { orderId: orderIds.o2, productId: prodIds[11], quantity: 2, unitPrice: 2850.00, totalPrice: 5700.00 },
      // O3 items (stretch wrap + boxes)
      { orderId: orderIds.o3, productId: prodIds[5], quantity: 20, unitPrice: 42.00, totalPrice: 840.00 },
      { orderId: orderIds.o3, productId: prodIds[4], quantity: 300, unitPrice: 2.80, totalPrice: 840.00 },
      // O4 items (tools from accepted quote)
      { orderId: orderIds.o4, productId: prodIds[2], variantId: variantIds[7], quantity: 20, unitPrice: 110.00, totalPrice: 2200.00 },
      { orderId: orderIds.o4, productId: prodIds[3], quantity: 15, unitPrice: 150.00, totalPrice: 2250.00 },
      // O5 items (networking - switches + APs)
      { orderId: orderIds.o5, productId: prodIds[8], variantId: variantIds[8], quantity: 2, unitPrice: 1250.00, totalPrice: 2500.00 },
      { orderId: orderIds.o5, productId: prodIds[9], quantity: 5, unitPrice: 250.00, totalPrice: 1250.00 },
      // O6 items (safety gear bulk)
      { orderId: orderIds.o6, productId: prodIds[0], variantId: variantIds[0], quantity: 200, unitPrice: 22.00, totalPrice: 4400.00 },
      { orderId: orderIds.o6, productId: prodIds[1], variantId: variantIds[3], quantity: 150, unitPrice: 10.50, totalPrice: 1575.00 },
      { orderId: orderIds.o6, productId: prodIds[6], quantity: 5, unitPrice: 165.00, totalPrice: 825.00 },
    ]);

    // ── 12. INVOICES ────────────────────────────────────────────
    console.log('Seeding invoices...');
    await db.Invoice.bulkCreate([
      // Invoice for delivered order O5
      { id: invoiceIds.i1, invoiceNumber: 'INV-2026-0001', orderId: orderIds.o5, vendorId: vendor2Id, buyerId: buyer1Id, status: 'paid', dueDate: daysLater(15), subtotal: 3750.00, taxRate: 15.00, taxAmount: 562.50, totalAmount: 4312.50, vendorAddress: 'Office 1204, Business Bay Tower, Sheikh Zayed Road, Dubai, UAE', buyerAddress: '12 King Fahad Road, Al Olaya District, Riyadh, Saudi Arabia', deliveryDetails: { method: 'DHL Express', tracking: 'DHL-AE-99182736' }, createdAt: daysAgo(7) },
      // Invoice for receipt_confirmed order O6
      { id: invoiceIds.i2, invoiceNumber: 'INV-2026-0002', orderId: orderIds.o6, vendorId: vendor1Id, buyerId: buyer2Id, status: 'paid', dueDate: daysAgo(5), subtotal: 6800.00, taxRate: 15.00, taxAmount: 1020.00, totalAmount: 7820.00, vendorAddress: 'Building 45, 2nd Industrial Area, Al Khobar 34441, Saudi Arabia', buyerAddress: 'Warehouse Complex 7, Jebel Ali Free Zone, Dubai, UAE', deliveryDetails: { method: 'FedEx', tracking: 'FEDEX-AE-44529871' }, createdAt: daysAgo(12) },
      // Draft invoice for shipped order O4
      { id: invoiceIds.i3, invoiceNumber: 'INV-2026-0003', orderId: orderIds.o4, vendorId: vendor1Id, buyerId: buyer1Id, status: 'sent', dueDate: daysLater(25), subtotal: 4450.00, taxRate: 15.00, taxAmount: 667.50, totalAmount: 5117.50, vendorAddress: 'Building 45, 2nd Industrial Area, Al Khobar 34441, Saudi Arabia', buyerAddress: 'Unit 8, Logistics Park, 2nd Industrial City, Dammam, Saudi Arabia', deliveryDetails: { method: 'Aramex', tracking: 'ARAMEX-SA-78234561' }, createdAt: daysAgo(3) },
    ]);

    // ── 13. COMMISSIONS ─────────────────────────────────────────
    console.log('Seeding commissions...');
    await db.Commission.bulkCreate([
      { orderId: orderIds.o5, vendorId: vendor2Id, commissionRate: 5.00, commissionAmount: 215.63, status: 'collected' },
      { orderId: orderIds.o6, vendorId: vendor1Id, commissionRate: 5.00, commissionAmount: 391.00, status: 'pending' },
    ]);

    // ── 14. PAYMENTS ────────────────────────────────────────────
    console.log('Seeding payments...');
    await db.Payment.bulkCreate([
      { id: paymentIds.p1, orderId: orderIds.o5, buyerId: buyer1Id, vendorId: vendor2Id, amount: 4312.50, currency: 'SAR', paymentMethod: 'stripe_card', status: 'completed', stripePaymentIntentId: 'pi_demo_3kX9mN2oP7qRsT4u', paidAt: daysAgo(6) },
      { id: paymentIds.p2, orderId: orderIds.o6, buyerId: buyer2Id, vendorId: vendor1Id, amount: 7820.00, currency: 'SAR', paymentMethod: 'tamara_installments', status: 'completed', tamaraOrderId: 'tam_demo_5vW1xY3zA8bCdE6f', paidAt: daysAgo(10) },
    ]);

    // ── 15. MESSAGES ────────────────────────────────────────────
    console.log('Seeding messages...');
    await db.Message.bulkCreate([
      // Thread: buyer1 <-> vendor1 about order O4
      { senderId: buyer1Id, receiverId: vendor1Id, orderId: orderIds.o4, content: 'Hi Ahmed, could you confirm the delivery timeline for the tools order PO-2026-0004?', isRead: true, createdAt: daysAgo(8) },
      { senderId: vendor1Id, receiverId: buyer1Id, orderId: orderIds.o4, content: 'Hello Omar, the tools are being prepared. We expect to ship within 2 business days. The Pro Kit drills are being quality checked.', isRead: true, createdAt: daysAgo(8, -1) },
      { senderId: buyer1Id, receiverId: vendor1Id, orderId: orderIds.o4, content: 'Great, please include the warranty cards with each drill kit.', isRead: true, createdAt: daysAgo(7) },
      { senderId: vendor1Id, receiverId: buyer1Id, orderId: orderIds.o4, content: 'Absolutely. Shipment is out via Aramex. Tracking: ARAMEX-SA-78234561. Warranty cards included.', isRead: true, createdAt: daysAgo(2) },
      // Thread: buyer1 <-> vendor2 about switches
      { senderId: buyer1Id, receiverId: vendor2Id, content: 'Sara, do you offer on-site installation support for the managed switches?', isRead: true, createdAt: daysAgo(4) },
      { senderId: vendor2Id, receiverId: buyer1Id, content: 'Yes Omar, we offer installation and configuration services. SAR 500 per switch for full setup including VLAN configuration.', isRead: true, createdAt: daysAgo(4, -1) },
      { senderId: buyer1Id, receiverId: vendor2Id, content: 'That works. Please include installation service in the next quote for our Jeddah office expansion.', isRead: false, createdAt: daysAgo(3) },
      // Thread: buyer2 <-> vendor1 about safety gear
      { senderId: buyer2Id, receiverId: vendor1Id, orderId: orderIds.o6, content: 'Ahmed, we received the safety gear order. Everything looks good. Quality is excellent.', isRead: true, createdAt: daysAgo(3) },
      { senderId: vendor1Id, receiverId: buyer2Id, orderId: orderIds.o6, content: 'Thank you Fatima! Glad to hear that. We can set up an annual supply agreement if you are interested.', isRead: false, createdAt: daysAgo(2) },
    ]);

    // ── 16. REVIEWS ─────────────────────────────────────────────
    console.log('Seeding reviews...');
    await db.Review.bulkCreate([
      { orderId: orderIds.o6, buyerId: buyer2Id, vendorId: vendor1Id, rating: 5, comment: 'Excellent quality safety equipment. Delivered on time with proper packaging. The helmets passed our QA inspection. Highly recommended for bulk industrial orders.' },
      { orderId: orderIds.o5, buyerId: buyer1Id, vendorId: vendor2Id, rating: 4, comment: 'Good networking equipment. The managed switches work great. Minor delay in shipping but the vendor communicated proactively. Will order again.' },
    ]);

    // ── 17. VENDOR TERMS ────────────────────────────────────────
    console.log('Seeding vendor terms...');
    await db.VendorTerms.bulkCreate([
      {
        vendorId: vendor1Id,
        paymentTerms: ['Net 15', 'Net 30', 'Net 60', '50% advance + 50% on delivery'],
        deliveryOptions: [
          { method: 'Aramex Standard', estimatedDays: '5-7', freeAbove: 5000 },
          { method: 'Aramex Express', estimatedDays: '2-3', freeAbove: 10000 },
          { method: 'Customer Pickup', estimatedDays: '1', freeAbove: 0 },
        ],
        warrantyTerms: 'All products carry manufacturer warranty. Safety equipment: 2 years. Power tools: 1 year. Office furniture: 5 years. Defective items replaced within 7 business days.',
        businessPolicies: 'Minimum order values apply per product. Returns accepted within 14 days of delivery for unused items in original packaging. Custom orders are non-refundable. Bulk discounts automatically applied based on quantity tiers.',
      },
      {
        vendorId: vendor2Id,
        paymentTerms: ['Net 15', 'Net 30', 'Credit Card', 'Tamara BNPL'],
        deliveryOptions: [
          { method: 'DHL Express', estimatedDays: '2-4', freeAbove: 3000 },
          { method: 'Standard Courier', estimatedDays: '5-8', freeAbove: 8000 },
          { method: 'White Glove (install included)', estimatedDays: '7-10', freeAbove: 15000 },
        ],
        warrantyTerms: 'Electronics carry full manufacturer warranty. Networking equipment: 3 years (lifetime on select models). AV equipment: 2 years. Accessories: 1 year. On-site support available for enterprise products.',
        businessPolicies: 'Free technical consultation for orders above SAR 10,000. Installation services available at additional cost. DOA (Dead on Arrival) replacement within 48 hours. Volume licensing available for software-integrated products.',
      },
    ]);

    // ── 18. PLATFORM CONTENT ────────────────────────────────────
    console.log('Seeding platform content...');
    await db.PlatformContent.bulkCreate([
      { key: 'about-us', title: 'About Us', titleAr: 'من نحن', type: 'page', isPublished: true, content: 'Welcome to B2B Ecommerce — the leading business-to-business marketplace connecting verified suppliers with enterprise buyers across the GCC region. Our platform streamlines procurement with features like bulk pricing, RFQ management, and secure payments.', contentAr: 'مرحباً بكم في منصة التجارة الإلكترونية بين الشركات — السوق الرائد الذي يربط الموردين المعتمدين بالمشترين من المؤسسات في منطقة الخليج.' },
      { key: 'terms-and-conditions', title: 'Terms & Conditions', titleAr: 'الشروط والأحكام', type: 'policy', isPublished: true, content: '1. Account Registration: All users must provide accurate business information and valid trade licenses. Accounts are subject to admin verification.\n\n2. Orders & Payments: All prices are in SAR unless otherwise stated. Payment terms are agreed between buyer and vendor per transaction.\n\n3. Commissions: The platform charges a standard commission on completed transactions. Rates are visible in vendor dashboards.\n\n4. Disputes: Buyers may raise disputes within 7 days of delivery. The platform mediates but is not liable for vendor product quality.\n\n5. Liability: The platform provides the marketplace infrastructure. Individual transactions are between buyer and vendor.', contentAr: '1. تسجيل الحساب: يجب على جميع المستخدمين تقديم معلومات تجارية دقيقة.\n\n2. الطلبات والمدفوعات: جميع الأسعار بالريال السعودي.\n\n3. العمولات: تفرض المنصة عمولة قياسية على المعاملات المكتملة.' },
      { key: 'privacy-policy', title: 'Privacy Policy', titleAr: 'سياسة الخصوصية', type: 'policy', isPublished: true, content: 'We collect business information necessary to operate the marketplace. This includes company details, transaction history, and communication records. Data is stored securely and never shared with third parties without consent. Users may request data export or deletion by contacting support.', contentAr: 'نقوم بجمع المعلومات التجارية اللازمة لتشغيل السوق. يتم تخزين البيانات بشكل آمن ولا تتم مشاركتها مع أطراف ثالثة.' },
      { key: 'return-policy', title: 'Return & Refund Policy', titleAr: 'سياسة الإرجاع والاسترداد', type: 'policy', isPublished: true, content: 'Returns are accepted within 14 days of confirmed delivery for unused items in original packaging. Refund requests are reviewed by the platform admin within 3 business days. Approved refunds are processed through the original payment method. Custom or made-to-order items are non-refundable.', contentAr: 'يتم قبول الإرجاع خلال 14 يوماً من تأكيد التسليم للعناصر غير المستخدمة في عبواتها الأصلية.' },
      { key: 'faq-ordering', title: 'How do I place an order?', titleAr: 'كيف أقدم طلباً؟', type: 'faq', isPublished: true, content: 'You can place an order directly from the product catalog or by requesting a quote (RFQ) from a vendor. For direct orders, add items to your cart and proceed to checkout. For RFQ orders, submit your requirements and the vendor will respond with pricing. Once you accept the quote, it converts to an order.', contentAr: 'يمكنك تقديم طلب مباشرة من كتالوج المنتجات أو عن طريق طلب عرض أسعار من البائع.' },
      { key: 'faq-payments', title: 'What payment methods are supported?', titleAr: 'ما هي طرق الدفع المدعومة؟', type: 'faq', isPublished: true, content: 'We support credit/debit card payments via Stripe, bank transfers, and Buy Now Pay Later through Tamara. Payment terms (Net 15, Net 30, Net 60) are agreed between buyer and vendor during the order process.', contentAr: 'ندعم الدفع بالبطاقات عبر Stripe والتحويلات البنكية والدفع بالتقسيط عبر تمارا.' },
      { key: 'faq-verification', title: 'How long does account verification take?', titleAr: 'كم يستغرق التحقق من الحساب؟', type: 'faq', isPublished: true, content: 'Account verification typically takes 1-2 business days. Our admin team reviews your business information and trade license. You will receive an email notification once your account is approved or if additional information is needed.', contentAr: 'يستغرق التحقق من الحساب عادة 1-2 أيام عمل. يقوم فريق الإدارة بمراجعة معلوماتك التجارية.' },
    ]);

    // ── 19. SYSTEM CONFIG ────────────────────────────────────────
    console.log('Seeding system config...');
    await db.SystemConfig.bulkCreate([
      { key: 'commission_rate', value: '5', description: 'Platform commission rate percentage on completed orders' },
      { key: 'min_order_value', value: '100', description: 'Minimum order value in SAR' },
      { key: 'max_upload_size', value: '10485760', description: 'Maximum file upload size in bytes (10MB)' },
    ]);

    // ── 20. NOTIFICATIONS ───────────────────────────────────────
    console.log('Seeding notifications...');
    await db.Notification.bulkCreate([
      // Admin notifications
      { userId: adminId, type: 'new_order', title: 'New Order Placed', message: 'Order PO-2026-0001 has been placed by Zahra Logistics LLC.', isRead: false, createdAt: daysAgo(1) },
      { userId: adminId, type: 'payment_completed', title: 'Payment Received', message: 'Payment of SAR 4,312.50 received for order PO-2026-0005.', isRead: true, createdAt: daysAgo(6) },
      { userId: adminId, type: 'payment_completed', title: 'Payment Received', message: 'Payment of SAR 7,820.00 received for order PO-2026-0006.', isRead: true, createdAt: daysAgo(10) },
      // Vendor 1 notifications
      { userId: vendor1Id, type: 'new_order', title: 'New Order Received', message: 'You have a new order PO-2026-0003 from Zahra Logistics LLC.', isRead: true, createdAt: daysAgo(7) },
      { userId: vendor1Id, type: 'new_order', title: 'New Order Received', message: 'You have a new order PO-2026-0004 from Hassan Trading Group.', isRead: true, createdAt: daysAgo(9) },
      { userId: vendor1Id, type: 'receipt_confirmed', title: 'Receipt Confirmed', message: 'Zahra Logistics confirmed receipt of order PO-2026-0006. Quality verified.', isRead: false, createdAt: daysAgo(3) },
      { userId: vendor1Id, type: 'new_review', title: 'New Review', message: 'Zahra Logistics left a 5-star review on order PO-2026-0006.', isRead: false, createdAt: daysAgo(2) },
      { userId: vendor1Id, type: 'new_quote', title: 'New Quote Request', message: 'Zahra Logistics has requested a quote for safety gear.', isRead: true, createdAt: daysAgo(5) },
      // Vendor 2 notifications
      { userId: vendor2Id, type: 'new_order', title: 'New Order Received', message: 'You have a new order PO-2026-0001 from Zahra Logistics LLC.', isRead: false, createdAt: daysAgo(1) },
      { userId: vendor2Id, type: 'new_order', title: 'New Order Received', message: 'You have a new order PO-2026-0002 from Hassan Trading Group.', isRead: true, createdAt: daysAgo(5) },
      { userId: vendor2Id, type: 'new_review', title: 'New Review', message: 'Hassan Trading left a 4-star review on order PO-2026-0005.', isRead: false, createdAt: daysAgo(1) },
      { userId: vendor2Id, type: 'new_quote', title: 'New Quote Request', message: 'Hassan Trading has requested a quote for networking equipment.', isRead: false, createdAt: daysAgo(2) },
      // Buyer 1 notifications
      { userId: buyer1Id, type: 'order_shipped', title: 'Order Shipped', message: 'Your order PO-2026-0004 has been shipped via Aramex. Track: ARAMEX-SA-78234561', isRead: true, createdAt: daysAgo(2) },
      { userId: buyer1Id, type: 'order_delivered', title: 'Order Delivered', message: 'Your order PO-2026-0005 has been delivered.', isRead: true, createdAt: daysAgo(6) },
      { userId: buyer1Id, type: 'invoice_created', title: 'New Invoice', message: 'Invoice INV-2026-0003 has been created for order PO-2026-0004.', isRead: false, createdAt: daysAgo(3) },
      { userId: buyer1Id, type: 'payment_completed', title: 'Payment Successful', message: 'Your payment of SAR 4,312.50 for order PO-2026-0005 was successful.', isRead: true, createdAt: daysAgo(6) },
      // Buyer 2 notifications
      { userId: buyer2Id, type: 'quote_responded', title: 'Quote Response', message: 'Al-Farsi Industrial Supplies has responded to your safety gear quote.', isRead: true, createdAt: daysAgo(4) },
      { userId: buyer2Id, type: 'order_delivered', title: 'Order Delivered', message: 'Your order PO-2026-0006 has been delivered.', isRead: true, createdAt: daysAgo(5) },
      { userId: buyer2Id, type: 'payment_completed', title: 'Payment Successful', message: 'Your payment of SAR 7,820.00 for order PO-2026-0006 was successful.', isRead: true, createdAt: daysAgo(10) },
    ]);

    // ── 21. DISPUTE (one example) ───────────────────────────────
    console.log('Seeding disputes...');
    await db.Dispute.bulkCreate([
      { orderId: orderIds.o5, raisedBy: buyer1Id, reason: 'Two of the five access points arrived with damaged antennas. Requesting replacement for the damaged units.', status: 'resolved', resolution: 'Vendor agreed to ship 2 replacement units at no cost. Replacements delivered successfully.', resolvedBy: adminId, resolvedAt: daysAgo(1) },
    ]);

    // ── Done ────────────────────────────────────────────────────
    console.log('\n✅ Demo data seeded successfully!\n');
    console.log('═══════════════════════════════════════════════');
    console.log('  LOGIN CREDENTIALS');
    console.log('═══════════════════════════════════════════════');
    console.log('  ADMIN:');
    console.log('    Email:    admin@b2b-ecommerce.com');
    console.log('    Password: Admin@123\n');
    console.log('  VENDOR 1 (Al-Farsi Industrial):');
    console.log('    Email:    vendor@alfarsi-supplies.com');
    console.log('    Password: Vendor@123\n');
    console.log('  VENDOR 2 (Mansouri Tech):');
    console.log('    Email:    vendor@mansouri-tech.com');
    console.log('    Password: Vendor@123\n');
    console.log('  BUYER 1 (Hassan Trading):');
    console.log('    Email:    buyer@hassan-trading.com');
    console.log('    Password: Buyer@123\n');
    console.log('  BUYER 2 (Zahra Logistics):');
    console.log('    Email:    buyer@zahra-logistics.com');
    console.log('    Password: Buyer@123');
    console.log('═══════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
