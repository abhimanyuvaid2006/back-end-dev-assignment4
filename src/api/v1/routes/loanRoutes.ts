import express, { Router } from "express";
import * as loanController from "../controllers/loanController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";

const router: Router = express.Router();

// "/api/v1/loans" prefixes all below routes
router.get(
    "/",
    authenticate,
    loanController.getAllLoans);

router.get(
    "/:id",
    authenticate,
    loanController.getLoanById);

router.post(
    "/",
    authenticate,
    isAuthorized({hasRole: ["admin", "manager"]}),
    loanController.createLoan
);

router.put(
    "/:id",
    authenticate,
    isAuthorized({hasRole: ["admin", "manager"]}),
    loanController.updateLoan
);

router.delete(
    "/:id",
    authenticate,
    isAuthorized({hasRole: ["admin"]}),
    loanController.deleteLoan);

export default router;