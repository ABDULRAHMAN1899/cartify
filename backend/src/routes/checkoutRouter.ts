import { Router } from "express";
import { createCheckout } from "../controllers/checkoutController";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.post("/", requireAuth, createCheckout);

export default router;
