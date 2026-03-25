const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('./blog.db');

console.log('Connecté à la base de données SQLite (built-in Node).');

// Création de la table articles si elle n'existe pas
db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titre TEXT NOT NULL,
        contenu TEXT NOT NULL,
        auteur TEXT NOT NULL,
        date TEXT NOT NULL,
        categorie TEXT,
        tags TEXT
    )
`);

module.exports = db;
