import { Router } from "express";
import { doSearch, getData } from "../controllers/scrapper.controller.js";

const router = Router();

// Obtener datos de búsqueda
router.get('/api/getResults', getData);

// Hacer búsqueda por Postman
router.post('/api/search', doSearch);

export default router;