
import { Router } from "express";
import type { Request, RequestHandler, Response } from "express";
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from "../controllers/applicationController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

function asyncRoute(
  handler: (request: Request, response: Response) => Promise<void>,
): RequestHandler {
  return (request, response, next) => {
    void handler(request, response).catch(next);
  };
}

router.use(authenticate);

router.get("/", asyncRoute(listApplications));
router.get("/:id", asyncRoute(getApplication));
router.post("/", asyncRoute(createApplication));
router.put("/:id", asyncRoute(updateApplication));
router.delete("/:id", asyncRoute(deleteApplication));

export default router;
