/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_95057082")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_6ibpz01ela` ON `films` (\n  `name`,\n  `active`,\n  `fav`,\n  `category`\n)"
    ]
  }, collection)

  // remove field
  collection.fields.removeById("relation989021800")

  // add field
  collection.fields.addAt(6, new Field({
    "help": "",
    "hidden": false,
    "id": "file429021047",
    "maxSelect": 10,
    "maxSize": 0,
    "mimeTypes": null,
    "name": "samples",
    "presentable": false,
    "protected": false,
    "required": false,
    "system": false,
    "thumbs": null,
    "type": "file"
  }))

  // add field
  collection.fields.addAt(7, new Field({
    "autogeneratePattern": "",
    "help": "",
    "hidden": false,
    "id": "text105650625",
    "max": 0,
    "min": 0,
    "name": "category",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_95057082")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_6ibpz01ela` ON `films` (\n  `name`,\n  `active`,\n  `fav`\n)"
    ]
  }, collection)

  // add field
  collection.fields.addAt(6, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_1219621782",
    "help": "",
    "hidden": false,
    "id": "relation989021800",
    "maxSelect": 10,
    "minSelect": 0,
    "name": "categories",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // remove field
  collection.fields.removeById("file429021047")

  // remove field
  collection.fields.removeById("text105650625")

  return app.save(collection)
})
