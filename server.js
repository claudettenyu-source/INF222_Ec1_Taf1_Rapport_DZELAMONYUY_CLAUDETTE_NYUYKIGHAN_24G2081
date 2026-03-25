const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const articleRoutes = require('./routes/articles');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // Pour parser le corps des requêtes en JSON

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes de l'API
app.use('/api/articles', articleRoutes);

app.get('/', (req, res) => {
    res.send(`Bienvenue sur l'API Blog TAF1 ! Accédez à la documentation sur /api-docs`);
});

app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
    console.log(`Documentation Swagger disponible sur http://localhost:${PORT}/api-docs`);
});
