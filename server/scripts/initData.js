const dotenv = require('dotenv');
const db = require('../models');

dotenv.config();

async function initData() {
  try {
    // Test database connection
    await db.sequelize.authenticate();
    console.log('Connected to PostgreSQL');

    // Sync database (create tables if they don't exist)
    await db.sequelize.sync({ alter: false });
    console.log('Database synced');

    // Initialize default ICP
    const existingICP = await db.ICP.findOne({ where: { isActive: true } });
    if (!existingICP) {
      await db.ICP.create({
        jobTitles: [
          'IT Manager',
          'System Admin',
          'Infrastructure Manager',
          'Head of IT',
          'CIO',
          'Cloud Architect'
        ]
      });
      console.log('✓ Default ICP configuration created');
    } else {
      console.log('✓ ICP configuration already exists');
    }

    // Initialize default products
    const products = [
      {
        name: 'Cloudfuxe Manage',
        displayName: 'Cloudfuxe Manage',
        description: 'Comprehensive cloud management solution for modern businesses. Streamline your cloud infrastructure management with advanced monitoring, automation, and optimization tools.',
        features: [
          'Real-time cloud monitoring',
          'Automated resource optimization',
          'Cost management and analytics',
          'Multi-cloud support',
          'Security compliance tracking'
        ],
        useCases: [
          'Cloud infrastructure monitoring',
          'Cost optimization',
          'Resource management',
          'Compliance tracking'
        ]
      },
      {
        name: 'Cloudfuxe Migrate',
        displayName: 'Cloudfuxe Migrate',
        description: 'Seamless cloud migration platform designed to help businesses transition to the cloud with minimal downtime and maximum efficiency.',
        features: [
          'Zero-downtime migration',
          'Automated migration planning',
          'Data integrity validation',
          'Rollback capabilities',
          'Migration analytics'
        ],
        useCases: [
          'Cloud migration projects',
          'Data center migration',
          'Application migration',
          'Multi-cloud transitions'
        ]
      }
    ];

    for (const productData of products) {
      const [product, created] = await db.Product.findOrCreate({
        where: { name: productData.name },
        defaults: productData
      });
      if (created) {
        console.log(`✓ Product "${productData.displayName}" created`);
      } else {
        console.log(`✓ Product "${productData.displayName}" already exists`);
      }
    }

    // Initialize default email templates
    const templates = [
      {
        productName: 'Cloudfuxe Manage',
        subject: 'Helping {{contact.name}} optimize {{company.name}}\'s cloud infrastructure',
        body: `Hi {{contact.name}},

I noticed you're the {{contact.title}} at {{company.name}}, and I wanted to reach out about how we're helping similar companies in the {{company.industry}} industry optimize their cloud infrastructure.

{{product.name}} is designed specifically for companies like yours that need comprehensive cloud management solutions. Our platform offers:

{{product.features}}

Given {{company.name}}'s growth and presence in {{company.location}}, I believe {{product.name}} could significantly help streamline your cloud operations and reduce costs.

Would you be open to a brief 15-minute conversation to discuss how we can help {{company.name}} optimize its cloud infrastructure?

Best regards,
[Your Name]`,
        variables: ['contact.name', 'contact.title', 'company.name', 'company.industry', 'product.name', 'product.features']
      },
      {
        productName: 'Cloudfuxe Migrate',
        subject: 'Seamless cloud migration for {{company.name}}',
        body: `Hi {{contact.name}},

As the {{contact.title}} at {{company.name}}, I imagine you're constantly evaluating ways to modernize your infrastructure. I wanted to introduce you to {{product.name}}, our cloud migration platform.

{{product.name}} helps companies like {{company.name}} migrate to the cloud with:
- Zero-downtime migration
- Automated planning and execution
- Complete data integrity validation
- Full rollback capabilities

We've successfully helped many companies in the {{company.industry}} industry make smooth transitions to the cloud, and I'd love to discuss how we can help {{company.name}} achieve the same.

Would you be available for a quick call this week to explore how {{product.name}} could support {{company.name}}'s cloud migration goals?

Best regards,
[Your Name]`,
        variables: ['contact.name', 'contact.title', 'company.name', 'company.industry', 'product.name']
      }
    ];

    for (const templateData of templates) {
      // Deactivate old templates for this product
      await db.EmailTemplate.update(
        { isActive: false },
        { where: { productName: templateData.productName, isActive: true } }
      );

      // Check if template already exists
      const existingTemplate = await db.EmailTemplate.findOne({
        where: {
          productName: templateData.productName,
          subject: templateData.subject
        }
      });

      if (!existingTemplate) {
        await db.EmailTemplate.create(templateData);
        console.log(`✓ Email template for "${templateData.productName}" created`);
      } else {
        console.log(`✓ Email template for "${templateData.productName}" already exists`);
      }
    }

    console.log('\n✓ Initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing data:', error);
    process.exit(1);
  }
}

initData();
