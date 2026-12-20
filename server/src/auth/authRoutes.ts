
import { Router, type RequestHandler } from "express";
import { login, signup } from "./authController.js";

const router = Router();

function asyncRoute(
  handler: (request: Parameters<RequestHandler>[0], response: Parameters<RequestHandler>[1]) => Promise<void>,
): RequestHandler {
  return (request, response, next) => {
    void handler(request, response).catch(next);
  };
}

router.post("/signup", asyncRoute(signup));
router.post("/login", asyncRoute(login));

export default router;
