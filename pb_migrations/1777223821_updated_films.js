/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_95057082")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_6ibpz01ela` ON `films` (\n  `name`,\n  `active`,\n  `featured`,\n  `category`\n)"
    ]
  }, collection)

  // update field
  collection.fields.addAt(4, new Field({
    "help": "",
    "hidden": false,
    "id": "bool1989927023",
    "name": "featured",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_95057082")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_6ibpz01ela` ON `films` (\n  `name`,\n  `active`,\n  `fav`,\n  `category`\n)"
    ]
  }, collection)

  // update field
  collection.fields.addAt(4, new Field({
    "help": "",
    "hidden": false,
    "id": "bool1989927023",
    "name": "fav",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  return app.save(collection)
})
