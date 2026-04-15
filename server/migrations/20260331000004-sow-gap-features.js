'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Add documents field to products table
    await queryInterface.addColumn('products', 'documents', {
      type: Sequelize.JSON,
      defaultValue: [],
    });

    // 2. Add preferred_payment_terms to business_profiles
    await queryInterface.addColumn('business_profiles', 'preferred_payment_terms', {
      type: Sequelize.STRING,
    });

    // 3. Add shipping/receipt fields to orders
    await queryInterface.addColumn('orders', 'tracking_number', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('orders', 'carrier', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('orders', 'shipped_date', {
      type: Sequelize.DATE,
    });
    await queryInterface.addColumn('orders', 'delivery_confirmed_at', {
      type: Sequelize.DATE,
    });
    await queryInterface.addColumn('orders', 'delivery_confirmed_by', {
      type: Sequelize.UUID,
    });
    await queryInterface.addColumn('orders', 'quality_verified', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    // 4. Add new fields to invoices
    await queryInterface.addColumn('invoices', 'tax_rate', {
      type: Sequelize.DECIMAL(5, 2),
      defaultValue: 0,
    });
    await queryInterface.addColumn('invoices', 'delivery_details', {
      type: Sequelize.JSON,
      defaultValue: {},
    });
    await queryInterface.addColumn('invoices', 'vendor_address', {
      type: Sequelize.TEXT,
    });
    await queryInterface.addColumn('invoices', 'buyer_address', {
      type: Sequelize.TEXT,
    });

    // 5. Update order status enum to include receipt_confirmed
    await queryInterface.sequelize.query(
      "ALTER TYPE \"enum_orders_status\" ADD VALUE IF NOT EXISTS 'receipt_confirmed' AFTER 'delivered'"
    );

    // 6. Create reviews table
    await queryInterface.createTable('reviews', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'orders', key: 'id' },
      },
      buyer_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
      vendor_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
      rating: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      comment: {
        type: Sequelize.TEXT,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    // 7. Create vendor_terms table
    await queryInterface.createTable('vendor_terms', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      vendor_id: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: 'users', key: 'id' },
      },
      payment_terms: {
        type: Sequelize.JSON,
        defaultValue: [],
      },
      delivery_options: {
        type: Sequelize.JSON,
        defaultValue: [],
      },
      warranty_terms: {
        type: Sequelize.TEXT,
      },
      business_policies: {
        type: Sequelize.TEXT,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    // 8. Create platform_contents table
    await queryInterface.createTable('platform_contents', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      key: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      title_ar: {
        type: Sequelize.STRING,
      },
      content: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      content_ar: {
        type: Sequelize.TEXT,
      },
      type: {
        type: Sequelize.ENUM('page', 'policy', 'faq'),
        defaultValue: 'page',
      },
      is_published: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    // 9. Create audit_logs table
    await queryInterface.createTable('audit_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.UUID,
        references: { model: 'users', key: 'id' },
      },
      action: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      entity: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      entity_id: {
        type: Sequelize.UUID,
      },
      details: {
        type: Sequelize.JSON,
        defaultValue: {},
      },
      ip_address: {
        type: Sequelize.STRING,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    // 10. Add indexes
    await queryInterface.addIndex('reviews', ['vendor_id']);
    await queryInterface.addIndex('reviews', ['buyer_id']);
    await queryInterface.addIndex('reviews', ['order_id'], { unique: true });
    await queryInterface.addIndex('audit_logs', ['user_id']);
    await queryInterface.addIndex('audit_logs', ['entity', 'entity_id']);
    await queryInterface.addIndex('audit_logs', ['created_at']);
    await queryInterface.addIndex('platform_contents', ['key'], { unique: true });
    await queryInterface.addIndex('orders', ['tracking_number']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('audit_logs');
    await queryInterface.dropTable('platform_contents');
    await queryInterface.dropTable('vendor_terms');
    await queryInterface.dropTable('reviews');

    await queryInterface.removeColumn('invoices', 'buyer_address');
    await queryInterface.removeColumn('invoices', 'vendor_address');
    await queryInterface.removeColumn('invoices', 'delivery_details');
    await queryInterface.removeColumn('invoices', 'tax_rate');

    await queryInterface.removeColumn('orders', 'quality_verified');
    await queryInterface.removeColumn('orders', 'delivery_confirmed_by');
    await queryInterface.removeColumn('orders', 'delivery_confirmed_at');
    await queryInterface.removeColumn('orders', 'shipped_date');
    await queryInterface.removeColumn('orders', 'carrier');
    await queryInterface.removeColumn('orders', 'tracking_number');

    await queryInterface.removeColumn('business_profiles', 'preferred_payment_terms');
    await queryInterface.removeColumn('products', 'documents');
  },
};
