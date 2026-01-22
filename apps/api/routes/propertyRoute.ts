import { Router } from "express";
import {
  createProperty,
  getAllProperty,
  getPropertyOne,
  updateProperty,
  deleteProperty,
} from "../controllers/propertyController";
import authController from "../controllers/authController";

const router = Router();

router.use(authController.protect);

router.route("/").post(createProperty).get(getAllProperty);

router
  .route("/:id")
  .get(getPropertyOne)
  .put(updateProperty)
  .delete(deleteProperty);

export default router;
