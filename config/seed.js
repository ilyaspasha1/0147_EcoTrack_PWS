require('dotenv').config();

const bcrypt = require('bcrypt');
const { sequelize, User, Category } = require('../models');

const SALT_ROUNDS = 10;

const DEFAULT_CATEGORIES = [
  {
    name: 'Waste',
    description: 'Uncollected trash, overflowing bins, or general littering',
  },
  {
    name: 'Broken Dustbin',
    description: 'Damaged, overturned, or missing public dustbins',
  },
  {
    name: 'Broken Road',
    description: 'Potholes, cracked pavement, or unsafe road surfaces',
  },
  {
    name: 'Illegal Dumping',
    description: 'Unauthorized dumping of bulk, construction, or hazardous waste',
  },
  {
    name: 'Drainage Issue',
    description: 'Clogged drains, stagnant water, or localized flooding',
  },
];

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  let categoriesCreated = 0;
  for (const category of DEFAULT_CATEGORIES) {
    const [, created] = await Category.findOrCreate({
      where: { name: category.name },
      defaults: { description: category.description },
    });
    if (created) {
      categoriesCreated += 1;
    }
  }

  const adminName = process.env.ADMIN_NAME || 'EcoTrack Admin';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@ecotrack.local')
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  let adminCreated = false;

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, SALT_ROUNDS);
    await User.create({
      name: adminName,
      email: adminEmail,
      password_hash: passwordHash,
      role: 'admin',
    });
    adminCreated = true;
  }

  return {
    categoriesCreated,
    totalCategories: DEFAULT_CATEGORIES.length,
    adminCreated,
    adminEmail,
  };
}

if (require.main === module) {
  seed()
    .then((result) => {
      console.log(
        `Seed complete: ${result.categoriesCreated}/${result.totalCategories} categories created; admin (${result.adminEmail}) ${result.adminCreated ? 'created' : 'already exists'}.`
      );
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await sequelize.close();
    });
}

module.exports = {
  seed,
  DEFAULT_CATEGORIES,
};
