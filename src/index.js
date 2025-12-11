import express from 'express';
import cors from 'cors';
import scrapperRoutes from './routes/scrapper.routes.js';

const app = express();
app.use(cors());
const PORT = 3000;

app.use(express.json());
app.use(scrapperRoutes);

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

