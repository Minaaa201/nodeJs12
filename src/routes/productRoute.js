import { Router } from "express";
import ProductControllers from "../controllers/ProductControllers.js";


const router = Router();

router.get("/products" , ProductControllers.getAll)
router.get("/getproduct/:id" , ProductControllers.getOne)
router.post("/create" , ProductControllers.CreateProduct )

export default router;