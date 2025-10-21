exports.up = async function(knex){
  await knex.schema.createTable('users', t=>{
    t.increments('id');
    t.string('email').unique();
    t.string('password_hash');
    t.timestamp('created_at').defaultTo(knex.fn.now());
  });
  await knex.schema.createTable('folders', t=>{
    t.increments('id');
    t.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE');
    t.string('name');
    t.timestamp('created_at').defaultTo(knex.fn.now());
  });
  await knex.schema.createTable('links', t=>{
    t.increments('id');
    t.string('code').unique();
    t.string('label');
    t.string('target');
    t.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE');
    t.integer('folder_id').unsigned().references('id').inTable('folders').onDelete('SET NULL');
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.timestamp('updated_at').nullable();
  });
  await knex.schema.createTable('scans', t=>{
    t.increments('id');
    t.integer('link_id').unsigned().references('id').inTable('links').onDelete('CASCADE');
    t.string('user_agent').nullable();
    t.string('ip').nullable();
    t.string('country').nullable();
    t.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex){
  await knex.schema.dropTableIfExists('scans');
  await knex.schema.dropTableIfExists('links');
  await knex.schema.dropTableIfExists('folders');
  await knex.schema.dropTableIfExists('users');
};
