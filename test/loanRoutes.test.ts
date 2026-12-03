import request from "supertest";
import app from "../src/app";
import { auth } from "../src/config/firebaseConfig";

// Mock Firebase auth
jest.mock("../src/config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn(),
    },
}));

describe("Loan Routes - Authentication and Authorization Integration", () => {
    it("should return 401 with proper error format when no token provided", async () => {
        // Act
        const response = await request(app).get("/api/v1/loans");

        // Assert
        expect(response.status).toBe(401);
        expect(response.body).toMatchObject({
            success: false,
            error: {
                message: "Unauthorized: No token provided",
                code: "TOKEN_NOT_FOUND",
            },
            timestamp: expect.any(String),
        });
    });

    it("should return 401 with TOKEN_INVALID when token is invalid", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce(
            new Error("Invalid token")
        );

        // Act
        const response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", "Bearer invalid.token.here");

        // Assert
        expect(response.status).toBe(401);
        expect(response.body).toMatchObject({
            success: false,
            error: {
                message: "Unauthorized: Invalid token",
                code: "TOKEN_INVALID",
            },
            timestamp: expect.any(String),
        });
    });

    it("should return 403 with proper error format when user lacks role", async () => {
        // Arrange
        // Officer role, but route requires admin/manager
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "officer-uid-001",
            role: "officer",
        });

        // Act
        const response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", "Bearer valid-officer-token")
            .send({ applicant: "Test User", amount: 75000 });

        // Assert
        expect(response.status).toBe(403);
        expect(response.body).toMatchObject({
            success: false,
            error: {
                message: "Forbidden: Insufficient role",
                code: "INSUFFICIENT_ROLE",
            },
            timestamp: expect.any(String),
        });
    });

    it("should return 200 when officer gets all loans", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "officer-uid-001",
            role: "officer",
        });

        // Act
        const response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", "Bearer valid-officer-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(4);
    });

    it("should succeed when user has proper role and token", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "manager-uid-002",
            role: "manager",
        });

        // Act
        const response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", "Bearer valid-manager-token")
            .send({ applicant: "Test User", amount: 75000 });

        // Assert
        expect(response.status).toBe(201);
        expect(response.body.message).toBe("Loan application created");
    });

    it("should return 403 when manager tries to delete a loan", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "manager-uid-002",
            role: "manager",
        });

        // Act
        const response = await request(app)
            .delete("/api/v1/loans/2")
            .set("Authorization", "Bearer valid-manager-token");

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should return 200 when admin deletes a loan", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "admin-uid-003",
            role: "admin",
        });

        // Act
        const response = await request(app)
            .delete("/api/v1/loans/2")
            .set("Authorization", "Bearer valid-admin-token");

        // Assert
        expect(response.status).toBe(200);
    });

    it("should return 404 when loan does not exist", async () => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "officer-uid-001",
            role: "officer",
        });

        // Act
        const response = await request(app)
            .get("/api/v1/loans/999")
            .set("Authorization", "Bearer valid-officer-token");

        // Assert
        expect(response.status).toBe(404);
        expect(response.body.error).toMatchObject({
            message: "Loan application not found",
            code: "LOAN_NOT_FOUND",
        });
    });
});