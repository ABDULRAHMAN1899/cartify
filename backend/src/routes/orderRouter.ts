import { Router } from "express";
import { getOrder, listOrders, updateOrderStatus } from "../controllers/orderController";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

router.get("/", listOrders);
router.get("/:id", getOrder);
router.patch("/:id/status", updateOrderStatus);

export default router;
