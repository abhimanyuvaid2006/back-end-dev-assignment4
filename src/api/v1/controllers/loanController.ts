import { Request, Response, NextFunction } from "express";

import { Loan } from "../models/loanModel";
import { successResponse } from "../models/responseModel";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const loans: Loan[] = [
    {
        id: 1,
        applicant: "John Smith",
        amount: 50000,
        status: "pending",
        createdAt: "2025-01-10T10:00:00.000Z",
    },
    {
        id: 2,
        applicant: "Sarah Johnson",
        amount: 150000,
        status: "under_review",
        createdAt: "2025-01-08T10:00:00.000Z",
    },
    {
        id: 3,
        applicant: "Michael Chen",
        amount: 500000,
        status: "pending",
        createdAt: "2025-01-05T10:00:00.000Z",
    },
    {
        id: 4,
        applicant: "Emily Williams",
        amount: 1000000,
        status: "flagged",
        createdAt: "2025-01-03T10:00:00.000Z",
    },
];

let nextId: number = 5;

/**
 * Handles retrieving all loan applications.
 *
 * @param {Request} req - The request object.
 * @param {Response} res - The response object.
 * @param {NextFunction} next - The next middleware function.
 * @returns {void}
 */
export const getAllLoans = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        res.status(HTTP_STATUS.OK).json(
            successResponse(loans, "Loan applications retrieved")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Handles retrieving a single loan application by ID.
 *
 * @param {Request} req - The request object containing the loan ID in params.
 * @param {Response} res - The response object.
 * @param {NextFunction} next - The next middleware function.
 * @returns {void}
 */
export const getLoanById = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const loan: Loan | undefined = loans.find(
            (l: Loan) => l.id === Number(req.params.id)
        );

        if (!loan) {
            throw new ServiceError(
                "Loan application not found",
                "LOAN_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(loan, "Loan application retrieved")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Handles creating a new loan application.
 *
 * @param {Request} req - The request object containing applicant and amount in the body.
 * @param {Response} res - The response object.
 * @param {NextFunction} next - The next middleware function.
 * @returns {void}
 */
export const createLoan = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const { applicant, amount } = req.body;

        if (!applicant || typeof amount !== "number") {
            throw new ServiceError(
                "Applicant and amount are required",
                "INVALID_LOAN_DATA",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const newLoan: Loan = {
            id: nextId++,
            applicant,
            amount,
            status: "pending",
            createdAt: new Date().toISOString(),
        };

        loans.push(newLoan);

        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newLoan, "Loan application created")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Handles updating an existing loan application.
 *
 * @param {Request} req - The request object containing the loan ID in params and fields in the body.
 * @param {Response} res - The response object.
 * @param {NextFunction} next - The next middleware function.
 * @returns {void}
 */
export const updateLoan = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const loan: Loan | undefined = loans.find(
            (l: Loan) => l.id === Number(req.params.id)
        );

        if (!loan) {
            throw new ServiceError(
                "Loan application not found",
                "LOAN_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        const { applicant, amount, status } = req.body;

        if (applicant !== undefined) loan.applicant = applicant;
        if (amount !== undefined) loan.amount = amount;
        if (status !== undefined) loan.status = status;

        res.status(HTTP_STATUS.OK).json(
            successResponse(loan, "Loan application updated")
        );
    } catch (error) {
        next(error);
    }
};

/**
 * Handles deleting a loan application.
 *
 * @param {Request} req - The request object containing the loan ID in params.
 * @param {Response} res - The response object.
 * @param {NextFunction} next - The next middleware function.
 * @returns {void}
 */
export const deleteLoan = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const index: number = loans.findIndex(
            (l: Loan) => l.id === Number(req.params.id)
        );

        if (index === -1) {
            throw new ServiceError(
                "Loan application not found",
                "LOAN_NOT_FOUND",
                HTTP_STATUS.NOT_FOUND
            );
        }

        loans.splice(index, 1);

        res.status(HTTP_STATUS.OK).json(
            successResponse({}, "Loan application deleted")
        );
    } catch (error) {
        next(error);
    }
};