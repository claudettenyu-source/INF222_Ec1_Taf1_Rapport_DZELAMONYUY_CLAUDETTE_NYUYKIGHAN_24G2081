const express = require('express');
const router = express.Router();
const db = require('../database');

/**
 * @route   POST /api/articles
 * @desc    Création d'un nouvel article de blog
 * @access  Public
 * @body    { titre: String, contenu: String, auteur: String, date?: String, categorie?: String, tags?: String }
 * @returns { 201: { message: String, id: Number } }
 */
router.post('/', (req, res) => {
    const { titre, contenu, auteur, date, categorie, tags } = req.body;
    
    // Validation des données obligatoires
    if (!titre || !auteur) {
        return res.status(400).json({ error: `Le titre et l'auteur sont obligatoires` });
    }
    
    try {
        const query = db.prepare(`INSERT INTO articles (titre, contenu, auteur, date, categorie, tags) VALUES (?, ?, ?, ?, ?, ?)`);
        const info = query.run(titre, contenu, auteur, date || new Date().toISOString().split('T')[0], categorie || null, tags || null);
        res.status(201).json({ message: 'Article créé avec succès', id: info.lastInsertRowid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * @route   GET /api/articles/search
 * @desc    Rechercher des articles par mot-clé (titre ou contenu)
 * @access  Public
 * @query   { query: String } - Le terme à rechercher
 * @returns { 200: Array<Object> }
 */
router.get('/search', (req, res) => {
    const { query } = req.query;
    
    if (!query) return res.status(400).json({ error: 'Paramètre de recherche manquant' });
    
    try {
        const sqlQuery = db.prepare(`SELECT * FROM articles WHERE titre LIKE ? OR contenu LIKE ?`);
        const searchParam = `%${query}%`;
        const rows = sqlQuery.all(searchParam, searchParam);
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * @route   GET /api/articles
 * @desc    Récupérer la liste des articles (avec filtres optionnels)
 * @access  Public
 * @query   { categorie?: String, date?: String, auteur?: String }
 * @returns { 200: Array<Object> }
 */
router.get('/', (req, res) => {
    const { categorie, date, auteur } = req.query;
    let queryStr = `SELECT * FROM articles WHERE 1=1`;
    let params = [];
    
    // Construction dynamique de la requête de filtrage
    if (categorie) { queryStr += ` AND categorie = ?`; params.push(categorie); }
    if (date) { queryStr += ` AND date LIKE ?`; params.push(`%${date}%`); }
    if (auteur) { queryStr += ` AND auteur = ?`; params.push(auteur); }
    
    try {
        const sqlQuery = db.prepare(queryStr);
        const rows = sqlQuery.all(...params);
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * @route   GET /api/articles/:id
 * @desc    Récupérer les détails d'un article spécifique par son ID
 * @access  Public
 * @param   { Number } id - L'identifiant unique de l'article
 * @returns { 200: Object } ou { 404: { error: String } }
 */
router.get('/:id', (req, res) => {
    try {
        const query = db.prepare(`SELECT * FROM articles WHERE id = ?`);
        const row = query.get(req.params.id);
        
        if (!row) return res.status(404).json({ error: 'Article non trouvé' });
        res.status(200).json(row);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * @route   PUT /api/articles/:id
 * @desc    Mettre à jour un article existant
 * @access  Public
 * @param   { Number } id - L'identifiant unique de l'article
 * @body    { titre?: String, contenu?: String, categorie?: String, tags?: String }
 * @returns { 200: { message: String } } ou { 404: { error: String } }
 */
router.put('/:id', (req, res) => {
    const { titre, contenu, categorie, tags } = req.body;
    let updates = [];
    let params = [];
    
    // Ajout dynamique des champs à mettre à jour
    if (titre) { updates.push('titre = ?'); params.push(titre); }
    if (contenu) { updates.push('contenu = ?'); params.push(contenu); }
    if (categorie) { updates.push('categorie = ?'); params.push(categorie); }
    if (tags) { updates.push('tags = ?'); params.push(tags); }
    
    if (updates.length === 0) return res.status(400).json({ error: 'Aucune donnée à mettre à jour' });
    
    params.push(req.params.id);
    const queryStr = `UPDATE articles SET ${updates.join(', ')} WHERE id = ?`;
    
    try {
        const query = db.prepare(queryStr);
        const info = query.run(...params);
        
        if (info.changes === 0) return res.status(404).json({ error: 'Article non trouvé' });
        res.status(200).json({ message: 'Article mis à jour avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * @route   DELETE /api/articles/:id
 * @desc    Supprimer un article du blog
 * @access  Public
 * @param   { Number } id - L'identifiant unique de l'article
 * @returns { 200: { message: String } } ou { 404: { error: String } }
 */
router.delete('/:id', (req, res) => {
    try {
        const query = db.prepare(`DELETE FROM articles WHERE id = ?`);
        const info = query.run(req.params.id);
        
        if (info.changes === 0) return res.status(404).json({ error: 'Article non trouvé' });
        res.status(200).json({ message: 'Article supprimé avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
