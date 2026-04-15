'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // products indexes
    await queryInterface.addIndex('products', ['vendor_id', 'status'], {
      name: 'idx_products_vendor_id_status',
    });
    await queryInterface.addIndex('products', ['category_id'], {
      name: 'idx_products_category_id',
    });

    // orders indexes
    await queryInterface.addIndex('orders', ['buyer_id', 'status'], {
      name: 'idx_orders_buyer_id_status',
    });
    await queryInterface.addIndex('orders', ['vendor_id', 'status'], {
      name: 'idx_orders_vendor_id_status',
    });

    // messages indexes
    await queryInterface.addIndex('messages', ['sender_id'], {
      name: 'idx_messages_sender_id',
    });
    await queryInterface.addIndex('messages', ['receiver_id'], {
      name: 'idx_messages_receiver_id',
    });

    // notifications indexes
    await queryInterface.addIndex('notifications', ['user_id', 'is_read'], {
      name: 'idx_notifications_user_id_is_read',
    });

    // payments indexes
    await queryInterface.addIndex('payments', ['order_id'], {
      name: 'idx_payments_order_id',
    });
    await queryInterface.addIndex('payments', ['buyer_id'], {
      name: 'idx_payments_buyer_id',
    });

    // invoices indexes
    await queryInterface.addIndex('invoices', ['order_id'], {
      name: 'idx_invoices_order_id',
    });
    await queryInterface.addIndex('invoices', ['vendor_id'], {
      name: 'idx_invoices_vendor_id',
    });
    await queryInterface.addIndex('invoices', ['buyer_id'], {
      name: 'idx_invoices_buyer_id',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('invoices', 'idx_invoices_buyer_id');
    await queryInterface.removeIndex('invoices', 'idx_invoices_vendor_id');
    await queryInterface.removeIndex('invoices', 'idx_invoices_order_id');
    await queryInterface.removeIndex('payments', 'idx_payments_buyer_id');
    await queryInterface.removeIndex('payments', 'idx_payments_order_id');
    await queryInterface.removeIndex('notifications', 'idx_notifications_user_id_is_read');
    await queryInterface.removeIndex('messages', 'idx_messages_receiver_id');
    await queryInterface.removeIndex('messages', 'idx_messages_sender_id');
    await queryInterface.removeIndex('orders', 'idx_orders_vendor_id_status');
    await queryInterface.removeIndex('orders', 'idx_orders_buyer_id_status');
    await queryInterface.removeIndex('products', 'idx_products_category_id');
    await queryInterface.removeIndex('products', 'idx_products_vendor_id_status');
  },
};
